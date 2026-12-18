"""Build the official HTML Paper List from the long manuscript and original row order."""

import argparse
from base64 import b64encode
from collections import defaultdict
import json
from pathlib import Path
import re
from unicodedata import normalize
from urllib.parse import unquote

from site_data import ROOT, load

SITE_DATE='2026-12-01'
CATEGORY_DESCRIPTIONS={
 'Sink Token Preservation':'Retain sink tokens or their conditioning role during inference and compression.',
 'Attention Redistribution':'Redirect attention or associated activations in models with existing sink behavior.',
 'Learnable Prefix Tokens':'Train dedicated auxiliary tokens, including register implementations, to provide controlled sink targets.',
 'Sink Token Repurposing':'Use sink-related structure as a primitive for diagnosis, security, compression, or other tasks.',
 'Softmax Limitations and No-Op Theory':'Study normalization constraints and low-information or no-op attention updates.',
 'Outlier Circuits':'Trace computational pathways connecting extreme activations, attention routing, and residual updates.',
 'Implicit Attention Bias':'Analyze input-independent or weakly input-dependent components that bias attention matching.',
 'Geometric Anchoring':'Explain shared anchoring directions in query, key, or representation geometry.',
 'Other Mechanistic Interpretations':'Record complementary mechanisms, training dynamics, positional factors, and boundary evidence.',
 'Gated Attention Mechanisms':'Train attention gates that reduce sink-related dependence or extreme-token behavior.',
 'Modified Softmax Functions':'Change attention normalization to allow alternatives to conventional probability allocation.',
 'Learnable Attention Bias':'Learn additional attention-logit or null-attention bias terms.',
 'Pre-training Interventions':'Change pretraining objectives, optimization, or other training conditions.',
 'Other Mitigation Techniques':'Use other trained or architectural interventions, including source-supported post-training repair.'}

# Earlier paper links that are absent from the current bibliography.
LEGACY_IDENTIFIERS = {
    'url:https://openreview.net/forum?id=8o7iV9l27T': 'chen2026vocabulary',
    'url:https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/DeepSeek_V4.pdf': 'deepseekai2026deepseekv4',
    'arxiv:2510.22603': 'cappellazzo2025mitigating',
    'arxiv:2505.05892': 'lappe2025register',
    'url:https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd&from=research.latest-advancements-list': 'qwenai2026',
    'arxiv:2205.11380': 'puccetti2022outlier',
}

TABLE_HEADERS = ['Label', 'DATE', 'Paper', 'Link', 'Pub', 'Models',
                 'Utilization', 'Understanding', 'Mitigation', 'Application']


def identifiers(value):
    if not value:
        return set()
    value = value.strip()
    result = set()
    arxiv = re.search(r'(?:arxiv\.org/(?:abs|pdf)/|arxiv:)\s*(\d{4}\.\d{4,5})', value, re.I)
    if arxiv:
        result.add('arxiv:' + arxiv[1])
    doi = re.search(r'10\.\d{4,9}/[^?#\s]+', unquote(value), re.I)
    if doi:
        result.add('doi:' + doi[0].lower().rstrip('/'))
    if value.startswith(('https://', 'http://')):
        result.add('url:' + value.rstrip('/'))
    return result


def title_key(value):
    return ''.join(char for char in normalize('NFKC', value).casefold() if char.isalnum())


def source_order(snapshot, source, publications):
    works = snapshot['papers']
    links = defaultdict(set)
    titles = defaultdict(set)
    for key, paper in works.items():
        paper = {**paper, **publications.get(key, {}).get('paper', {})}
        for title in [paper['title'], *paper.get('alternate_titles', [])]:
            titles[title_key(title)].add(key)
        for identifier in identifiers(paper['doi']) | {'arxiv:' + aid for aid in paper['arxiv']}:
            links[identifier].add(key)
    for row in snapshot['rows']:
        for identifier in identifiers(row['url']):
            links[identifier].add(row['paper'])
    for identifier, key in LEGACY_IDENTIFIERS.items():
        if key in works:
            links[identifier].add(key)

    originals = {}
    for row in sorted(source['rows'], key=lambda row: row['row']):
        values = row['values']
        keys = set().union(*(links[x] for x in identifiers(values['Link'])))
        if not keys:
            keys = titles[title_key(values['Paper'])]
        if len(keys) > 1:
            raise ValueError(f"Ambiguous paper for Feishu row {row['row']}: {sorted(keys)}")
        if keys:
            originals.setdefault(next(iter(keys)), []).append(row)
    return originals


def build(output=None, check=False):
    snapshot = load('data/survey-appendix.json')
    feishu = load('data/sources/feishu-2026-10-26.json')
    taxonomy = load('data/taxonomy.json')
    notes = load('data/site/appendix-notes.json')
    source_corrections = load('data/site/paper-links.json')
    paper_links = source_corrections['links']
    publications = source_corrections['publications']
    summaries = load('data/site/paper-summaries.json')
    readme = (ROOT.parent / 'README.md').read_text()
    citation_section = re.search(r'^## (?:🌟 )?Citation[ \t]*\n(.*?)(?=^## |\Z)', readme, re.M | re.S)
    citation = re.search(r'^```bibtex\n(.*?)\n```', citation_section[1], re.M | re.S) if citation_section else None
    if citation is None:
        raise ValueError('Expected the survey BibTeX under Citation in README.md')
    assert feishu['headers'] == TABLE_HEADERS
    assert len(snapshot['papers']) == len({row['paper'] for row in snapshot['rows']})
    assert set(CATEGORY_DESCRIPTIONS) == {
        category for group in taxonomy['core_axes'].values() for category in group['categories']
    }

    originals = source_order(snapshot, feishu, publications)
    missing_summaries = snapshot['papers'].keys() - summaries.keys()
    if missing_summaries:
        raise ValueError(f"Missing paper summaries: {', '.join(sorted(missing_summaries))}")
    by_paper = defaultdict(list)
    for row in snapshot['rows']:
        key = row['paper']
        entry = {**row, **notes.get(key, {}).get(row['architecture'], {}),
                 **publications.get(key, {}).get('entry', {})}
        entry['url'] = paper_links.get(entry['url'], entry['url'])
        by_paper[key].append(entry)

    # Dictionary order records the first source row, keeping alternate versions together.
    keys = list(dict.fromkeys([*originals, *by_paper]))
    papers = [
        {
            'key': key,
            **snapshot['papers'][key],
            **publications.get(key, {}).get('paper', {}),
            'entries': by_paper[key],
            'summary': summaries[key],
        }
        for key in keys
    ]
    for paper in papers:
        # Keep the BibTeX destination and searchable IDs in sync with the title link.
        url = paper['entries'][0]['url']
        ids = re.findall(r'arxiv\.org/(?:abs|pdf)/(\d{4}\.\d{4,5})', url)
        paper['arxiv'] = list(dict.fromkeys(paper['arxiv'] + ids))
        paper['bibtex'] = re.sub(r'https://[^\s}"\\]+',
                                 lambda match: paper_links.get(match[0], match[0]), paper['bibtex'])

    if len({p['entries'][0]['url'] for p in papers}) != len(papers):
        raise ValueError('Check for duplicate studies or repeated paper links')
    if any(len({(e['url'], e['year'], e['venue']) for e in p['entries']}) != 1 for p in papers):
        raise ValueError('Publication details must agree across architectures')

    architecture_tags = [tag for entries in by_paper.values() for entry in entries
                         for tag in entry.get('architecture_tags', [])]
    web = {
        'date': SITE_DATE,
        'survey_bibtex': citation[1] + '\n',
        'table_headers': ['DATE', 'Paper', 'Pub', 'Summary', 'Architecture',
                          'Utilization', 'Interpretation', 'Mitigation', 'Application'],
        'taxonomy': {key: taxonomy[key] for key in ('core_axes', 'applications')},
        'category_descriptions': CATEGORY_DESCRIPTIONS,
        'architectures': list(dict.fromkeys([*snapshot['architectures'], *architecture_tags])),
        'papers': papers,
    }
    payload = json.dumps(web, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    rendered = (ROOT / 'web/template.html').read_text()
    def inline_image(match):
        asset = ROOT / 'web/assets' / match[1]
        return f'data:image/{asset.suffix[1:]};base64,' + b64encode(asset.read_bytes()).decode('ascii')

    rendered = re.sub(r'/\*__ASSET:([a-z0-9/-]+\.(?:png|webp))__\*/', inline_image, rendered)
    rendered = rendered.replace('/*__STYLES__*/', (ROOT / 'web/styles.css').read_text())
    rendered = rendered.replace('/*__APP__*/', (ROOT / 'web/app.js').read_text())
    rendered = rendered.replace('/*__DATA__*/', payload)
    dest = Path(output) if output else ROOT.parent / 'docs'
    files = {'index.html': rendered.encode(), '.nojekyll': b''}
    for name, content in files.items():
        target = dest / name
        if check:
            assert target.is_file() and target.read_bytes() == content, f'Regenerate {target}'
        else:
            dest.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
    print(json.dumps({
        'papers': len(papers),
        'architecture_entries': len(snapshot['rows']),
        'original_papers': len(originals),
        'matched_feishu_rows': sum(map(len, originals.values())),
        'checked': check,
    }))
    return web


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--pages-only', action='store_true', help=argparse.SUPPRESS)
    args = parser.parse_args()
    build(args.output, args.check)
