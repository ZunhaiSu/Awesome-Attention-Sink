# Official Paper List

The [online Paper List](https://zunhaisu.github.io/Awesome-Attention-Sink/) accompanies the survey. Open `docs/index.html` in a browser to preview this branch's version.

## Coverage and order

The table lists the 280 papers in the long manuscript's Appendix A.1, one row per paper. Paper details retain the classification, source, and evidence for each applicable architecture. D indicates direct evidence and R indicates related evidence. An unassigned mark means the manuscript does not assign an evidence status.

Paper titles link to their sources. The expandable Summary column appears between Pub and Architecture. The first 207 papers follow the order of the 208 original rows. One preprint and its published version share a paper entry. The 73 remaining papers follow in Appendix A.1 order. Filters preserve the order of matching papers and apply the selected conditions to the same architecture entry.

Search by title, author, or mechanism, or use the category checkboxes. Expand **Other subtypes** to select a named subtype individually. The **More filters** section shows architecture and application checkboxes by default. Selections within a group match any selected option. Selections across groups must match the same architecture entry.

The **Looped Transformers** filter includes LT2, Blayney et al., and SMELT. LT2 also appears under its original model groups, where the full-attention evidence and hybrid linear-attention comparisons have separate notes.

Pages show 50 papers by default, with options for 25 or 100. Each row has a star for saving a paper to the browser's reading list. Open the details to see the authors, evidence notes, and BibTeX for a paper. Use **View papers** next to the title-area search to jump to the results and **Copy BibTeX** immediately below it to cite the survey. The CSV export includes a Link field with the source URL. The full appendix is available as BibTeX.

## Regenerate

From the repository root, refresh the appendix from a checked-out copy of the long manuscript:

```sh
python maintenance/scripts/survey_appendix.py /path/to/long-manuscript <commit>
python maintenance/scripts/build_site.py
python maintenance/scripts/build_site.py --check
```

The build uses the appendix snapshot, original paper-list export, per-paper summaries in `maintenance/data/site/paper-summaries.json`, and the template in `maintenance/web/`. Add a summary for each new paper. Record verified source and publication corrections in `maintenance/data/site/paper-links.json`. The dated searches and earlier catalog exports are available in `maintenance/`.

The site's survey BibTeX comes from the Citation section of `README.md`. After refreshing the appendix or correcting publication years, run `python maintenance/scripts/plot_research_trends.py` with Matplotlib installed to regenerate the README figure and check its alt text. The plot uses the publication year shown in the Paper List. The bar chart gives the number of papers in each period, and the lines show cumulative counts. A paper can count toward multiple research objectives and counts once in the overall total.

The footer uses the [MapMyVisitors widget for the Paper List](https://mapmyvisitors.com/web/1c9s7). The image loads on page visits to record activity, and the footer links to the provider's privacy notice.

GitHub Pages currently publishes from `gh-pages`. The draft on the working branch can be reviewed separately from the online deployment.
