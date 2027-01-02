const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const search = $('#search');
const strip = $('#strip');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const repo = 'https://github.com/ShenzheZhu/design-index';
const params = new URLSearchParams(location.search);
const copy = {
  submit: ['Submit ↗', '收录链接 ↗'],
  study: ['Study 01', '练习 01'],
  cards: ['Expanding cards', '卡片展开'],
  after: ['After Eduard Bodak ↗', '灵感来自 Eduard Bodak ↗'],
  back: ['Back to top ↑', '回到顶部 ↑'],
  maps: ['Screenshots are reduced reference previews of the source pages. Layout sketches and original studies are labeled. All original works belong to their respective creators.',
    '截图是原作页面的缩略参考；版式示意和原创实验单独标注。原作权利归各自创作者所有。'],
  screenshot: ['Source screenshot', '原作截图'],
  sketch: ['Layout sketch', '版式示意'],
  originalStudy: ['Original study', '原创实验'],
  close: ['Close ×', '关闭 ×'],
  all: ['All', '全部'],
  homepages: ['Homepages', '个人主页'],
  portfolios: ['Portfolios', '作品集'],
  motion: ['Motion', '动效'],
  tools: ['Tools', '工具'],
  search: ['Search', '搜索'],
  grid: ['Grid', '网格'],
  list: ['List', '列表'],
  previous: ['Previous', '上一条'],
  next: ['Next', '下一条'],
  filter: ['Filters', '筛选'],
  category: ['Category', '类别'],
  style: ['Style', '风格'],
  more: ['More', '更多'],
  timeline: ['Timeline', '时间线'],
  timelineNote: ['Chronology of this collection, not a measure of historical popularity.', '时间线反映本收藏中的作品，不代表历史流行度。'],
  unknownYear: ['Year unknown', '年份待考'],
  originalDate: ['Original year', '作品年份'],
  yearFrom: ['From year', '起始年份'],
  yearTo: ['To year', '结束年份'],
  oldest: ['Oldest first', '由早到晚'],
  newest: ['Newest first', '由晚到早'],
  formats: ['Format', '形式'],
  resourceTypes: ['Resource type', '来源类型'],
  creator: ['Creator', '创作者'],
  styles: ['Style', '风格'],
  showPool: ['Show full style pool', '查看完整风格词库'],
  hidePool: ['Show collected styles only', '仅显示已收录风格'],
  disciplines: ['Category', '类别'],
  dateSource: ['Date source ↗', '年份来源 ↗'],
  dateProject: ['Project', '创作'],
  dateLaunch: ['Launch', '发布'],
  dateVersion: ['Documented version', '已记录版本'],
  dateDocumented: ['Documented by', '文献记录于'],
  matched: ['references', '件参考'],
  dated: ['dated', '件已考证年代'],
  unknown: ['undated', '件年份待考'],
  source: ['Original ↗', '原作 ↗'],
  note: ['Notes ↗', '笔记 ↗'],
  clear: ['Clear filters', '清除筛选'],
  empty: ['No matches.', '没有匹配的条目。'],
  error: ['Could not load the index.', '暂时无法加载索引。'],
  print: ['Expand print ', '展开图案 ']
};
const categories = ['all', 'homepages', 'portfolios', 'motion', 'tools'];
let zh = params.get('lang') === 'zh';
let legacyCategory = categories.includes(params.get('category')) ? params.get('category') : 'all';
const selected = {};
for (const [key, param] of Object.entries({disciplines:'discipline',styles:'style',formats:'format',resourceTypes:'resource'})) {
  selected[key] = new Set(params.getAll(param).flatMap(v => v.split(',')).filter(Boolean));
}
for (const token of params.getAll('tag')) {
  const [group,value] = token.split(':');
  if (group && value) (selected['tag:'+group] ||= new Set()).add(value);
}
let timeline = params.get('timeline') === '1';
let order = params.get('order') === 'oldest' ? 'oldest' : 'newest';
if (timeline && !params.has('order')) order = 'oldest';
let yearFrom = params.get('from') || '', yearTo = params.get('to') || '';
let creatorFilter = params.get('creator') || '';
let activePanel = '';
let showStylePool = false;
let taxonomy = {};
const assetVersion = document.currentScript?.src.split('?v=')[1] || '20270102-1';
let list = params.get('view') === 'list';
params.delete('sort');
search.value = params.get('q') || '';
let entries = [];
let results = [];
let drawings;
let previews = {};

function text(key) {
  return copy[key][zh ? 1 : 0];
}

function node(tag, label, className) {
  const el = document.createElement(tag);
  if (label) el.textContent = label;
  if (className) el.className = className;
  return el;
}

function link(href, label) {
  const a = node('a', label);
  a.href = href;
  return a;
}

// Only two panels exchange width at a time. Keep the ink at full size.
function expand(button) {
  if (!button || button.parentElement !== strip) return;
  for (const panel of strip.children) {
    panel.setAttribute('aria-pressed', panel === button);
  }
}

function buildStrip() {
  for (let i = 0; i < 7; i++) {
    const button = node('button');
    const print = i > 0 && i < 6 ? '<use href="studies/width-exchange.svg#ink' + i + '"></use>' : '';
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 352 236" preserveAspectRatio="xMidYMid slice">' + print + '</svg>';
    button.addEventListener('click', () => expand(button));
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) expand(button);
    });
    strip.append(button);
  }
  expand(strip.children[3]);
  strip.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const next = event.key === 'ArrowLeft'
      ? event.target.previousElementSibling || strip.lastElementChild
      : event.target.nextElementSibling || strip.firstElementChild;
    next.focus();
    expand(next);
  });
  // Send a swipe's final click to the strip, not back to the starting panel.
  strip.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') return;
    expand(event.target);
    strip.setPointerCapture(event.pointerId);
  });
  strip.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') expand(event.target);
    else if (event.buttons) expand(document.elementFromPoint(event.clientX, event.clientY));
  });
}

// Each collection has parallel English and Chinese Markdown tables keyed by ID.
function readCollection(markdown, category, dates) {
  const rows = new Map();
  for (const line of markdown.split('\n')) {
    const match = line.match(/^\| ([AB]\d+) \| \[([^\]]+)\]\((https:\/\/[^)]+)\) \| (.+) \|$/);
    if (!match) continue;
    const [, id, name, url, note] = match;
    if (rows.has(id)) rows.get(id).zh = note;
    else rows.set(id, {id, name, url, category, en: note, dateAdded: dates[id]});
  }
  return [...rows.values()];
}

function drawing(id) {
  const symbol = drawings.getElementById(id) || drawings.getElementById('find');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', symbol.getAttribute('viewBox'));
  svg.setAttribute('aria-hidden', 'true');
  for (const child of symbol.children) svg.append(document.importNode(child, true));
  return svg;
}

function observation(entry) {
  return (zh ? entry.zh : entry.en) || entry.en || entry.zh || '';
}

function sourcePreview(entry, lazy = false) {
  const preview = previews[entry.id];
  if (!preview) return null;
  const img = new Image();
  img.src = preview.file + '?v=' + encodeURIComponent(assetVersion);
  img.alt = lazy ? '' : entry.name + ' · ' + text('screenshot');
  img.decoding = 'async';
  if (lazy) img.loading = 'lazy';
  img.className = 'source-preview';
  return img;
}

function renderCard(entry) {
  const li = node('li');
  const a = link('#' + entry.id);
  const shot = sourcePreview(entry, true);
  const map = node('span', '', shot ? 'map screenshot' : 'map sketch');
  if (shot) {
    map.append(shot);
  } else {
    map.append(drawing(entry.id), node('span', text(entry.study ? 'originalStudy' : 'sketch'), 'preview-note'));
  }
  a.append(map, node('span', entry.name, 'title'), node('span', entry.id, 'id'));
  if (list) a.append(node('span', observation(entry), 'summary'));
  li.append(a);
  return li;
}

// Collection dates remain in the data for maintenance. Browsing uses sourced work dates.
function originalYear(entry) {
  const d = entry.originalDate;
  return d && Number.isInteger(d.year) && d.year > 0 && /^https:\/\//.test(d.source || '') ? d.year : null;
}
function translated(labels, fallback = '') { return labels?.[zh ? 1 : 0] || labels?.[0] || fallback; }
function facetDef(key) {
  return key.startsWith('tag:') ? taxonomy.groups?.[key.slice(4)]?.values || {} : taxonomy[key] || {};
}
function facetValues(entry,key) {
  return key.startsWith('tag:') ? entry.facets?.[key.slice(4)] || [] : entry[key] || [];
}
function label(key,id) { return translated(facetDef(key)[id],id); }
function hasSelection(key) { return !!selected[key]?.size; }
function choose(key,id) {
  const set = selected[key] ||= new Set();
  if (set.has(id)) set.delete(id); else set.add(id);
  renderResults();
  renderPanel();
  [...$('#filter-panel').querySelectorAll('button[data-facet]')].find(b => b.dataset.facet === key && b.value === id)?.focus();
}
function filterButton(key,id,count) {
  const b = node('button',label(key,id));
  b.value = id;
  b.dataset.facet = key;
  b.setAttribute('aria-pressed', selected[key]?.has(id) || false);
  b.append(node('sup',String(count)));
  b.onclick = () => choose(key,id);
  return b;
}
function matchFacet(entry,key) {
  const set = selected[key];
  return !set?.size || facetValues(entry,key).some(v => set.has(v));
}
function filteredByCategory(entry) {
  return (legacyCategory === 'all' || entry.category === legacyCategory) && matchFacet(entry,'disciplines');
}
function renderChoiceGroup(key,heading,includeEmpty=false) {
  const section = node('section','','facet-group');
  const h = node('h3',heading);
  const options = node('div','','facet-options');
  const scope = key === 'disciplines' ? entries : entries.filter(filteredByCategory);
  const defs = facetDef(key);
  for (const id of Object.keys(defs)) {
    const count = scope.filter(e => facetValues(e,key).includes(id)).length;
    if (includeEmpty || count || selected[key]?.has(id)) options.append(filterButton(key,id,count));
  }
  if (!options.children.length) return null;
  section.append(h,options);
  return section;
}
function labeledInput(key,placeholder,value,onInput,kind='search') {
  const wrapper = node('label','','facet-input');
  wrapper.append(node('span',text(key)));
  const input = node('input');
  input.type = kind;
  input.placeholder = placeholder;
  input.value = value;
  if (kind === 'number') { input.min = '1'; input.max = '2100'; input.inputMode = 'numeric'; }
  input.oninput = () => { onInput(input.value); renderResults(); };
  wrapper.append(input);
  return wrapper;
}
function renderPanel() {
  const panel = $('#filter-panel');
  panel.hidden = !activePanel;
  panel.replaceChildren();
  for (const b of $('.filters').querySelectorAll('[data-panel]')) {
    b.setAttribute('aria-expanded', String(b.dataset.panel === activePanel));
  }
  if (!activePanel) return;
  if (activePanel === 'category') panel.append(renderChoiceGroup('disciplines',text('category'),true));
  else if (activePanel === 'style') {
    const group=renderChoiceGroup('styles',text('style'),showStylePool);
    if(group)panel.append(group);
    const toggle=node('button',text(showStylePool?'hidePool':'showPool')+' ('+Object.keys(taxonomy.styles||{}).length+')','style-pool-toggle');
    toggle.onclick=()=>{showStylePool=!showStylePool;renderPanel();$('#filter-panel .style-pool-toggle')?.focus();};
    panel.append(toggle);
  } else {
    for (const key of ['formats','resourceTypes']) {
      const group = renderChoiceGroup(key,text(key));
      if (group) panel.append(group);
    }
    const dates = node('section','','facet-group');
    dates.append(node('h3',text('originalDate')));
    const fields = node('div','','facet-fields');
    fields.append(labeledInput('yearFrom','1900',yearFrom,v=>yearFrom=v,'number'),labeledInput('yearTo','2026',yearTo,v=>yearTo=v,'number'),labeledInput('creator','',creatorFilter,v=>creatorFilter=v));
    dates.append(fields);
    panel.append(dates);
    const wanted = selected.disciplines;
    for (const [id,group] of Object.entries(taxonomy.groups||{})) {
      const key = 'tag:'+id;
      if (wanted.size && !group.disciplines.some(d => wanted.has(d)) && !hasSelection(key)) continue;
      const el = renderChoiceGroup(key,translated(group.label,id));
      if (el) panel.append(el);
    }
  }
}
function clearFilters() {
  for (const s of Object.values(selected)) s.clear();
  search.value = ''; legacyCategory = 'all'; yearFrom = ''; yearTo = ''; creatorFilter = '';
  renderResults(); renderPanel();
}
function renderDatedCards(items) {
  const groups = new Map();
  for (const entry of items) {
    const year = originalYear(entry);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(entry);
  }
  return Array.from(groups, ([year, group]) => {
    const heading = node('li', '', 'date-group');
    const title = node('h2');
    if (year) {
      const time = node('time',String(year)); time.dateTime=String(year); title.append(time);
    } else title.textContent = text('unknownYear');
    heading.append(title);
    if (timeline && year) {
      const styles = new Map();
      group.forEach(e => (e.styles||[]).forEach(v => styles.set(v,(styles.get(v)||0)+1)));
      if (styles.size) heading.append(node('span',[...styles.keys()].map(k=>label('styles',k)).join(' / '),'year-styles'));
    }
    return [heading,...group.map(renderCard)];
  }).flat();
}
function renderResults() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  results = entries.filter(entry => {
    if (legacyCategory !== 'all' && entry.category !== legacyCategory) return false;
    if (!Object.keys(selected).every(key => matchFacet(entry,key))) return false;
    const yr = originalYear(entry);
    if ((yearFrom || yearTo) && (!yr || (yearFrom && yr < Number(yearFrom)) || (yearTo && yr > Number(yearTo)))) return false;
    if (creatorFilter.trim() && !(entry.creator || entry.name).toLowerCase().includes(creatorFilter.trim().toLowerCase())) return false;
    const facetWords = ['disciplines','styles','formats','resourceTypes',...Object.keys(entry.facets||{}).map(id=>'tag:'+id)].flatMap(key => facetValues(entry,key).flatMap(id=>[id,...(facetDef(key)[id]||[]),...(key==='styles'?taxonomy.styleAliases?.[id]||[]:[])]));
    const haystack = [entry.id, entry.name, entry.url, entry.en, entry.zh, entry.creator, entry.credit, entry.via, yr, ...(copy[entry.category]||[]), ...facetWords].join(' ').toLowerCase();
    return words.every(word => haystack.includes(word));
  }).sort((a,b)=>{
    const ay=originalYear(a),by=originalYear(b);
    if (!ay || !by) return Number(!ay)-Number(!by);
    return order==='oldest' ? ay-by : by-ay;
  });
  $('#entries').classList.toggle('list',list);
  $('#entries').classList.toggle('timeline',timeline);
  $('#grid').setAttribute('aria-pressed',!list);
  $('#list').setAttribute('aria-pressed',list);
  $('#timeline').setAttribute('aria-pressed',timeline);
  $('#entries').replaceChildren(...renderDatedCards(results));
  for (const b of $('.filters').querySelectorAll('[data-panel]')) {
    const key={category:'disciplines',style:'styles'}[b.dataset.panel];
    const count=key?(selected[key]?.size||0):Object.keys(selected).filter(k=>!['disciplines','styles'].includes(k)).reduce((n,k)=>n+selected[k].size,0)+Number(!!yearFrom)+Number(!!yearTo)+Number(!!creatorFilter)+Number(legacyCategory!=='all');
    b.replaceChildren(document.createTextNode(text(b.dataset.panel)));
    if(count)b.append(node('sup',String(count)));
    b.setAttribute('aria-expanded',b.dataset.panel===activePanel);
  }
  const summary=$('#timeline-summary');
  summary.hidden=!timeline;
  summary.replaceChildren();
  if(timeline){
    const dated=results.filter(originalYear).length;
    const info=node('span',dated+' '+text('dated')+' · '+(results.length-dated)+' '+text('unknown')+' — '+text('timelineNote'));
    const sort=node('button',text(order==='oldest'?'oldest':'newest'));
    sort.onclick=()=>{order=order==='oldest'?'newest':'oldest';renderResults();};
    summary.append(info,sort);
  }
  const status=$('#result');
  status.replaceChildren();
  const active=search.value.trim()||legacyCategory!=='all'||Object.values(selected).some(set=>set.size)||yearFrom||yearTo||creatorFilter;
  if(active || !results.length){
    status.append(node('span',results.length+' '+text('matched')));
    const reset=node('button',text('clear'));
    reset.onclick=clearFilters;
    status.append(reset);
  }
  if (!results.length) status.append(node('span',text('empty')));
  for(const [key,value] of Object.entries({q:search.value.trim(),category:legacyCategory!=='all'&&legacyCategory,view:list&&'list',lang:zh&&'zh',timeline:timeline&&'1',order:timeline||order==='oldest'?order:'',from:yearFrom,to:yearTo,creator:creatorFilter})){
    if(value)params.set(key,value); else params.delete(key);
  }
  for(const [key,param] of Object.entries({disciplines:'discipline',styles:'style',formats:'format',resourceTypes:'resource'})){
    params.delete(param); for(const v of selected[key]||[]) params.append(param,v);
  }
  params.delete('tag');
  for(const [key,set] of Object.entries(selected)){if(key.startsWith('tag:'))for(const v of set)params.append('tag',key.slice(4)+':'+v);}
  const query=params.toString();
  history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+location.hash);
}
function renderIndex() {
  document.documentElement.lang=zh?'zh':'en';
  $('#language').lang=zh?'en':'zh';
  $('#language').textContent=zh?'EN':'中文';
  document.querySelectorAll('[data-copy]').forEach(el=>el.textContent=text(el.dataset.copy));
  for(const id of ['search','previous','next','grid','list']) $('#'+id).setAttribute('aria-label',text(id));
  $('#timeline').textContent=text('timeline');
  search.placeholder=text('search');
  strip.setAttribute('aria-label',text('cards'));
  [...strip.children].forEach((button,i)=>button.setAttribute('aria-label',text('print')+(i+1)));
  $('#total').textContent='('+entries.length+')';
  $('.filters').setAttribute('aria-label',text('filter'));
  renderResults();
  renderPanel();
}

function sequence(entry) {
  return results.includes(entry) ? results : entries;
}

function current() {
  return entries.find(entry => entry.id === location.hash.slice(1).toUpperCase());
}

function showDetail() {
  const entry = current();
  if (!entry) {
    dialog.close();
    return;
  }
  $('#number').textContent = entry.id + '　' + (originalYear(entry) || text('unknownYear'));
  const meta=$('#details-meta');
  meta.replaceChildren();
  for (const key of ['disciplines','styles','formats','resourceTypes']) {
    const values=facetValues(entry,key);
    if(values.length)meta.append(node('p',text(key)+': '+values.map(v=>label(key,v)).join(' / ')));
  }
  if(entry.creator)meta.append(node('p',text('creator')+': '+entry.creator));
  if(originalYear(entry)){
    const kind={project:'dateProject',launch:'dateLaunch',version:'dateVersion',documented:'dateDocumented'}[entry.originalDate.kind]||'dateProject';
    const date=node('p',text(kind)+': '+originalYear(entry)+' · ');
    date.append(link(entry.originalDate.source,text('dateSource')));
    meta.append(date);
  }
  for(const [id,values] of Object.entries(entry.facets||{})){
    const group=taxonomy.groups?.[id];
    if(group&&values.length)meta.append(node('p',translated(group.label,id)+': '+values.map(v=>label('tag:'+id,v)).join(' / ')));
  }
  const interactive = entry.id === 'C01' && !reducedMotion.matches;
  $('#study-preview').hidden = !interactive;
  $('#art').hidden = interactive;
  if (interactive) {
    expand(strip.children[3]);
  } else if (entry.study && !reducedMotion.matches) {
    const study = new Image();
    study.src = 'studies/' + entry.study + '.svg';
    study.alt = entry.name + ' · ' + text('originalStudy');
    study.className = entry.study;
    $('#art').replaceChildren(study);
  } else {
    $('#art').replaceChildren(sourcePreview(entry) || drawing(entry.id));
  }
  $('#name').textContent = entry.name;
  const artLabel=node('p',text(interactive||entry.study&&!reducedMotion.matches?'originalStudy':previews[entry.id]?'screenshot':'sketch'),'art-label');
  if(!interactive) $('#art').after(artLabel);
  document.querySelectorAll('.art-label').forEach(el=>{if(el!==artLabel)el.remove();});
  $('#observation').textContent = observation(entry);
  const sources = $('#sources');
  sources.replaceChildren(link(entry.url, text('source')));
  if (entry.note) {
    sources.append(link(repo + '/blob/main/notes/' + entry.note + '.md' + (zh ? '#中文笔记' : ''), text('note')));
  }
  if (entry.via) sources.append(link(entry.via, (zh ? '来自 ' : 'Via ') + entry.credit + ' ↗'));
  $('.arrows').hidden = sequence(entry).length < 2;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function move(step) {
  const entry = current();
  const group = sequence(entry);
  const index = (group.indexOf(entry) + step + group.length) % group.length;
  history.replaceState(history.state, '', '#' + group[index].id);
  showDetail();
}

function dismiss() {
  if (history.state?.detail) history.back();
  else {
    history.replaceState(null, '', location.pathname + location.search);
    showDetail();
  }
}

function bindControls() {
  $('#language').onclick = () => { zh = !zh; renderIndex(); };
  $('#grid').onclick = () => { list = false; renderResults(); };
  $('#list').onclick = () => { list = true; renderResults(); };
  search.oninput = renderResults;
  for(const b of $('.filters').querySelectorAll('[data-panel]'))b.onclick=()=>{activePanel=activePanel===b.dataset.panel?'':b.dataset.panel;renderPanel();};
  $('#timeline').onclick=()=>{timeline=!timeline;order=timeline?'oldest':'newest';renderResults();};
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (!a || a.hash === '#top' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({detail: true}, '', a.hash);
    showDetail();
  });
  window.addEventListener('hashchange', showDetail);
  reducedMotion.addEventListener('change', () => {
    if (dialog.open) showDetail();
  });
  $('#previous').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  $('#close').onclick = dismiss;
  dialog.oncancel = event => { event.preventDefault(); dismiss(); };
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss();
  };
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (dialog.open) {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    } else if (event.key === '/' && event.target !== search) {
      event.preventDefault();
      search.focus();
      search.select();
    }
  });
}

async function loadFile(path) {
  const response = await fetch(path + '?v=' + encodeURIComponent(assetVersion));
  if (!response.ok) throw new Error(path);
  return response.text();
}

async function init() {
  buildStrip();
  const [finds, homepages, portfolios, maps, datesJSON, previewsJSON, taxonomyJSON, facetsJSON] = await Promise.all([
    loadFile('collections/finds.json'), loadFile('collections/homepages.md'),
    loadFile('collections/portfolios.md'), loadFile('maps.svg'), loadFile('collections/dates.json'),
    loadFile('collections/previews.json'), loadFile('collections/taxonomy.json'), loadFile('collections/facets.json')
  ]);
  drawings = new DOMParser().parseFromString(maps, 'image/svg+xml');
  const dates = JSON.parse(datesJSON);
  previews = JSON.parse(previewsJSON);
  entries = [...JSON.parse(finds), ...readCollection(homepages, 'homepages', dates), ...readCollection(portfolios, 'portfolios', dates)];
  taxonomy = JSON.parse(taxonomyJSON);
  const metadata=JSON.parse(facetsJSON);
  entries=entries.map(entry=>({...entry,...(metadata[entry.id]||{})}));
  bindControls();
  renderIndex();
  showDetail();
}

init().catch(error => {
  console.error(error);
  $('#result').replaceChildren(text('error') + ' ', link(repo, 'GitHub ↗'));
});
