/* Renders a collection page (e.g. Marketing Analytics) from content/projects.json.
   Every project with "hub": "<this collection's id>" appears here:
   - "hubGroup": "<group id>" → a wide entry under that group's heading. Groups, their order
     and headings live in content/collections.json under this collection's id.
   - no hubGroup, but "featured" or "previews" → wide entry at the top
   - anything else → a normal card under the collection's "moreTitle"
   "hubImage" swaps the cover used on this page; "previews" shows small covers instead of one image;
   "badge" or "flag" shows as a label. Projects keep projects.json order inside each group.
   New collection: copy marketing-analytics.html, set data-hub, add an entry to collections.json. */
(function () {
  "use strict";
  const HUB = document.currentScript.dataset.hub;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = (a, f) => (a || []).map(f).join("");
  // Site PDFs open in the built-in reader (viewer.html), with a way back to this page.
  const here = "case-studies/" + (location.pathname.split("/").pop() || "");
  const isDoc = (u) => /^assets\/docs\/[\w\/.-]+\.pdf$/.test(u || "");
  const viewer = (l) => "../viewer.html?" + new URLSearchParams({ doc: l.url, title: l.viewerTitle || l.label, back: here });
  const up = (u) => (/^(assets|case-studies)\//.test(u || "") ? "../" + u : (/^https?:/.test(u || "") ? u : "#"));
  const ext = (u) => (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "");
  const meta = (p) => [p.metaLabel || p.category, p.group ? (p.metaLabel ? "Group project" : "Group " + String(p.type || "project").toLowerCase()) : (p.metaLabel ? "" : p.type), p.year].filter(Boolean).map(esc).join(" · ");
  const tags = (p) => p.tags && p.tags.length ? `<ul class="tags">${list(p.tags, (t) => `<li>${esc(t)}</li>`)}</ul>` : "";
  const open = (p) => p.page ? up(p.page) : "../index.html#project-" + encodeURIComponent(p.id);

  function actions(p) {
    const out = [`<a class="btn primary" href="${esc(open(p))}">${esc(p.cta || "View project")}</a>`];
    if (p.repo) out.push(`<a class="btn" href="https://github.com/${esc(p.repo)}" target="_blank" rel="noopener">View on GitHub</a>`);
    if (p.demo) out.push(`<a class="btn" href="${esc(p.demo)}"${ext(p.demo)}>Live demo</a>`);
    (p.links || []).forEach((l) => out.push(isDoc(l.url) ? `<a class="btn" href="${esc(viewer(l))}">${esc(l.label)}</a>` : `<a class="btn" href="${esc(up(l.url))}"${ext(l.url)}>${esc(l.label)}</a>`));
    return out.join("");
  }

  const wide = (p) => `
    <article class="hub-item${p.featured ? " flagship" : ""}${p.theme ? " theme-" + esc(p.theme) : ""}">
      ${p.previews
        ? `<div class="hub-previews">${list(p.previews, (v) => `<figure><img src="${esc(up(v.image))}" alt="" loading="lazy"><figcaption>${esc(v.label)} <span>· ${esc(v.note)}</span></figcaption></figure>`)}</div>`
        : `<figure class="hub-media"><img src="${esc(up(p.hubImage || p.image))}" alt="${esc(p.hubImageAlt || p.imageAlt || "")}"></figure>`}
      <div class="hub-body">
        ${p.flag || p.badge ? `<span class="hub-flag">${esc(p.flag || p.badge)}</span>` : ""}
        <p class="meta">${meta(p)}</p>
        <h2>${esc(p.title)}</h2>
        ${p.subtitle ? `<p class="subtitle">${esc(p.subtitle)}</p>` : ""}
        <p class="hook">${esc(p.hook)}</p>
        ${tags(p)}
        <div class="hub-actions">${actions(p)}</div>
      </div>
    </article>`;

  const card = (p) => `
    <article class="card${p.theme ? " theme-" + esc(p.theme) : ""}">
      <div class="media${p.imageFit === "cover" ? " photo" : ""}">${p.image ? `<img src="${esc(up(p.image))}" alt="${esc(p.imageAlt || "")}" loading="lazy">` : ""}${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
      <div class="card-body">
        <p class="meta">${meta(p)}</p>
        <h3>${esc(p.title)}</h3>
        ${p.subtitle ? `<p class="subtitle">${esc(p.subtitle)}</p>` : ""}
        <p class="hook">${esc(p.hook)}</p>
        ${tags(p)}
        <div class="card-foot"><a class="view" href="${esc(open(p))}">${esc(p.cta || "View project")}</a></div>
      </div>
    </article>`;

  Promise.all([
    fetch("../content/projects.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("../content/collections.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]).then(([all, collections]) => {
    const cfg = collections[HUB] || {};
    const groups = cfg.groups || [];
    const ids = groups.map((g) => g.id);
    const items = all.filter((p) => p.hub === HUB && p.show !== false);
    const grouped = items.filter((p) => ids.includes(p.hubGroup));
    const loose = items.filter((p) => !ids.includes(p.hubGroup));
    const big = loose.filter((p) => p.featured || p.previews);
    const rest = loose.filter((p) => !(p.featured || p.previews));
    const section = (g) => {
      const its = grouped.filter((p) => p.hubGroup === g.id);
      return its.length ? `<section class="hub-group" aria-labelledby="g-${esc(g.id)}"><div class="hub-group-head"><h2 id="g-${esc(g.id)}">${esc(g.title)}</h2>${g.note ? `<p>${esc(g.note)}</p>` : ""}</div>${list(its, wide)}</section>` : "";
    };
    $("#hubList").innerHTML = list(big, wide) + groups.map(section).join("");
    $("#hubMore").innerHTML = rest.length ? `<h2 class="section-title" style="font-size:26px;margin-top:48px">${esc(cfg.moreTitle || "More projects")}</h2><div class="project-grid">${list(rest, card)}</div>` : "";
    $("#year").textContent = new Date().getFullYear();
  }).catch(() => {
    $("#hubList").innerHTML = '<p>Projects could not load. If you opened this file directly, run a local server (see README).</p>';
  });
})();
