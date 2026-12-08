# Quantum Notes

A fast, dependency-free research website for sharing quantum research with the public. Dark
physics-lab aesthetic, plain HTML/CSS/JS, and ready to deploy on GitHub Pages.

**Live site (after enabling Pages):** https://joeynor.github.io/QuantumResearch/

> **Important:** the bibliography and notes are built from the public papers in
> `publications.html`. Before publishing, check the About-page role and affiliation,
> and verify that the paper summaries still match the current versions of the sources.

---

## What is included

- **Homepage** — animated orbital hero (canvas, respects `prefers-reduced-motion`), research
  themes, featured notes, and a method section.
- **Research** — six themes with open questions and cross-links to notes.
- **Field notes** — instant client-side search and topic filtering.
- **Five synthesis notes** — built from the shared bibliography: power grids, quantum finance,
  oil-palm imaging, agriculture/agri-food, and self-stabilization. Each has a reading-progress
  bar, table of contents, tables, linked sources, and a print stylesheet.
- **Publications** — 31 verified papers and reports across power systems, quantum finance,
  agriculture/agri-food, and self-stabilizing quantum algorithms, with topic + year filters and
  copy-to-clipboard BibTeX.
- **Providers** — a filterable market directory of commercial quantum computing, cloud access,
  security, and networking providers, reviewed December 2026.
- **About + contact** — placeholder biography, FAQ, and email copy button.
- **Extras** — custom 404, SVG favicon, social preview image, sitemap, robots.txt, `.nojekyll`,
  complete Open Graph/Twitter metadata, skip links, keyboard-friendly navigation, and
  reduced-motion support.

No build step, no package manager, no analytics, no cookies.

---

## Preview locally

Run a small static server from the repository root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Using a server (rather than opening the HTML file directly)
matches GitHub Pages behaviour for relative paths.

---

## Deploy to GitHub Pages

The repository is already configured with the remote
`git@github.com:joeynor/QuantumResearch.git`, and the default branch is `main`.

1. Commit and push the site:

   ```bash
   git config user.name "Rizal"
   git config user.email "rizalmohdnor@iium.edu.my"
   git add .
   git commit -m "Build quantum research website"
   git push -u origin main
   ```

   Git identity is not currently configured in this repository, so set it (or your preferred
   name and email) before committing.

2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then **Save**.
5. Wait a minute or two. The site appears at:
   **https://joeynor.github.io/QuantumResearch/**

Notes:

- On the free plan, the repository must be **public** for Pages to serve it.
- `.nojekyll` is included so GitHub serves the files as-is (no Jekyll processing).
- No GitHub Actions workflow is required for branch-based deployment.
- GitHub does not accept SHA-256 repositories. This repository was reinitialized with
  `git init --object-format=sha1 -b main`. If you recreate it with a future Git defaulting to
  SHA-256, pass `--object-format=sha1` explicitly.

### Using a custom domain

1. Add a `CNAME` file containing your domain (for example `notes.example.com`).
2. Configure the DNS records GitHub documents for Pages.
3. Enable **Enforce HTTPS** in Settings → Pages.
4. Update the canonical/Open Graph URLs in the HTML files.
5. Update the absolute paths in `404.html` and `sitemap.xml` (they currently assume the
   `/QuantumResearch/` project path).

---

## Update the content

Use this checklist before going live:

| File | What to change |
| --- | --- |
| `index.html` | Hero copy, stats, “currently exploring” card, featured notes. |
| `about.html` | Name, role, biography, contact email, and GitHub link. |
| `notes.html` | Card titles, descriptions, dates, reading times, `data-tags`, `data-search`. |
| `notes/*.html` | Article text, dates, author, “further reading”, canonical URLs. |
| `publications.html` | Paper titles, authors, venues, years, summaries, real BibTeX and DOIs. |
| `providers.html` | Provider names, categories, descriptions, links, and the “last reviewed” date. |
| `research.html` | Theme descriptions, open questions, related links. |
| `sitemap.xml` | URLs and `lastmod` dates. |
| Every page | Copyright line in the footer. |

Before publishing, check the About page for current role and affiliation, and add a license.
The bibliography links to external DOI/arXiv records; re-check them if a paper is updated.

### Add a new field note

1. Copy `notes/quantum-power-grids.html` to `notes/your-note.html`.
2. Update the `<title>`, meta description, canonical URL, article header, table of contents,
   body, and footer.
3. Add a card to `notes.html`:

   ```html
   <a class="card note-card" href="notes/your-note.html"
      data-note data-tags="hardware photonics"
      data-search="keywords that should match search queries">
     ...
   </a>
   ```

   Keep `data-tags` aligned with the filter buttons (space-separated, lowercase) and
   `data-search` filled with useful keywords.
4. Optionally add the note to the “Recent field notes” section on `index.html`.
5. Add the URL to `sitemap.xml`.

Remember: files inside `notes/` must link to root pages with `../` (for example
`../research.html`, `../css/styles.css`, `../js/main.js`).

---

## Project structure

```text
.
├── index.html                 # Homepage
├── research.html              # Research themes
├── notes.html                 # Filterable note index
├── publications.html          # Cross-domain bibliography + BibTeX
├── providers.html             # Commercial provider directory
├── about.html                 # About + contact
├── 404.html                   # Self-contained custom 404
├── notes/
│   ├── quantum-power-grids.html
│   ├── quantum-finance.html
│   ├── oil-palm-quantum-imaging.html
│   ├── quantum-agriculture.html
│   └── quantum-self-stabilization.html
├── css/styles.css             # Design system and all styling
├── js/main.js                 # Nav, canvas, filters, search, copy, progress
├── assets/
│   ├── favicon.svg
│   ├── avatar.jpg             # GitHub profile photo
│   ├── og-image.png           # 1200×630 social preview
│   └── fonts/                 # Self-hosted Inter + Space Grotesk (OFL 1.1)
├── sitemap.xml
├── robots.txt
├── .nojekyll
└── README.md
```

---

## Customising

Design tokens live at the top of `css/styles.css` under `:root` — colours, gradients, spacing,
radii, fonts, and the container width. Change those first; most of the site follows.

- **Accent colours:** `--cyan`, `--violet`, `--grad`.
- **Fonts:** Space Grotesk (display) and Inter (body), self-hosted as variable WOFF2 files in
  `assets/fonts/`. Both are licensed under the SIL Open Font License 1.1. Swap the files and update
  the `@font-face` rules in `css/styles.css` if you prefer different typefaces.
- **Hero animation:** the orbital canvas is in `js/main.js`. It pauses when offscreen or when the
  tab is hidden, caps device pixel ratio at 2, and is disabled for reduced motion.
- **Copy:** the tone is deliberately plain and technically careful. Keep that if you extend it.

---

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus styles, and `aria-current` navigation.
- Mobile menu closes on link click and `Escape`; body scroll is locked while open.
- Animations are disabled for `prefers-reduced-motion`.
- Filters and search update an `aria-live` result count.
- No JavaScript is required to read the content or navigate between pages.
- Zero third-party requests: fonts, styles, scripts, and images are all served locally.

---

## License

No license is included by default. Before publishing, add a `LICENSE` file that matches your
intent — for example MIT for the code and CC BY 4.0 for the written notes — and mention it in the
footer. The notes and bibliography should be attributed to their original authors when you quote
or reuse them.
