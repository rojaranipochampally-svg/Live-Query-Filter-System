const express = require("express");
const path = require("path");
const catalog = require("./data/catalog.json");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

app.use(express.json());
app.use(express.static(PUBLIC_DIR));

// GET /api/resources?search=java&category=Development,Security&page=1&limit=9
app.get("/api/resources", (req, res) => {
  const search = String(req.query.search || "").trim().toLowerCase();
  const rawCategories = req.query.category || "";
  const categories = (Array.isArray(rawCategories) ? rawCategories : String(rawCategories).split(","))
    .map(value => String(value).trim())
    .filter(Boolean);

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const requestedLimit = Number.parseInt(req.query.limit, 10) || 9;
  const limit = Math.min(50, Math.max(1, requestedLimit));

  let filtered = catalog.filter(item => {
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.level.toLowerCase().includes(search);

    const matchesCategory =
      categories.length === 0 || categories.includes(item.category);

    return matchesSearch && matchesCategory;
  });

  filtered.sort((a, b) => a.id - b.id);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const results = filtered.slice(start, start + limit);

  res.json({
    results,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasPrevious: safePage > 1,
      hasNext: safePage < totalPages
    }
  });
});

// Expose available categories for the filter controls.
app.get("/api/categories", (_req, res) => {
  const categories = [...new Set(catalog.map(item => item.category))].sort();
  res.json({ categories });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", records: catalog.length });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Live Query Filter System running at http://localhost:${PORT}`);
});