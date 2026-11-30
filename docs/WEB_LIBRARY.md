# Online literature library

The [Attention Sink Research Library](https://zunhaisu.github.io/Awesome-Attention-Sink/) accompanies the survey. Open `docs/index.html` in a browser to preview the version in this branch.

## Collections

- **Survey appendix** reproduces Appendix A.1 of the long manuscript, with 273 papers across 303 architecture entries. A paper may appear under several architectures. D marks direct evidence and R marks related evidence.
- **Companion catalog** contains 255 papers. It starts with all 208 rows from the original Feishu export in source order, followed by 47 papers whose relevant primary-source sections were checked. Use `#catalog` to open this view directly.
- **All resources** is the broader discovery index of 2,415 records. It includes unclassified citation and keyword leads.

All three views use the original ten-column layout. Filters and table labels use the survey's formal terminology. The individual record details retain the original row, labels, publication entry, and paper link for inherited records. Selecting **Original Feishu order** displays a single row per paper. **Group by model** displays architecture groups instead.

The appendix search follow-up extends through 30 November 2026. The companion catalog's latest dated search is 24 November. The [November source review](REVIEW_20261124.md) documents the queries, reading scope, and classification decisions for that catalog update.

## Regenerate

From the repository root, refresh the appendix from a checked-out copy of the long manuscript:

```sh
python scripts/survey_appendix.py /path/to/long-manuscript <commit>
python scripts/catalog.py build
python scripts/library.py build
python scripts/build_site.py --pages-only
python scripts/build_site.py --pages-only --check
```

The site uses `web/template.html`, `web/styles.css`, and `web/app.js`, together with the versioned data files. The generated `docs/index.html` includes the interactive table and generates CSV and BibTeX exports in the browser. Record citations and linked PDFs open at their online source.

The active GitHub Pages site is published from `gh-pages`. The working branch keeps the README, source data, site generator, and its rendered preview together for review. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
