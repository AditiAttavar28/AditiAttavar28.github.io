/* Renders the whole site from the files in /content.
   You normally never need to edit this file: change the JSON instead.

   Reusable components (each is a small function returning HTML):
     aboutPhoto, logo, experienceCard,
     projectCard, projectDetail (+ detailSection), contactTile
   Project categories and types come from projects.json, so the filter
   buttons update themselves when you add a project. */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = (arr, fn) => (arr || []).map(fn).join("");
  const isDoc = (u) => /^assets\/docs\/[\w\/.-]+\.pdf$/.test(u || "");
  const docHref = (l) => isDoc(l.url) ? "viewer.html?" + new URLSearchParams({ doc: l.url, title: l.viewerTitle || l.label, back: "index.html#projects" }) : l.url;
  const safeUrl = (u) => (/^(https?:|mailto:|tel:|#|assets\/|case-studies\/|viewer\.html\?)/i.test(u || "") ? u : "#");
  const ext = (u) => (/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : "");
  const safeColor = (c, fallback) => (/^#[0-9a-f]{3,8}$/i.test(c || "") ? c : fallback);

  async function load(path) {
    const r = await fetch(path, { cache: "no-cache" });
    if (!r.ok) throw new Error("Could not load " + path);
    return r.json();
  }

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm7 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.15c0-1.23-.02-2.81-1.71-2.81-1.72 0-1.98 1.34-1.98 2.72V21H10V9.5Z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
    demo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m10 8.5 4 2.5-4 2.5v-5Z" fill="currentColor"/><path d="M8 21h8"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 16v-4M12 16V8M16 16v-6"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5v-7Z" fill="currentColor"/></svg>',
    report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3H6v18h12V7l-4-4Z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3H6v18h12V7l-4-4Z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>'
  };

  /* ---------- hero + about ---------- */
  function bindText(site) {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const v = site[el.dataset.bind];
      if (v) el.textContent = v;
    });
    const img = $("#heroImg");
    if (site.heroImage) img.src = site.heroImage;
    img.alt = site.heroImageAlt || site.name;
    $("#year").textContent = new Date().getFullYear();
  }

  /* About: a short story plus up to three photos.
     A photo with no "src" shows a labelled empty slot until it's added. */
  const CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const aboutPhoto = (ph) => `
    <figure${ph.area ? ` class="ph-${esc(ph.area)}"` : ""}>
      <div class="frame">${ph.src
        ? `<img src="${esc(safeUrl(ph.src))}" alt="${esc(ph.alt)}" loading="lazy"${ph.pos ? ` style="object-position:${esc(ph.pos)}"` : ""}>`
        : `<div class="photo-slot">${CAMERA}<span>${esc(ph.slot || "Photo")}</span></div>`}
      ${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ""}</div>
    </figure>`;

  function about(a) {
    if (a.title) $("#aboutTitle").textContent = a.title;
    $("#aboutLead").textContent = a.lead || "";
    $("#aboutText").innerHTML = list(a.paragraphs, (t) => `<p>${esc(t)}</p>`);
    $("#aboutPhotos").innerHTML = list((a.photos || []).slice(0, 6), aboutPhoto);
  }

  /* ---------- logos (image, or initials until a logo file is added) ---------- */
  const logo = (o, name) => o.logo
    ? `<div class="logo"><img src="${esc(safeUrl(o.logo))}" alt="${esc(name)} logo" loading="lazy"></div>`
    : `<div class="logo" aria-hidden="true"><span>${esc(o.short || name.slice(0, 2))}</span></div>`;

  /* ---------- experience ---------- */
  const experienceCard = (job) => `
    <article class="exp-card">
      ${logo(job, job.company)}
      <div>
        <div class="exp-head">
          <h3 class="exp-company">${esc(job.company)}</h3>
          <span class="exp-loc">${esc(job.location)}</span>
        </div>
        ${job.note ? `<p class="exp-note">${esc(job.note)}</p>` : ""}
        <ol class="roles${job.roles.length > 1 ? " multi" : ""}">
          ${list(job.roles, (r) => `
            <li class="role">
              <div class="role-head"><h4>${esc(r.title)}</h4><span class="pill">${esc(r.dates)}</span></div>
              <ul>${list(r.points, (pt) => `<li>${esc(pt)}</li>`)}</ul>
            </li>`)}
        </ol>
      </div>
    </article>`;

  /* ---------- projects ---------- */
  const COVER = "#2a2a30";
  /* Design experiment: the home page shows the compact four-across collection row.
     Add ?layout=classic to the address to see the earlier 2×2 layout for comparison. */
  const CLASSIC = new URLSearchParams(location.search).get("layout") === "classic";
  if (CLASSIC) document.documentElement.classList.add("layout-classic");
  function media(p, eager) {
    const badge = p.badge ? `<span class="badge">${esc(p.badge)}</span>` : "";
    if (p.image) return `<div class="media${p.imageFit === "cover" ? " photo" : ""}"><img src="${esc(safeUrl(p.image))}" alt="${esc(p.imageAlt || p.title)}"${eager ? "" : ' loading="lazy"'}>${badge}</div>`;
    return `<div class="media"><div class="cover" style="background:${safeColor(p.cover, COVER)}"><span>${esc(p.title)}</span></div>${badge}</div>`;
  }
  const tags = (p) => (p.tags && p.tags.length) ? `<ul class="tags" aria-label="Tools used">${list(p.tags, (t) => `<li>${esc(t)}</li>`)}</ul>` : "";
  // Group work is labelled "Group project" / "Group case study"; individual work just shows its type.
  const sentence = (t) => (t ? t.charAt(0) + t.slice(1).toLowerCase() : t);
  // "metaLabel" replaces category · type when a project needs its own description (e.g. Dyson).
  const meta = (p) => p.collection ? "Collection" : [p.metaLabel || p.category, p.metaLabel ? (p.group ? "Group project" : "") : p.type && (p.group ? "Group " + p.type.toLowerCase() : sentence(p.type)), p.year].filter(Boolean).map(esc).join(" · ");

  function iconLinks(p) {
    const out = [];
    if (p.repo) out.push(`<a href="https://github.com/${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} on GitHub" title="GitHub">${ICONS.github}</a>`);
    if (p.demo) out.push(`<a href="${esc(safeUrl(p.demo))}"${ext(p.demo)} aria-label="${esc(p.title)} live demo" title="Live demo">${ICONS.demo}</a>`);
    (p.links || []).filter((l) => l.card).forEach((l) =>
      out.push(`<a href="${esc(safeUrl(docHref(l)))}"${isDoc(l.url) ? "" : ext(l.url)} aria-label="${esc(p.title)}: ${esc(l.label)}" title="${esc(l.label)}">${ICONS[l.icon] || ICONS.doc}</a>`));
    return out.join("");
  }

  const projectCard = (p) => `
    <article class="card${p.collection ? " collection" : ""}" data-category="${esc(p.category)}" data-hub="${esc(p.hub || "")}" data-collection="${p.collection ? 1 : ""}">
      ${media(p)}
      <div class="card-body">
        <p class="meta">${meta(p)}</p>
        <h3>${esc(p.title)}</h3>
        ${p.subtitle ? `<p class="subtitle">${esc(p.subtitle)}</p>` : ""}
        <p class="hook">${esc((CLASSIC ? p.hook : p.cardHook) || p.hook || p.summary)}</p>
        ${tags(p.collection && !CLASSIC && p.cardTags ? Object.assign({}, p, { tags: p.cardTags }) : p)}
        <div class="card-foot">
          ${p.page
            ? `<a class="view" href="${esc(safeUrl(p.page))}">${esc(p.cta || "View project")}</a>`
            : `<button type="button" class="view" data-open="${esc(p.id)}" aria-haspopup="dialog">${esc(p.cta || "View project")}</button>`}
          <div class="icon-links">${iconLinks(p)}</div>
        </div>
      </div>
    </article>`;

  /* One block of the detail view. A section can have any mix of:
     title, text, points (bullets), steps (numbered),
     pairs ([{from, to}], e.g. insight → action), image + caption. */
  const detailSection = (s) => `
    <section class="d-section">
      ${s.title ? `<h4>${esc(s.title)}</h4>` : ""}
      ${s.text ? `<p>${esc(s.text)}</p>` : ""}
      ${s.points ? `<ul>${list(s.points, (x) => `<li>${esc(x)}</li>`)}</ul>` : ""}
      ${s.steps ? `<ol class="d-steps">${list(s.steps, (x) => `<li>${esc(x)}</li>`)}</ol>` : ""}
      ${s.pairs ? `<div class="pairs">${list(s.pairs, (x) => `<div class="pair"><p class="from">${esc(x.from)}</p><span class="arrow" aria-hidden="true"></span><p class="to">${esc(x.to)}</p></div>`)}</div>` : ""}
      ${s.image ? `<figure class="d-figure"><img src="${esc(safeUrl(s.image))}" alt="${esc(s.imageAlt || "")}" loading="lazy">${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ""}</figure>` : ""}
    </section>`;

  function projectDetail(p) {
    const d = p.detail || {};
    const buttons = [];
    if (p.demo) buttons.push(`<a class="btn" href="${esc(safeUrl(p.demo))}"${ext(p.demo)}>${ICONS.demo}Live demo</a>`);
    if (p.repo) buttons.push(`<a class="btn" href="https://github.com/${esc(p.repo)}" target="_blank" rel="noopener">${ICONS.github}View on GitHub</a>`);
    (p.links || []).forEach((l) => buttons.push(`<a class="btn" href="${esc(safeUrl(docHref(l)))}"${isDoc(l.url) ? "" : ext(l.url)}>${ICONS[l.icon] || ICONS.doc}${esc(l.label)}</a>`));
    const updated = p.updated ? new Date(p.updated).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "";
    return `
      <div class="detail-top"><button type="button" class="close" aria-label="Close project">×</button></div>
      <div class="detail-in">
        ${media(p, true)}
        <p class="meta">${meta(p)}</p>
        <h3 class="d-title" id="detailTitle">${esc(p.title)}</h3>
        ${d.headline ? `<p class="d-headline">${esc(d.headline)}</p>` : ""}
        ${d.team ? `<p class="d-team">${esc(d.team)}</p>` : ""}
        <p class="d-overview">${esc(d.overview || p.hook || p.summary)}</p>
        ${d.stats && d.stats.length ? `<div class="stats">${list(d.stats, (s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`)}</div>` : ""}
        ${list(d.sections, detailSection)}
        ${list(d.more, (m) => `
          <details>
            <summary>${esc(m.title)}</summary>
            ${m.text ? `<p>${esc(m.text)}</p>` : ""}
            ${m.points ? `<ul>${list(m.points, (x) => `<li>${esc(x)}</li>`)}</ul>` : ""}
          </details>`)}
        <div class="d-foot">
          ${tags(p)}
          ${buttons.length ? `<div class="d-links">${buttons.join("")}</div>` : ""}
          ${updated ? `<p class="d-updated">Repository last updated ${esc(updated)}</p>` : ""}
        </div>
      </div>`;
  }

  /* ---------- projects ----------
     The home page shows only top-level cards: collections, plus any project
     without a "hub". Projects inside a collection appear on its own page. */
  let PROJECTS = [];
  const visible = () => PROJECTS.filter((p) => p.show !== false);

  function renderProjects() {
    $("#projectGrid").classList.toggle("classic", CLASSIC);
    $("#projectGrid").innerHTML = list(visible().filter((p) => !p.hub), projectCard);
  }

  function openProject(p, opener) {
    const dlg = $("#projectDialog");
    $("#detailBody").innerHTML = projectDetail(p);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    dlg.scrollTop = 0;
    dlg._opener = opener || null;
    $(".close", dlg).focus();
  }

  function wireProjects() {
    const dlg = $("#projectDialog");
    $("#projectGrid").addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]");
      if (!b) return;
      const p = PROJECTS.find((x) => x.id === b.dataset.open);
      if (p) openProject(p, b);
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest(".close")) dlg.close();
    });
    dlg.addEventListener("close", () => { if (dlg._opener) dlg._opener.focus(); });
  }

  /* ---------- contact ---------- */
  const contactTile = (c) => `
    <a href="${esc(safeUrl(c.url))}"${ext(c.url)}>
      ${ICONS[c.icon] || ""}
      <b>${esc(c.label)}</b>
      <span>${esc(c.value)}</span>
    </a>`;

  /* ---------- nav highlight ---------- */
  function wireNav() {
    const links = [...document.querySelectorAll(".nav a")];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((l) => l.setAttribute("aria-current", l.hash === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "projects", "experience", "contact"].forEach((id) => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  /* ---------- boot ---------- */
  async function start() {
    wireNav();
    wireProjects();
    try {
      const [site, experience, projects] = await Promise.all([
        load("content/site.json"), load("content/experience.json"), load("content/projects.json")
      ]);
      bindText(site);
      about(site.about || {});
      $("#experienceList").innerHTML = list(experience, experienceCard);
      const edu = $("#heroEdu");
      if (edu) edu.innerHTML = list(site.education, (e) => `<li><b>${esc(e.degree)}</b><span>${esc(e.school)}${e.date ? ` · ${esc(e.date)}` : ""}</span></li>`);
      $("#contactList").innerHTML = list(site.contact, contactTile);

      PROJECTS = projects;
      renderProjects();
      // Links like index.html#project-social-media-campaign open that project directly
      const m = location.hash.match(/^#project-(.+)$/);
      if (m) {
        const p = PROJECTS.find((x) => x.id === m[1]);
        if (p) { $("#projects").scrollIntoView(); if (!p.page) openProject(p); }
      }

      if (window.enrichFromGitHub) {
        const richer = await window.enrichFromGitHub(projects);
        if (JSON.stringify(richer) !== JSON.stringify(PROJECTS)) { PROJECTS = richer; renderProjects(); }
      }
    } catch (err) {
      console.error(err);
      $("#main").insertAdjacentHTML("afterbegin",
        '<p class="wrap" style="padding:16px;border:1px solid #be1e6e;margin-top:16px">Content could not load. If you opened index.html straight from your computer, run a local server instead (see README).</p>');
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
