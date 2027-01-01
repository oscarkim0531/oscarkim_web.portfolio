// Run "node _build/site.cjs" from the repository root. GitHub Pages serves the output directly.
const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { categories, getVisibleProjects, projectURL, categoryURL,
  projectCardMarkup, projectDetailMarkup, twoDigits } = require("../script.js");

const domain = "https://graphic-syntax.com";
const lightbox = readFileSync("_build/lightbox.html", "utf8");
const projects = getVisibleProjects();
const selected = ["cancellation-terms", "stratum", "after-event"]
  .map(id => projects.find(project => project.id === id));
const navigation = { Home: "/", Works: "/works/", About: "/about/" };
const paths = [];
const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

function sideLink(number, label, href, count, current) {
  return `<a class="category-link${current ? " is-active" : ""}" href="${href}"${current ? ' aria-current="page"' : ""}>
    <span class="category-link__index">${twoDigits(number)}</span>
    <span class="category-link__name">${label}</span>
    <span class="category-link__count">${count}</span>
  </a>`;
}

function sidebar(page, category) {
  const about = page === "About";
  const label = about ? "Information" : "Project Index";
  const links = about
    ? ["Profile", "CV", "Contact"].map((name, i) =>
        sideLink(i + 1, name, "#" + name.toLowerCase(), "", i === 0))
    : Object.entries(categories).map(([key, entry], i) =>
        sideLink(i, entry.label, categoryURL(key), twoDigits(getVisibleProjects(key).length), category === key));

  const filter = category ? `
      <button class="filter-toggle" type="button" aria-expanded="false" aria-controls="categories">
        <span>${categories[category].label} <small>${twoDigits(getVisibleProjects(category).length)}</small></span>
        <span class="filter-action">Categories</span>
      </button>` : "";

  return `<aside class="sidebar" lang="en">
    <div class="sidebar__top">
      <p class="sidebar__label"><span>${label}</span><span>${about ? "Oscar Kim" : twoDigits(projects.length) + " Works"}</span></p>
${filter}
      <nav id="categories" class="category-list" aria-label="${label}">${links.join("\n")}</nav>
    </div>
    <div class="sidebar__footer">
      <div class="sidebar__footer-meta">
        <span>© 2027 Oscar Kim</span><span>Seoul, KR</span>
      </div>
    </div>
  </aside>`;
}

function page({ path, tab, title, description, category, content, cover }) {
  if (paths.includes(path)) throw new Error("Duplicate route " + path);
  paths.push(path);
  const directory = "." + path;
  mkdirSync(directory, { recursive: true });
  const fullTitle = escape(title + " — Graphic Syntax");
  const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${fullTitle}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${domain + path}">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:url" content="${domain + path}">
  <meta property="og:description" content="${escape(description)}">
  ${cover ? `<meta property="og:image" content="${domain + cover.src}">` : ""}
  <link rel="icon" href="/Favicon/2026_oscar.design_Profile_Light_Trans_110.png" media="(prefers-color-scheme: light)">
  <link rel="icon" href="/Favicon/2026_oscar.design_Profile_Dark_Trans_110.png" media="(prefers-color-scheme: dark)">
  <link rel="preconnect" href="https://use.typekit.net" crossorigin>
  <link rel="stylesheet" href="/style.css?v=3.4">
  <script>
    // One Adobe kit supplies both Latin families and dynamic Korean subsets.
    (function () {
      const kit = document.createElement("script");
      kit.src = "https://use.typekit.net/tvl7hkg.js";
      kit.async = true;
      kit.onload = () => window.Typekit?.load({ kitId: "tvl7hkg", async: true, scriptTimeout: 3000 });
      document.head.appendChild(kit);
    })();
  </script>${tab === "About" ? '\n  <link rel="stylesheet" href="/about/cv.css?v=3.2">' : ""}
  <script defer src="/script.js?v=3.2"></script>
</head>
<body class="${tab.toLowerCase()}">
  <a class="skip-link" href="#content">본문으로 바로가기</a>
  <header class="site-header" lang="en">
    <div class="header-inner">
      <a class="identity" href="/" aria-label="Oscar Kim — Graphic Syntax home">
        <img class="identity__mark" src="/Favicon/2026_oscar.design_Profile_Light_Trans_110.png" alt="" width="834" height="834">
        <span class="identity__name">Oscar Kim</span>
      </a>
      <nav class="global-nav" aria-label="Main">
        <span>Graphic Design &amp; Visual Studies</span>
        ${Object.entries(navigation).map(([name, href]) =>
          `<a href="${href}"${tab === name ? ' aria-current="page"' : ""}>${name}</a>`).join("\n        ")}
      </nav>
    </div>
  </header>
  <div class="portfolio-shell">
    ${sidebar(tab, category)}
    <main class="work-view" id="content" tabindex="-1">
      ${content}
    </main>
  </div>
  ${tab === "About" ? "" : lightbox}
</body>
</html>`;
  writeFileSync(directory + "index.html", html.replace(/[ \t]+$/gm, "") + "\n");
}

function grid(items) {
  return `<div class="project-grid">${items.map(projectCardMarkup).join("")}</div>`;
}

page({
  path: "/", tab: "Home", title: "Oscar Kim", cover: selected[0].cover,
  description: "서울에서 그래픽 디자인을 하는 Oscar Kim의 작업을 모은 그래픽 신택스입니다.",
  content: `<div class="masthead" lang="en">
    <h1><img src="/assets/wordmark-geometric.svg" width="1732" height="714" alt="graphic-syntax"></h1>
    <div><p>Form, Structure, and Meaning.</p><span class="micro-label">Seoul, South Korea</span></div>
  </div>
  <section aria-labelledby="selection" lang="en">
    <div class="selection-heading">
      <h2 class="micro-label" id="selection">Selected Works</h2>
      <a href="/works/">View all works ↗</a>
    </div>
    ${grid(selected)}
  </section>`
});

for (const [key, entry] of Object.entries(categories)) {
  const items = getVisibleProjects(key);
  page({
    path: categoryURL(key), tab: "Works", title: entry.label, category: key,
    description: `Oscar Kim · ${entry.label} — ${items.map(p => p.title).join(", ")}`,
    cover: items[0]?.cover,
    content: `<h1 class="sr-only" lang="en">${entry.label}</h1>${grid(items)}`
  });
}

for (const project of projects) {
  page({
    path: projectURL(project), tab: "Works", title: project.title,
    description: `${project.title} · ${project.categoryLabel} · ${project.year} — Oscar Kim`,
    cover: project.cover,
    content: `<div class="project-detail">${projectDetailMarkup(project)}</div>`
  });
}

page({
  path: "/about/", tab: "About", title: "About Oscar Kim",
  description: "Oscar Kim의 프로필, CV 및 연락처",
  content: readFileSync("_build/about.html", "utf8")
});

writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${domain + path}</loc></url>`).join("\n")}
</urlset>
`);
console.log("Built " + paths.length + " pages");
