# TalentFitPro

[![CI](https://github.com/DHARUNYADEVI/TalentFitPro/actions/workflows/ci.yml/badge.svg)](https://github.com/DHARUNYADEVI/TalentFitPro/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.10%2B-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=black)

**An AI-assisted placement preparation platform.** Upload a resume and a job description, see how well they match, find the skills you are missing, and practice interview questions built from those gaps.

<!-- Replace with a real screenshot or GIF once you have one -->
![TalentFitPro demo](docs/images/demo.gif)

## Why this project exists

Students applying for placements rarely know how well their resume fits a specific job before they apply, and most interview practice material is generic. TalentFitPro closes that loop: it checks resume-to-job fit, points out skill gaps, and turns those gaps into targeted practice.

## Features

- **Resume vs. job description analysis:** extracts text from PDF, DOCX or TXT resumes, compares it with a pasted job description, and returns a match score with matched and missing keywords.
- **Mock interview:** answer questions by typing or speaking, with feedback on structure (STAR method) and speech statistics such as pace and filler words.
- **Practice tests:** timed question sets from a categorized question bank, with difficulty that adapts to your results.
- **Dashboard and reports:** track attempts and scores over time and generate a summary report.

> Check this list against the code and edit it so it describes only what the app does today.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Python, Flask, Flask-CORS |
| Document parsing | PyPDF2, python-docx |
| CI | GitHub Actions |

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React + Vite frontend]
    F -- "POST /analyze (resume + job description)" --> B[Flask API]
    B --> P[Text extraction: PDF / DOCX / TXT]
    P --> M[Keyword matching and scoring]
    M --> B
    B -- "match score, matched and missing skills, questions" --> F
    F --> S[(Browser storage: attempts and progress)]
```

## Project structure

```
TalentFitPro/
├── backend/
│   ├── app.py              # Flask app and routes
│   ├── ats.py              # Resume / job description analysis logic
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, upload, score ring, results
│   │   ├── pages/          # Home, Analyze, MockInterview, Practice, Dashboard
│   │   ├── data/           # Question bank
│   │   ├── hooks/          # usePageTitle, useSpeech
│   │   ├── services/       # API client
│   │   └── utils/          # adaptive, star, speechStats, report, storage
│   └── package.json
├── docs/images/            # Screenshots used in this README
├── .github/workflows/      # CI
├── .env.example
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/TalentFitPro.git
cd TalentFitPro
```

### 2. Run the backend

```bash
cd backend
python -m venv venv
# Windows PowerShell:  .\venv\Scripts\Activate.ps1
# macOS / Linux:       source venv/bin/activate
pip install -r requirements.txt
python app.py
```

The API runs at `http://localhost:5000`.

### 3. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173`.

### Configuration

Copy `.env.example` to `frontend/.env` if your backend is not on `http://localhost:5000`.

## API

### `POST /analyze`

Multipart form data:

| Field | Type | Description |
| --- | --- | --- |
| `resume` | file | PDF, DOCX or TXT, up to 10 MB |
| `job_description` | text | The pasted job posting |

Example response:

```json
{
  "match_score": 65,
  "matched_keywords": ["python", "react"],
  "missing_keywords": ["system design", "dsa"],
  "questions": ["How would you design a URL shortener?"]
}
```

## Known limitations

- Matching is keyword-based, so synonyms such as "ML" and "machine learning" are only caught if both are in the skills vocabulary.
- Uploaded resumes are processed in memory and deleted after analysis. Nothing is stored on the server.

## Roadmap

- [ ] Semantic matching with sentence embeddings, compared against the keyword baseline
- [ ] Interview questions generated from the missing skills
- [ ] Automated answer scoring evaluated against human interviewer ratings
- [ ] User accounts and cloud-saved progress
## Application Screenshots

### Home Page
![TalentFitPro Home](docs/screenshots/homepage.png)

### Resume Analysis
![Resume Analysis](docs/screenshots/resume-analysis.png)

### Mock Interview
![Mock Interview](docs/screenshots/mock-interview.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Practice
![Practice](docs/screenshots/practice.png)
