const analyzeButton = document.getElementById("analyze-btn");
const crawlButton = document.getElementById("crawl-btn");

document.getElementById("content-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const keyword = document.getElementById("keyword").value.trim();
  const content = document.getElementById("content").value.trim();

  if (!keyword || !content) {
    alert("Please enter a target keyword and website content.");
    return;
  }

  const results = document.getElementById("analysis-results");
  const scores = document.getElementById("scores");
  const details = document.getElementById("analysis-details");

  scores.replaceChildren();
  details.replaceChildren();

  const scoreData = [
    ["Content Quality", 82],
    ["SEO Score", 76],
    ["AI Search", 71],
  ];

  scoreData.forEach(([label, score]) => {
    const card = document.createElement("div");
    card.className = "score-card";

    const number = document.createElement("strong");
    number.textContent = score;

    const name = document.createElement("span");
    name.textContent = label;

    card.append(number, name);
    scores.appendChild(card);
  });

  const sections = [
    {
      title: "Content Summary",
      text: `This sample analysis evaluates content targeting "${keyword}". The content introduces the topic and identifies relevant digital marketing concepts.`,
    },
    {
      title: "Strengths",
      text: "The text has a clear topic, uses relevant terminology and introduces several connected concepts.",
    },
    {
      title: "Priority Action Plan",
      text: "Add more specific examples, organize the content into descriptive sections and answer common user questions.",
    },
    {
      title: "SEO Recommendations",
      text: "Use the target keyword naturally in the page title, introduction and relevant headings. Add a descriptive meta title and meta description.",
    },
    {
      title: "AI Search Recommendations",
      text: "Provide concise, direct answers to important questions. Include useful definitions and clearly structured information.",
    },
    {
      title: "Suggested FAQ",
      text: `What is ${keyword}? How can businesses use ${keyword}? What are the key elements of an effective strategy?`,
    },
  ];

  sections.forEach((section) => {
    const item = document.createElement("div");
    item.className = "result-item";

    const heading = document.createElement("h3");
    heading.textContent = section.title;

    const paragraph = document.createElement("p");
    paragraph.textContent = section.text;

    item.append(heading, paragraph);
    details.appendChild(item);
  });

  results.classList.remove("hidden");
  results.scrollIntoView({ behavior: "smooth", block: "start" });
});

crawlButton.addEventListener("click", () => {
  const results = document.getElementById("crawl-results");

  results.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "Sample Crawl Report";

  const description = document.createElement("p");
  description.textContent =
    "Illustrative Screaming Frog CSV analysis. These figures are sample data, not results from a live crawl.";

  const stats = document.createElement("div");
  stats.className = "stats";

  const statData = [
    ["URLs Crawled", 130],
    ["Successful URLs (200)", 103],
    ["404 Errors", 6],
    ["Redirects", 21],
    ["Missing Meta Descriptions", 34],
    ["Missing H1 Headings", 40],
  ];

  statData.forEach(([label, value]) => {
    const card = document.createElement("div");
    card.className = "stat-card";

    const number = document.createElement("strong");
    number.textContent = value;

    const name = document.createElement("span");
    name.textContent = label;

    card.append(number, name);
    stats.appendChild(card);
  });

  const insightsHeading = document.createElement("h3");
  insightsHeading.textContent = "AI Technical SEO Insights";

  const insights = [
    {
      title: "Missing Meta Descriptions",
      priority: "High",
      text: "34 indexable HTML pages have missing meta descriptions in this sample report.",
      recommendation:
        "Create unique, descriptive meta descriptions for affected pages.",
    },
    {
      title: "Missing H1 Headings",
      priority: "High",
      text: "40 indexable HTML pages have no detected H1 heading.",
      recommendation:
        "Review page structure and add a clear primary heading where appropriate.",
    },
    {
      title: "Broken URLs",
      priority: "Medium",
      text: "The sample crawl contains 6 URLs with a 404 status.",
      recommendation:
        "Review internal links and decide whether affected URLs should be updated or redirected.",
    },
    {
      title: "Redirects",
      priority: "Low",
      text: "The sample crawl contains 21 redirects.",
      recommendation:
        "Review redirect chains and update internal links where appropriate.",
    },
  ];

  results.append(heading, description, stats, insightsHeading);

  insights.forEach((insight) => {
    const item = document.createElement("div");
    item.className = "result-item";

    const title = document.createElement("h3");
    title.textContent = insight.title;

    const priority = document.createElement("span");
    priority.className = "priority";
    priority.textContent = `${insight.priority} Priority`;

    const finding = document.createElement("p");
    finding.textContent = insight.text;

    const recommendation = document.createElement("p");
    recommendation.textContent = `Recommendation: ${insight.recommendation}`;

    item.append(title, priority, finding, recommendation);
    results.appendChild(item);
  });

  results.classList.remove("hidden");
  results.scrollIntoView({ behavior: "smooth", block: "start" });
});
