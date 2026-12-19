/* GitHub integration
   For every project in content/projects.json that has a "repo" field
   ("owner/name"), this fetches public details from the GitHub API and
   fills in ONLY what you left empty:
     - hook     <- repo description (the card's short description)
     - demo     <- repo "Website" (homepage) field
     - updated  <- last push date (shown in the project's detail view)
   It also adds the repo's languages to the tags if you set
   "repoLanguages": true on that project.
   Anything you write in projects.json always wins. If GitHub can't be
   reached, the site simply shows your own content. */
(function () {
  const CACHE_KEY = "gh-cache-v1";
  const MAX_AGE = 12 * 60 * 60 * 1000; // 12 hours

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch (e) { return {}; }
  }
  function writeCache(c) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)); } catch (e) { /* storage off: fine */ }
  }

  async function getJSON(url) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    try {
      const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  async function repoInfo(repo, cache) {
    const hit = cache[repo];
    if (hit && Date.now() - hit.at < MAX_AGE) return hit.data;
    const [meta, langs] = await Promise.all([
      getJSON("https://api.github.com/repos/" + repo),
      getJSON("https://api.github.com/repos/" + repo + "/languages").catch(() => ({}))
    ]);
    const data = {
      description: meta.description || "",
      homepage: meta.homepage || "",
      pushed: meta.pushed_at || "",
      languages: Object.keys(langs || {})
    };
    cache[repo] = { at: Date.now(), data };
    return data;
  }

  /* Returns a new array of projects with GitHub details merged in. */
  window.enrichFromGitHub = async function (projects) {
    const cache = readCache();
    const out = await Promise.all(projects.map(async (p) => {
      if (!p.repo) return p;
      try {
        const g = await repoInfo(p.repo, cache);
        const q = Object.assign({}, p);
        if (!q.hook && !q.summary && g.description) q.hook = g.description;
        if (!q.demo && g.homepage) q.demo = g.homepage;
        if (g.pushed) q.updated = g.pushed;
        if (q.repoLanguages && g.languages.length) {
          const have = new Set((q.tags || []).map((t) => t.toLowerCase()));
          q.tags = (q.tags || []).concat(g.languages.filter((l) => !have.has(l.toLowerCase())));
        }
        return q;
      } catch (e) {
        return p; // offline, rate-limited or blocked: keep manual content
      }
    }));
    writeCache(cache);
    return out;
  };
})();
