# ContentPilot – AI Content & SEO Optimizer

**An AI-powered application for content analysis, SEO optimization and AI Search recommendations.**

🚀 **[Try the Live Application](https://contentpilot-qlr4.onrender.com/)**

🖥️ **[View GitHub Pages Demo](https://joannakopystecka.github.io/ContentPilot/)**

📂 **[Source Code](https://github.com/joannakopystecka/ContentPilot)**

---

## About the Project

ContentPilot is a portfolio project designed to explore how artificial intelligence can support content optimization, technical SEO analysis and content preparation for AI-powered search experiences.

The application combines Google Gemini API with a technical SEO audit module that processes Screaming Frog CSV exports.

Its goal is to turn website content and crawl data into structured insights and practical optimization recommendations.

## Key Features

### 1. AI Content Analysis

Users can submit website content and a target keyword to receive an AI-generated assessment.

The analysis includes:

- Content quality assessment.
- SEO score and recommendations.
- AI Search readiness assessment.
- Content strengths.
- Prioritized optimization recommendations.
- Suggested meta title and meta description.
- Frequently asked questions (FAQ).

### 2. Technical SEO Audit

Users can upload a CSV report exported from Screaming Frog SEO Spider.

The application processes the report and identifies potential technical and content optimization issues, including:

- Missing meta descriptions.
- Missing H1 headings.
- Duplicate page titles.
- 404 errors.
- Redirects.
- Indexability information.

### 3. AI-Powered SEO Insights

ContentPilot uses Google Gemini API to interpret crawl statistics and generate practical SEO insights.

Each insight includes:

- Issue description.
- Priority level.
- Potential impact.
- Recommended action.

The AI-generated insights are based on the statistics extracted from the uploaded CSV report.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| JavaScript | Frontend functionality and application logic |
| HTML5 | Application structure |
| CSS3 | User interface and styling |
| Node.js | Backend runtime |
| Express.js | API and server-side functionality |
| Google Gemini API | AI-powered content analysis and SEO insights |
| Screaming Frog SEO Spider | Technical SEO crawl data source |
| Multer | CSV file upload handling |
| csv-parse | CSV parsing and processing |
| Helmet | HTTP security headers |
| express-rate-limit | API request rate limiting |
| GitHub Pages | Static demo hosting |
| Render | Full-stack application hosting |

---

## Project Architecture

```text
ContentPilot/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── docs/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

### Application Structure

- `public/` – frontend of the full application.
- `docs/` – static GitHub Pages demonstration.
- `server.js` – Express backend, API endpoints and Gemini integration.
- `package.json` – project dependencies and scripts.

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### Installation

Clone the repository:

```bash
git clone (https://github.com/joannakopystecka/ContentPilot)
```

Navigate to the project directory:

```bash
cd ai-content-optimizer
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_api_key_here
```

**Security note:** Never commit your `.env` file or expose your API key in frontend code or public repositories.

### Run the Application

Start the server:

```bash
npm start
```

Open the application:

```text
http://localhost:3000
```

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/analyze` | POST | Analyzes website content using Google Gemini API |
| `/api/crawl-report` | POST | Processes Screaming Frog CSV reports and generates SEO insights |

---

## Security Measures

The application includes several basic API security measures:

- Environment-based API key configuration.
- Helmet security headers.
- Request rate limiting.
- JSON request size limit.
- Content input length validation.
- CSV upload size limit.
- CSV row limit.
- File upload validation.
- Error handling for API requests.

These measures provide a basic level of protection and do not replace a comprehensive production security review.

---

## Live Demo

The project has two demonstration versions:

**Full Application – Render**

The deployed application includes the Express backend, Google Gemini API integration, AI content analysis and CSV-based technical SEO auditing.

(https://contentpilot-qlr4.onrender.com/)

**Static Demo – GitHub Pages**

The GitHub Pages version demonstrates the interface and main workflows using illustrative sample data. It does not perform live AI analysis or process uploaded crawl reports through the backend.

(https://joannakopystecka.github.io/ContentPilot/)

---

## Project Limitations

- AI-generated recommendations require human review and validation.
- Technical SEO analysis depends on the quality and completeness of the uploaded Screaming Frog CSV report.
- The application does not independently crawl websites.
- The GitHub Pages version uses illustrative sample data.
- The live application depends on the availability and usage limits of Google Gemini API.
- The Render free hosting tier may introduce delays after periods of inactivity.

---

## Project Status

**Working portfolio project – deployed online.**

The application currently supports AI-powered content analysis, technical SEO CSV processing and AI-generated SEO insights.

Further improvements may include enhanced error handling, retry mechanisms for temporary AI service failures and additional SEO analysis capabilities.

---

## Author

Personal portfolio project focused on AI-powered content optimization, SEO and emerging AI Search technologies.
