'use strict';
(() => {
  const data = JSON.parse(document.getElementById('library-data').textContent);
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value ?? '').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[-\u2010-\u2015]/g, ' ').toLowerCase();
  const formatNumber = value => Number(value).toLocaleString('en-US');
  const axes = ['utilization', 'interpretation', 'mitigation'];
  const auxiliaryFacets = {architecture: 'Architecture', applications: 'Application'};
  const facets = [...axes, ...Object.keys(auxiliaryFacets)];
  const icon = name => `<svg class="ui-icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
  const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  let chosenTheme = '';
  try { chosenTheme = localStorage.getItem('attention-sink-theme') || ''; } catch (_) {}
  function applyTheme() {
    const dark = chosenTheme ? chosenTheme === 'dark' : themeQuery.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    const toggle = $('theme-toggle');
    toggle.querySelector('use').setAttribute('href', dark ? '#icon-sun' : '#icon-moon');
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    toggle.setAttribute('aria-pressed',String(dark));
  }
  const statuses = {D: ['Direct evidence','reviewed'], R: ['Related evidence','context'], '': ['Unassigned','']};
  const columns = ['year','title','venue','summary','architecture',...axes,'applications'];
  const link = (url,label,extra='') => /^https?:\/\//i.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener" ${extra}>${label}</a>` : '';
  const distinct = items => [...new Set(items)];
  const venueLabel = ({venue,year}) => [venue,year].filter(Boolean).join(' ');
  const paperId = paper => `appendix-${paper.key}`;
  function authorNames(paper) {
    return paper.authors.filter(name => name !== 'others').map(name => {
      const [family,given] = name.split(',').map(part => part.trim());
      return given ? `${given} ${family}` : family;
    });
  }
  const byId = new Map();
  for (const paper of data.papers) {
    byId.set(paperId(paper), paper);
    for (const entry of paper.entries) byId.set(`${paperId(paper)}-${data.architectures.indexOf(entry.architecture)+1}`,paper);
    for (const id of paper.arxiv) byId.set(`as-arxiv-${id}`,paper);
  }
  const searchText = new Map(data.papers.map(paper => [paper.key, normalize([
    paper.key, paper.title, paper.authors.join(' '), authorNames(paper).join(' '), paper.arxiv.join(' '), paper.doi,
    JSON.stringify(paper.entries), paper.summary.join(' '),
    ...paper.entries.flatMap(entry => facets.flatMap(axis => filterValues(entry,axis))),
  ].join(' '))]));
  const selected = Object.fromEntries(facets.map(axis => [axis, new Set()]));
  let page = 1, results = [], citation = null, timer, savedOnly = false;
  let paperOpener = null;
  let saved = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem('attention-sink-saved-v1') || '[]');
    if (Array.isArray(ids)) saved = new Set(ids.flatMap(id => byId.has(id) ? [paperId(byId.get(id))] : []));
  } catch (_) {}

  function toast(message) {
    $('toast').textContent = message;
    $('toast').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {$('toast').hidden = true;},2600);
  }
  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url),1500);
  }
  function savePaper(id) {
    const isSaved = !saved.has(id);
    if (isSaved) saved.add(id);
    else saved.delete(id);
    try {
      localStorage.setItem('attention-sink-saved-v1', JSON.stringify([...saved]));
    } catch (_) {
      toast('Saved for this browser session.');
    }
    if (savedOnly) {
      render();
    } else {
      const star = document.querySelector(`.star-button[data-save="${CSS.escape(id)}"]`);
      star?.setAttribute('aria-pressed',String(isSaved));
      $('saved-count').textContent = `(${saved.size})`;
    }
    if ($('paper-dialog').open) {
      const button = $('paper-dialog-content').querySelector('.save-button');
      button.setAttribute('aria-pressed', String(isSaved));
      button.textContent = isSaved ? 'Saved' : 'Save paper';
    } else {
      (document.querySelector(`.star-button[data-save="${CSS.escape(id)}"]`) || $('saved-only')).focus({preventScroll:true});
    }
  }
  function activeChips() {
    const chips = [];
    for (const axis of facets) for (const value of selected[axis]) {
      const label = auxiliaryFacets[axis] ? `${auxiliaryFacets[axis]}: ${value}` : value;
      chips.push(`<button class="filter-chip" data-remove-axis="${axis}" data-value="${esc(value)}" aria-label="Remove ${esc(label)} filter"><span>${esc(label)}</span><span aria-hidden="true">×</span></button>`);
    }
    $('active-filters').innerHTML = chips.join('');
  }
  function filterValues(entry, axis) {
    if (axis === 'architecture') return [entry.architecture,...(entry.architecture_tags || [])];
    return [...entry.labels[axis], ...entry.display_labels[axis].map(classificationText)];
  }
  function modelLabels(entries) {
    return distinct([...entries.map(entry => entry.architecture), ...entries.flatMap(entry => entry.architecture_tags || [])]);
  }
  function filterCheckbox(axis, value) {
    const count = data.papers.filter(paper => paper.entries.some(entry => filterValues(entry,axis).includes(value))).length;
    const description = data.category_descriptions[value];
    return `<label class="check"${description ? ` title="${esc(description)}"` : ''}><input type="checkbox" data-axis="${axis}" value="${esc(value)}"><span class="category-name">${esc(value)}</span><span class="facet-count">${count}</span></label>`;
  }
  function buildFilters() {
    const allEntries = data.papers.flatMap(paper => paper.entries);
    $('taxonomy-filters').innerHTML = axes.map(axis => {
      const group = data.taxonomy.core_axes[axis];
      const tags = labels(allEntries,axis);
      const categories = group.categories.map(value => {
        const checkbox = filterCheckbox(axis,value);
        const subtypes = tags.filter(tag => tag.category === value && classificationText(tag).startsWith('Other: '))
          .map(classificationText).sort((a,b) => a.localeCompare(b));
        if (!subtypes.length) return checkbox;
        return `${checkbox}<details class="subtype-filters"><summary>Other subtypes (${subtypes.length})</summary><div class="subtype-options">${subtypes.map(label => filterCheckbox(axis,label)).join('')}</div></details>`;
      }).join('');
      return `<section class="taxonomy-group ${axis}" aria-labelledby="filter-${axis}">
        <h3 class="with-icon" id="filter-${axis}">${icon(axis)}${esc(group.name)}</h3>
        ${categories}</section>`;
    }).join('');
    $('secondary-filters').innerHTML = Object.entries({architecture: data.architectures, applications: data.taxonomy.applications})
      .map(([axis,values]) => `<section class="taxonomy-group" aria-labelledby="filter-${axis}"><h3 class="with-icon" id="filter-${axis}">${icon(axis)}${auxiliaryFacets[axis]}</h3><div class="auxiliary-options">${values.map(value => filterCheckbox(axis,value)).join('')}</div></section>`).join('');
  }
  function syncFilterCheckboxes() {
    for (const checkbox of $('filter-controls').querySelectorAll('input[data-axis]')) {
      checkbox.checked = selected[checkbox.dataset.axis].has(checkbox.value);
    }
  }
  function labels(entries, axis) {
    return [...new Map(entries.flatMap(entry => entry.display_labels[axis]).map(tag => [classificationText(tag),tag])).values()];
  }
  function classificationText(tag) {
    return tag.category.startsWith('Other ') && tag.label !== tag.category ? `Other: ${tag.label}` : tag.label;
  }
  function list(items, className='') {
    return items.length
      ? `<ul class="table-labels ${className}">${items.map(item => `<li>${item}</li>`).join('')}</ul>`
      : '<span class="unassigned" aria-label="Unassigned">—</span>';
  }
  function categoryCells(entries,axis) {
    return list(labels(entries,axis).map(tag => {
      const label = classificationText(tag);
      const value = label.startsWith('Other: ') ? label : tag.category;
      return `<button class="tag ${axis}" data-category-axis="${axis}" data-value="${esc(value)}" title="${esc(tag.category)}">${esc(label)}</button>`;
    }),'category-list');
  }
  function evidenceBadges(entries) {
    return distinct(entries.map(entry => entry.evidence)).map(status => {
      const [label,style] = statuses[status];
      const models = entries.filter(entry => entry.evidence === status).map(entry => entry.architecture);
      return `<span class="paper-status ${style}" title="${esc([label,...models].join(' · '))}">${status || '—'}</span>`;
    }).join(' ');
  }
  function paperRow({paper,entries}) {
    const leadAuthor = authorNames(paper)[0];
    const authorText = leadAuthor ? leadAuthor + (paper.authors.length > 1 ? ' et\u00a0al.' : '') : '';
    const primary = entries[0];
    const id = paperId(paper);
    const isSaved = saved.has(id);
    const title = esc(paper.title);
    const titleLink = link(primary.url,title,'class="table-paper-title"');
    return `<tr data-paper="${esc(id)}">
      <td class="table-date"><time datetime="${esc(primary.year)}">${esc(primary.year)}</time></td>
      <th scope="row" class="table-paper">
        <button class="star-button" data-save="${esc(id)}" aria-pressed="${isSaved}" aria-label="Save paper: ${esc(paper.title)}"><svg class="star-icon" aria-hidden="true"><use href="#icon-star"></use></svg></button>
        ${titleLink || `<span class="table-paper-title">${title}</span>`}
        <div class="table-note">${authorText ? `<span class="table-authors">${esc(authorText)}</span>` : ''}<button class="text-button row-details" data-details="${esc(id)}" aria-label="Details for ${esc(paper.title)}">Details</button></div></th>
      <td class="table-venue">${list(distinct(entries.map(venueLabel)).map(esc))}</td>
      <td><div class="table-summary">
        <p class="summary-preview">${esc(paper.summary[0])}</p>
        <p id="summary-${esc(id)}" hidden>${esc(paper.summary.join(' '))}</p>
        <button class="text-button summary-toggle" aria-expanded="false" aria-controls="summary-${esc(id)}">Read summary</button>
      </div></td>
      <td>${list(modelLabels(entries).map(esc),'context-list')}</td>
      ${axes.map(axis => `<td>${categoryCells(entries,axis)}</td>`).join('')}
      <td>${list(labels(entries,'applications').map(tag => esc(tag.label)),'context-list')}</td>
    </tr>`;
  }
  function paperTable(rows) {
    const headers = data.table_headers.map((title,i) => {
      const column = columns[i];
      const heading = facets.includes(column) ? `<span class="with-icon">${icon(column)}${esc(title)}</span>` : esc(title);
      return `<th scope="col" class="col-${column}">${heading}</th>`;
    }).join('');
    return `<p class="table-scroll-note">Scroll sideways to see all columns.</p>
      <div class="table-scroll" role="region" aria-label="Scrollable paper table" tabindex="0">
      <table class="literature-table"><caption class="sr-only">Attention Sink Paper List</caption>
      <thead><tr>${headers}</tr></thead><tbody>${rows.map(paperRow).join('')}</tbody></table></div>`;
  }
  function paperCard(paper) {
    const id = paperId(paper), isSaved = saved.has(id);
    const primary = paper.entries[0];
    const authors = authorNames(paper).join(', ') + (paper.authors.includes('others') ? ' et\u00a0al.' : '');
    const details = paper.entries.map(entry => {
      const names = axes.map(axis => data.taxonomy.core_axes[axis].name).concat('Application');
      const terms = [...axes,'applications'].map(axis => entry.display_labels[axis].map(classificationText).join('; '));
      return `<section class="paper-evidence">
        <h4>${esc(entry.architecture)} ${evidenceBadges([entry])}</h4>
        <dl class="detail-meta">
          <dt>Evidence</dt><dd>${statuses[entry.evidence][0]}</dd>
          ${terms.map((value,i) => `<dt>${esc(names[i])}</dt><dd>${esc(value || '—')}</dd>`).join('')}
          <dt>Publication</dt><dd>${esc(venueLabel(entry))} · ${link(entry.url,'Source')}</dd>
          ${entry.sections ? `<dt>Checked sections</dt><dd>${esc(entry.sections)}</dd>` : ''}
        </dl>
        ${entry.finding ? `<p class="evidence-note">${esc(entry.finding)}</p>` : ''}
        ${entry.limits ? `<p class="evidence-note">${esc(entry.limits)}</p>` : ''}</section>`;
    }).join('');
    return `<article class="paper"><h3>${link(primary.url,esc(paper.title))}</h3>
      ${authors ? `<p class="authors">${esc(authors)}</p>` : ''}
      <div class="paper-actions"><div class="action-links"><button class="with-icon" data-cite="${esc(id)}">${icon('cite')}BibTeX</button></div>
        <button class="save-button" data-save="${esc(id)}" aria-pressed="${isSaved}">${isSaved ? 'Saved' : 'Save paper'}</button></div>
      <section class="paper-evidence"><h4>Summary</h4><p class="evidence-note">${esc(paper.summary.join(' '))}</p></section>
      ${details}</article>`;
  }
  function render(resetPage=false) {
    if (resetPage) page = 1;
    const pageSize = Number($('page-size').value);
    const terms = normalize($('search').value).split(/\s+/).filter(Boolean);
    results = [];
    for (const paper of data.papers) {
      if (savedOnly && !saved.has(paperId(paper))) continue;
      if (!terms.every(term => searchText.get(paper.key).includes(term))) continue;
      const entries = paper.entries.filter(entry =>
        facets.every(axis => !selected[axis].size || filterValues(entry,axis).some(label => selected[axis].has(label))));
      if (entries.length) results.push({paper,entries});
    }
    const pages = Math.max(1,Math.ceil(results.length/pageSize));
    page = Math.min(page,pages);
    const start = (page-1)*pageSize;
    const total = results.length;
    const scrollLeft = $('results').querySelector('.table-scroll')?.scrollLeft || 0;
    $('result-count').innerHTML = `<strong>${formatNumber(total)}</strong> ${total === 1 ? 'paper' : 'papers'}${total>pageSize ? ` · ${start+1}–${Math.min(start+pageSize,total)} shown` : ''}`;
    $('results').innerHTML = total ? paperTable(results.slice(start,start+pageSize))
      : savedOnly && !saved.size
        ? '<div class="empty-state"><h3>No saved papers</h3><p>Use the star next to any paper to save it.</p><button class="secondary-button" data-show-all>Show all papers</button></div>'
        : '<div class="empty-state"><h3>No matching papers</h3><p>Try another search or clear the filters.</p><button class="secondary-button" data-empty-reset>Clear search and filters</button></div>';
    if (total && scrollLeft) $('results').querySelector('.table-scroll').scrollLeft = scrollLeft;
    document.querySelectorAll('[data-page-change]').forEach(button => {
      button.disabled = button.dataset.pageChange === '-1' ? page === 1 : page === pages;
    });
    document.querySelectorAll('[data-page-indicator]').forEach(label => {
      label.textContent = `${page} / ${pages}`;
      label.setAttribute('aria-label', `Page ${page} of ${pages}`);
      label.closest('nav').hidden = pages === 1;
    });
    $('saved-count').textContent = `(${saved.size})`;
    $('saved-only').setAttribute('aria-pressed',String(savedOnly));
    activeChips();
  }
  function reset() {
    for (const values of Object.values(selected)) values.clear();
    $('search').value = '';
    savedOnly = false;
    syncFilterCheckboxes();
    render(true);
  }
  function showPaper(id,opener=null) {
    const paper = byId.get(id);
    if (!paper) return;
    paperOpener = opener;
    $('paper-dialog-content').innerHTML = paperCard(paper);
    $('paper-dialog').showModal();
  }
  function buildTaxonomyGuide() {
    $('taxonomy-guide').innerHTML = axes.map(axis => {
      const group = data.taxonomy.core_axes[axis];
      return `<section class="guide-group ${axis}"><h3 class="with-icon">${icon(axis)}${esc(group.name)}</h3><dl>${group.categories.map(value => `<dt>${esc(value)}</dt><dd>${esc(data.category_descriptions[value])}</dd>`).join('')}</dl></section>`;
    }).join('');
  }
  function handlePaperAction(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.classList.contains('summary-toggle')) {
      const expanded = button.getAttribute('aria-expanded') === 'false';
      button.closest('.table-summary').querySelector('.summary-preview').hidden = expanded;
      $(button.getAttribute('aria-controls')).hidden = !expanded;
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = expanded ? 'Show less' : 'Read summary';
      if (!expanded) button.scrollIntoView({block:'nearest',inline:'nearest'});
      return;
    }
    const {details,save,cite,categoryAxis,value} = button.dataset;
    if (details) showPaper(details,button);
    if (save) savePaper(save);
    if (cite) {
      citation = byId.get(cite);
      $('citation-text').textContent = citation.bibtex;
      $('citation-dialog').showModal();
    }
    if (categoryAxis) {
      selected[categoryAxis].add(value);
      syncFilterCheckboxes();
      render(true);
      $('active-filters').querySelector(`[data-remove-axis="${categoryAxis}"][data-value="${CSS.escape(value)}"]`)
        ?.focus({preventScroll:true});
      $('results-toolbar').scrollIntoView({block:'start'});
    }
    if (Object.hasOwn(button.dataset,'emptyReset')) {
      reset();
      $('search').focus();
    }
    if (Object.hasOwn(button.dataset,'showAll')) {
      savedOnly = false;
      render(true);
      $('saved-only').focus();
    }
  }

  $('edition-cutoff').dateTime = data.date;
  $('edition-cutoff').textContent = new Date(data.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  $('footer-updated').dateTime = data.date;
  $('footer-updated').textContent = $('edition-cutoff').textContent;
  applyTheme();
  $('theme-toggle').addEventListener('click',()=>{
    chosenTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('attention-sink-theme',chosenTheme); } catch (_) {}
    applyTheme();
  });
  themeQuery.addEventListener('change',applyTheme);
  $('survey-bibtex').textContent = data.survey_bibtex.trimEnd();
  $('toggle-survey-bibtex').addEventListener('click',event => {
    const expanded = $('survey-bibtex').classList.toggle('expanded');
    event.currentTarget.setAttribute('aria-expanded',String(expanded));
    event.currentTarget.textContent = expanded ? 'Show less' : 'Show full BibTeX';
  });
  buildTaxonomyGuide();
  buildFilters();
  render();

  $('results').addEventListener('click',handlePaperAction);
  $('paper-dialog-content').addEventListener('click',handlePaperAction);
  $('search').addEventListener('input',()=>render(true));
  $('paper-search').addEventListener('submit',event=>{
    event.preventDefault();
    const toolbar = $('results-toolbar');
    toolbar.focus({preventScroll:true});
    toolbar.scrollIntoView({behavior:'instant',block:'start'});
  });
  $('page-size').addEventListener('change',()=>render(true));
  $('clear-filters').addEventListener('click',reset);
  $('back-to-filters').addEventListener('click',()=>{
    if ($('filter-controls').hidden) $('toggle-filters').click();
    const heading = $('filter-heading');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start'});
  });
  $('saved-only').addEventListener('click',()=>{
    savedOnly = !savedOnly;
    render(true);
  });
  $('copy-survey-bibtex').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.survey_bibtex);
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents($('survey-bibtex'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (_) {}
      if (!copied) {
        toast('BibTeX selected. Use your browser’s copy command.');
        return;
      }
      selection.removeAllRanges();
    }
    toast('Survey BibTeX copied.');
  });
  $('toggle-filters').addEventListener('click',event=>{
    const controls = $('filter-controls');
    controls.hidden = !controls.hidden;
    event.currentTarget.setAttribute('aria-expanded',String(!controls.hidden));
    event.currentTarget.querySelector('span').textContent = controls.hidden ? 'Show filters' : 'Hide filters';
  });
  $('filter-controls').addEventListener('change',event=>{
    const {axis} = event.target.dataset;
    if (!axis) return;
    selected[axis][event.target.checked?'add':'delete'](event.target.value);
    render(true);
  });
  $('active-filters').addEventListener('click',event=>{
    const chip = event.target.closest('.filter-chip');
    if (!chip) return;
    const active = $('active-filters');
    const index = [...active.children].indexOf(chip);
    selected[chip.dataset.removeAxis].delete(chip.dataset.value);
    syncFilterCheckboxes();
    render(true);
    (active.children[Math.min(index,active.children.length-1)] || $('clear-filters')).focus({preventScroll:true});
  });
  document.querySelectorAll('[data-page-change]').forEach(button => {
    button.addEventListener('click',()=>{
      page += Number(button.dataset.pageChange);
      render();
      $('results').focus({preventScroll:true});
      $('results-toolbar').scrollIntoView({behavior:'instant',block:'start'});
    });
  });
  for (const contact of document.querySelectorAll('.profile-links [data-contact]')) {
    contact.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const name = contact.dataset.contact;
      $('contact-title').textContent = name;
      $('contact-qr-error').hidden = true;
      $('contact-image-link').href = contact.href;
      $('contact-qr').hidden = false;
      $('contact-qr').alt = `${name} profile QR code`;
      $('contact-qr').src = contact.href;
      $('contact-dialog').showModal();
    });
  }
  $('contact-qr').addEventListener('error',()=>{
    $('contact-qr').hidden = true;
    $('contact-qr-error').hidden = false;
  });
  $('taxonomy-open').addEventListener('click',()=>$('taxonomy-dialog').showModal());
  for (const name of ['contact','citation','taxonomy','paper']) {
    const dialog = $(name+'-dialog');
    $(name+'-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
      if (event.target !== dialog) return;
      const {left,right,top,bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    });
  }
  $('paper-dialog').addEventListener('close',()=>{
    if (!paperOpener?.isConnected) $(savedOnly ? 'saved-only' : 'results-toolbar').focus({preventScroll:true});
  });
  $('citation-download').addEventListener('click',()=>download(citation.key+'.bib',citation.bibtex,'application/x-bibtex;charset=utf-8'));
  $('snapshot-bib').addEventListener('click',()=>download('attention-sink.bib',data.papers.map(paper=>paper.bibtex).join('\n'),'application/x-bibtex;charset=utf-8'));
  $('export-results').addEventListener('click',()=>{
    const quote = value => {
      const text = String(value??'');
      return '"'+(/^[=+\-@]/.test(text)?"'"+text:text).replace(/"/g,'""')+'"';
    };
    const rows = results.map(({paper,entries}) => [
      entries[0].year, paper.title,
      entries[0].url, distinct(entries.map(venueLabel)).join('; '),
      paper.summary.join(' '),
      modelLabels(entries).join('; '),
      ...[...axes,'applications'].map(axis=>labels(entries,axis).map(classificationText).join('; ')),
    ]);
    const headers = [...data.table_headers.slice(0,2), 'Link', ...data.table_headers.slice(2)];
    download('attention-sink-paper-list.csv','\uFEFF'+[headers,...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n','text/csv;charset=utf-8');
    toast(`Exported ${formatNumber(results.length)} papers.`);
  });

  const requested = location.hash.slice(1);
  if (requested.startsWith('paper-')) showPaper(requested.slice(6));
})();
