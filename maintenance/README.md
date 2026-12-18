# Paper List maintenance

The [online Paper List](https://zunhaisu.github.io/Awesome-Attention-Sink/) tracks the survey and incorporates publication and classification corrections. Each study appears once. The original list keeps its order, with new papers following in appendix order. The original spreadsheet snapshot in `data/sources/` preserves that ordering.

## Update the list

From the repository root, export the index from a local survey checkout. The exporter reads the structured table and category definitions in `literature_records/` alongside `reference.bib`. It also supports the original long-form Appendix A.1.

```sh
python3 maintenance/scripts/survey_appendix.py /path/to/survey HEAD
```

These paths are relative to `maintenance/`.

- Add a short, source-based summary for each new paper in `data/site/paper-summaries.json`. Use `data/site/paper-links.json` for verified links, publication details and alternate titles. Record architecture-specific evidence in `data/site/appendix-notes.json`.
- Use the category names in `data/taxonomy.json`. Keep preprints and published versions of the same study under one entry.
- Update `SITE_DATE` in `scripts/build_site.py` to the literature cutoff. Update the count and citation in the [project README](../README.md) as needed. The site takes its survey BibTeX from that README.

```sh
python3 maintenance/scripts/build_site.py
python3 maintenance/scripts/build_site.py --check
```

Open `docs/index.html` in a browser to preview the list. CI checks that the generated page matches its inputs. When publishing, copy the generated `index.html` and `.nojekyll` to the root of the `gh-pages` branch.

If paper coverage or publication years change, run `python3 maintenance/scripts/plot_research_trends.py` with Matplotlib installed and update the figure’s alternative text in the README.

## Corrections and earlier records

To suggest a paper or a correction, email [Zunhai Su](mailto:zunhai.su@connect.hku.hk) with a stable source link and the relevant finding, section, or figure.

Earlier search results, screening decisions, source reviews, and exports are preserved in the [pre-cleanup repository snapshot](https://github.com/ZunhaiSu/Awesome-Attention-Sink/tree/8a641d5d124d406f3f236a9b95523c8bee8e88e0/maintenance).
