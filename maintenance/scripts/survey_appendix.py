"""Export the public long-version Appendix A.1 at a specific Git revision."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from unicodedata import normalize
from urllib.parse import urlsplit

from site_data import ROOT, load

APPENDIX = 'Attention_Sink_in_Transformers/Appendix/A_Summary_of_Surveyed_Papers.tex'
AXES = ('utilization', 'interpretation', 'mitigation', 'applications')
FINE_LABEL_PARENTS = {
    'P0 Sink Circuit': 'Outlier Circuits',
}


def source(repo, revision, path):
    return subprocess.check_output(['git', '-C', str(repo), 'show', f'{revision}:{path}'], text=True)


def plain_tex(value):
    value = re.sub(r'\\(?:texttt|textsc|textit|emph|mathrm|ensuremath|mathcal)\s*\{', '', value)
    value = re.sub(r'\\([&%#_])', r'\1', value)
    marks = {
        "'": "\u0301", "\x60": "\u0300", "^": "\u0302", "~": "\u0303",
        '"': "\u0308", "=": "\u0304", "c": "\u0327", "v": "\u030c",
        "r": "\u030a", "H": "\u030b", "u": "\u0306",
    }
    def accent(match):
        command, braced, bare = match.groups()
        letter = (braced or bare).lstrip("\\")
        return normalize('NFC', letter + marks[command])
    value = re.sub(r"\\([\x27\x60^~\x22=cvrHu])\s*(?:\{(\\[ij]|[A-Za-z])\}|(\\[ij]|[A-Za-z]))",
                   accent, value)
    value = value.replace(r'\LaTeX', 'LaTeX').replace(r'\ldots', '…').replace(r'\log', ' log')
    return ' '.join(re.sub(r'[{}$]', '', value).replace('~', ' ').split())


def closing_brace(text, offset):
    depth = 1
    for match in re.finditer(r'(?<!\\)[{}]', text[offset:]):
        depth += 1 if match[0] == '{' else -1
        if depth == 0:
            return offset + match.start()
    raise ValueError('Unclosed BibTeX group')


def bib_field(entry, name):
    start = re.search(r'(?im)^\s*'+name+r'\s*=\s*\{', entry)
    return entry[start.end():closing_brace(entry, start.end())] if start else ''


def read_appendix(appendix, bibliography, taxonomy):
    allowed = {axis: set(group['categories']) for axis, group in taxonomy['core_axes'].items()}
    allowed['applications'] = set(taxonomy['applications'])
    labels = {}
    for macro, style, label in re.findall(
        r'^\\def\\([A-Za-z]+)\{\\(UtilizeStyle|InterpretStyle|EliminateStyle|AppStyle)\{(.*)\}\}\s*$',
        appendix, re.M,
    ):
        label = re.sub(r'\\begin\{tabular\}\[c\]\{@\{\}c@\{\}\}|\\end\{tabular\}', '', label)
        label = plain_tex(label.replace(r'\\', ' '))
        axis = dict(zip(('UtilizeStyle', 'InterpretStyle', 'EliminateStyle', 'AppStyle'), AXES))[style]
        parent = label if label in allowed[axis] else FINE_LABEL_PARENTS.get(
            label, {'interpretation': 'Other Mechanistic Interpretations', 'mitigation': 'Other Mitigation Techniques'}.get(axis))
        if parent not in allowed[axis]:
            raise ValueError(f'No category for {label}')
        labels[macro] = (axis, label, parent)

    entries = {m[1]: bibliography[m.start():closing_brace(bibliography, m.end()) + 1]
               for m in re.finditer(r'(?m)^@\w+\{([^,]+),', bibliography)}
    rows, works, groups = [], {}, []
    for line in appendix.splitlines():
        group = re.search(r'\[HTML\]\{EFEFEF\}\\textbf\{([^{}]+)\}', line)
        if group:
            groups.append(group[1].strip())
        if not line.lstrip().startswith(r'\cite{'):
            continue
        paper, *cells, venue, year, link = re.split(r'(?<!\\)&', line, maxsplit=7)
        key = re.search(r'\\cite\{([^{}]+)\}', paper)[1]
        evidence = re.search(r'\\SinkEvidence\{([DR])\}', paper)
        url = re.search(r'\\href\{([^{}]+)\}', link)[1]
        if not groups or len(cells) != len(AXES) or urlsplit(url).scheme != 'https':
            raise ValueError(f'Invalid appendix row: {key}')
        tags, displayed = {}, {}
        for axis, cell in zip(AXES, cells):
            tags[axis], displayed[axis] = [], []
            for macro in re.findall(r'\\([A-Za-z]+)', cell):
                if macro in {'begin', 'end', 'None'}:
                    continue
                source_axis, label, parent = labels[macro]
                if axis != source_axis:
                    raise ValueError(f'{key}: {macro} in {axis}')
                if parent not in tags[axis]:
                    tags[axis].append(parent)
                displayed[axis].append({"label": label, "category": parent})
        entry = entries[key].strip()
        title = plain_tex(bib_field(entry, 'title'))
        year = year.strip()
        if not title or not year.isdecimal() or bib_field(entry, 'year') != year:
            raise ValueError(f'Unmatched title or year for {key}')
        authors = [plain_tex(a) for a in re.split(r'\s+and\s+', bib_field(entry, 'author')) if a.strip()]
        arxiv_ids = list(dict.fromkeys(re.findall(r'(?:arXiv:\s*|arxiv\.org/(?:abs|pdf)/)(\d{4}\.\d{4,5})', entry+' '+url, flags=re.I)))
        works.setdefault(key, {'title': title, 'authors': authors, 'arxiv': arxiv_ids,
                               'doi': bib_field(entry, 'doi'), 'bibtex': entry + '\n'})
        rows.append({'paper': key, 'architecture': groups[-1], 'labels': tags, 'display_labels': displayed,
                     'evidence': evidence[1] if evidence else '', 'venue': plain_tex(venue), 'year': year, 'url': url})
    if not rows or len(set(groups)) != len(groups):
        raise ValueError('Invalid appendix architecture groups')
    if len({(row['paper'], row['architecture']) for row in rows}) != len(rows):
        raise ValueError('Repeated paper in a single architecture group')
    return {'architectures': groups, 'papers': works, 'rows': rows}


def export(repo, revision):
    commit = subprocess.check_output(['git', '-C', str(repo), 'rev-parse', revision], text=True).strip()
    appendix = source(repo, commit, APPENDIX)
    bibliography = source(repo, commit, 'reference.bib')
    data = read_appendix(appendix, bibliography, load('data/taxonomy.json'))
    return {'revision': commit, 'appendix_sha256': hashlib.sha256(appendix.encode()).hexdigest(), **data}


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source_repo', type=Path)
    cli.add_argument('revision')
    args = cli.parse_args()
    snapshot = export(args.source_repo, args.revision)
    target = ROOT / 'data/survey-appendix.json'
    target.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n')
    print(f"{len(snapshot['papers'])} papers, {len(snapshot['rows'])} architecture rows in {target}")
