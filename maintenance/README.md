# Paper List maintenance

The [online Paper List](https://zunhaisu.github.io/Awesome-Attention-Sink/) follows Appendix A.1 of the long survey. Each study appears once. The original list keeps its order, with new papers following in appendix order. The original spreadsheet snapshot in `data/sources/` preserves that ordering.

## Update the list

From the repository root, export Appendix A.1 from a local checkout of the long manuscript. Use the manuscript commit you want to publish.

```sh
python3 maintenance/scripts/survey_appendix.py /path/to/long-manuscript HEAD
```

These paths are relative to `maintenance/`.

- Add a short, source-based summary for each new paper in `data/site/paper-summaries.json`. Use `data/site/paper-links.json` for verified link and publication corrections and `data/site/appendix-notes.json` for architecture-specific evidence notes.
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
