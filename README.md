# FIA — Financial Intelligence Agency
🌐 **Live Demo:** https://fia-tax-planning-system.vercel.app/
### AI-Powered Tax Planning and Optimization Platform for Indian Taxpayers

FIA (Financial Intelligence Agency) is a tax planning and optimization platform designed to help Indian taxpayers understand their tax position, explore tax-saving opportunities, and make more informed financial decisions.

The project combines a Next.js frontend and backend with tax calculation logic, optimization tools, and a knowledge-based advisory system.

> **Project Status:** Development Prototype

---

## Overview

Tax planning can be complicated due to changing financial rules, deductions, exemptions, and taxation structures.

FIA aims to simplify this process through a centralized platform that provides tax calculations, optimization scenarios, and accessible tax-related information.

## Key Features

- **Tax Calculator:** Calculate illustrative tax estimates using financial information.
- **Tax Optimization:** Explore alternative financial adjustments and their estimated tax impact.
- **Tax Advisor:** Retrieve relevant tax information from a curated local knowledge collection.
- **Report Management:** Create, view, and delete saved tax planning reports.
- **Interactive Dashboard:** Access tax planning functionality through a unified interface.
- **Official References:** Connect relevant advisory topics to official information sources.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js |
| Backend | Next.js API Routes |
| Language | JavaScript / TypeScript |
| Runtime | Node.js |
| Package Manager | npm |
| Data Storage | Local JSON |
| Development Tools | Visual Studio Code, Git, GitHub |

## Project Structure

```text
AI-TAX-PLANNING-SYSTEM/
│
├── app/              # Application pages and API routes
├── src/              # Source code and application logic
├── public/           # Static assets
├── scripts/          # Utility scripts
├── data/             # Local report data
├── package.json      # Project dependencies and scripts
├── README.md         # Project documentation
└── ...
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/SomarajupalliGiridharGanesh/AI-TAX-PLANNING-SYSTEM.git
```

Navigate into the project:

```bash
cd AI-TAX-PLANNING-SYSTEM
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://127.0.0.1:3000
```

## Backend API

The Next.js development server provides the following API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/calculate` | Calculate tax estimates |
| POST | `/api/optimise` | Explore optimization scenarios |
| POST | `/api/advisor` | Retrieve relevant tax guidance |
| GET | `/api/reports` | Retrieve saved reports |
| POST | `/api/reports` | Create a tax planning report |
| DELETE | `/api/reports?id=...` | Delete a saved report |

## Current Implementation

The current prototype includes:

- Local tax calculation and optimization logic.
- Keyword-based retrieval from a curated tax knowledge collection.
- Template-based advisor responses.
- Local JSON report storage.
- Simulated browser-based sign-in.

The current advisor does not use an external LLM or vector database.

## Validation

Run the following commands to check the application:

```bash
npm run lint
npm run build
```

## Important Disclaimer

FIA is an educational and development prototype.

Its tax calculations currently cover an illustrative Financial Year 2025–26 model. Results are estimates and must be independently verified against applicable Indian tax laws and official government guidance before making financial or tax-filing decisions.

The project is not an official government platform and does not provide certified tax or financial advice.

## Future Development

Planned areas of improvement include:

- More comprehensive tax calculation support.
- Enhanced AI-assisted tax guidance.
- Improved data management and persistence.
- Stronger authentication and security.
- Production deployment.
- Expanded financial analysis and optimization capabilities.

## Repository

**GitHub:**  
https://github.com/SomarajupalliGiridharGanesh/AI-TAX-PLANNING-SYSTEM

---

**FIA — Financial Intelligence Agency**

*Making Tax Planning More Accessible Through Technology.*