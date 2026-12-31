const { projects, posts } = window.SITE_DATA;
const root = document.documentElement;
const THEME_KEY = "taim_theme";

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
}

function shareUrl(url, title, btn) {
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => {});
  } else {
    navigator.clipboard.writeText(url).then(() => {
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = prev; }, 1500);
    });
  }
}

function renderProjects(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const cards = projects.map((p) => `
    <div class="card">
      <div>
        <div class="card-top"><span class="subdomain">${esc(p.subdomain)}</span></div>
        <h3 style="margin-top: 14px;">${esc(p.name)}</h3>
        <p>${esc(p.description)}</p>
      </div>
      <div class="card-bottom">
        <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="card-actions">
          <a class="btn btn-sm" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(p.name)}" title="Visit ${esc(p.name)}">Visit</a>
          ${p.github ? `<a class="btn btn-sm" href="${esc(safeUrl(p.github))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.name)} on GitHub" title="${esc(p.name)} GitHub repository">GitHub</a>` : ""}
          <button class="btn btn-sm share-btn" type="button" data-url="${esc(safeUrl(p.url))}" data-title="${esc(p.name)}" aria-label="Share ${esc(p.name)}" title="Share ${esc(p.name)}">Share</button>
        </div>
      </div>
    </div>`).join("");
  el.innerHTML = cards;
  el.querySelectorAll(".share-btn").forEach((btn) => {
    btn.addEventListener("click", () => shareUrl(btn.getAttribute("data-url"), btn.getAttribute("data-title"), btn));
  });
}

function renderPosts(id, list) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = list.length
    ? list.map((p) => {
      const postHref = `blog/${encodeURIComponent(p.slug)}/`;
      const fullUrl = new URL(postHref, location.href).href;
      return `
      <div class="post-item">
        <a href="${esc(postHref)}" style="text-decoration: none; color: inherit; flex: 1;">
          <div class="post-item-title">${esc(p.title)}</div>
          ${p.excerpt ? `<div class="post-item-excerpt">${esc(p.excerpt)}</div>` : ""}
        </a>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div class="post-meta">${esc(p.date)}</div>
          <button class="btn btn-sm share-post" type="button" data-url="${esc(fullUrl)}" data-title="${esc(p.title)}" aria-label="Share ${esc(p.title)}" title="Share ${esc(p.title)}">Share</button>
        </div>
      </div>`;
    }).join("")
    : `<p style="color: var(--text-muted);">No posts yet.</p>`;

  el.querySelectorAll(".share-post").forEach((btn) => {
    btn.addEventListener("click", () => shareUrl(btn.getAttribute("data-url"), btn.getAttribute("data-title"), btn));
  });
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function safeUrl(u) {
  const s = String(u || "").trim();
  return /^(https?:\/\/|\/|#|\.)/i.test(s) ? s : "#";
}

function parseMarkdown(md) {
  let meta = {};
  let body = md;
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (match) {
    match[1].split(/\r?\n/).forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > -1) {
        meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
    });
    body = match[2];
  }
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) =>
      `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${text}</a>`
    );
  const lines = body.split(/\r?\n/);
  let html = "";
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) { html += "</ul>"; inList = false; }
      continue;
    }
    if (line.startsWith("## ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h2>${inline(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<h1>${inline(line.slice(2))}</h1>`;
    } else if (line.startsWith("- ")) {
      if (!inList) { html += "<ul>"; inList = true; }
      html += `<li>${inline(line.slice(2))}</li>`;
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p>${inline(line)}</p>`;
    }
  }
  if (inList) html += "</ul>";
  return { meta, html };
}

async function initPost() {
  const el = document.getElementById("post-article");
  if (!el) return;
  const existingShare = document.getElementById("post-share-btn");
  if (existingShare) {
    const h1 = el.querySelector("h1");
    const title = h1 ? h1.textContent : document.title;
    existingShare.addEventListener("click", () => shareUrl(location.href, title, existingShare));
    return;
  }
  const slug = el.getAttribute("data-slug") || new URLSearchParams(location.search).get("slug");
  const backHref = el.getAttribute("data-slug") ? "../../blog.html" : "blog.html";
  const mdPath = el.getAttribute("data-slug") ? `../${encodeURIComponent(slug)}.md` : `blog/${encodeURIComponent(slug)}.md`;

  let title = "";
  let date = "";
  let content = "";

  try {
    const res = await fetch(mdPath);
    if (res.ok) {
      const text = await res.text();
      const parsed = parseMarkdown(text);
      title = parsed.meta.title || slug;
      date = parsed.meta.date || "";
      content = parsed.html;
    }
  } catch {}

  if (!content) {
    const post = posts.find((p) => p.slug === slug) || posts[0];
    if (!post) {
      el.innerHTML = `<p style="color: var(--text-muted);">Post not found.</p>`;
      return;
    }
    title = post.title;
    date = post.date;
    content = post.content || `<p>${esc(post.excerpt)}</p>`;
  }

  document.title = `${title} — taim.lol`;
  el.innerHTML = `
    <div style="margin-bottom: 16px;">
      <a href="${esc(backHref)}" style="color: var(--text-muted); text-decoration: none; font-size: 0.9rem;">&larr; Back to Blog</a>
    </div>
    <h1 style="margin-bottom: 8px;">${esc(title)}</h1>
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px; color: var(--text-muted); font-size: 0.9rem;">
      <span>${esc(date)}</span>
      <button id="post-share-btn" class="btn btn-sm" type="button">Share</button>
    </div>
    <div class="post-content">${content}</div>
  `;
  const shareBtn = document.getElementById("post-share-btn");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => shareUrl(location.href, title, shareBtn));
  }
}

function initBlog() {
  if (!document.getElementById("blog-list")) return;
  const search = document.getElementById("blog-search");
  const update = () => {
    const q = (search ? search.value : "").trim().toLowerCase();
    renderPosts("blog-list", posts.filter((p) =>
      !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
    ));
  };
  if (search) search.addEventListener("input", update);
  update();
}

const ANALYTICS_URL = "/_a/hit";

function sendHit() {
  fetch(`${ANALYTICS_URL}?p=${encodeURIComponent(location.pathname)}`, {
    method: "POST",
    credentials: "omit"
  }).catch(() => {});
}

function initNavActive() {
  const links = Array.from(document.querySelectorAll(".nav-links a"));
  if (!links.length) return;
  const setActiveByHash = () => {
    const hash = location.hash;
    if (hash && ["#about", "#projects", "#contact"].includes(hash)) {
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === hash));
    }
  };
  links.forEach((a) => {
    a.addEventListener("click", () => {
      links.forEach((l) => l.classList.remove("active"));
      a.classList.add("active");
    });
  });
  window.addEventListener("hashchange", setActiveByHash);
  setActiveByHash();
}

document.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(saved === "light" || saved === "dark" ? saved : (prefersDark ? "dark" : "light"));

  const btn = document.getElementById("theme-toggle");
  if (btn) btn.addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

  renderProjects("projects-grid");
  initBlog();
  initPost();
  initNavActive();
  sendHit();
});
