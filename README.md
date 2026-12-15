# Live Query Filter System

A full-stack learning-resource search application built with **Node.js, Express, HTML, CSS and vanilla JavaScript**. It uses the supplied 250-record synthetic catalog.

## Features

- Search by title, category, or learning level.
- Debounced search input (350 ms) to reduce unnecessary API requests.
- Multi-category checkbox filtering.
- Server-side pagination with selectable page size.
- Responsive result cards, loading state, empty state, and error state.
- API endpoints for resources, categories, and health checks.

## Requirements

- Node.js 18 or later
- npm

## Run locally

1. Extract the ZIP file.
2. Open the extracted `live-query-filter-system` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the application:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000` in your browser.

## API

### `GET /api/resources`

Query parameters:

| Parameter | Meaning | Example |
|---|---|---|
| `search` | Search title, category, or level | `search=security` |
| `category` | One or more comma-separated categories | `category=Security,Development` |
| `page` | Page number (starts at 1) | `page=2` |
| `limit` | Results per page (maximum 50) | `limit=9` |

Example:

```text
http://localhost:3000/api/resources?search=beginner&category=Security,Development&page=1&limit=9
```

### Other endpoints

- `GET /api/categories`
- `GET /api/health`

## Deploy to Render

1. Create a GitHub repository and push this project.
2. In Render, choose **New → Web Service** and connect the repository.
3. Use these settings:
   - Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Choose the Free plan if available, then click **Create Web Service**.
5. Wait for deployment. Open the generated `onrender.com` URL and test search, filters, and pagination.

No database or secret key is required for this task. The catalog is stored locally in `data/catalog.json`.

## Push to GitHub

Run these commands in the project terminal (replace the URL with your own repository URL):

```bash
git init
git add .
git commit -m "Build live query filter system"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/live-query-filter-system.git
git push -u origin main
```

If the remote is already configured, do not run `git remote add origin` again. Use:

```bash
git remote -v
git add .
git commit -m "Update live query filter system"
git push
```

## Project structure

```text
live-query-filter-system/
├── data/
│   └── catalog.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Submission checklist

- [ ] App runs locally at `http://localhost:3000`
- [ ] Search waits briefly before making a request
- [ ] Multiple categories can be selected together
- [ ] Previous/Next pagination works
- [ ] Empty and loading states display correctly
- [ ] GitHub repository is public or accessible to the evaluator
- [ ] Live deployed URL is working
