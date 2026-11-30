"""Plot cumulative paper and category counts for the README."""

from collections import Counter, defaultdict
from datetime import date

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator
from matplotlib.transforms import blended_transform_factory

from build_site import SITE_DATE
from site_data import ROOT, load


def main():
    snapshot = load('data/survey-appendix.json')
    axes = load('data/taxonomy.json')['core_axes']
    publication_updates = load('data/site/paper-links.json')['publications']
    cutoff = date.fromisoformat(SITE_DATE)

    paper_years = {}
    paper_axes = defaultdict(set)
    for row in snapshot['rows']:
        key = row['paper']
        publication = publication_updates.get(key, {}).get('entry', {})
        year = int(publication.get('year', row['year']))
        if paper_years.setdefault(key, year) != year:
            raise ValueError(f'Conflicting publication years for {key}')
        paper_axes[key].update(axis for axis in axes if row['labels'][axis])
    if paper_years.keys() != snapshot['papers'].keys() or max(paper_years.values()) > cutoff.year:
        raise ValueError('Expected one publication year per paper within the snapshot cutoff')

    earliest_year = min(paper_years.values())
    first_year = max(earliest_year, 2022)
    years = list(range(first_year, cutoff.year + 1))
    totals_by_year = Counter(paper_years.values())
    counts_by_axis = {
        axis: Counter(year for key, year in paper_years.items() if axis in paper_axes[key])
        for axis in axes
    }
    ink = '#202F45'
    muted = '#4C586B'
    paper = '#FCFAF7'
    rule = '#DEDAD5'
    display_font = ['Iowan Old Style', 'Georgia', 'DejaVu Serif']
    text_font = ['Helvetica Neue', 'Arial', 'DejaVu Sans']
    number_font = ['Arial', 'DejaVu Sans']
    series = [
        ('All papers', totals_by_year, ink, '-', 'o'),
        (axes['utilization']['name'], counts_by_axis['utilization'], '#A63450', (0, (6, 2)), 'o'),
        (axes['interpretation']['name'], counts_by_axis['interpretation'], '#126C63', '-.', '^'),
        (axes['mitigation']['name'], counts_by_axis['mitigation'], '#6447A0', ':', '*'),
    ]
    year_labels = [str(year) for year in years]
    if first_year > earliest_year:
        year_labels[0] = f'{earliest_year}–{first_year}'

    fig = plt.figure(figsize=(9.4, 3.8), facecolor=paper)
    fig.text(.063, .875, 'Attention sink literature over time',
             color=ink, fontfamily=display_font, fontsize=23)
    ax = fig.add_axes([.063, .145, .665, .616], facecolor=paper)

    total = [sum(n for year, n in totals_by_year.items() if year <= shown) for shown in years]
    ax.fill_between(years, total, color='#ECE8F2', alpha=.72, linewidth=0, zorder=1)
    ax.vlines(years[-1], 0, total[-1], color='#AFA4BE', linewidth=1, zorder=2)
    endpoint_counts = blended_transform_factory(fig.transFigure, ax.transData)
    for row, (name, counts, color, line, marker) in enumerate(series):
        cumulative = [sum(n for year, n in counts.items() if year <= shown) for shown in years]
        is_total = row == 0
        ax.plot(years, cumulative, color=color, linestyle=line, marker=marker,
                linewidth=2.4 if is_total else 1.8, markersize=11 if marker == '*' else 6.8,
                markerfacecolor=paper if is_total else color, markeredgecolor=ink if is_total else paper,
                markeredgewidth=1.3 if is_total else .6, zorder=4 if is_total else 3)
        ax.annotate(name, (years[-1], cumulative[-1]), xytext=(9, 0), textcoords='offset points',
                    color=color, fontfamily=text_font, fontsize=10.4, va='center', annotation_clip=False)
        ax.text(.967, cumulative[-1], f'{cumulative[-1]:,}', transform=endpoint_counts,
                color=color, fontfamily=number_font, fontsize=13.5 if is_total else 11.3,
                ha='right', va='center', weight='bold')

    for year, count in zip(years[-3:-1], total[-3:-1]):
        ax.annotate(f'{count:,}', (year, count), xytext=(-6, 8), textcoords='offset points',
                    ha='center', va='bottom', color=ink, fontfamily=number_font, fontsize=11, weight='bold')

    ax.text(0, 1.047, 'Cumulative papers', transform=ax.transAxes, fontfamily=text_font,
            fontsize=10.6, color=muted)
    ax.set_xticks(years, year_labels)
    ax.set_xlim(years[0] - .15, years[-1] + .16)
    ax.set_ylim(-12, total[-1] * 1.1)
    ax.yaxis.set_major_locator(MaxNLocator(nbins=4, steps=[1, 2, 2.5, 5, 10], integer=True))
    ax.set_axisbelow(True)
    ax.grid(axis='y', color=rule, linewidth=.65)
    ax.spines[:].set_visible(False)
    ax.tick_params(axis='both', colors=muted, labelsize=10.3, length=0, pad=6)
    plt.setp(ax.get_xticklabels() + ax.get_yticklabels(), fontfamily=text_font)
    ax.get_xticklabels()[-1].set(color=ink, fontfamily=number_font, weight='bold')

    annual = [total[0], *(end - start for start, end in zip(total[:-1], total[1:]))]
    inset = fig.add_axes([.11, .458, .301, .232], facecolor=paper)
    inset.text(0, 1.04, 'Papers by publication period', transform=inset.transAxes,
               fontfamily=text_font, fontsize=10.4, color=ink)
    inset.bar(years, annual, width=.55, color=['#C7C9D8'] * (len(years) - 1) + [ink], zorder=2)
    inset.set_xlim(years[0] - .52, years[-1] + .52)
    inset.set_ylim(0, 165 if max(annual) < 150 else max(annual) * 1.15)
    inset.axhline(0, color=rule, linewidth=.65)
    inset.set_yticks([])
    inset.set_xticks(years, year_labels)
    inset.spines[:].set_visible(False)
    inset.tick_params(axis='x', colors=muted, labelsize=8.5, length=0, pad=4)
    plt.setp(inset.get_xticklabels(), fontfamily=text_font)
    for year, count in zip(years, annual):
        inset.annotate(f'{count:,}', (year, count), xytext=(0, 3), textcoords='offset points',
                       ha='center', va='bottom', color=ink, fontfamily=number_font,
                       fontsize=9.8, weight='bold' if year == years[-1] else 'normal')

    target = ROOT.parent / 'Figures' / 'num_research.png'
    fig.savefig(target, dpi=180)
    plt.close(fig)
    print(f'{len(paper_years)} distinct papers. ' + ', '.join(
        f'{name}: {sum(counts.values())}' for name, counts, *_ in series[1:]
    ))


if __name__ == '__main__':
    main()
