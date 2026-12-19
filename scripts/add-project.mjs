#!/usr/bin/env node
/*
  Add a GitHub repo to your portfolio as a draft project.

  Usage (from the project folder):
    node scripts/add-project.mjs AditiAttavar28/My-New-Repo

  It reads the repo's description, languages and topics from GitHub and
  appends a new entry to content/projects.json with "show": false, so
  nothing appears on the live site until you've reviewed it.
  Then open content/projects.json, set the category and type, write the
  hook and detail sections, check the tags, and set "show": true.

  Needs Node 18+ (no packages to install).
*/
import { readFile, writeFile } from "node:fs/promises";

const repo = process.argv[2];
if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
  console.error("Give the repo as owner/name, e.g. AditiAttavar28/My-New-Repo");
  process.exit(1);
}

const file = new URL("../content/projects.json", import.meta.url);
const projects = JSON.parse(await readFile(file, "utf8"));

if (projects.some((p) => (p.repo || "").toLowerCase() === repo.toLowerCase())) {
  console.error(`${repo} is already in content/projects.json`);
  process.exit(1);
}

const gh = async (path) => {
  const r = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-add-project" }
  });
  if (!r.ok) throw new Error(`GitHub said ${r.status} for ${repo}${path}`);
  return r.json();
};

const meta = await gh("");
const langs = Object.keys(await gh("/languages").catch(() => ({})));
const topics = (meta.topics || []).map((t) => t.replace(/-/g, " "));

const id = meta.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const title = meta.name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();

const entry = {
  id,
  show: false,
  title,
  category: "",          // Product, Marketing or Data Analytics
  type: "Project",       // Project or Case Study
  year: (meta.created_at || "").slice(0, 4),
  hook: meta.description || "",
  tags: [...new Set([...langs, ...topics])],
  cover: "#285D34",
  repo,
  demo: meta.homepage || "",
  links: [],
  detail: {
    headline: "",
    team: "",
    overview: "",
    stats: [],
    sections: [
      { title: "The question", text: "" },
      { title: "Approach", points: [] },
      { title: "What I found", points: [] }
    ],
    more: []
  }
};

projects.push(entry);
await writeFile(file, JSON.stringify(projects, null, 2) + "\n");
console.log(`Added "${title}" as a hidden draft. Edit it in content/projects.json, then set "show": true.`);
