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
  filter: ['Categories', '分类'],
  source: ['Original ↗', '原作 ↗'],
  note: ['Notes ↗', '笔记 ↗'],
  clear: ['Clear filters', '清除筛选'],
  empty: ['No matches.', '没有匹配的条目。'],
  error: ['Could not load the index.', '暂时无法加载索引。'],
  print: ['Expand print ', '展开图案 ']
};
const categories = ['all', 'homepages', 'portfolios', 'motion', 'tools'];
let zh = params.get('lang') === 'zh';
let category = categories.includes(params.get('category')) ? params.get('category') : 'all';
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
  img.src = preview.file;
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

// Dates describe when a reference entered the index, not its release date.
function addedDate(entry) {
  return /^\d{4}-\d{2}-\d{2}$/.test(entry.dateAdded || '') ? entry.dateAdded : '';
}

function dateLabel(date) {
  return date ? date.replaceAll('-', '.') : '';
}

function renderDatedCards(items) {
  const groups = new Map();
  for (const entry of items) {
    const date = addedDate(entry);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(entry);
  }
  return Array.from(groups, ([date, group]) => {
    if (!date) return group.map(renderCard);
    const heading = node('li', '', 'date-group');
    const time = node('time', dateLabel(date));
    time.dateTime = date;
    const title = node('h2');
    title.append(time);
    heading.append(title);
    return [heading, ...group.map(renderCard)];
  }).flat();
}

function renderResults() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  results = entries.filter(entry => {
    if (category !== 'all' && entry.category !== category) return false;
    const haystack = [entry.id, entry.name, entry.url, entry.en, entry.zh, entry.credit, entry.via, addedDate(entry), dateLabel(addedDate(entry)),
      ...copy[entry.category]].join(' ').toLowerCase();
    return words.every(word => haystack.includes(word));
  }).sort((a, b) => {
    const aDate = addedDate(a), bDate = addedDate(b);
    if (!aDate || !bDate) return Number(!aDate) - Number(!bDate);
    return bDate.localeCompare(aDate);
  });
  $('#entries').classList.toggle('list', list);
  $('#grid').setAttribute('aria-pressed', !list);
  $('#list').setAttribute('aria-pressed', list);
  $('#entries').replaceChildren(...renderDatedCards(results));
  for (const button of $('.filters').children) {
    button.setAttribute('aria-pressed', button.value === category);
  }
  const status = $('#result');
  status.replaceChildren();
  if (!results.length) {
    const reset = node('button', text('clear'));
    reset.onclick = () => {
      category = 'all';
      search.value = '';
      renderResults();
      search.focus();
    };
    status.append(text('empty'), reset);
  }
  for (const [key, value] of Object.entries({
    q: search.value.trim(), category: category !== 'all' && category,
    view: list && 'list', lang: zh && 'zh'
  })) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const query = params.toString();
  history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
}

function renderIndex() {
  document.documentElement.lang = zh ? 'zh' : 'en';
  $('#language').lang = zh ? 'en' : 'zh';
  $('#language').textContent = zh ? 'EN' : '中文';
  document.querySelectorAll('[data-copy]').forEach(el => el.textContent = text(el.dataset.copy));
  for (const id of ['search', 'previous', 'next', 'grid', 'list']) {
    $('#' + id).setAttribute('aria-label', text(id));
  }
  search.placeholder = text('search');
  strip.setAttribute('aria-label', text('cards'));
  [...strip.children].forEach((button, i) => button.setAttribute('aria-label', text('print') + (i + 1)));
  $('#total').textContent = '(' + entries.length + ')';
  $('.filters').setAttribute('aria-label', text('filter'));
  $('.filters').replaceChildren(...categories.map(key => {
    const button = node('button', text(key));
    button.value = key;
    const count = entries.filter(entry => key === 'all' || entry.category === key).length;
    button.append(node('sup', String(count)));
    button.onclick = () => {
      category = key;
      renderResults();
    };
    return button;
  }));
  renderResults();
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
  $('#number').textContent = entry.id + '　' + text(entry.category) + (addedDate(entry) ? '　' + dateLabel(addedDate(entry)) : '');
  const interactive = entry.id === 'C01' && !reducedMotion.matches;
  $('#study-preview').hidden = !interactive;
  $('#art').hidden = interactive;
  if (interactive) {
    expand(strip.children[3]);
  } else if (entry.study && !reducedMotion.matches) {
    const study = new Image();
    study.src = 'studies/' + entry.study + '.svg';
    study.alt = entry.name;
    study.className = entry.study;
    $('#art').replaceChildren(study);
  } else {
    $('#art').replaceChildren(sourcePreview(entry) || drawing(entry.id));
  }
  $('#name').textContent = entry.name;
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
  const response = await fetch(path);
  if (!response.ok) throw new Error(path);
  return response.text();
}

async function init() {
  buildStrip();
  const [finds, homepages, portfolios, maps, datesJSON, previewsJSON] = await Promise.all([
    loadFile('collections/finds.json'), loadFile('collections/homepages.md'),
    loadFile('collections/portfolios.md'), loadFile('maps.svg'), loadFile('collections/dates.json'),
    loadFile('collections/previews.json')
  ]);
  drawings = new DOMParser().parseFromString(maps, 'image/svg+xml');
  const dates = JSON.parse(datesJSON);
  previews = JSON.parse(previewsJSON);
  entries = [...JSON.parse(finds), ...readCollection(homepages, 'homepages', dates), ...readCollection(portfolios, 'portfolios', dates)];
  bindControls();
  renderIndex();
  showDetail();
}

init().catch(error => {
  console.error(error);
  $('#result').replaceChildren(text('error') + ' ', link(repo, 'GitHub ↗'));
});
