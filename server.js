require("dotenv").config();
const multer = require("multer");
const { parse } = require("csv-parse/sync");
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");

const express = require("express");
const { GoogleGenAI } = require("@google/genai");
const path = require("path");

const app = express();
app.use(helmet());
app.set("trust proxy", 1);

const contentAnalysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many analysis requests. Please try again in 15 minutes.",
  },
});

const crawlAnalysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many crawl reports. Please try again in 15 minutes.",
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Please upload a CSV file."));
    }
  },
});

if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY environment variable.");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));
async function generateCrawlInsights(stats) {
  const prompt = `
You are an experienced Technical SEO consultant.

Analyze the following Screaming Frog crawl statistics.

CRAWL STATISTICS:
${JSON.stringify(stats, null, 2)}

Create a practical SEO audit summary.

Return ONLY valid JSON in this structure:

{
  "summary": "Short executive summary",
  "insights": [
    {
      "title": "Issue name",
      "priority": "High",
      "finding": "What the data shows",
      "impact": "Why this matters",
      "recommendation": "What should be done"
    }
  ]
}

Rules:
- Return 3 to 5 insights.
- Use only the supplied statistics.
- Do not invent URLs, causes or facts.
- Distinguish technical errors from content optimization opportunities.
- Use High, Medium or Low priority.
- Explain recommendations in clear, practical language.
- If a statistic is zero, do not report it as a problem.
- Do not claim that rankings or traffic have been affected.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  return JSON.parse(response.text);
}

app.post(
  "/api/crawl-report",
  crawlAnalysisLimiter,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          error: "Invalid file. Please upload a CSV file smaller than 5 MB.",
        });
      }

      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "Please upload a CSV file.",
        });
      }

      const csvText = req.file.buffer.toString("utf8");

      const rows = parse(csvText, {
        columns: true,
        bom: true,
        skip_empty_lines: true,
        trim: true,
        to: 10001,
      });

      if (rows.length > 10000) {
        return res.status(400).json({
          error: "CSV file exceeds the maximum limit of 10,000 rows.",
        });
      }

      if (rows.length === 0) {
        return res.status(400).json({
          error: "The CSV file is empty.",
        });
      }

      const requiredColumns = [
        "Address",
        "Content Type",
        "Status Code",
        "Indexability",
        "Title 1",
        "Meta Description 1",
        "H1-1",
      ];

      const missingColumns = requiredColumns.filter(
        (column) => !Object.prototype.hasOwnProperty.call(rows[0], column),
      );

      if (missingColumns.length > 0) {
        return res.status(400).json({
          error: "Missing columns: " + missingColumns.join(", "),
        });
      }

      const htmlRows = rows.filter((row) =>
        (row["Content Type"] || "").toLowerCase().includes("text/html"),
      );

      const indexableRows = htmlRows.filter(
        (row) => row["Indexability"] === "Indexable",
      );

      const missingMeta = indexableRows.filter(
        (row) => !row["Meta Description 1"],
      );

      const missingH1 = indexableRows.filter((row) => !row["H1-1"]);

      const titleGroups = {};

      indexableRows.forEach((row) => {
        const title = (row["Title 1"] || "").trim();

        if (title) {
          const key = title.toLowerCase();
          titleGroups[key] ??= [];
          titleGroups[key].push(row);
        }
      });

      const duplicateTitleGroups = Object.values(titleGroups).filter(
        (group) => group.length > 1,
      );

      const duplicateTitleUrls = duplicateTitleGroups.flat();

      const status404 = htmlRows.filter(
        (row) => Number(row["Status Code"]) === 404,
      );

      const redirects = htmlRows.filter((row) =>
        [301, 302, 307, 308].includes(Number(row["Status Code"])),
      );

      const stats = {
        totalUrls: htmlRows.length,
        indexableUrls: indexableRows.length,
        missingMetaCount: missingMeta.length,
        missingH1Count: missingH1.length,
        duplicateTitleCount: duplicateTitleUrls.length,
        duplicateTitleGroups: duplicateTitleGroups.length,
        notFoundCount: status404.length,
        redirectCount: redirects.length,
      };

      const insights = await generateCrawlInsights(stats);

      res.json({
        stats,
        issues: {
          missingMeta: missingMeta.slice(0, 20).map((row) => row["Address"]),
          missingH1: missingH1.slice(0, 20).map((row) => row["Address"]),
          duplicateTitles: duplicateTitleUrls.slice(0, 20).map((row) => ({
            address: row["Address"],
            title: row["Title 1"],
          })),
          notFound: status404.slice(0, 20).map((row) => row["Address"]),
        },
        insights,
      });
    } catch (error) {
      console.error("CSV error:", error.message);

      const status = error.status || error.statusCode;

      if (status === 429) {
        return res.status(429).json({
          error: "AI usage limit reached. Please try again later.",
        });
      }

      res.status(400).json({
        error: "Could not read the CSV file. Please check its format.",
      });
    }
  },
);

app.post("/api/analyze", contentAnalysisLimiter, async (req, res) => {
  try {
    const { content, keyword } = req.body;

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 20000 ||
      (keyword !== undefined && typeof keyword !== "string")
    ) {
      return res.status(400).json({
        error: "Please provide valid content (up to 20,000 characters).",
      });
    }

    const prompt = `
You are a professional SEO and AI Search content consultant.

Analyze the website content and return a structured JSON report.

TARGET KEYWORD:
${keyword || "Not provided"}

WEBSITE CONTENT:
${content}

IMPORTANT RULES:
- Base all findings on the supplied content.
- Never invent facts about products, brands or companies.
- Explain recommendations in clear, simple language.
- Support important findings with examples from the text.
- Distinguish traditional SEO from AI Search optimization.
- Do not claim to measure actual Google rankings or AI citations.
- Scores must be reasoned estimates based on the content only.
- If there is not enough information, say so.

Return ONLY valid JSON using this structure:

{
  "summary": "A short executive summary.",
  "scores": {
    "contentQuality": {
      "score": 0,
      "reason": "Short explanation."
    },
    "seo": {
      "score": 0,
      "reason": "Short explanation."
    },
    "aiSearch": {
      "score": 0,
      "reason": "Short explanation."
    }
  },
  "strengths": [
    "Strength 1",
    "Strength 2"
  ],
  "priorities": [
    {
      "title": "Recommendation title",
      "priority": "High",
      "problem": "What is wrong?",
      "evidence": "Example from the supplied content.",
      "recommendation": "What should be changed?",
      "reason": "Why does it matter?"
    }
  ],
  "seoRecommendations": [
    {
      "title": "Recommendation title",
      "explanation": "Clear explanation."
    }
  ],
  "aiSearchRecommendations": [
    {
      "title": "Recommendation title",
      "explanation": "Clear explanation."
    }
  ],
  "metaTitle": "Suggested meta title",
  "metaDescription": "Suggested meta description",
  "faq": [
    "Question 1",
    "Question 2",
    "Question 3"
  ]
}

Use scores from 0 to 100.
Use only High, Medium or Low as priority values.
Return valid JSON without Markdown code fences.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const analysis = JSON.parse(response.text);

    res.json({
      analysis,
    });
  } catch (error) {
    console.error("AI error:", error.message);

    const status = error.status || error.statusCode;

    if (status === 429) {
      return res.status(429).json({
        error: "AI usage limit reached. Please try again later.",
      });
    }

    res.status(500).json({
      error: "Unable to analyze content. Please try again.",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
