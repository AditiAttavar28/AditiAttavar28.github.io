# Aditi Attavar: portfolio

My personal site, live at **https://aditiattavar28.github.io**.

It's plain HTML, CSS and JavaScript, with no frameworks and nothing to install. Everything you read on the page comes from three JSON files in `content/`. To update the site, you edit those files and push to GitHub, and the site redeploys automatically.

## Folder structure

```
├── index.html                 Page skeleton (rarely needs editing)
├── content/
│   ├── site.json              Name, tagline, hero statement, education (shown in the hero), About Me, contact
│   ├── collections.json       Group headings for each collection page
│   ├── experience.json        Jobs, newest first
│   └── projects.json          Projects, in display order
├── assets/
│   ├── css/style.css          All styling; colours and fonts are at the top
│   ├── js/main.js             Builds the page from the JSON
│   ├── js/github.js           Pulls extra project details from GitHub
│   └── img/                   Hero photo, about/ photos, logos/, projects/ images
├── scripts/
│   ├── add-project.mjs        Adds a GitHub repo as a draft project
│   └── check-content.mjs      Checks the JSON for mistakes
├── .cursor/rules/             Rules that keep Cursor's AI edits on-design
└── .github/workflows/         Runs the content check on every push
```

## Common updates

### Add a project

**From a GitHub repo (fastest):**

```bash
node scripts/add-project.mjs AditiAttavar28/Your-Repo-Name
```

This adds a hidden draft at the bottom of `content/projects.json`, prefilled with the repo's description, languages and topics. Open that file, then:

1. Set `category` (`Product`, `Marketing` or `Data Analytics`) and `type` (`Project` or `Case Study`).
2. Write the `hook`: one or two short sentences that open with the question or the surprising finding.
3. Fill in the `detail` sections (see below) and tidy the `tags`.
4. Add an image, or leave `cover` as a colour.
5. Change `"show": false` to `"show": true`, and move the entry to where it should appear.

**By hand:** copy an existing project block and change it.

Card fields:

| Field | What it does |
|---|---|
| `id` | Unique short name, e.g. `"la-permits"` |
| `show` | `true` shows it, `false` hides it. Use this to choose which repos appear |
| `category` | `Product`, `Marketing Analytics` or `Data Analytics`. Creates the filter buttons |
| `type` | `Project`, `Case Study`, `Research collection` or `Collection`. Shown in the card's grey meta line |
| `subtitle` | Optional line under the title (pink) |
| `metaLabel` | Optional custom meta line, e.g. `"Consumer Insights · Mixed-Methods Research"` |
| `collection` / `hub` | A project with `"collection": true` is a collection card (e.g. Marketing Analytics). Projects with `"hub": "marketing-analytics"` live inside it: hidden from the All view, shown directly when that category's filter is picked, and listed on the collection page |
| `featured`, `flag`, `previews` | Inside a collection page: `featured` makes a wide flagship entry with a `flag` label; `previews` (`[{image, label, note}]`) shows small covers for a research collection |
| `group` | `true` for collaborative work. The card then says "Group project" or "Group case study"; individual work needs no label |
| `title`, `year`, `badge` | `badge` is an award or placement, shown on the image |
| `hook` | The 1–2 sentence description on the card |
| `tags` | Tools used in this project; these replace a Skills section |
| `image`, `imageAlt` | Card picture in `assets/img/projects/` and its description |
| `cover` | Background colour when there's no image, e.g. `"#285D34"` |
| `repo` | `"owner/name"`. Adds the GitHub icon and pulls details from GitHub |
| `demo` | Live demo link. Left empty, it's filled from the repo's Website field |
| `links` | Extra buttons, e.g. `[{ "label": "View report", "url": "https://...", "icon": "report", "card": true }]`. `icon` can be `report`, `video`, `dashboard` or `doc`; `card: true` also shows the icon on the card |
| `page` | Optional. A dedicated case-study page (e.g. `"case-studies/dyson-airwrap.html"`); the card button opens it instead of the pop-up |
| `imageFit` | `"cover"` makes a photograph fill the card; charts are shown whole by default |
| `cta` | Button text on the card. Defaults to "View project"; case studies use "View case study" |

The detail view (`"detail"`) opens when someone clicks **View project**:

| Field | What it does |
|---|---|
| `headline` | One line on why the project matters |
| `team` | Group work only: your part, e.g. `"I led the modeling."` |
| `overview` | Two or three sentences of context |
| `stats` | Key numbers: `[{ "value": "177,704", "label": "permits analyzed" }]` |
| `sections` | The story. Each section can have `title` plus any of `text`, `points` (bullets), `steps` (numbered, for real sequences), `pairs` (`[{ "from": "insight", "to": "action" }]`) and `image` + `imageAlt` + `caption` |
| `more` | Extra detail behind an expandable "+" (e.g. model metrics, caveats) |

Projects don't need a GitHub repo: a case study can link to a report, a video or a dashboard instead. Pick the sections that suit the project. A product case might use "The problem / What we built / The product decision"; an analysis might use "The question / Approach / What I found" plus a chart.

### Add a marketing analytics project

Give it `"category": "Marketing Analytics"` and `"hub": "marketing-analytics"`. Add `"hubGroup"` to place it under a heading on the collection page; the groups and their order are defined in `content/collections.json` (Marketing Analytics currently has "Research and analysis": Apple, Why People Buy What They Buy, Dyson; and "Strategy and case competitions": the social media competition and DITCH IT). Inside a group, entries follow `projects.json` order. Competition entries keep their award `badge`, which shows on the card and on the collection page. It then appears on `case-studies/marketing-analytics.html` (rendered by `assets/js/hub.js`) and under the Marketing Analytics filter, without adding another card to the All view.

### Dedicated case-study pages

`case-studies/dyson-airwrap.html` is a hand-written story page that uses `assets/css/case-study.css`. To make another one, copy that file, swap the text, images (`assets/img/case-studies/<name>/`) and numbers, and set `"page"` on the project. The reusable blocks (big numbers, three-step method, quotes, bar charts, comparison bars, two-card experiment, persona, insight → action pairs) are listed at the top of `case-study.css`. Reports and other downloads go in `assets/docs/`.

### Add a project image

Put card images in `assets/img/projects/` and detail charts in `assets/img/projects/details/` (.jpg or .png, ideally under 300 KB and about 1400 px wide). Always add alt text.

### Add or edit a job

In `content/experience.json`, copy a company block. Newest company first, and within a company newest role first. A company with several roles (see Hewlett Packard Enterprise) shows them as a progression line.

### Add logos

Save square logos (PNG or SVG, roughly 200×200) in `assets/img/logos/`, then set the `logo` field, e.g. `"logo": "assets/img/logos/hpe.png"`, on the company in `experience.json`. Logos sit in a white 96×64 box and keep their proportions. Until a logo is added, the `short` initials are shown instead.

### Edit About Me

`content/site.json` → `about` holds a `lead` line (in pink), a few short `paragraphs`, and up to three `photos`. Keep it short: about 150–200 words in total.

To add a photo, save it in `assets/img/about/` and fill in its entry:

```json
{ "src": "assets/img/about/trek.jpg", "alt": "Me at Saurkundi Pass with friends", "caption": "Saurkundi Pass, 12,900 ft, at 16", "slot": "Saurkundi Pass trek" }
```

The first photo is shown tall, the other two stacked beside it. Portrait photos work best for the first slot. While `src` is empty, a labelled placeholder shows what belongs there.

### Change colours or fonts

All colours live in the PALETTE block at the bottom of `assets/css/style.css`. The site currently uses black and magenta. To switch back to the original cream, pink and sage, add `<link rel="stylesheet" href="assets/css/palette-cream.css">` after the main stylesheet in `index.html` (and `../assets/css/palette-cream.css` in `case-studies/*.html`).

## Preview on your computer

The page loads its content with `fetch`, so opening `index.html` by double-clicking won't work. Run a tiny local server from the project folder instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. In Cursor you can also use the "Live Preview" or "Live Server" extension.

## Check your edits

```bash
node scripts/check-content.mjs
```

This catches missing commas, duplicate ids, missing images and similar mistakes. It also runs automatically on GitHub after each push. A red X on the commit means something needs fixing.

## Deploy

GitHub Pages serves this repo directly:

1. Go to the repo's **Settings → Pages** on GitHub.
2. Under "Build and deployment", set **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)**.
3. Save. Every push to `main` now updates the live site within a minute or two.

## Working with Cursor

Open the folder in Cursor. The rules in `.cursor/rules/` load automatically and tell the AI:

- the design system (black and magenta palette tokens, Poppins, the framed photos, equal-size project cards)
- that content lives in the JSON files, not the HTML
- not to invent facts, metrics or skills

Prompts that work well:

- "Add my repo AditiAttavar28/X as a Data Analytics project. Read its README and write the hook and detail sections."
- "Add my new job at Y to experience.json with these bullets: ..."
- "Make the project images load faster" (it will stay within the design rules)

## How the GitHub integration works

For projects with a `repo`, `assets/js/github.js` asks the public GitHub API for the repo's description, website, last update and languages. It caches the answer in the visitor's browser for 12 hours. It only fills fields you left empty (description → card hook, Website → live demo), and if GitHub can't be reached the page still shows your content. Only repos you list in `projects.json` with `"show": true` appear, so new repos never show up by surprise.


## Adding a new collection

1. Add a project with `"collection": true`, a `page` (e.g. `case-studies/data-analytics.html`) and a cover image. It becomes the single card in the All view.
2. Copy `case-studies/marketing-analytics.html`, change the heading text and set `data-hub` on the `hub.js` script tag to the new collection's id.
3. Add an entry for that id to `content/collections.json` with its `groups` (id, title, note) and a `moreTitle`.
4. Give each member project `"hub": "<collection id>"` and a `"hubGroup"`. Members are hidden in the All view and shown under their category filter.

Current collections (the home page shows only these four cards, in a 2×2 grid; there are no category filters): `marketing-analytics` (Marketing Analytics), `data-analytics` (Business Intelligence & Data Analytics: Insurance, TuneWorks, LA permits, CO₂ vs GDP, each with a page generated from its `detail` content), `ai-product` (AI Product, category Product: StockBridge and Clarity, each with its own page) and `digital-platforms` (Business Models for Digital Platforms, category Product: the three-case page `platform-studies.html` and the flagship `spotify-backstage.html`; its page also has a static "What carried through" section).

Page order on the home page: Hero (with education) → About → Projects → Experience → Contact. There is no separate Education section and no GPA.


The home page lists only projects without a `hub` (in practice, the collection cards). `category` is still stored on each project for labels and future use, but nothing filters on it.


## Reading documents on the site

Reports, memos and decks live in `assets/docs/` and open in `viewer.html`, a built-in reader that draws each page with PDF.js (hosted in `assets/vendor/pdfjs/`, loaded only on that page). It has no download or print controls and a "Back to project" link.

- In `projects.json`, a link whose `url` is a PDF in `assets/docs/` opens in the viewer automatically. Add `"viewerTitle"` for the reader's heading. Use labels like "View Report", "View Analysis", "View Memo" or "View Presentation".
- In a case-study page, link to `../viewer.html?doc=assets/docs/<file>.pdf&title=<title>&back=case-studies/<this page>.html`.
- The viewer only opens PDFs under `assets/docs/` and only links back within the site. Determined visitors can still save a public PDF; the viewer just doesn't invite it.
