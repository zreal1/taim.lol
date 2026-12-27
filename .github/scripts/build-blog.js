const fs = require("fs");
const path = require("path");

const blogDir = "blog";
const projectsDir = "projects";
const dataPath = path.join("js", "data.js");
const siteUrl = "https://taim.lol";

function parseFrontmatter(md) {
  const meta = {};
  let body = md;
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (match) {
    match[1].split(/\r?\n/).forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > -1) {
        meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
    });
    body = match[2];
  }
  return { meta, body };
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function postHtml(slug, title, description, date, contentHtml, version) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)} — taim.lol</title>
  <meta name="description" content="${escHtml(title)}" />
  <meta name="author" content="Taim" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${siteUrl}/blog/${escHtml(slug)}/" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="../../css/styles.css?v=${version}" />
</head>
<body>
  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand" href="../../index.html">taim.lol</a>
      <nav class="nav-links">
        <a href="../../index.html">Home</a>
        <a href="../../index.html#about">About</a>
        <a href="../../index.html#projects">Projects</a>
        <a href="../../index.html#contact">Contact</a>
        <a class="active" href="../../blog.html">Blog</a>
        <a href="../../privacy.html">Privacy</a>
        <button id="theme-toggle" class="theme-toggle" type="button">Dark</button>
      </nav>
    </div>
  </header>

  <main class="container">
    <article id="post-article" data-slug="${escHtml(slug)}" class="section" style="max-width: 68ch;">
      <div style="margin-bottom: 16px;">
        <a href="../../blog.html" style="color: var(--text-muted); text-decoration: none; font-size: 0.9rem;">&larr; Back to Blog</a>
      </div>
      <h1 style="margin-bottom: 8px;">${escHtml(title)}</h1>
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px; color: var(--text-muted); font-size: 0.9rem;">
        <span>${escHtml(date)}</span>
        <button id="post-share-btn" class="btn btn-sm" type="button">Share</button>
      </div>
      <div class="post-content">${contentHtml}</div>
    </article>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-links">
        <a href="../../blog.html">Blog</a>
        <a href="../../privacy.html">Privacy</a>
      </div>
      <a href="https://github.com/zreal1/taim.lol" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </footer>

  <script src="../../js/data.js?v=${version}"></script>
  <script src="../../js/app.js?v=${version}"></script>
</body>
</html>
`;
}

function safeUrl(u) {
  const s = String(u || "").trim();
  return /^(https?:\/\/|mailto:|\/|#|\.)/i.test(s) ? s : "#";
}

function mdToHtml(body) {
  const inline = (s) => escHtml(s)
    .replace(/\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)/g, (_, alt, img, url) =>
      `<a href="${escHtml(safeUrl(url))}" target="_blank" rel="noopener noreferrer"><img src="${escHtml(safeUrl(img))}" alt="${alt}" loading="lazy" style="display:inline-block;vertical-align:middle;" /></a>`
    )
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, img) =>
      `<img src="${escHtml(safeUrl(img))}" alt="${alt}" loading="lazy" />`
    )
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) =>
      `<a href="${escHtml(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${text}</a>`
    );
  const lines = body.split(/\r?\n/);
  let html = "";
  let listType = null;
  const closeList = () => {
    if (listType) { html += `</${listType}>`; listType = null; }
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { closeList(); continue; }
    if (line.startsWith("#### ")) {
      closeList();
      html += `<h4>${inline(line.slice(5))}</h4>`;
    } else if (line.startsWith("### ")) {
      closeList();
      html += `<h3>${inline(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      closeList();
      html += `<h2>${inline(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      closeList();
      html += `<h1>${inline(line.slice(2))}</h1>`;
    } else if (/^[-*]\s+/.test(line)) {
      if (listType !== "ul") { closeList(); html += "<ul>"; listType = "ul"; }
      html += `<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`;
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType !== "ol") { closeList(); html += "<ol>"; listType = "ol"; }
      html += `<li>${inline(line.replace(/^\d+\.\s+/, ""))}</li>`;
    } else if (line.startsWith("> ")) {
      closeList();
      html += `<blockquote>${inline(line.slice(2))}</blockquote>`;
    } else if (/^https:\/\/github\.com\/user-attachments\/assets\/[a-zA-Z0-9-]+$/.test(line) || /^https?:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$/i.test(line)) {
      closeList();
      html += `<video controls playsinline preload="metadata" style="width:100%;max-width:100%;border-radius:12px;margin:16px 0;" src="${escHtml(line)}"></video>`;
    } else if (/^---+$/.test(line)) {
      closeList();
      html += "<hr />";
    } else {
      closeList();
      html += `<p>${inline(line)}</p>`;
    }
  }
  closeList();
  return html;
}

function loadPosts(version) {
  if (!fs.existsSync(blogDir)) return [];
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".md")).sort();
  const posts = [];

  for (const file of files) {
    const slug = path.basename(file, ".md");
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) continue;
    const raw = fs.readFileSync(path.join(blogDir, file), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const bodyLines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const h1Line = bodyLines.find((l) => l.startsWith("# "));
    const firstPara = bodyLines.find((l) => !/^(#|>|-|\*|\d+\.|\[!\[|!\[|---)/.test(l));
    const title = meta.title || (h1Line ? h1Line.slice(2).trim() : slug);
    const date = meta.date || "";
    const excerpt = meta.excerpt || (firstPara ? firstPara.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`]/g, "").slice(0, 160) : "");
    const contentHtml = mdToHtml(body);

    const outDir = path.join(blogDir, slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), postHtml(slug, title, excerpt, date, contentHtml, version), "utf8");

    posts.push({ slug, title, date, excerpt });
  }

  posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return posts;
}

function loadProjects() {
  if (!fs.existsSync(projectsDir)) return null;
  const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith(".md")).sort();
  if (!files.length) return null;
  const projects = [];

  for (const file of files) {
    const slug = path.basename(file, ".md");
    const raw = fs.readFileSync(path.join(projectsDir, file), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    const tags = meta.tags ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    const description = meta.description || body.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || "";
    projects.push({
      name: meta.name || slug,
      subdomain: meta.subdomain || "",
      url: meta.url || "#",
      github: meta.github || "",
      blog: meta.blog || "",
      description,
      tags
    });
  }

  return projects;
}

function bumpAssetVersions(version) {
  for (const page of ["index.html", "blog.html", "privacy.html"]) {
    if (!fs.existsSync(page)) continue;
    let src = fs.readFileSync(page, "utf8");
    src = src.replace(/js\/data\.js(\?v=\d+)?/g, `js/data.js?v=${version}`);
    src = src.replace(/js\/app\.js(\?v=\d+)?/g, `js/app.js?v=${version}`);
    src = src.replace(/css\/styles\.css(\?v=\d+)?/g, `css/styles.css?v=${version}`);
    fs.writeFileSync(page, src, "utf8");
  }
}

function writeSitemap(posts) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${siteUrl}/`, lastmod: today, freq: "weekly", prio: "1.0" },
    { loc: `${siteUrl}/blog.html`, lastmod: today, freq: "weekly", prio: "0.8" },
    { loc: `${siteUrl}/privacy.html`, lastmod: today, freq: "monthly", prio: "0.5" },
    ...posts.map((p) => ({
      loc: `${siteUrl}/blog/${p.slug}/`,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : today,
      freq: "monthly",
      prio: "0.7"
    }))
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url>\n    <loc>${escHtml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.prio}</priority>\n  </url>`).join("\n")
  }\n</urlset>\n`;
  fs.writeFileSync("sitemap.xml", xml, "utf8");
}

function writeLlmsTxt(projects, posts) {
  const lines = [
    "# taim.lol",
    "",
    "> Personal portfolio, blog, and open-source project hub by Taim (zreal1 / feedtree).",
    "",
    "## Projects",
    ...projects.map((p) => `- [${p.name}](${p.url}): ${p.description}`),
    "",
    "## Blog",
    ...posts.map((p) => `- [${p.title}](${siteUrl}/blog/${p.slug}/)${p.date ? ` (${p.date})` : ""}`),
    "",
    "## Pages",
    `- [Home](${siteUrl}/)`,
    `- [Blog](${siteUrl}/blog.html)`,
    `- [Privacy Policy](${siteUrl}/privacy.html)`,
    `- [GitHub](https://github.com/zreal1)`
  ];
  fs.writeFileSync("llms.txt", lines.join("\n") + "\n", "utf8");
}

const version = Date.now();
const posts = loadPosts(version);
const projects = loadProjects();
const existing = fs.existsSync(dataPath) ? fs.readFileSync(dataPath, "utf8") : "";

let finalProjects = projects;
if (!finalProjects) {
  const m = existing.match(/projects:\s*(\[[\s\S]*?\])\s*,\s*posts:/);
  finalProjects = m ? JSON.parse(m[1]) : [];
}

const output = `window.SITE_DATA = ${JSON.stringify({ projects: finalProjects, posts }, null, 2)};\n`;
fs.writeFileSync(dataPath, output, "utf8");
bumpAssetVersions(version);
writeSitemap(posts);
writeLlmsTxt(finalProjects, posts);
