#!/usr/bin/env node
/* Checks the files in /content for mistakes that would break the site.
   Run it yourself any time:  node scripts/check-content.mjs  */
import { readFile, access } from "node:fs/promises";

const root = new URL("../", import.meta.url);
// Add a new category or type here first if you ever need one.
const CATEGORIES = ["Product", "Marketing Analytics", "Data Analytics"];
const TYPES = ["Project", "Case Study", "Collection", "Research collection"];
const problems = [];

async function load(name) {
  try {
    return JSON.parse(await readFile(new URL(`content/${name}`, root), "utf8"));
  } catch (e) {
    problems.push(`content/${name}: ${e.message}`);
    return null;
  }
}
const exists = (p) => access(new URL(p, root)).then(() => true, () => false);

const site = await load("site.json");
const experience = await load("experience.json");
const projects = await load("projects.json");
let collections = {};
try { collections = JSON.parse(await readFile(new URL("../content/collections.json", import.meta.url), "utf8")); } catch { /* optional */ }

if (site && !site.name) problems.push("site.json: \"name\" is missing");

if (experience) {
  if (!Array.isArray(experience)) problems.push("experience.json must be a list [ ... ]");
  else experience.forEach((j, i) => {
    if (!j.company) problems.push(`experience.json item ${i + 1}: missing "company"`);
    if (!Array.isArray(j.roles) || !j.roles.length) problems.push(`experience.json "${j.company}": needs at least one role`);
  });
}

if (projects) {
  if (!Array.isArray(projects)) problems.push("projects.json must be a list [ ... ]");
  else {
    const ids = new Set();
    for (const [i, p] of projects.entries()) {
      const where = `projects.json "${p.title || "item " + (i + 1)}"`;
      if (!p.id) problems.push(`${where}: missing "id"`);
      else if (ids.has(p.id)) problems.push(`${where}: id "${p.id}" is used twice`);
      ids.add(p.id);
      if (!p.title) problems.push(`${where}: missing "title"`);
      if (p.tags && !Array.isArray(p.tags)) problems.push(`${where}: "tags" must be a list`);
      if (p.image && !(await exists(p.image))) problems.push(`${where}: image not found at ${p.image}`);
      if (p.hubImage && !(await exists(p.hubImage))) problems.push(`${where}: hubImage not found at ${p.hubImage}`);
      if (p.show !== false) {
        if (!CATEGORIES.includes(p.category)) problems.push(`${where}: "category" should be one of ${CATEGORIES.join(", ")}`);
        if (p.type && !TYPES.includes(p.type)) problems.push(`${where}: "type" should be one of ${TYPES.join(", ")}`);
        if (!p.hook) problems.push(`${where}: add a short "hook" for the card`);
        if (p.page && !(await exists(p.page))) problems.push(`${where}: case study page not found at ${p.page}`);
        for (const l of p.links || []) if (/^assets\//.test(l.url) && !(await exists(l.url))) problems.push(`${where}: file not found at ${l.url}`);
      }
      if (p.hub && !projects.some((h) => h.id === p.hub && h.collection)) problems.push(`${where}: "hub" must be the id of a project with "collection": true`);
      if (p.hubGroup) {
        const groups = ((collections[p.hub] || {}).groups || []).map((g) => g.id);
        if (!p.hub) problems.push(`${where}: "hubGroup" needs a "hub"`);
        else if (!groups.includes(p.hubGroup)) problems.push(`${where}: hubGroup "${p.hubGroup}" isn't defined for "${p.hub}" in content/collections.json`);
      }
      for (const s of p.detail?.sections || []) {
        if (s.image && !(await exists(s.image))) problems.push(`${where}: detail image not found at ${s.image}`);
      }
    }
  }
}

for (const ph of site?.about?.photos || []) {
  if (ph.src && !(await exists(ph.src))) problems.push(`site.json: About photo not found at ${ph.src}`);
  if (ph.src && !ph.alt) problems.push(`site.json: add "alt" text for ${ph.src}`);
}
for (const o of [...(site?.education || []), ...(Array.isArray(experience) ? experience : [])]) {
  if (o.logo && !(await exists(o.logo))) problems.push(`logo not found at ${o.logo}`);
}

if (problems.length) {
  console.error("Found problems:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("Content looks good.");
