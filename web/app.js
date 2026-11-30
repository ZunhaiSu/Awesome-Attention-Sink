'use strict';
(() => {
  const data = JSON.parse(document.getElementById('library-data').textContent);
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const formatNumber = value => Number(value).toLocaleString('en-US');
  const date = value => value.length === 4 ? value : value.length === 7
    ? new Date(value + '-01T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'})
    : new Date(value + 'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const axes = ['utilization','interpretation','mitigation'];
  const architectureOrder = data.snapshot.architectures;
  const architectureAliases = {
    'DLM (Diffusion language model)': 'Diffusion Language Models',
    'Hybrid/ Linear Attention': 'Linear Attention and Hybrid Linear Attention Models',
    'VLA (Vision-Language-Action)': 'Vision-Language-Action Models',
    'Autoregressive Video Diffusion Model': 'Autoregressive Video Diffusion Models',
    'Omni-modal LLMs': 'Omni-modal Large Language Models'
  };
  for (const paper of data.records) {
    paper.classification.architectures = paper.classification.architectures.map(name => architectureAliases[name] || name);
  }
  const appendixRows = data.snapshot.rows.map(row => {
    const work = data.snapshot.papers[row.paper];
    const note = data.appendix_notes[row.paper]?.[row.architecture] || {};
    return {
      id: `appendix-${row.paper}-${architectureOrder.indexOf(row.architecture)+1}`, paper_key: row.paper,
      title: work.title, authors: work.authors.filter(author => author !== 'others'), date: row.year,
      classified: true, classification_basis: 'survey_appendix', classification_basis_label: 'Long-version Appendix A.1',
      classification: {...row.labels, architectures: [row.architecture]}, display_labels: row.display_labels,
      evidence: row.evidence, venue: row.venue, venue_basis: 'Venue as listed in Appendix A.1',
      venue_short_basis: 'Survey appendix', source_date_basis: 'Publication year as listed in Appendix A.1',
      paper_url: row.url, pdf_url: row.url.includes('arxiv.org/abs/') ? row.url.replace('/abs/', '/pdf/') : '',
      discovery_labels: [], mechanisms: [], bibtex: work.bibtex, ...note
    };
  });
  const byId = new Map([...appendixRows,...data.records].map(p => [p.id,p]));
  const searchText = new Map([...byId.values()].map(p => [p.id,normalize([p.id,p.paper_url,p.title,...p.authors,p.venue,p.overview,
    p.finding,p.rationale,p.limits,p.sections,...p.mechanisms,...Object.values(p.classification).flat(),...p.discovery_labels,
    ...Object.values(p.display_labels || {}).flat().map(tag=>tag.label), ...Object.values(p.source_tags || {})].join(' '))]));
  const paperCount = rows => new Set(rows.map(p => p.paper_key || p.id)).size;
  const collection = () => scope === 'snapshot' ? appendixRows : data.records.filter(p => scope === 'all' || p.classified);
  const selected = Object.fromEntries(axes.map(a => [a,new Set()]));
  let scope = 'snapshot', page = 1, results = [], citationId = '', timer;
  const pageSize = 20;
  let saved = new Set();
  try { const value = JSON.parse(localStorage.getItem('attention-sink-saved-v1') || '[]'); if(Array.isArray(value)) saved = new Set(value.filter(v => typeof v === 'string')); } catch (_) {}
  function toast(message) { $('toast').textContent=message;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(() => {$('toast').hidden=true;},2600); }
  function reading(p) {
    if (p.classification_basis === 'survey_appendix') {
      if (p.evidence === 'D') return ['Direct evidence in Appendix A.1','reviewed','direct'];
      if (p.evidence === 'R') return ['Related evidence in Appendix A.1','context','related'];
      return ['Evidence status unassigned in Appendix A.1','','appendix'];
    }
    if(p.classification_basis==='source_sections_checked') return ['Source sections checked','reviewed','source'];
    if(p.classification_basis==='legacy_imported') return ['Inherited classification','','inherited'];
    if(p.scope_decision==='reviewed_context') return ['Reviewed context','context','context'];
    if(p.reading_status==='reference_list_checked') return ['Reference list checked','','reference'];
    return ['Metadata only','','metadata'];
  }
  function link(url,label,extra='') { return `<a href="${esc(url)}" target="_blank" rel="noopener" ${extra}>${label}</a>`; }
  function download(filename,content,type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function savePaper(id) {
    if(saved.has(id))saved.delete(id);else saved.add(id);
    try{localStorage.setItem('attention-sink-saved-v1',JSON.stringify([...saved]));}catch(_){toast('Saved for this browser session.');}
    $('saved-count').textContent=`(${saved.size})`;
    if($('saved-only').checked)render();
    for(const button of document.querySelectorAll('.save-button')) if(button.dataset.id===id) {
      button.setAttribute('aria-pressed',String(saved.has(id)));button.querySelector('span').textContent=saved.has(id)?'Saved':'Save';
      button.setAttribute('aria-label',`${saved.has(id)?'Remove':'Save'} ${byId.get(id).title} ${saved.has(id)?'from':'to'} reading list`);
    }
  }
  function activeChips() {
    const chips=[];
    for(const axis of axes)for(const value of selected[axis])chips.push(`<button class="filter-chip" data-remove-axis="${axis}" data-value="${esc(value)}" aria-label="Remove ${esc(value)} filter"><span>${esc(value)}</span><span aria-hidden="true">×</span></button>`);
    $('active-filters').innerHTML=chips.join('');
  }
  function renderTaxonomy() {
    const papers = collection();
    $('taxonomy-filters').innerHTML=axes.map(axis => {
      const group=data.taxonomy.core_axes[axis];
      return `<section class="taxonomy-group"><h3>${esc(group.name)}</h3><p class="taxonomy-description">${esc(data.axis_descriptions[axis])}</p>${group.categories.map(value => {
        const count=paperCount(papers.filter(p=>p.classification[axis].includes(value)));
        return `<label class="check" title="${esc(data.category_descriptions[value])}"><input type="checkbox" data-axis="${axis}" value="${esc(value)}" ${selected[axis].has(value)?'checked':''}><span class="category-name">${esc(value)}</span><span class="facet-count">${count}</span></label>`;
      }).join('')}</section>`;
    }).join('');
  }
  function detailBlock(title,text,wide=false) {return text?`<div class="detail-block ${wide?'wide':''}"><h4>${title}</h4><p>${esc(text)}</p></div>`:'';}
  const tableKeys = ['label','year','title','links','venue','models','utilization','interpretation','mitigation','apps'];
  const tableColumns = data.table_headers.map((title,i) => [title,tableKeys[i]]);
  function tableLabels(values, axis, display = values.map(value => ({label:value, category:value}))) {
    if (!display.length) return '<span class="unassigned" aria-label="Unassigned">—</span>';
    const labels = display.map(({label, category}) => {
      const text = esc(label);
      if (!axis) return `<li>${text}</li>`;
      return `<li><button class="tag ${axis}" data-category-axis="${axis}" data-value="${esc(category)}" title="${esc(category)}">${text}</button></li>`;
    });
    return `<ul class="table-labels">${labels.join('')}</ul>`;
  }
  function paperRow(p, group) {
    const [status, statusClass, statusKey] = reading(p);
    const statusText = {direct:'D', related:'R', appendix:'—', source:'Reviewed', inherited:p.source_tags?.Label || '—', context:'Context', reference:'Citation', metadata:'Metadata'}[statusKey];
    const authorText = p.authors.slice(0, 3).join(', ') + (p.authors.length > 3 ? ' et al.' : '');
    return `<tr data-paper="${esc(p.id)}">
      <td><span class="paper-status ${statusClass}" title="${esc(status)}">${esc(statusText)}</span></td>
      <td class="table-date"><time datetime="${esc(p.date)}" title="${esc(date(p.date))}">${esc(date(p.date))}</time></td>
      <th scope="row">${link(p.paper_url,esc(p.title),'class="table-paper-title"')}${authorText ? `<span class="table-authors">${esc(authorText)}</span>` : ''}
        <div class="table-note"><button class="text-button row-details" data-details="${esc(p.id)}" aria-label="Details for ${esc(p.title)}">Details</button></div></th>
      <td class="table-links">${link(p.paper_url,'Paper')}${p.pdf_url ? link(p.pdf_url,'PDF') : ''}</td>
      <td title="${esc(p.venue_basis)}">${esc(p.venue)}</td>
      <td>${tableLabels(group ? [group] : p.classification.architectures)}</td>
      ${axes.map(axis => `<td>${tableLabels(p.classification[axis],axis,p.display_labels?.[axis])}</td>`).join('')}
      <td>${tableLabels(p.classification.applications,null,p.display_labels?.applications)}</td>
    </tr>`;
  }
  function rowsForDisplay(papers) {
    if (scope === 'all' || (scope === 'catalog' && !$('group-models').checked)) return papers.map(paper => ({paper, group:''}));
    const modelFilter = $('model-filter').value;
    const groups = modelFilter ? [modelFilter] : architectureOrder;
    const rows = groups.flatMap(group => papers.filter(p => p.classification.architectures.includes(group)).map(paper => ({paper, group})));
    return rows.concat(papers.filter(p => !p.classification.architectures.length).map(paper => ({paper, group:'Model unassigned'})));
  }
  function paperTable(rows) {
    const headers = tableColumns.map(([label, key]) => `<th scope="col" class="col-${key}">${esc(label)}</th>`).join('');
    const groups = [];
    for (const {paper, group} of rows) {
      if (!groups.length || groups.at(-1).name !== group) groups.push({name:group, papers:[]});
      groups.at(-1).papers.push(paper);
    }
    const bodies = groups.map(({name, papers}) => {
      const heading = name ? `<tr class="model-heading"><th scope="rowgroup" colspan="${tableColumns.length}">${esc(name)}</th></tr>` : '';
      return `<tbody>${heading}${papers.map(p=>paperRow(p,name)).join('')}</tbody>`;
    }).join('');
    return `<p class="table-scroll-note">Scroll sideways to see all columns.</p>
      <div class="table-scroll" role="region" aria-label="Scrollable paper table" tabindex="0">
      <table class="literature-table"><caption class="sr-only">${scope === 'snapshot' ? 'Survey appendix table' : scope === 'catalog' ? 'Companion paper catalog' : 'All literature resources'}</caption>
      <thead><tr>${headers}</tr></thead>${bodies}</table></div>`;
  }
  function paperCard(p) {
    const [status,statusClass]=reading(p), isSaved=saved.has(p.id);
    const tags=axes.flatMap(axis=>(p.display_labels?.[axis] || p.classification[axis].map(value=>({label:value,category:value}))).map(({label,category})=>`<button class="tag ${axis}" data-category-axis="${axis}" data-value="${esc(category)}">${esc(label)}</button>`)).join('');
    const authorText=p.authors.length?p.authors.slice(0,4).join(' · ')+(p.authors.length>4?` · and ${p.authors.length-4} more`:''):'Authors not recorded in the available metadata';
    const preview=p.finding?`<strong>Evidence note.</strong> ${esc(p.finding)}`:p.paper_key?'This entry follows the labels and evidence status in the long-version Appendix A.1.':p.overview?esc(p.overview):'The original paper is linked below.';
    const classification=p.classified?`<dl class="detail-meta">${axes.map(axis=>`<dt>${esc(data.taxonomy.core_axes[axis].name)}</dt><dd>${esc(p.classification[axis].join('; ')||'No label assigned')}</dd>`).join('')}<dt>Architecture</dt><dd>${esc(p.classification.architectures.join('; ')||'No label assigned')}</dd><dt>Application</dt><dd>${esc(p.classification.applications.join('; ')||'No label assigned')}</dd></dl>`:'<p>Outside the classified catalog. No method label has been inferred from keywords or indexed citations.</p>';
    let provenance=`<dt>Classification basis</dt><dd>${esc(p.classification_basis_label)}</dd><dt>Publication record</dt><dd>${esc(p.venue_basis)}</dd><dt>Source date</dt><dd>${esc(p.source_date_basis)}</dd>`;
    if(p.sections)provenance+=`<dt>Checked sections</dt><dd>${esc(p.sections)}</dd>`;
    if(p.checked_version)provenance+=`<dt>Checked version</dt><dd>${esc(p.checked_version)}</dd>`;
    if(p.latest_metadata_version&&p.latest_metadata_version!==p.checked_version)provenance+=`<dt>Metadata version</dt><dd>${esc(p.latest_metadata_version)}; a later version does not automatically update the recorded reading.</dd>`;
    if(p.metadata_title&&normalize(p.metadata_title)!==normalize(p.title))provenance+=`<dt>Metadata title</dt><dd>${esc(p.metadata_title)}; the catalog title is preserved.</dd>`;
    if(p.authors.length)provenance+=`<dt>Authors</dt><dd>${esc(p.authors.join('; '))}</dd>`;
    if(p.metadata_source)provenance+=`<dt>Bibliographic metadata</dt><dd>${esc(p.metadata_source)}</dd>`;
    if(p.discovery_labels.length)provenance+=`<dt>Discovery evidence</dt><dd>${esc(p.discovery_labels.join('; '))}</dd>`;
    if(p.pdf_note)provenance+=`<dt>Full text</dt><dd>${esc(p.pdf_note)}</dd>`;
    if(p.identity_note)provenance+=`<dt>Identity note</dt><dd>${esc(p.identity_note)}</dd>`;
    if (p.source_tags) {
      provenance += `<dt>Feishu source row</dt><dd>${esc(p.source_row)}</dd>`;
      provenance += ['Label','DATE','Pub','Models','Utilization','Understanding','Mitigation','Application'].map(key=>`<dt>Original ${esc(key)}</dt><dd>${esc(p.source_tags[key] ?? '—')}</dd>`).join('');
      provenance += `<dt>Original paper link</dt><dd>${link(p.source_tags.Link,'Open source link')}</dd>`;
    }
    if (p.paper_key) provenance += `<dt>Evidence status</dt><dd>${esc(status)}</dd><dt>Source revision</dt><dd>${esc(data.snapshot.revision.slice(0,7))}</dd>`;
    const actions=[link(p.paper_url,'Paper')];
    if(p.pdf_url)actions.push(link(p.pdf_url,'Source PDF'));
    if(p.review_url)actions.push(link(p.review_url,'Checked source'));
    actions.push(`<button data-cite="${esc(p.id)}">BibTeX</button>`);
    return `<article class="paper"><div class="paper-top"><span class="paper-date">${esc(date(p.date))}</span><span class="paper-status ${statusClass}">${status}</span></div><h3>${link(p.paper_url,esc(p.title))}</h3><p class="authors" title="${esc(p.authors.join('; '))}">${esc(authorText)}</p><p class="venue-line"><strong>${esc(p.venue)}</strong> · ${esc(p.venue_short_basis)}</p>${tags?`<div class="tags">${tags}</div>`:''}<p class="paper-preview">${preview}</p><div class="paper-actions"><div class="action-links">${actions.join('')}</div><button class="save-button" data-id="${esc(p.id)}" aria-pressed="${isSaved}" aria-label="${isSaved?'Remove':'Save'} ${esc(p.title)} ${isSaved?'from':'to'} reading list"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M3 2h10v14l-5-3-5 3z"></path></svg><span>${isSaved?'Saved':'Save'}</span></button></div><details class="paper-details" open><summary>Overview, evidence, and provenance</summary><div class="detail-grid">${detailBlock('Paper overview',p.overview,true)}${p.overview_source?`<div class="detail-block wide"><p class="small muted">${esc(p.overview_source)}</p></div>`:''}${detailBlock('Finding checked in source',p.finding)}${detailBlock('Classification or scope rationale',p.rationale)}${detailBlock('Scope and limitations',p.limits,true)}${p.mechanisms.length?detailBlock('Mechanisms and implementation',p.mechanisms.join('; '),true):''}<div class="detail-block wide"><h4>Original taxonomy</h4>${classification}</div><div class="detail-block wide"><h4>Sources and versions</h4><dl class="detail-meta">${provenance}</dl>${p.author_venue_note?`<p class="small" style="margin-top:12px"><strong>Author-supplied publication note:</strong> ${esc(p.author_venue_note)}</p>`:''}</div></div></details></article>`;
  }
  function applyFilters() {
    const terms=normalize($('search').value).split(/\s+/).filter(Boolean),model=$('model-filter').value,application=$('application-filter').value,readingFilter=$('reading-filter').value;
    results=collection().filter(p => axes.every(axis=>!selected[axis].size||[...selected[axis]].some(value=>p.classification[axis].includes(value)))
      && (!model||p.classification.architectures.includes(model)) && (!application||p.classification.applications.includes(application))
      && (!readingFilter||reading(p)[2]===readingFilter) && (!$('saved-only').checked||saved.has(p.id))
      && terms.every(term=>searchText.get(p.id).includes(term)));
    const sort=$('sort').value;
    if (sort === 'appendix') return;
    if (sort === 'source') {
      results.sort((a,b)=>(a.source_row ?? Infinity)-(b.source_row ?? Infinity)||b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
      return;
    }
    results.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title,'en'):sort==='oldest'?a.date.localeCompare(b.date)||a.id.localeCompare(b.id):
      sort==='reviewed'?Number(b.classification_basis==='source_sections_checked')-Number(a.classification_basis==='source_sections_checked')||b.date.localeCompare(a.date)||a.id.localeCompare(b.id):b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
  }
  function render(resetPage=false) {
    if(resetPage)page=1;
    applyFilters();
    const rows = rowsForDisplay(results);
    const pages = Math.max(1,Math.ceil(rows.length/pageSize));
    page = Math.min(page,pages);
    const span = rows.length ? ` · Rows ${formatNumber((page-1)*pageSize+1)}–${formatNumber(Math.min(page*pageSize,rows.length))} of ${formatNumber(rows.length)}` : '';
    const unique = paperCount(results);
    $('result-count').innerHTML=`<strong>${formatNumber(unique)}</strong> ${unique===1?'paper':'papers'}${span}`;
    $('collection-note').textContent=scope==='snapshot' ? 'Appendix A.1 in the original paper-list columns. Architecture groups, tags, and D/R marks follow the manuscript.' : scope==='catalog' ? ($('group-models').checked ? 'Papers appear under each applicable model group.' : 'One row per paper. Original Feishu order places inherited rows before reviewed additions.') :
      'Includes the classified catalog and broader discovery leads. Indexed citations and keyword matches do not establish scientific relevance or a method classification.';
    $('results').innerHTML=rows.length?paperTable(rows.slice((page-1)*pageSize,page*pageSize)):
      '<div class="empty-state"><h3>No matching papers</h3><p>Try a broader search, clear the filters, or switch to All resources.</p><button class="secondary-button" data-empty-reset>Clear search and filters</button></div>';
    $('previous-page').disabled=page===1;$('next-page').disabled=page===pages;$('page-indicator').textContent=`Page ${page} of ${pages}`;
    $('saved-count').textContent=`(${saved.size})`;activeChips();
  }
  function setScope(value) {
    scope=value;
    $('group-models-label').hidden = scope !== 'catalog';
    $('group-models').checked = false;
    $('sort').value = scope === 'snapshot' ? 'appendix' : scope === 'catalog' ? 'source' : 'newest';
    $('sort').querySelector('[value=appendix]').hidden = scope !== 'snapshot';
    $('sort').querySelector('[value=source]').hidden = scope !== 'catalog';
    $('reading-filter').value = '';
    for(const [id,name]of [['snapshot-tab','snapshot'],['catalog-tab','catalog'],['all-tab','all']]){
      const tab=$(id), active=scope===name;
      tab.classList.toggle('active',active);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
    }
    renderTaxonomy();render(true);
  }
  function reset() {
    for(const values of Object.values(selected))values.clear();
    for(const id of ['search','model-filter','application-filter','reading-filter'])$(id).value='';
    $('saved-only').checked=false;
    renderTaxonomy();render(true);
  }
  function cite(id) {citationId=id;$('citation-text').textContent=byId.get(id).bibtex;$('citation-dialog').showModal();}
  function showPaper(id) {
    const paper = byId.get(id);
    if (!paper) return;
    $('paper-dialog-content').innerHTML = paperCard(paper);
    $('paper-dialog').showModal();
  }
  function setFiltersOpen(open) {
    $('filters-panel').hidden = !open;
    $('table-filters').setAttribute('aria-expanded', String(open));
    $('table-filters').textContent = open ? 'Hide filters' : 'Filters';
  }
  function openScope() {$('scope-dialog').showModal();}
  $('edition-cutoff').textContent = date(data.site_as_of);
  $('search-date').textContent = 'Appendix searches through 30 Nov 2026';
  $('build-date').textContent = `Long-version source revision ${data.snapshot.revision.slice(0,7)}.`;
  $('stat-catalog').textContent = formatNumber(paperCount(appendixRows));
  $('stat-reviewed').textContent = formatNumber(appendixRows.length);
  $('stat-all').textContent = formatNumber(data.records.length);
  $('snapshot-count').textContent = formatNumber(paperCount(appendixRows));
  $('catalog-count').textContent = formatNumber(data.stats.catalog);
  $('all-count').textContent = formatNumber(data.records.length);
  $('snapshot-bib').addEventListener('click', () => download(
    'attention-sink-survey-appendix.bib', Object.values(data.snapshot.papers).map(work => work.bibtex.trim()).join('\n\n')+'\n',
    'application/x-bibtex;charset=utf-8'));
  $('scope-content').innerHTML=data.scope_html;
  $('taxonomy-guide').innerHTML=axes.map(axis=>`<section class="guide-group ${axis}"><h3>${esc(data.taxonomy.core_axes[axis].name)}</h3><p>${esc(data.axis_descriptions[axis])}</p><dl>${data.taxonomy.core_axes[axis].categories.map(value=>`<dt>${esc(value)}</dt><dd>${esc(data.category_descriptions[value])}</dd>`).join('')}</dl></section>`).join('');
  for(const [id,values]of [['model-filter',architectureOrder],['application-filter',data.taxonomy.applications]])for(const value of values){const option=document.createElement('option');option.value=option.textContent=value;$(id).append(option);}
  $('snapshot-tab').addEventListener('click',()=>setScope('snapshot'));
  $('catalog-tab').addEventListener('click',()=>setScope('catalog'));$('all-tab').addEventListener('click',()=>setScope('all'));
  document.querySelector('.scope-tabs').addEventListener('keydown',event=>{
    const tab=event.target.closest('[role="tab"]');
    const tabs=[...event.currentTarget.querySelectorAll('[role="tab"]')];
    const current=tabs.indexOf(tab);
    if(current<0)return;
    const keys={ArrowLeft:(current+tabs.length-1)%tabs.length,ArrowRight:(current+1)%tabs.length,Home:0,End:tabs.length-1};
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();
    const next=tabs[keys[event.key]];
    next.click();
    next.focus();
  });
  $('taxonomy-filters').addEventListener('change',event=>{const input=event.target;if(!input.dataset.axis)return;selected[input.dataset.axis][input.checked?'add':'delete'](input.value);render(true);});
  $('active-filters').addEventListener('click',event=>{const button=event.target.closest('[data-remove-axis]');if(button){selected[button.dataset.removeAxis].delete(button.dataset.value);renderTaxonomy();render(true);}});
  function handlePaperAction(event) {
    const details=event.target.closest('[data-details]');if(details){showPaper(details.dataset.details);return;}
    const save=event.target.closest('.save-button');if(save){savePaper(save.dataset.id);return;}
    const citation=event.target.closest('[data-cite]');if(citation){cite(citation.dataset.cite);return;}
    const tag=event.target.closest('[data-category-axis]');if(tag){selected[tag.dataset.categoryAxis].add(tag.dataset.value);if($('paper-dialog').open)$('paper-dialog').close();renderTaxonomy();render(true);return;}
    if(event.target.closest('[data-empty-reset]'))reset();
  }
  $('results').addEventListener('click',handlePaperAction);
  $('paper-dialog-content').addEventListener('click',handlePaperAction);
  $('search').addEventListener('input',()=>render(true));
  for(const id of ['model-filter','application-filter','reading-filter','saved-only'])$(id).addEventListener('change',()=>render(true));
  $('sort').addEventListener('change',()=>{
    if ($('sort').value === 'source') $('group-models').checked = false;
    render(true);
  });
  $('group-models').addEventListener('change',()=>{
    if ($('group-models').checked && $('sort').value === 'source') $('sort').value = 'newest';
    render(true);
  });
  $('clear-filters').addEventListener('click',reset);
  for(const [id,delta]of [['previous-page',-1],['next-page',1]])$(id).addEventListener('click',()=>{page+=delta;render();$('results').focus({preventScroll:true});document.querySelector('.scope-tabs').scrollIntoView({behavior:'instant',block:'start'});});
  $('table-filters').addEventListener('click',()=>setFiltersOpen($('filters-panel').hidden));
  $('close-filters').addEventListener('click',()=>{setFiltersOpen(false);$('table-filters').focus();});
  $('scope-open').addEventListener('click',openScope);$('scope-footer').addEventListener('click',openScope);$('scope-close').addEventListener('click',()=>$('scope-dialog').close());
  $('taxonomy-open').addEventListener('click',()=>$('taxonomy-dialog').showModal());$('taxonomy-close').addEventListener('click',()=>$('taxonomy-dialog').close());
  $('citation-close').addEventListener('click',()=>$('citation-dialog').close());$('citation-download').addEventListener('click',()=>download(citationId+'.bib',byId.get(citationId).bibtex,'application/x-bibtex;charset=utf-8'));
  $('paper-close').addEventListener('click',()=>$('paper-dialog').close());
  for(const id of ['scope-dialog','citation-dialog','taxonomy-dialog','paper-dialog'])$(id).addEventListener('click',event=>{if(event.target===$(id))$(id).close();});
  $('export-results').addEventListener('click',()=>{
    const safe=value=>{let s=String(value??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
    const headers=['ID','Paper','Authors','Source date','Publication label','Classification basis','Appendix evidence','Fundamental Utilization','Mechanistic Interpretation','Strategic Mitigation','Architecture','Application','Finding','Rationale','Limitations','Checked sections','Paper URL','Checked source'];
    const rows=results.map(p=>[p.id,p.title,p.authors.join('; '),p.date,p.venue,p.classification_basis_label,p.evidence || '',...axes.map(a=>(p.display_labels?.[a]?.map(tag=>tag.label) || p.classification[a]).join('; ')),p.classification.architectures.join('; '),p.classification.applications.join('; '),p.finding,p.rationale,p.limits,p.sections,p.paper_url,p.review_url]);
    download('attention-sink-filtered.csv','\uFEFF'+[headers,...rows].map(row=>row.map(safe).join(',')).join('\n')+'\n','text/csv;charset=utf-8');toast(`Exported ${formatNumber(results.length)} records.`);
  });
  setScope('snapshot');
  const requested=decodeURIComponent(location.hash.slice(1));
  if (requested === 'catalog') setScope('catalog');
  else if (requested.startsWith('paper-') && byId.has(requested.slice(6))) {
    const paper = byId.get(requested.slice(6));
    $('search').value = paper.id;
    setScope(paper.paper_key ? 'snapshot' : paper.classified ? 'catalog' : 'all');
    showPaper(paper.id);
  }
})();
