const form = document.getElementById("content-form");
const results = document.getElementById("results");
const analyzeBtn = document.getElementById("analyze-btn");

function addTextList(elementId, items) {
  const container = document.getElementById(elementId);
  container.replaceChildren();

  (items || []).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    container.appendChild(li);
  });
}

function addRecommendationCards(elementId, items, isPriority = false) {
  const container = document.getElementById(elementId);
  container.replaceChildren();

  (items || []).forEach((item) => {
    const card = document.createElement("div");
    card.className = "recommendation-card";

    const title = document.createElement("h4");
    title.textContent = item.title || "Recommendation";
    card.appendChild(title);

    if (isPriority) {
      const priority = document.createElement("p");
      const level = ["High", "Medium", "Low"].includes(item.priority)
        ? item.priority
        : "Medium";

      priority.textContent = `Priority: ${level}`;
      priority.className = `priority-${level.toLowerCase()}`;
      card.appendChild(priority);
    }

    ["problem", "evidence", "recommendation", "reason", "explanation"].forEach(
      (key) => {
        if (item[key]) {
          const paragraph = document.createElement("p");
          paragraph.textContent = `${key.charAt(0).toUpperCase() + key.slice(1)}: ${item[key]}`;
          card.appendChild(paragraph);
        }
      },
    );

    container.appendChild(card);
  });
}

function displayReport(data) {
  document.getElementById("summary").textContent = data.summary || "";

  const scores = data.scores || {};

  document.getElementById("content-score").textContent =
    scores.contentQuality?.score ?? "--";

  document.getElementById("content-reason").textContent =
    scores.contentQuality?.reason || "";

  document.getElementById("seo-score").textContent = scores.seo?.score ?? "--";

  document.getElementById("seo-reason").textContent = scores.seo?.reason || "";

  document.getElementById("ai-score").textContent =
    scores.aiSearch?.score ?? "--";

  document.getElementById("ai-reason").textContent =
    scores.aiSearch?.reason || "";

  addTextList("strengths", data.strengths);
  addTextList("faq", data.faq);

  addRecommendationCards("priorities", data.priorities, true);
  addRecommendationCards("seo-recommendations", data.seoRecommendations);
  addRecommendationCards("ai-recommendations", data.aiSearchRecommendations);

  document.getElementById("meta-title").textContent =
    data.metaTitle || "Not provided";

  document.getElementById("meta-description").textContent =
    data.metaDescription || "Not provided";

  results.classList.remove("hidden");
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const keyword = document.getElementById("keyword").value.trim();
  const content = document.getElementById("content").value.trim();

  if (!content) {
    alert("Please enter your website content.");
    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  results.classList.remove("hidden");
  document.getElementById("summary").textContent =
    "AI is analyzing your content...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ keyword, content }),
    });

    const raw = await response.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(data.error || "Analysis failed.");
    }

    if (!data.analysis || typeof data.analysis !== "object") {
      throw new Error("The AI returned an invalid report.");
    }

    displayReport(data.analysis);
  } catch (error) {
    document.getElementById("summary").textContent =
      "Something went wrong: " + error.message;
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze content →";
  }
});
const crawlForm = document.getElementById("crawl-form");
const crawlFile = document.getElementById("crawl-file");
const crawlBtn = document.getElementById("crawl-btn");
const crawlResults = document.getElementById("crawl-results");

crawlForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const file = crawlFile.files[0];

  if (!file) {
    alert("Please select a CSV file.");
    return;
  }

  crawlBtn.disabled = true;
  crawlBtn.textContent = "Analyzing crawl...";

  crawlResults.classList.remove("hidden");
  crawlResults.textContent = "Reading your crawl report...";

  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/crawl-report", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not analyze the report.");
    }

    displayCrawlReport(data);
  } catch (error) {
    crawlResults.textContent = "Error: " + error.message;
  } finally {
    crawlBtn.disabled = false;
    crawlBtn.textContent = "Analyze crawl report →";
  }
});

function displayCrawlReport(data) {
  crawlResults.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "Crawl Overview";
  crawlResults.appendChild(heading);

  const stats = [
    ["HTML URLs", data.stats.totalUrls],
    ["Indexable URLs", data.stats.indexableUrls],
    ["Missing Meta Descriptions", data.stats.missingMetaCount],
    ["Missing H1", data.stats.missingH1Count],
    ["Duplicate Title URLs", data.stats.duplicateTitleCount],
    ["404 Errors", data.stats.notFoundCount],
    ["Redirects", data.stats.redirectCount],
  ];

  stats.forEach(([label, value]) => {
    const card = document.createElement("p");
    card.textContent = `${label}: ${value}`;
    crawlResults.appendChild(card);
  });

  addCrawlIssueList(
    crawlResults,
    "Pages Missing Meta Descriptions",
    data.issues.missingMeta,
  );

  addCrawlIssueList(crawlResults, "Pages Missing H1", data.issues.missingH1);

  addCrawlIssueList(
    crawlResults,
    "Duplicate Titles",
    data.issues.duplicateTitles.map(
      (item) => `${item.address} — ${item.title}`,
    ),
  );

  addCrawlIssueList(crawlResults, "404 Pages", data.issues.notFound);
  displayCrawlInsights(crawlResults, data.insights);
}

function addCrawlIssueList(container, headingText, items) {
  const heading = document.createElement("h4");
  heading.textContent = `${headingText} (${items.length})`;
  container.appendChild(heading);

  const list = document.createElement("ul");

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });

  container.appendChild(list);
}

function displayCrawlInsights(container, insights) {
  if (!insights || !Array.isArray(insights.insights)) {
    return;
  }

  const section = document.createElement("section");
  section.className = "ai-insights-section";

  const heading = document.createElement("h3");
  heading.textContent = "AI-Powered SEO Insights";
  section.appendChild(heading);

  const summary = document.createElement("p");
  summary.className = "ai-insights-summary";
  summary.textContent = insights.summary || "No summary available.";
  section.appendChild(summary);

  insights.insights.forEach((item) => {
    const card = document.createElement("div");
    card.className = "recommendation-card";

    const title = document.createElement("h4");
    title.textContent = item.title || "SEO Insight";
    card.appendChild(title);

    const priority = document.createElement("p");
    const level = ["High", "Medium", "Low"].includes(item.priority)
      ? item.priority
      : "Medium";

    priority.textContent = `Priority: ${level}`;
    priority.className = `priority-${level.toLowerCase()}`;
    card.appendChild(priority);

    [
      ["Finding", item.finding],
      ["Impact", item.impact],
      ["Recommendation", item.recommendation],
    ].forEach(([label, value]) => {
      if (value) {
        const paragraph = document.createElement("p");
        paragraph.textContent = `${label}: ${value}`;
        card.appendChild(paragraph);
      }
    });

    section.appendChild(card);
  });

  container.appendChild(section);
}
