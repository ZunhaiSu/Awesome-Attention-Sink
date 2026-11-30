"""Generate the English GitHub Pages library from the authoritative catalog."""
import argparse,csv,io,json,re
from pathlib import Path
from catalog import ROOT,AXES,load,review_batches
from library import merged,stats

SITE_DATE='2026-11-30'
EDITION_CUTOFF='2026-11-30'
AXIS_DESCRIPTIONS={
 'utilization':'Use sink-associated computation by managing existing positions or learning dedicated tokens.',
 'interpretation':'Explain emergence, function, and architectural variation.',
 'mitigation':'Change training or attention design to reduce dependence on sinks.'}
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
DISCOVERY_LABELS={
 'prior_classified_catalog':'Previous classified catalog', 'source_reviewed_catalog':'Source-reviewed catalog',
 'seed_citation_index':'Indexed citation to StreamingLLM', 'seed_title_fulltext_index':'Indexed full-text seed-title match',
 'citation_in_primary_reference_list':'StreamingLLM citation checked in the bibliography',
 'attention_concentration_keywords':'Attention-concentration keyword retrieval',
 'prior_sink_keyword_discovery':'Earlier attention-sink keyword retrieval', 'prior_related_discovery':'Earlier related-work retrieval',
 'november_sink_keywords':'Recent attention-sink keyword retrieval', 'november_related_keywords':'Recent related-work keyword retrieval',
 'november_concentration_keywords':'Recent concentration / gated-attention retrieval'}

def bib_escape(value):
 return str(value).replace('\\','\\textbackslash{}').replace('{','\\{').replace('}','\\}').replace('%','\\%').replace('&','\\&').replace('_','\\_').replace('#','\\#')

def make_bib(p,metadata):
 aid=p['identifiers'].get('arxiv');key='as_'+(aid.replace('.','_') if aid else p['id'][3:].replace('-','_'))
 fields={'title':'{'+bib_escape(p['title'])+'}'}
 authors=metadata.get('bibtex_authors') or ' and '.join(p.get('authors',[]))
 if authors:fields['author']=authors if metadata.get('bibtex_authors') else bib_escape(authors)
 fields['year']=(metadata.get('published') or p['date'])[:4]
 fields['url']=p['links']['paper']
 if aid:fields.update(eprint=aid,archivePrefix='arXiv')
 if p['identifiers'].get('doi') and not p['identifiers']['doi'].startswith('10.48550/arXiv.'):fields['doi']=p['identifiers']['doi']
 fields['note']='Bibliographic metadata; publication status and reading basis are recorded separately in the library'
 return '@misc{'+key+',\n'+',\n'.join('  '+k+' = {'+v+'}' for k,v in fields.items())+'\n}\n'

def scope_html(summary,search_date,snapshot):
 reviewed=sum(p['verification']['classification']=='source_sections_checked' for p in load('data/papers.json'))
 contexts=summary['scope_decision_counts'].get('reviewed_context',0)
 return f'''<p>This library accompanies the survey's original taxonomy. It contains <strong>{summary['classified_catalog_records']:,} classified records</strong> and <strong>{summary['library_records']:,} total resources</strong>. The broader collection includes citation-linked and concentration-related leads whose relevance may still need review.</p>
<h3>Survey appendix</h3><p>The default table contains all {len(snapshot['rows']):,} architecture entries for {len(snapshot['papers']):,} works in the long-version Appendix A.1. Venue, year, and tags follow the manuscript. D marks direct evidence and R marks related evidence. A dash means unassigned.</p>
<h3>Original paper-list structure</h3><p>The ten columns follow the original Feishu paper list. The Companion catalog starts in source order, with reviewed additions after the 208 inherited rows. Paper details retain the source labels alongside the survey's canonical terminology. The original New label records the spreadsheet's update history.</p>
<h3>What the companion-library labels mean</h3><ul><li><strong>Inherited classification:</strong> 208 records migrated from the original table. Their method and venue labels were preserved and have not been independently reassessed.</li><li><strong>Source sections checked:</strong> {reviewed} additions have named primary-source passages, a classification rationale, and limitations. This is AI-assisted editorial reading, not independent experimental replication or a claim to have read every appendix.</li><li><strong>Reviewed context:</strong> {contexts} studies have key-section readings but do not receive forced sink-method labels.</li><li><strong>Reference list checked:</strong> the cited seed was found in the bibliography; the paper's method has not thereby been verified.</li><li><strong>Metadata only:</strong> indexed or retrieved bibliographic information, without substantive source review.</li></ul>
<h3>Search coverage</h3><p>The November edition accepts papers dated on or before <strong>{EDITION_CUTOFF}</strong>. The current search snapshot was taken on <strong>{search_date}</strong>. Later November records can be added to this edition. Index lag, vocabulary, unavailable sources, and unresolved publication versions can produce omissions.</p>
<p>A full-text title match is a discovery signal, not a confirmed citation. A citation is not proof of direct attention-sink research. Attention concentration, diagonal self-preference, outliers, register tokens, and spectral collapse are distinguished in the source notes.</p>
<h3>Classification and versions</h3><p>The three research dimensions, fourteen method categories, and nine application names retain the survey's wording. Labels can overlap. Filters use OR within a dimension and AND across dimensions. A missing label means unassigned, not a negative finding.</p>
<p>Publication labels inherited from the original list are shown as imported claims. An author's acceptance announcement is kept separate from an independently checked proceedings record. Metadata refreshes do not change the version or conclusions of a recorded source reading.</p>
<h3>Paper links and citations</h3><p>Each record links to its online paper source. Where a direct PDF link is available, it opens from the source website. BibTeX entries provide bibliographic information, and the record details document venue verification.</p>
<p>Saved reading lists are stored in this browser when storage is available. They are not submitted to a server. CSV exports contain the currently filtered records.</p>
<h3>Reproducible updates</h3><p>The appendix table and its citation export come from the same long-version snapshot. The page was prepared on {SITE_DATE}; literature coverage and per-paper reading dates are separate. The original manuscripts are not changed by library updates.</p>'''

def edition_csv(path, eligible_ids):
 source = path.read_bytes()
 reader = csv.DictReader(io.StringIO(source.decode('utf-8-sig'), newline=''))
 rows = list(reader)
 included = [row for row in rows if row['ID'] in eligible_ids]
 if len(included) == len(rows):
  return source
 buffer = io.StringIO(newline='')
 writer = csv.DictWriter(buffer, fieldnames=reader.fieldnames)
 writer.writeheader()
 writer.writerows(included)
 return buffer.getvalue().encode('utf-8-sig')


def build(output=None,check=False,pages_only=False):
 rows=[p for p in merged() if p['date']<=EDITION_CUTOFF];summary=stats(rows)
 eligible_ids={p['id'] for p in rows}
 core={p['id']:p for p in load('data/papers.json') if p['id'] in eligible_ids}
 taxonomy=load('data/taxonomy.json');batches=review_batches()
 snapshot=load('data/survey-appendix.json')
 feishu=load('data/sources/feishu-2026-10-26.json')
 assert feishu['headers']==['Label','DATE','Paper','Link','Pub','Models','Utilization','Understanding','Mitigation','Application']
 inherited_rows={r['row']:r['values'] for r in feishu['rows']}
 appendix_notes=load('data/site/appendix-notes.json')
 english_titles=load('data/site/english-titles.json')
 meta_path=ROOT/'data/site/metadata.json';metadata=load(str(meta_path.relative_to(ROOT)))['records'] if meta_path.exists() else {}
 sources={p['catalog_id']:p for b in batches for p in b['included']}
 contexts={p['arxiv_id']:p for b in batches for p in b['excluded'] if p['decision']=='context_only' and p['basis']=='key_sections_of_full_text'}
 pdfs=load('data/site/fulltext-status.json')['records']
 corrections=load('data/site/source-links.json')
 records=[]
 for p in rows:
  cp=core.get(p['id']);m=metadata.get(p['id'],{});ev=sources.get(p['id'],{});cx=contexts.get(p['identifiers'].get('arxiv'),{})
  authors=m.get('authors') or p.get('authors',[])
  aid=p['identifiers'].get('arxiv');version=cp.get('provenance',{}).get('source_version','') if cp else ''
  venue=cp['publication']['label'] if cp else ('arXiv preprint' if aid else 'Indexed bibliographic record')
  if venue.casefold()=='arxiv':venue='arXiv preprint'
  inherited=p['classification_status']=='legacy_imported'
  if inherited:venue_basis='Imported venue label; not independently reverified.';venue_short='Imported venue label'
  elif cp:venue_basis='arXiv metadata checked; author-supplied venue announcements are not independently verified.';venue_short='Preprint record'
  else:venue_basis='Index or repository metadata; publication status not independently verified.';venue_short='Metadata record'
  classification_label={'legacy_imported':'Inherited from the original survey table; not reassessed','source_sections_checked':'Named primary-source sections checked; editorial classification','unassigned':'No formal taxonomy assignment'}[p['classification_status']]
  pdf=pdfs.get(p['id'],{})
  corrected=corrections.get(p['id'],{})
  if corrected.get('publication_record_checked'):
   venue_basis='Official ACL Anthology proceedings record checked '+corrected['checked_on']+'. The method classification remains inherited.'
   venue_short='Proceedings record checked'
  pdf_url='https://arxiv.org/pdf/'+aid+version if aid else ''
  if p['links']['paper'].lower().endswith('.pdf'):pdf_url=p['links']['paper']
  if 'openreview.net/forum?' in p['links']['paper']:pdf_url=p['links']['paper'].replace('/forum?','/pdf?')
  if pdf.get('status')=='downloaded':pdf_url=pdf['source_url']
  elif pdf.get('status')=='not_downloaded':pdf_url=''
  pdf_note=''
  if pdf.get('status')=='downloaded':
   pdf_note=f"Public PDF link checked {pdf['checked_on']} ({pdf['pages']} pages). Version: {pdf['requested_version']}."
  elif pdf:
   pdf_note=f"A direct PDF link could not be verified on {pdf['checked_on']}. See the paper source for access options."
  display=english_titles.get(p['id'],{})
  r={'id':p['id'],'title':display.get('display_title',p['title']),'authors':authors,'date':p['date'],
   'classified':bool(cp),'classification':p['classification'],'classification_basis':p['classification_status'],
   'classification_basis_label':classification_label,'scope_decision':p['scope_decision'],'reading_status':p['reading_status'],
   'venue':venue,'venue_basis':venue_basis,'venue_short_basis':venue_short,
   'author_venue_note':cp.get('publication',{}).get('authors_publication_note','') if cp else '',
   'paper_url':corrected.get('paper_url',p['links']['paper']),'pdf_url':pdf_url,'pdf_note':pdf_note,
   'overview':m.get('abstract_excerpt',''),'overview_source':'Excerpt from the arXiv abstract; bibliographic metadata refreshed '+m.get('checked_on',SITE_DATE)+'.' if m.get('abstract_excerpt') else '',
   'finding':ev.get('finding',cx.get('finding','')),'rationale':ev.get('rationale',cx.get('reason','')),
   'limits':ev.get('limits',cx.get('limits','')),'sections':ev.get('sections',cx.get('sections','')),
   'mechanisms':ev.get('fine_grained',[]),'review_url':p.get('review_url',''),'checked_version':version or cx.get('source',{}).get('version',''),
   'latest_metadata_version':m.get('version',''),'metadata_title':corrected.get('verified_title',m.get('title','')),
   'metadata_source':{'arxiv_api_metadata':'arXiv API metadata','arxiv_abstract_page':'Official arXiv paper record','original_survey_bibliography':'Original survey bibliography'}.get(m.get('source_kind'),'Available bibliographic index metadata'),
   'source_date_basis':p['date_basis'],'identity_note':' '.join(filter(None,[p.get('identifier_note',''),display.get('note',''),corrected.get('note','')])),
   'source_row':cp['provenance']['row'] if inherited else None,
   'source_tags':inherited_rows[cp['provenance']['row']] if inherited else None,
   'discovery_labels':[DISCOVERY_LABELS.get(x,x.replace('_',' ')) for x in p['evidence']]}
  bib_p={**p,'title':corrected.get('verified_title',p['title']),'authors':authors,'links':{**p['links'],'paper':r['paper_url']},'identifiers':{**p['identifiers'],**({'doi':corrected['verified_doi']} if corrected.get('verified_doi') else {})}};r['bibtex']=make_bib(bib_p,m);records.append(r)
 search_dates=[load(str(path.relative_to(ROOT)))['as_of'] for path in (ROOT/'data/library').glob('update-*.json')]
 search_date=max(search_dates+['2026-10-28'])
 web={'site_as_of':SITE_DATE,'snapshot':snapshot,'appendix_notes':appendix_notes,'table_headers':feishu['headers'],'search_as_of':search_date,'edition_cutoff':EDITION_CUTOFF,'taxonomy':taxonomy,
  'axis_descriptions':AXIS_DESCRIPTIONS,'category_descriptions':CATEGORY_DESCRIPTIONS,
  'stats':{'catalog':len(core),'reviewed':sum(p['verification']['classification']=='source_sections_checked' for p in core.values()),'inherited':sum(p['verification']['classification']=='legacy_imported' for p in core.values())},
  'scope_html':scope_html(summary,search_date,snapshot),'records':records}
 assert sum(len(v['categories']) for v in taxonomy['core_axes'].values())==14
 assert len({p['id'] for p in records})==len(records)
 assert len([p for p in records if p['classified']])==len(core)
 assert {p['source_row'] for p in records if p['source_row'] is not None}==inherited_rows.keys()
 assert set(CATEGORY_DESCRIPTIONS)=={v for group in taxonomy['core_axes'].values() for v in group['categories']}
 assert not any(re.search(r'[\u3400-\u9fff]',p['title']+p['finding']+p['rationale']) for p in records),'Non-English title or note requires explicit display handling.'
 json_text=json.dumps(web,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 template=(ROOT/'web/template.html').read_text()
 rendered=template.replace('/*__STYLES__*/',(ROOT/'web/styles.css').read_text()).replace('/*__APP__*/',(ROOT/'web/app.js').read_text()).replace('/*__DATA__*/',json_text)
 dest=Path(output) if output else ROOT/'docs'
 files={'index.html':rendered.encode(),'.nojekyll':b'',
  'downloads/attention-sink.bib':('\n'.join(p['bibtex'] for p in records if p['classified'])).encode(),
  'downloads/library.json':(json.dumps(web,ensure_ascii=False,indent=2)+'\n').encode(),
  'downloads/catalog.csv':edition_csv(ROOT/'exports/papers.csv',eligible_ids),
  'downloads/resources.csv':edition_csv(ROOT/'exports/library.csv',eligible_ids)}
 if pages_only:
  files={name: files[name] for name in ('index.html','.nojekyll')}
 if check:
  for name,content in files.items():assert (dest/name).exists() and (dest/name).read_bytes()==content, f'Regenerate {dest/name}'
 else:
  for name,content in files.items():p=dest/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(content)
 print(json.dumps({'output':str(dest),'catalog':len(core),'resources':len(records),'reviewed':web['stats']['reviewed'],'search_as_of':search_date,'checked':check}))
 return web

if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path);parser.add_argument('--check',action='store_true');parser.add_argument('--pages-only',action='store_true');args=parser.parse_args()
 build(args.output,args.check,args.pages_only)
