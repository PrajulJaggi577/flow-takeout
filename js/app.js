'use strict';

const HAS_PICKER = 'showDirectoryPicker' in window;
const IMG_RE = /\.(jpe?g|png|webp|gif)$/i;
const VID_RE = /\.(mp4|webm|mov)$/i;
const MEDIA_RE = /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i;
let REM = 16, GAP = 1, GAP_ROW = 1, CAP_H = 46;
const R = (px) => `${(px / REM).toFixed(4)}rem`;
function syncUnits() {
  REM = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  GAP = 1;
  GAP_ROW = 1;
  CAP_H = REM * 2.875;
}
const HOVER_DEVICE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const capOn = () => S.page.name !== 'photos';
const capH = () => (capOn() && !HOVER_DEVICE ? CAP_H : 0);
const BAND = 1200;
const THUMB_MAX = 520;
const THUMB_JOBS = 3;

const FILTER0 = { type: '', model: '', period: '' };
const PRESETS = { mixed: [160, 230, 320, 420] };
const ZOOM_LABELS = ['S', 'M', 'L', 'XL'];
const filtersOn = () => !!(S.f.type || S.f.model || S.f.period || S.q);
const filterCount = () => (S.f.type ? 1 : 0) + (S.f.model ? 1 : 0) + (S.f.period ? 1 : 0);


const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uniq = (a) => [...new Set(a)];
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const ymd = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const monthName = (m) => new Date(`${m}-01T12:00`).toLocaleDateString(undefined, { month: 'long' });
const dateShort = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const fmtDate = (ts) => (ts ? dateShort.format(new Date(ts)) : 'No date');
const fmtBytes = (n) => (!Number.isFinite(n) ? '' : n > 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
const blocksText = (n) => `${n} ${n === 1 ? 'block' : 'blocks'}`;
const ICON = {
  projects: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  albums: '<rect x="4" y="6" width="12.5" height="14" rx="1.5"/><path d="M8 3h11.5v14"/>',
  photos: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
  folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  star: '<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16.3 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
};
const icon = (n) => (ICON[n] ? `<svg class="ico ico-${n}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>` : '');
const optsOf = (pairs, cur) => pairs.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('');
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

const DB = (() => {
  let db = null;
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('flow', 1);
    r.onupgradeneeded = () => ['meta', 'thumbs', 'user', 'handles'].forEach((n) => r.result.createObjectStore(n));
    r.onsuccess = () => { db = r.result; res(); };
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('database blocked'));
  });
  const tx = (store, mode, fn) => (!db ? Promise.resolve(undefined) : new Promise((res, rej) => {
    const t = db.transaction(store, mode);
    const q = fn(t.objectStore(store));
    t.oncomplete = () => res(q ? q.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
  return {
    open,
    get: (s, k) => tx(s, 'readonly', (o) => o.get(k)),
    put: (s, k, v) => tx(s, 'readwrite', (o) => o.put(v, k)),
    del: (s, k) => tx(s, 'readwrite', (o) => o.delete(k)),
    keys: (s) => tx(s, 'readonly', (o) => o.getAllKeys()),
    all: (s) => tx(s, 'readonly', (o) => o.getAll()),
  };
})();

const S = {
  items: [],
  takeout: { projects: [], collections: [], stacks: [] },
  byId: new Map(),
  user: new Map(),
  albums: [],
  root: null,
  needsPerm: false,
  peerIndex: null,
  reading: false,
  infos: {},
  files: new Map(),
  page: { name: 'photos', arg: '' },
  base: null,
  metaExtra: '',
  layout: 'mixed', zoom: 1, size: PRESETS.mixed[1], sort: 'newest',
  q: '', f: { ...FILTER0 },
  sel: new Set(),
  list: [], lastList: [],
  noticeShown: false,
};
const V = { ids: [], i: 0, url: null, zoom: false, token: null };
const LAY = { blocks: [], bands: new Map(), mounted: new Map(), height: 0 };

const U = (id) => S.user.get(id) || {};
const isFav = (it) => U(it.id).fav ?? it.takeoutFav;
function setU(id, patch) {
  const rec = { ...U(id), ...patch };
  S.user.set(id, rec);
  DB.put('user', id, rec);
}
const saveAlbums = () => DB.put('user', '__albums', S.albums);

function parseDate(s) {
  if (!s) return null;
  const m = String(s).trim().match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)(?:\.(\d+))?\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/);
  if (!m) { const t = Date.parse(s); return isNaN(t) ? null : t; }
  let tz = m[4] || '';
  if (tz && tz !== 'Z') tz = tz.includes(':') ? tz : /^[+-]\d{2}$/.test(tz) ? `${tz}:00` : `${tz.slice(0, 3)}:${tz.slice(3)}`;
  const sec = m[2].length === 5 ? `${m[2]}:00` : m[2];
  const frac = m[3] ? `.${m[3].slice(0, 3).padEnd(3, '0')}` : '';
  const t = Date.parse(`${m[1]}T${sec}${frac}${tz}`);
  return isNaN(t) ? null : t;
}

/* Width and height from the file's own header: only the first bytes are read. */
async function readDims(file) {
  const buf = new Uint8Array(await file.slice(0, 98304).arrayBuffer());
  const dv = new DataView(buf.buffer);
  if (buf[0] === 0x89 && buf[1] === 0x50) return { w: dv.getUint32(16), h: dv.getUint32(20) };
  if (buf[0] === 0x47 && buf[1] === 0x49) return { w: dv.getUint16(6, true), h: dv.getUint16(8, true) };
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57 && buf[9] === 0x45) {
    const tag = String.fromCharCode(buf[12], buf[13], buf[14], buf[15]);
    if (tag === 'VP8X') return { w: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)), h: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)) };
    if (tag === 'VP8 ') return { w: dv.getUint16(26, true) & 0x3fff, h: dv.getUint16(28, true) & 0x3fff };
    if (tag === 'VP8L') { const b = dv.getUint32(21, true); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
    return null;
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m === 0xff) { i++; continue; }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { h: dv.getUint16(i + 5), w: dv.getUint16(i + 7) };
      }
      const len = dv.getUint16(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return null;
}

function derive(it) {
  it.ts = parseDate(it.createdAt);
  const r = it.width && it.height ? it.width / it.height : (it.isVideo ? 16 / 9 : 4 / 3);
  it.ratio = Math.min(3, Math.max(0.33, r));
  return it;
}

function pressOne(group, el) {
  group.forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
}

function applyFilters(base) {
  const q = S.q, f = S.f;
  return base.filter((it) => {
    if (f.type === 'photo' && it.isVideo) return false;
    if (f.type === 'video' && !it.isVideo) return false;
    if (f.model && it.model !== f.model) return false;
    if (f.period && !(it.ts && ymd(it.ts).startsWith(f.period))) return false;
    return !q || (it.prompt || '').toLowerCase().includes(q) || (it.file || '').toLowerCase().includes(q);
  });
}

const peerIndexFor = () => {
  if (S.peerIndex) return S.peerIndex;
  S.peerIndex = new Map();
  for (const o of S.items) {
    const k = normPrompt(o.prompt);
    if (!k) continue;
    if (!S.peerIndex.has(k)) S.peerIndex.set(k, []);
    S.peerIndex.get(k).push(o);
  }
  return S.peerIndex;
};

function sortItems(list) {
  const dir = S.sort === 'oldest' ? 1 : -1;
  return list.slice().sort((a, b) => (a.ts == null) - (b.ts == null) || (a.ts == null ? 0 : dir * (a.ts - b.ts)));
}

async function* walk(dir, prefix = '') {
  for await (const [name, h] of dir.entries()) {
    const path = prefix + name;
    if (h.kind === 'directory') yield* walk(h, `${path}/`);
    else yield { path, get: () => h.getFile() };
  }
}

async function dirOf(it) {
  let d = S.root;
  for (const seg of (it.dir || '').split('/').filter(Boolean)) d = await d.getDirectoryHandle(seg);
  return d;
}

async function fileOf(it) {
  if (S.files.has(it.id)) return S.files.get(it.id);
  if (!S.root) return null;
  try {
    const f = await (await (await dirOf(it)).getFileHandle(it.file)).getFile();
    S.files.set(it.id, f);
    return f;
  } catch { return null; }
}

async function scan(src) {
  S.reading = true;
  try { await scanLibrary(src); }
  finally { S.reading = false; }
}

async function scanLibrary(src) {
  progress('Reading folder');
  const entries = [];
  for await (const e of src) entries.push(e);

  const base = (p) => p.split('/').pop();
  const inMedia = (p) => /(^|\/)media\//i.test(p);
  let media = entries.filter((e) => MEDIA_RE.test(e.path) && inMedia(e.path));
  if (!media.length) media = entries.filter((e) => MEDIA_RE.test(e.path));

  const jsonOf = async (e) => { try { return JSON.parse(await (await e.get()).text()); } catch { return null; } };
  const named = (n) => entries.find((e) => base(e.path).toLowerCase() === n);
  const jsonList = async (file, key) => { const e = named(file); return e ? (await jsonOf(e))?.[key] || [] : []; };

  const stacksRaw = await jsonList('edit_stacks.json', 'editStacks');
  const takeout = {
    projects: (await jsonList('projects.json', 'projects')).map((p) => ({ id: p.projectId, name: p.name || 'Untitled', ts: parseDate(p.createdAt) })),
    collections: (await jsonList('collections.json', 'collections')).map((c) => ({ id: c.collectionId, name: c.name || 'Untitled', parentId: c.parentCollectionId || '', projectId: c.projectId || '', ts: parseDate(c.createdAt) })),
    stacks: stacksRaw.map((s) => ({ name: s.stackName || '', projectId: s.projectId || '', primaryId: String(s.primaryMediaId || ''), mediaIds: (s.editStackMedia || []).map((m) => String(m.mediaId)), ts: parseDate((s.editStackMedia || [])[0]?.createdAt) })),
  };
  const projectName = Object.fromEntries(takeout.projects.map((p) => [p.id, p.name]));
  const collectionName = Object.fromEntries(takeout.collections.map((c) => [c.id, c.name]));
  const editPrompt = new Map();
  for (const s of stacksRaw) for (const m of s.editStackMedia || []) if (m.prompt) editPrompt.set(String(m.mediaId), m.prompt);
  const infoBy = new Map();
  const metaFiles = entries.filter((x) => /_metadata\.json$/i.test(x.path));
  for (const en of (await mapLimit(metaFiles, 8, jsonOf))) for (const m of en?.mediaEntries || []) infoBy.set(String(m.mediaId), m);

  /* Files whose name, size and modification time are unchanged keep their saved dimensions. */
  const known = new Map(S.items.map((i) => [i.key, i]));
  let done = 0;
  const read = await mapLimit(media, 12, async (e) => {
    const file = await e.get();
    const stem = file.name.replace(MEDIA_RE, '');
    const info = infoBy.get(stem) || null;
    const key = `${file.name}|${file.size}|${file.lastModified}`;
    const old = known.get(key);
    let width = info?.dimensions?.width || old?.width || 0;
    let height = info?.dimensions?.height || old?.height || 0;
    if (!width && IMG_RE.test(file.name)) {
      const d = await readDims(file).catch(() => null);
      if (d) { width = d.w; height = d.h; }
    }
    if (++done % 50 === 0 || done === media.length) progress('Reading photos', done, media.length);
    return { e, file, stem, info, key, width, height };
  });

  const items = [], seen = new Set(), infos = {};
  for (const { e, file, stem, info, key, width, height } of read) {
    let id = stem;
    if (seen.has(id)) id = `${stem}-${items.length}`;
    seen.add(id);
    S.files.set(id, file);
    if (info) infos[id] = info;
    items.push(derive({
      id, file: file.name,
      dir: e.path.split('/').slice(0, -1).join('/'),
      key, size: file.size,
      isVideo: VID_RE.test(file.name),
      createdAt: info?.createdAt || null,
      prompt: info?.generationInputs?.prompt || editPrompt.get(stem) || '',
      model: info?.modelName || '',
      project: info?.project || projectName[info?.projectId] || '',
      projectId: info?.projectId || '',
      collection: info?.collection || collectionName[info?.collectionId] || '',
      collectionId: info?.collectionId || '',
      width, height,
      takeoutFav: !!info?.isFavorited,
      source: String(info?.source || '').toLowerCase(),
      hasInfo: !!info,
    }));
  }

  S.items = items;
  S.infos = infos;
  await DB.put('meta', 'infos', infos);
  S.byId = new Map(items.map((i) => [i.id, i]));
  S.peerIndex = null;
  S.takeout = takeout;
  S.needsPerm = false;
  await DB.put('meta', 'index', items);
  await DB.put('meta', 'takeout', takeout);
  progressDone();
  route();
  probeVideos();
  if (!items.length) toast('No photos or videos found in that folder.');
}

/* Runs fn over items with at most `limit` in flight, keeping the input order. */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const k = next++;
      out[k] = await fn(items[k], k);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

async function pickFolder() {
  if (!HAS_PICKER) return $('#fileFallback').click();
  let dir;
  try {
    dir = await window.showDirectoryPicker({ mode: 'readwrite' });
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    toast('The folder picker was blocked. Choose the folder with the classic picker.');
    return $('#fileFallback').click();
  }
  S.root = dir;
  await DB.put('handles', 'root', dir);
  return scan(walk(dir));
}


/* Refresh the library from the remembered folder. Asks for permission if the browser needs it. */
async function reconnect() {
  if (!S.root) return pickFolder();
  let p = 'denied';
  try { p = await S.root.requestPermission({ mode: 'readwrite' }); } catch {}
  if (p !== 'granted') return toast('Folder access was not granted');
  return scan(walk(S.root));
}

function onFallback(e) {
  const files = [...e.target.files];
  e.target.value = '';
  if (!files.length) return;
  S.root = null;
  DB.del('handles', 'root');
  scan(files.map((f) => ({ path: f.webkitRelativePath || f.name, get: async () => f })));
}

const jobQ = [];
let jobBusy = 0;
function runQueued(fn, front) {
  return new Promise((res, rej) => {
    const job = { fn, res, rej };
    if (front) jobQ.unshift(job); else jobQ.push(job);
    pumpJobs();
  });
}
function pumpJobs() {
  while (jobBusy < THUMB_JOBS && jobQ.length) {
    const j = jobQ.shift();
    jobBusy++;
    Promise.resolve().then(j.fn).then(j.res, j.rej).finally(() => { jobBusy--; pumpJobs(); });
  }
}

const thumbURL = new Map();
const thumbPending = new Map();

function urlFor(it, front = false) {
  if (thumbURL.has(it.key)) return Promise.resolve(thumbURL.get(it.key));
  if (!thumbPending.has(it.key)) {
    const p = loadThumb(it, front).finally(() => thumbPending.delete(it.key));
    thumbPending.set(it.key, p);
  }
  return thumbPending.get(it.key);
}

async function loadThumb(it, front) {
  let rec = await DB.get('thumbs', it.key);
  if (!rec) {
    const f = await fileOf(it);
    if (!f) return null;
    rec = await runQueued(() => (it.isVideo ? videoFrame(f) : bitmapThumb(f)), front).catch(() => null);
    if (!rec) return null;
    await DB.put('thumbs', it.key, rec);
  }
  if (!it.width && rec.w) learnSize(it, rec.w, rec.h);
  const u = URL.createObjectURL(rec.blob);
  thumbURL.set(it.key, u);
  return u;
}

function fitSize(w, h, max = THUMB_MAX) {
  const s = Math.min(1, max / Math.max(w, h));
  return [Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))];
}

function drawTo(src, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(src, 0, 0, w, h);
  return c;
}

async function bitmapThumb(f) {
  const bmp = await createImageBitmap(f);
  const [w, h] = fitSize(bmp.width, bmp.height);
  const canvas = drawTo(bmp, w, h);
  bmp.close?.();
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', 0.84));
  if (!blob) throw new Error('encode failed');
  return { blob };
}

/* Loads a video element for a file. `run` attaches the handlers; it must call ok or fail. */
function useVideo(f, ms, run) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(f);
    let timer = 0;
    const finish = (ok, value) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      v.removeAttribute('src');
      v.load();
      if (ok) resolve(value); else reject(value);
    };
    timer = setTimeout(() => finish(false, new Error('timeout')), ms);
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.onerror = () => finish(false, new Error('video'));
    run(v, (value) => finish(true, value), (err) => finish(false, err));
    v.src = url;
  });
}

function videoFrame(f) {
  return useVideo(f, 8000, (v, ok, fail) => {
    v.onloadeddata = () => { v.currentTime = 0.1; };
    v.onseeked = () => {
      const [w, h] = [v.videoWidth, v.videoHeight];
      if (!w || !h) return fail(new Error('no frame'));
      const [tw, th] = fitSize(w, h);
      drawTo(v, tw, th).toBlob((blob) => (blob ? ok({ blob, w, h }) : fail(new Error('encode'))), 'image/webp', 0.8);
    };
  });
}

/* Each day is a section with its own sticky date bar. */
const DAY_H = 44;
const DAY_GAP = 20;

function groupByDay(list) {
  const out = [];
  let cur = null;
  for (const it of list) {
    const k = it.ts ? ymd(it.ts) : 'none';
    if (!cur || cur.key !== k) {
      cur = { key: k, label: k === 'none' ? 'No date' : fmtDayLong(k), items: [] };
      out.push(cur);
    }
    cur.items.push(it);
  }
  return out;
}

function layoutBlocks(list, W) {
  const blocks = [];
  let y = 0;
  for (const g of groupByDay(list)) {
    const top = y;
    const lay = layoutGroup(g.items, W);
    const contentTop = top + DAY_H;
    blocks.push({ kind: 'day', y: top, bottom: contentTop + lay.height, label: g.label, n: g.items.length, ts: g.items[0] ? g.items[0].ts : 0 });
    for (const b of lay.blocks) {
      const yy = contentTop + b.y;
      blocks.push({ kind: 'block', it: b.it, x: b.x, y: yy, w: b.w, imgH: b.imgH, bottom: yy + b.imgH + capH() });
    }
    y = contentTop + lay.height + DAY_GAP;
  }
  return { blocks, height: Math.max(0, y - DAY_GAP) };
}

function layoutGroup(list, W) {
  if (S.layout === 'mixed') return layoutMixed(list, W);
  return layoutMixed(list, W);
}

/* How many shared columns a block spans: wide photos span more. */
function colsFor(W) {
  const n = Math.max(1, Math.floor((W + GAP) / (S.size + GAP)));
  return { n, w: (W - GAP * (n - 1)) / n };
}


/* Rows: justified rows. Every block in a row shares its height, so edges line up
   like a grid, while each photo keeps its own proportion. */
function layoutMixed(list, W) {
  const H = S.size;
  const rows = [];
  let i = 0;
  while (i < list.length) {
    let sum = 0, j = i;
    while (j < list.length) {
      sum += list[j].ratio;
      if (sum * H + GAP * (j - i) >= W) break;
      j++;
    }
    if (j >= list.length) {
      // last row of the whole group: stretch it to the width (capped) so short groups don't stop halfway
      let total = 0;
      for (let k = i; k < list.length; k++) total += list[k].ratio;
      rows.push({ items: list.slice(i), h: Math.min((W - GAP * (list.length - i - 1)) / total, H * 1.6) });
      break;
    }
    const hWith = (W - GAP * (j - i)) / sum;
    if (j > i) {
      const hWithout = (W - GAP * (j - i - 1)) / (sum - list[j].ratio);
      if (Math.abs(hWithout - H) < Math.abs(hWith - H)) {
        rows.push({ items: list.slice(i, j), h: hWithout });
        i = j;
        continue;
      }
    }
    rows.push({ items: list.slice(i, j + 1), h: hWith });
    i = j + 1;
  }
  const blocks = [];
  let y = 0;
  for (const r of rows) {
    let x = 0;
    for (const it of r.items) {
      const w = it.ratio * r.h;
      blocks.push({ it, x, y, w, imgH: r.h });
      x += w + GAP;
    }
    y += r.h + capH() + GAP_ROW;
  }
  return { blocks, height: Math.max(0, y - GAP_ROW) };
}

function measureStickyBar() {
  const sb = $('#stickybar');
  if (sb) document.documentElement.style.setProperty('--tb-h', R(sb.offsetHeight));
}

/* Wall chrome: a date pill that names the day at the top of the view. */
const TOP_H = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 64;
const isPhone = () => window.matchMedia('(max-width: 760px)').matches;
const barH = () => (isPhone() ? 0 : $('.stickybar')?.offsetHeight || 0);
const wallY = () => ($('#wall')?.getBoundingClientRect().top ?? 0) + window.scrollY;

function buildWallChrome() {
  $('.datepill')?.remove();
  const days = LAY.days || [];
  if (!days.length) return;
  const pill = document.createElement('div');
  pill.className = 'datepill';
  pill.setAttribute('aria-hidden', 'true');
  $('.main').appendChild(pill);
  syncWallChrome();
}

function syncWallChrome() {
  const days = LAY.days || [];
  const pill = $('.datepill');
  if (!days.length || !pill) return;
  const anchor = window.scrollY + barH() + TOP_H() + 8 - wallY();
  let cur = days[0];
  for (const d of days) { if (d.y <= anchor) cur = d; else break; }
  if (pill.textContent !== cur.label) pill.textContent = cur.label;
  pill.style.top = `${TOP_H() + barH() + 12}px`;
  // the pill only stands in for a day header that has scrolled out of view
  const headerScreenY = wallY() + cur.y - window.scrollY;
  pill.hidden = headerScreenY >= barH() + TOP_H() - 4;
}

function relayout() {
  const wall = $('#wall');
  if (!wall || !S.base) return;
  measureStickyBar();
  const lay = layoutBlocks(S.list, wall.clientWidth || 800);
  LAY.blocks = lay.blocks;
  LAY.bands = new Map();
  LAY.blocks.forEach((b, i) => {
    const b0 = Math.floor(b.y / BAND), b1 = Math.floor(b.bottom / BAND);
    for (let k = b0; k <= b1; k++) {
      if (!LAY.bands.has(k)) LAY.bands.set(k, []);
      LAY.bands.get(k).push(i);
    }
  });
  wall.style.height = R(lay.height);
  for (const el of LAY.mounted.values()) el.remove();
  LAY.mounted.clear();
  LAY.days = LAY.blocks.filter((b) => b.kind === 'day');
  buildWallChrome();
  update();
}

function update() {
  const wall = $('#wall');
  if (!wall || !LAY.blocks.length) return;
  const top = -wall.getBoundingClientRect().top;
  const a = top - 1000, b = top + window.innerHeight + 1200;
  const want = new Set();
  const first = Math.max(0, Math.floor(a / BAND)), last = Math.max(0, Math.floor(b / BAND));
  for (let k = first; k <= last; k++) {
    for (const i of LAY.bands.get(k) || []) {
      const bl = LAY.blocks[i];
      if (bl.y <= b && bl.bottom >= a) want.add(i);
    }
  }
  for (const [i, el] of LAY.mounted) {
    if (!want.has(i)) { el.remove(); LAY.mounted.delete(i); }
  }
  for (const i of want) if (!LAY.mounted.has(i)) mount(i, wall);
  LAY.visible = new Set();
  for (const i of want) if (LAY.blocks[i].kind === 'block') LAY.visible.add(LAY.blocks[i].it.id);
  syncWallChrome();
}

function mount(i, wall) {
  const bl = LAY.blocks[i];
  let el;
  if (bl.kind === 'day') {
    el = document.createElement('div');
    el.className = 'dgroup';
    el.style.top = R(bl.y);
    el.style.height = R(bl.bottom - bl.y);
    el.innerHTML = `<div class="datebar">${esc(bl.label)}<span class="n">${bl.n}</span></div>`;
  } else {
    el = document.createElement('figure');
    el.className = `block${S.sel.has(bl.it.id) ? ' is-sel' : ''}`;
    el.dataset.id = bl.it.id;
    el.style.left = R(bl.x);
    el.style.top = R(bl.y);
    el.style.width = R(bl.w);
    el.innerHTML = blockHTML(bl.it, bl.imgH);
  }
  wall.appendChild(el);
  LAY.mounted.set(i, el);
  if (bl.kind === 'block') showFrame(el.querySelector('.frame'), bl.it);
}

function blockHTML(it, imgH) {
  const id = esc(it.id), title = esc(it.prompt || it.file), sel = S.sel.has(it.id);
  const meta = [fmtDate(it.ts), it.model].filter(Boolean).join(' · ');
  const caption = capOn() ? `<figcaption class="cap"><span class="t">${title}</span><span class="m">${esc(meta)}</span></figcaption>` : '';
  return `<div class="frame" style="height:${R(imgH)}">
      <img alt="" decoding="async">
      <button class="open" type="button" data-open="${id}" aria-label="Open ${title}"></button>
      <button class="pick" type="button" data-pick="${id}" aria-pressed="${sel}" aria-label="Select ${title}"></button>
      ${it.isVideo ? `<span class="badge">${icon('play')}Video</span>` : ''}
      ${isFav(it) ? `<span class="fav">${icon('star')}Fav</span>` : ''}
    </div>
    ${caption}`;
}

async function showFrame(frame, it) {
  if (!frame) return;
  const img = frame.querySelector('img');
  img.addEventListener('error', () => frame.classList.add('nofile'), { once: true });
  const cached = thumbURL.get(it.key);
  if (cached) { img.src = cached; return; }
  let u = await urlFor(it, true);
  if (!u && !it.isVideo) u = await originalURL(it);
  if (!frame.isConnected) return;
  if (!u) return frame.classList.add('nofile');
  img.src = u;
}

const originals = new Map();
async function originalURL(it) {
  if (originals.has(it.id)) return originals.get(it.id);
  const f = await fileOf(it);
  if (!f) return null;
  const u = URL.createObjectURL(f);
  originals.set(it.id, u);
  if (originals.size > 60) {
    const oldest = originals.keys().next().value;
    if (oldest !== it.id) { URL.revokeObjectURL(originals.get(oldest)); originals.delete(oldest); }
  }
  return u;
}

let scrollRaf = 0;
function onScroll() {
  if (scrollRaf || !S.base) return;
  scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; update(); });
}

let progressT0 = 0;
function progress(label, n, total) {
  const p = $('#progress');
  p.hidden = false;
  if (n <= 1 || !progressT0) progressT0 = performance.now();
  const secs = n > 1 && total ? Math.round(((performance.now() - progressT0) / n) * (total - n) / 1000) : 0;
  const left = secs >= 3 ? ` · about ${secs < 90 ? `${secs} s` : `${Math.round(secs / 60)} min`} left` : '';
  p.innerHTML = `<div class="pl"><span>${esc(label)}</span>${total ? `<span>${n.toLocaleString()} / ${total.toLocaleString()}${left}</span>` : ''}</div>${total ? `<div class="pb"><i style="width:${Math.round((100 * n) / total)}%"></i></div>` : ''}`;
}
const progressDone = () => { $('#progress').hidden = true; };

const hasPopover = 'popover' in HTMLElement.prototype;
const showPop = (el) => { if (hasPopover) { try { el.showPopover(); } catch {} } else el.hidden = false; };
const hidePop = (el) => { if (hasPopover) { try { el.hidePopover(); } catch {} } else el.hidden = true; };

let toastT = 0;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  showPop(t);
  if (action) t.querySelector('button').onclick = () => { action.fn(); hidePop(t); };
  clearTimeout(toastT);
  toastT = setTimeout(() => hidePop(t), action ? 6000 : 2600);
}

const fieldHTML = (f) => `<label class="field"><span>${esc(f.label)}</span>${f.type === 'select'
  ? `<select name="${esc(f.name)}">${optsOf(f.options, f.value)}</select>`
  : `<input name="${esc(f.name)}" value="${esc(f.value || '')}" autocomplete="off">`}</label>`;

function dialog({ title, html = '', fields = [], actions }) {
  const d = $('#dialog');
  actions = actions || [{ label: 'Cancel', value: '' }, { label: 'OK', value: 'ok', solid: true }];
  return new Promise((resolve) => {
    d.innerHTML = `<form method="dialog" class="dbody">
      <h2 id="dialog-title">${esc(title)}</h2>${html}
      ${fields.map(fieldHTML).join('')}
      <div class="dact">${actions.map((a) => `<button class="btn${a.solid ? ' solid' : a.danger ? ' danger' : ' text'}" value="${esc(a.value)}">${esc(a.label)}</button>`).join('')}</div>
    </form>`;
    const form = d.querySelector('form');
    d.addEventListener('close', () => resolve({ action: d.returnValue, data: Object.fromEntries(new FormData(form)) }), { once: true });
    d.showModal();
    (form.querySelector('input,select') || form.querySelector('.solid') || form.querySelector('.dact .btn:not(.danger)'))?.focus();
  });
}

async function askText(title, label) {
  const r = await dialog({ title, fields: [{ name: 'v', label, value: '' }], actions: [{ label: 'Cancel', value: '' }, { label: 'Save', value: 'ok', solid: true }] });
  return r.action === 'ok' ? (r.data.v || '').trim() || null : null;
}

async function addToAlbum(ids) {
  const r = await dialog({
    title: 'Add to album',
    fields: [
      { name: 'album', label: 'Album', type: 'select', options: [['', 'New album…'], ...S.albums.map((a) => [a.id, a.name])] },
      { name: 'name', label: 'New album name', value: '' },
    ],
    actions: [{ label: 'Cancel', value: '' }, { label: 'Add', value: 'ok', solid: true }],
  });
  if (r.action !== 'ok') return null;
  let album = S.albums.find((a) => a.id === r.data.album);
  if (!album) {
    const name = (r.data.name || '').trim();
    if (!name) return null;
    album = { id: uid(), name, ids: [] };
    S.albums.push(album);
  }
  album.ids = uniq([...album.ids, ...ids]);
  await saveAlbums();
  toast(`Added to ${album.name}`);
  return album;
}

function openMenu() {
  $('#dialog').innerHTML = `<div class="dbody">
    <h2 id="dialog-title">Data and help</h2>
    <ul class="menu">
      <li><button type="button" data-menu="keys">Keyboard shortcuts</button></li>
    </ul>
  </div>`;
  $('#dialog').showModal();
}

function openKeys() {
  return dialog({
    title: 'Keyboard shortcuts',
    html: `<dl class="keys">
      <dt>/</dt><dd>Search</dd>
      <dt>← →</dt><dd>Previous and next block</dd>
      <dt>F</dt><dd>Favourite (viewer)</dd>
      <dt>I</dt><dd>Details (viewer)</dd>
      <dt>Z</dt><dd>Actual size (viewer)</dd>
      <dt>Ctrl/⌘ A</dt><dd>Select all shown</dd>
      <dt>Esc</dt><dd>Clear selection</dd>
    </dl>`,
    actions: [{ label: 'Done', value: '', solid: true }],
  });
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}



function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [name, ...rest] = raw.split('/');
  let arg = rest.join('/');
  try { arg = decodeURIComponent(arg); } catch {}
  S.page = { name: name || 'projects', arg };
  S.sel.clear();
  window.scrollTo(0, 0);
  render();
}

function navFor(name) {
  if (name === 'album' || name === 'smart') return 'albums';
  if (name === 'project') return 'projects';
  return name;
}

function render() {
  $('#q').disabled = !S.items.length;
  $('#q').placeholder = 'Search prompts and filenames';
  $('.datepill')?.remove();
  const v = $('#view');
  const name = S.page.name;
  $$('[data-nav]').forEach((a) => {
    if (a.dataset.nav === navFor(name)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (!S.items.length) {
    S.base = null;
    v.innerHTML = introHTML();
    document.title = 'flow — Takeout viewer, runs locally';
    return;
  }
  if (name === 'project') {
    openProject();
  } else if (name === 'projects') {
    S.base = null;
    v.innerHTML = projectsHTML();
  } else if (name === 'albums') {
    S.base = null;
    v.innerHTML = albumsHTML();
  } else if (name === 'album') {
    openAlbum();
  } else if (name === 'smart') {
    const arg = S.page.arg;
    S.base = null;
    if (!arg) { S.base = null; v.innerHTML = albumsHTML(); }
    else if (arg.startsWith('f:')) v.innerHTML = folderPageHTML(arg);
    else openSmart();
  } else if (name === 'favs') {
    gallery('Favourites', S.items.filter(isFav), '');
  } else if (name === 'videos') {
    gallery('Videos', S.items.filter((i) => i.isVideo), '');
  } else {
    gallery('All photos', S.items, '');
  }
  $$('.cell[data-cell]').forEach(loadMosaicCell);
  document.title = pageTitle();
}

const THEMES = ['auto', 'light', 'dark'];
const themePref = () => { try { return localStorage.getItem('flow-theme') || 'auto'; } catch { return 'auto'; } };
function applyTheme() {
  const t = themePref();
  document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
  const btn = document.querySelector('[data-act="theme"]');
  if (btn) btn.title = btn.getAttribute('aria-label') + `: ${t}`;
}
function cycleTheme() {
  const next = THEMES[(THEMES.indexOf(themePref()) + 1) % THEMES.length];
  try { localStorage.setItem('flow-theme', next); } catch {}
  applyTheme();
  toast(`Theme: ${next}`);
}

function pageTitle() {
  const h = document.querySelector('.channel-title');
  return h ? `${h.textContent} · flow` : 'flow — Takeout viewer, runs locally';
}

function introHTML() {
  return `<section class="intro" id="intro">
    <p class="eyebrow">Google Flow Takeout viewer</p>
    <h1>Your Flow photos, in your browser.</h1>
    <p class="lede">Choose the folder from your Takeout export that contains <span class="mono">Flow/media</span>. Previews are read on this device. Nothing is uploaded.</p>
    <ol class="steps">
      <li><span>1</span>Choose the folder</li>
      <li><span>2</span>Wait while previews are read</li>
      <li><span>3</span>Browse, search and favourite</li>
    </ol>
    ${S.root && S.needsPerm ? '<p class="proof">Your library is remembered on this device. Allow access once to read it again.</p>' : ''}
    <button class="btn solid" type="button" data-act="${S.root ? 'reconnect' : 'pick'}">${icon('folder')}${S.root ? 'Reconnect folder' : 'Choose folder'}</button>
    <p class="drop-hint">Or drop the folder anywhere on this page.</p>
  </section>`;
}

function gallery(title, base, extra) {
  S.base = base;
  S.metaExtra = extra || '';
  const deleteBtn = S.page.name === 'album' ? `<button type="button" class="btn text" data-act="delete-album" data-id="${esc(S.page.arg)}">Delete album</button>` : '';
  $('#view').innerHTML = `${channelHead(title, '', deleteBtn, 'meta')}${wallHTML(base)}`;
  refreshList();
}

function openAlbum() {
  const album = S.albums.find((a) => a.id === S.page.arg);
  if (!album) {
    toast('That album no longer exists.');
    location.hash = '#/albums';
    return;
  }
  const ids = new Set(album.ids);
  gallery(album.name, S.items.filter((i) => ids.has(i.id)), 'Album');
}


function mosaicHTML(items) {
  const xs = items.slice(0, 4);
  const cells = xs.map((it) => `<div class="cell" data-cell="${esc(it.id)}" style="--r:${(it.ratio || 1).toFixed(3)}"><img alt=""></div>`);
  return `<div class="mosaic${xs.length === 1 ? ' one' : ''}">${cells.join('')}</div>`;
}

async function loadMosaicCell(cell) {
  const it = S.byId.get(cell.dataset.cell);
  if (!it) return;
  const u = await urlFor(it, true);
  if (!u || !cell.isConnected) return;
  cell.querySelector('img').src = u;
}

function toolbarHTML(base) {
  const vals = (k) => uniq(base.map((i) => i[k]).filter(Boolean)).sort();
  const sel = (name, label, first, pairs) => `<label class="field"><span>${label}</span><span class="sel"><select data-f="${name}">${optsOf([['', first], ...pairs], S.f[name])}</select></span></label>`;
  const seg = (label, buttons) => `<div class="field"><span>${label}</span><div class="seg" role="group" aria-label="${label}">${buttons}</div></div>`;
  const order = [['newest', 'Newest'], ['oldest', 'Oldest']].map(([v, l]) =>
    `<button type="button" data-sort="${v}" aria-pressed="${S.sort === v}">${l}</button>`).join('');
  const size = ZOOM_LABELS.map((l, k) =>
    `<button type="button" data-zoom="${k}" aria-pressed="${S.zoom === k}" aria-label="Size ${l}" title="Size ${l}">${l}</button>`).join('');
  return `
    <details class="filters"${filterCount() ? ' open' : ''}><summary class="btn">${icon('filter')}Filters${filterCount() ? ` · ${filterCount()}` : ''}</summary><div class="filters-body">${sel('type', 'Type', 'All types', [['photo', 'Photos'], ['video', 'Videos']])}${sel('model', 'Model', 'All models', vals('model').map((v) => [v, v]))}<label class="field"><span>Date</span><button type="button" class="pill" id="datebtn" data-act="calendar">${esc(dateLabel())}</button></label></div></details>
    <details class="filters view"><summary class="btn">${icon('sliders')}View</summary><div class="filters-body">${seg('Order', order)}${seg('Size', size)}</div></details>
    ${filtersOn() ? '<button type="button" class="btn text" data-act="reset">Clear filters</button>' : ''}
    <span class="grow"></span>
    <button type="button" class="btn text" data-act="select-all">Select all</button>`;
}

function syncToolbar() {
  const summary = $('#toolbar details.filters summary');
  if (summary) summary.innerHTML = `${icon('filter')}Filters${filterCount() ? ` · ${filterCount()}` : ''}`;
  const reset = $('#toolbar [data-act="reset"]');
  if (filtersOn() && !reset) $('#toolbar .grow')?.insertAdjacentHTML('beforebegin', '<button type="button" class="btn text" data-act="reset">Clear filters</button>');
  if (!filtersOn() && reset) reset.remove();
}

function refreshList() {
  if (!S.base) return;
  S.list = sortItems(applyFilters(S.base));
  S.lastList = S.list.map((i) => i.id);
  const n = S.list.length;
  const meta = $('#meta');
  const total = S.base.length;
  const count = n === total ? `${n.toLocaleString()} ${n === 1 ? 'block' : 'blocks'}` : `${n.toLocaleString()} of ${total.toLocaleString()} blocks`;
  if (meta) meta.textContent = [count, S.metaExtra].filter(Boolean).join(' · ');
  syncToolbar();
  const wall = $('#wall');
  LAY.mounted = new Map();
  LAY.blocks = [];
  wall.querySelectorAll('.block, .dgroup, .empty').forEach((e) => e.remove());
  if (!n) {
    wall.style.height = 'auto';
    wall.insertAdjacentHTML('beforeend', '<div class="empty"><p>Nothing matches.</p><button type="button" class="btn text" data-act="reset">Clear filters</button></div>');
  } else {
    relayout();
  }
  renderSelbar();
}

function renderSelbar() {
  const bar = $('#selbar');
  document.body.classList.toggle('selecting', S.sel.size > 0);
  if (bar) {
    bar.hidden = !S.sel.size;
    if (S.sel.size) {
      bar.innerHTML = `<span class="sel-count">${S.sel.size} selected</span>
        <button type="button" class="btn text" data-bulk="fav">Favourite</button>
        <button type="button" class="btn text" data-bulk="album">Add to album</button>
        <button type="button" class="btn text" data-bulk="copy">Copy prompts</button>
        <button type="button" class="btn text danger" data-bulk="delete">Delete</button>
        <span class="grow"></span>
        <button type="button" class="btn text" data-bulk="clear">Cancel</button>`;
    }
  }
  measureStickyBar();
}

function toggleSel(id, on = !S.sel.has(id)) {
  if (on) S.sel.add(id); else S.sel.delete(id);
  const el = $(`.block[data-id="${CSS.escape(id)}"]`);
  if (el) {
    el.classList.toggle('is-sel', on);
    el.querySelector('.pick')?.setAttribute('aria-pressed', String(on));
  }
  renderSelbar();
}

/* Touch: press and hold a photo to select it; a normal tap still opens it. */
let pressT = 0, pressedSel = false;
document.addEventListener('pointerdown', (e) => {
  const block = e.pointerType === 'touch' && e.target.closest?.('#wall .block');
  if (!block) return;
  pressedSel = false;
  pressT = setTimeout(() => {
    pressedSel = true;
    toggleSel(block.dataset.id);
    repaintSelection();
    if (navigator.vibrate) navigator.vibrate(12);
  }, 500);
});
['pointerup', 'pointercancel', 'pointermove'].forEach((t) => document.addEventListener(t, () => clearTimeout(pressT), { passive: true }));
document.addEventListener('click', (e) => {
  if (!pressedSel) return;
  pressedSel = false;
  e.preventDefault();
  e.stopPropagation();
}, true);

function repaintSelection() {
  for (const el of LAY.mounted.values()) {
    const on = S.sel.has(el.dataset.id);
    el.classList.toggle('is-sel', on);
    el.querySelector('.pick')?.setAttribute('aria-pressed', String(on));
  }
  renderSelbar();
}

async function bulk(act) {
  const ids = [...S.sel];
  if (act === 'clear') { S.sel.clear(); return repaintSelection(); }
  if (!ids.length) return;
  if (act === 'fav') {
    const all = ids.every((id) => isFav(S.byId.get(id)));
    ids.forEach((id) => setU(id, { fav: !all }));
    toast(all ? 'Removed from favourites' : 'Added to favourites');
    return render();
  }
  if (act === 'album') {
    await addToAlbum(ids);
    return;
  }
  if (act === 'copy') {
    const txt = ids.map((id) => S.byId.get(id).prompt).filter(Boolean).join('\n\n');
    try { await navigator.clipboard.writeText(txt); toast('Prompts copied'); } catch { toast('Clipboard blocked'); }
    return;
  }  if (act === 'delete') {
    if (await deleteItems(ids)) { S.sel.clear(); render(); }
  }
}

const curId = () => V.ids[V.i];


function closeViewer() { $('#viewer').close(); }





async function viewerAct(a) {
  const id = curId(), it = S.byId.get(id);
  if (!it) return;
  switch (a) {
    case 'close': return closeViewer();
    case 'prev': return move(-1);
    case 'next': return move(1);
    case 'fav': setU(id, { fav: !isFav(it) }); return paintViewer();
    case 'album': await addToAlbum([id]); return paintViewer();
    case 'zoom':
      V.zoom = !V.zoom;
      $('#vmedia').classList.toggle('zoomed', V.zoom);
      return paintViewer();
    case 'info':
      $('#viewer').classList.toggle('side-open');
      return paintViewer();
    case 'open-image': {
      const w = window.open('', '_blank');
      const u = await originalURL(it);
      if (!u) { if (w) w.close(); return toast('Reconnect the folder to open the original'); }
      if (w) w.location = u; else window.open(u, '_blank');
      return;
    }
    case 'open-json': {
      const info = S.infos[id];
      if (!info) return toast('This photo has no info file');
      window.open(URL.createObjectURL(new Blob([JSON.stringify(info, null, 2)], { type: 'application/json' })), '_blank');
      return;
    }
    case 'copy': return copyImage(it);
    case 'copy-prompt':
      try { await navigator.clipboard.writeText(it.prompt); toast('Prompt copied'); } catch { toast('Clipboard blocked'); }
      return;
    case 'download': {
      const f = await fileOf(it);
      return f ? download(f, it.file) : toast('Reconnect the folder to download');
    }    case 'delete': {
      if (!(await deleteItems([id]))) return;
      V.ids = V.ids.filter((x) => x !== id);
      if (!V.ids.length) return closeViewer();
      V.i = Math.min(V.i, V.ids.length - 1);
      paintViewer();
      return loadViewerMedia();
    }
  }
}

async function copyImage(it) {
  if (it.isVideo) return toast('Videos cannot be copied as images');
  const f = await fileOf(it);
  if (!f) return toast('Reconnect the folder to copy');
  try {
    const bmp = await createImageBitmap(f);
    const c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    c.getContext('2d').drawImage(bmp, 0, 0);
    bmp.close?.();
    const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Image copied');
  } catch { toast('The browser blocked copying the image'); }
}

async function deleteItems(ids) {
  const r = await dialog({
    title: ids.length === 1 ? 'Delete this block?' : `Delete ${blocksText(ids.length)}?`,
    html: '<p>This removes the file from disk. There is no trash for this.</p>',
    actions: [{ label: 'Cancel', value: '' }, { label: 'Delete', value: 'ok', danger: true }],
  });
  if (r.action !== 'ok') return false;
  if (!S.root) {
    toast('This browser cannot delete files from the folder.');
    return false;
  }
  let perm = 'denied';
  try { perm = await S.root.requestPermission({ mode: 'readwrite' }); } catch {}
  if (perm !== 'granted') { toast('Write access was not granted'); return false; }

  const gone = new Set();
  for (const id of ids) {
    const it = S.byId.get(id);
    if (!it) continue;
    try {
      const dir = await dirOf(it);
      await dir.removeEntry(it.file);
      await dir.removeEntry(`${it.id}_metadata.json`).catch(() => {});
      gone.add(id);
    } catch {}
  }
  S.items = S.items.filter((i) => !gone.has(i.id));
  gone.forEach((id) => {
    S.byId.delete(id); S.files.delete(id); S.sel.delete(id);
    S.user.delete(id); DB.del('user', id);
  });
  S.albums.forEach((a) => { a.ids = a.ids.filter((x) => !gone.has(x)); });
  await Promise.all([saveAlbums(), DB.put('meta', 'index', S.items)]);
  toast(`Deleted ${gone.size}`);
  return gone.size > 0;
}

async function newAlbum() {
  const name = await askText('New album', 'Album name');
  if (!name) return;
  S.albums.push({ id: uid(), name, ids: [] });
  await saveAlbums();
  render();
}

async function deleteAlbum(id) {
  const r = await dialog({
    title: 'Delete this album?',
    html: '<p>The blocks stay in your library. Only the album goes.</p>',
    actions: [{ label: 'Cancel', value: '' }, { label: 'Delete', value: 'ok', danger: true }],
  });
  if (r.action !== 'ok') return;
  S.albums = S.albums.filter((a) => a.id !== id);
  await saveAlbums();
  location.hash = '#/albums';
}

function setSelectionFromEvent(e, id) {
  if (S.sel.size || e.shiftKey || e.metaKey || e.ctrlKey) { toggleSel(id); return true; }
  return false;
}

function onClick(e) {
  const t = e.target;
  let el;
  if ((el = t.closest('[data-menu]'))) {
    $('#dialog').close();
    return runMenu(el.dataset.menu);
  }
  if ((el = t.closest('[data-jump]'))) return openViewer(el.dataset.jump, V.side[el.dataset.kind] || [el.dataset.jump]);
  if ((el = t.closest('[data-strip]'))) {
    V.i = V.ids.indexOf(el.dataset.strip);
    paintViewer();
    return loadViewerMedia();
  }
  if ((el = t.closest('[data-ptab]'))) {
    S.f.type = el.dataset.ptab;
    pressOne($$('[data-ptab]'), el);
    return refreshList();
  }
  if ((el = t.closest('#viewer [data-v]'))) return viewerAct(el.dataset.v);
  if ((el = t.closest('[data-expand]'))) {
    const p = el.previousElementSibling;
    p.classList.toggle('expanded');
    el.textContent = p.classList.contains('expanded') ? 'Show less' : 'Show more';
    return;
  }
  if ((el = t.closest('[data-bulk]'))) return bulk(el.dataset.bulk);
  if ((el = t.closest('[data-pick]'))) return toggleSel(el.dataset.pick);
  if ((el = t.closest('[data-open]'))) {
    const id = el.dataset.open;
    if (setSelectionFromEvent(e, id)) return;
    return openViewer(id, S.lastList);
  }
  if ((el = t.closest('[data-zoom]'))) {
    S.zoom = Number(el.dataset.zoom);
    S.size = PRESETS[S.layout][S.zoom];
    pressOne($$('[data-zoom]'), el);
    return relayout();
  }
  if ((el = t.closest('[data-sort]'))) {
    S.sort = el.dataset.sort;
    pressOne($$('[data-sort]'), el);
    return refreshList();
  }
  if ((el = t.closest('[data-act="calendar"]'))) return openCalendar(el);
  if ((el = t.closest('[data-act]'))) return runAct(el.dataset.act, el.dataset);
}

function onChange(e) {
  const t = e.target;
  if (t.dataset.f) {
    S.f[t.dataset.f] = t.value;
    return refreshList();
  }
}



function onSearch(e) {
  S.q = e.target.value.trim().toLowerCase();
  refreshList();
}

/* Arrow keys move focus to the nearest photo in that direction on the wall. */
function moveWallFocus(dir) {
  const cur = document.activeElement?.closest?.('#wall .block');
  const blocks = [...document.querySelectorAll('#wall .block')];
  if (!blocks.length) return;
  if (!cur) return blocks[0].querySelector('.open').focus();
  const c = cur.getBoundingClientRect();
  const cx = c.left + c.width / 2, cy = c.top + c.height / 2;
  let best = null, bestScore = Infinity;
  for (const b of blocks) {
    if (b === cur) continue;
    const r = b.getBoundingClientRect();
    const dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
    const along = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy;
    if (along <= 1) continue;
    const across = dir === 'right' || dir === 'left' ? Math.abs(dy) : Math.abs(dx);
    const score = along + across * 2;
    if (score < bestScore) { bestScore = score; best = b; }
  }
  if (best) { best.querySelector('.open').focus(); best.scrollIntoView({ block: 'nearest' }); }
}

function onKey(e) {
  if (e.target.id === 'q' && e.key === 'Escape') { e.target.value = ''; onSearch({ target: e.target }); return; }
  if ($('#dialog').open) return;
  if ($('#viewer').open) return onViewerKey(e);
  if (e.target.closest && e.target.closest('input,textarea,select')) {
    if (e.key === 'Escape') e.target.blur();
    return;
  }
  if (e.key === '/') { e.preventDefault(); $('#q').focus(); return; }
  const arrows = { ArrowRight: 'right', ArrowLeft: 'left', ArrowDown: 'down', ArrowUp: 'up' };
  if (arrows[e.key] && document.activeElement?.closest?.('#wall')) { e.preventDefault(); return moveWallFocus(arrows[e.key]); }
  if (e.key === '?') { openKeys(); return; }
  if (e.key === 'Escape' && S.sel.size) { S.sel.clear(); repaintSelection(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a' && S.list.length) {
    e.preventDefault();
    S.list.forEach((i) => S.sel.add(i.id));
    repaintSelection();
  }
}


function runAct(act, ds) {
  switch (act) {
    case 'pick': return pickFolder();
    case 'theme': return cycleTheme();
    case 'reconnect': return reconnect();
    case 'menu': return openMenu();
    case 'select-all':
      if (!S.list.length) return;
      S.list.forEach((i) => S.sel.add(i.id));
      return repaintSelection();
    case 'reset':
      S.f = { ...FILTER0 };
      S.q = '';
      $('#q').value = '';
      return render();
    case 'new-album': return newAlbum();
    case 'delete-album': return deleteAlbum(ds.id);
    default: return undefined;
  }
}

async function runMenu(v) {
  if (v === 'keys') return openKeys();
}

/* Drop a folder onto the intro page. Needs the File System Access drag API (Chromium). */
async function onDrop(e) {
  const intro = $('#intro');
  if (!intro) return;
  e.preventDefault();
  intro.classList.remove('dropping');
  const item = [...(e.dataTransfer?.items || [])].find((i) => i.kind === 'file');
  if (!item || !item.getAsFileSystemHandle) return toast('Dropping a folder needs Chrome or Edge. Use Choose folder instead.');
  const handle = await item.getAsFileSystemHandle();
  if (!handle || handle.kind !== 'directory') return toast('Drop a folder, not a file.');
  S.root = handle;
  await DB.put('handles', 'root', handle);
  return scan(walk(handle));
}

function bindEvents() {
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  $('#q').addEventListener('input', debounce(onSearch, 150));
  $('#fileFallback').addEventListener('change', onFallback);
  const vw = $('#viewer');
  vw.addEventListener('close', () => {
    if (V.url) { URL.revokeObjectURL(V.url); V.url = null; }
  });
  let touchX = null;
  vw.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  vw.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('dragover', (e) => {
    const intro = $('#intro');
    if (!intro) return;
    e.preventDefault();
    intro.classList.add('dropping');
  });
  document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('#intro')?.classList.remove('dropping'); });
  document.addEventListener('drop', onDrop);
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', debounce(() => { if (S.base) relayout(); }, 150));
}

const CAL = { year: 0, month: 0 };
const pad2 = (n) => String(n).padStart(2, '0');

function fmtPeriod(p) {
  if (p.length === 10) return new Date(`${p}T12:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  return `${monthName(p)} ${p.slice(0, 4)}`;
}
const dateLabel = () => (S.f.period ? fmtPeriod(S.f.period) : 'Any date');
const dayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const dayLabels = new Map();
const fmtDayLong = (key) => {
  if (!dayLabels.has(key)) dayLabels.set(key, dayLong.format(new Date(`${key}T12:00`)));
  return dayLabels.get(key);
};

function openCalendar(anchor) {
  let pop = $('#calendar');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'calendar';
    pop.className = 'calendar';
    pop.setAttribute('popover', 'auto');
    if (!hasPopover) pop.hidden = true;
    pop.addEventListener('click', onCalendarClick);
    document.body.appendChild(pop);
  }
  const newest = S.items.reduce((m, i) => Math.max(m, i.ts || 0), 0);
  const shown = S.f.period ? new Date(`${S.f.period.length === 10 ? S.f.period : `${S.f.period}-01`}T12:00`) : new Date(newest || Date.now());
  CAL.year = shown.getFullYear();
  CAL.month = shown.getMonth();
  paintCalendar();
  const r = anchor.getBoundingClientRect();
  pop.style.top = R(r.bottom + 8);
  pop.style.left = R(Math.max(12, Math.min(r.left, window.innerWidth - 300)));
  showPop(pop);
}

function hideCalendar() {
  const pop = $('#calendar');
  if (pop) hidePop(pop);
}

function paintCalendar() {
  const pop = $('#calendar');
  if (!pop) return;
  const counts = new Map();
  for (const it of S.items) if (it.ts) counts.set(ymd(it.ts), (counts.get(ymd(it.ts)) || 0) + 1);
  const days = new Date(CAL.year, CAL.month + 1, 0).getDate();
  const lead = (new Date(CAL.year, CAL.month, 1).getDay() + 6) % 7;
  const selKey = S.f.period.length === 10 ? S.f.period : '';
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cal-day pad" aria-hidden="true"></span>');
  for (let d = 1; d <= days; d++) {
    const key = `${CAL.year}-${pad2(CAL.month + 1)}-${pad2(d)}`;
    const n = counts.get(key) || 0;
    cells.push(`<button type="button" class="cal-day${n ? ' has' : ''}${key === selKey ? ' sel' : ''}" data-day="${key}"${n ? '' : ' disabled'} aria-label="${esc(fmtDayLong(key))}, ${blocksText(n)}">${d}</button>`);
  }
  const title = new Date(CAL.year, CAL.month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  pop.innerHTML = `
    <div class="cal-head">
      <button type="button" class="btn text" data-cal="-1" aria-label="Previous month">${icon('left')}</button>
      <span class="cal-title">${esc(title)}</span>
      <button type="button" class="btn text" data-cal="1" aria-label="Next month">${icon('right')}</button>
    </div>
    <div class="cal-week" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => `<span>${w}</span>`).join('')}</div>
    <div class="cal-grid">${cells.join('')}</div>
    <div class="cal-foot"><button type="button" class="btn text" data-day="">Any date</button></div>`;
}

function onCalendarClick(e) {
  const t = e.target.closest('[data-cal], [data-day]');
  if (!t) return;
  if (t.dataset.cal !== undefined) {
    const dt = new Date(CAL.year, CAL.month + Number(t.dataset.cal), 1);
    CAL.year = dt.getFullYear();
    CAL.month = dt.getMonth();
    return paintCalendar();
  }
  S.f.period = t.dataset.day || '';
  hideCalendar();
  const btn = $('#datebtn');
  if (btn) btn.textContent = dateLabel();
  refreshList();
}


const normPrompt = (p) => (p || '').trim().toLowerCase().replace(/\s+/g, ' ');

function promptPeers(it) {
  const k = normPrompt(it.prompt);
  if (!k) return [];
  return (peerIndexFor().get(k) || []).filter((o) => o.id !== it.id);
}

/* Smart albums are rebuilt from the library on every visit and never saved. */

async function probeVideos() {
  await mapLimit(S.items.filter((it) => it.isVideo && !it.width), 3, async (it) => {
    const f = await fileOf(it);
    if (!f) return;
    const d = await probeVideo(f).catch(() => null);
    if (d) learnSize(it, d.w, d.h);
  });
}

function probeVideo(f) {
  return useVideo(f, 2500, (v, ok, fail) => {
    v.preload = 'metadata';
    v.onloadedmetadata = () => (v.videoWidth ? ok({ w: v.videoWidth, h: v.videoHeight }) : fail(new Error('no size')));
  });
}

let saveT = 0;
function saveIndexSoon() {
  clearTimeout(saveT);
  saveT = setTimeout(() => DB.put('meta', 'index', S.items), 1500);
}

let relT = 0;
function relayoutSoon() {
  clearTimeout(relT);
  relT = setTimeout(() => { if (S.base) relayout(); }, 500);
}

/* A video's real size, learned from its thumbnail when the index had none. */
function learnSize(it, w, h) {
  it.width = w;
  it.height = h;
  derive(it);
  saveIndexSoon();
  relayoutSoon();
}

function promptGroups() {
  const visible = S.items;
  const byPrompt = new Map();
  for (const it of visible) {
    const k = normPrompt(it.prompt);
    if (!k) continue;
    if (!byPrompt.has(k)) byPrompt.set(k, []);
    byPrompt.get(k).push(it);
  }
  return [...byPrompt]
    .filter(([, xs]) => xs.length > 1)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([k, xs]) => ({ key: `p:${k}`, title: xs[0].prompt.trim().slice(0, 90), items: xs }));
}

const FOLDERS = [
  { key: 'f:2-4', title: '2–4 blocks', test: (n) => n >= 2 && n <= 4 },
  { key: 'f:5-9', title: '5–9 blocks', test: (n) => n >= 5 && n <= 9 },
  { key: 'f:10-19', title: '10–19 blocks', test: (n) => n >= 10 && n <= 19 },
  { key: 'f:20+', title: '20 or more', test: (n) => n >= 20 },
];

function checkGroups() {
  const visible = S.items;
  return [
    { key: 'incomplete', title: 'Incomplete', items: visible.filter((i) => !i.hasInfo || !i.prompt || !i.projectId) },
    { key: 'nodims', title: 'No dimensions', items: visible.filter((i) => !i.width) },
  ].filter((g) => g.items.length);
}


/* Smart albums sit on the Library page. They are built from the library and never saved. */
function smartSectionsHTML() {
  const plain = (groups) => groups.map((g) => tile(`#/smart/${g.key}`, g.items, g.title, `${blocksText(g.items.length)}`)).join('');
  const checks = checkGroups();
  const sources = sourceGroups();
  const prompts = promptGroups();
  const folders = FOLDERS.map((f) => {
    const inside = prompts.filter((p) => f.test(p.items.length));
    return { ...f, prompts: inside, blocks: inside.reduce((n, p) => n + p.items.length, 0) };
  }).filter((f) => f.prompts.length);
  return [
    groupHTML('Checks', checks.length ? `<div class="tiles">${plain(checks)}</div>` : '<p class="muted">Nothing to check. Every block has its info.</p>'),
    groupHTML('Sources', sources.length ? `<div class="tiles">${plain(sources)}</div>` : '<p class="muted">No uploaded blocks.</p>'),
    groupHTML('Repeated prompts', folders.length
      ? `<div class="tiles">${folders.map((f) => stackTile(`#/smart/${f.key}`, f.prompts.flatMap((p) => p.items), f.title, `${f.prompts.length} prompts · ${blocksText(f.blocks)}`)).join('')}</div>`
      : '<p class="muted">No prompt is used more than once.</p>'),
  ].join('');
}

function folderPageHTML(key) {
  const f = FOLDERS.find((x) => x.key === key);
  if (!f) return albumsHTML();
  const prompts = promptGroups().filter((p) => f.test(p.items.length));
  const meta = `${prompts.length} prompts, each used by ${f.title.replace(' blocks', '')} blocks`;
  return `${channelHead(f.title, esc(meta), '<a class="btn text" href="#/albums">Back to albums</a>')}
    <div class="page"><div class="tiles">${prompts.map((p) => stackTile(`#/smart/${encodeURIComponent(p.key)}`, p.items, p.title, `${blocksText(p.items.length)}`)).join('')}</div></div>`;
}


function openSmart() {
  const group = [...promptGroups(), ...checkGroups(), ...sourceGroups()].find((x) => x.key === S.page.arg);
  if (!group) {
    toast('That smart album has no blocks now.');
    location.hash = '#/smart';
    return;
  }
  gallery(group.title, group.items, 'Smart album · not saved');
}








/* 'exact' when the files are identical, 'similar' when the pictures look the same, else null. */

/* Candidates share the prompt and the pixel size. Anything else is not a duplicate. */






function sourceGroups() {
  const visible = S.items;
  return [{ key: 'uploaded', title: 'Uploaded', items: visible.filter((i) => i.source === 'uploaded') }]
    .filter((g) => g.items.length);
}

const channelHead = (title, meta, actions = '', metaId = '') => `
    <header class="channel">
      <div class="channel-head">
        <div>
          <h1 class="channel-title">${esc(title)}</h1>
          <p class="channel-meta"${metaId ? ` id="${metaId}"` : ''}>${meta}</p>
        </div>
        <div class="channel-actions">${actions}</div>
      </div>
    </header>`;

const groupHTML = (title, body) => `<section class="group"><h2 class="group-title">${esc(title)}</h2>${body}</section>`;

const tileLink = (href, inner, title, meta) => `<a class="tile" href="${href}">${inner}<span class="tile-name">${esc(title)}</span><span class="tile-meta">${esc(meta)}</span></a>`;
const tile = (href, items, title, meta) => tileLink(href, mosaicHTML(items), title, meta);

/* Cards keep their own proportion. The box is sized from the tallest card, so
   the title below never sits under a card. */
function stackTile(href, items, title, meta) {
  const ratios = [0, 1, 2].map((k) => (items[k] ? items[k].ratio : 4 / 3));
  const minR = Math.min(...ratios);
  const layers = ratios.map((r, k) => {
    const it = items[k];
    const cell = it ? `<div class="cell" data-cell="${esc(it.id)}"><img alt=""></div>` : '<div class="cell"></div>';
    return `<div class="layer l${k}" style="--r:${r.toFixed(4)}">${cell}</div>`;
  }).join('');
  return tileLink(href, `<div class="stack" style="--ar:${minR.toFixed(4)}">${layers}</div>`, title, meta);
}










function wallHTML(base) {
  return `<div class="stickybar" id="stickybar">
      <div class="toolbar" id="toolbar">${toolbarHTML(base)}</div>
      <div class="selbar" id="selbar" hidden></div>
    </div>
    <div class="wall" id="wall" role="group" aria-label="Photos"></div>`;
}


function viewerShell() {
  return `<div class="vwrap">
    <div class="vstage">
      <div class="vtop" id="vtop"></div>
      <div class="vmedia" id="vmedia"></div>
      <div class="vstrip" id="vstrip" aria-label="Filmstrip"></div>
      <button type="button" class="btn vnav prev" data-v="prev" aria-label="Previous">${icon('left')}</button>
      <button type="button" class="btn vnav next" data-v="next" aria-label="Next">${icon('right')}</button>
    </div>
    <aside class="vside" id="vside" aria-label="Details"></aside>
  </div>`;
}




function projectTilesHTML() {
  const cards = [...S.takeout.projects]
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .map((p) => ({ p, items: S.items.filter((i) => i.projectId === p.id) }))
    .filter((x) => x.items.length)
    .map(({ p, items }) => tileLink(`#/project/${encodeURIComponent(p.id)}`,
      `<div class="cover">${mosaicHTML(items)}${p.ts ? `<span class="stamp">${fmtDate(p.ts)}</span>` : ''}</div>`, p.name, blocksText(items.length)));
  const orphans = S.items.filter((i) => !i.projectId);
  if (orphans.length) cards.push(tile('#/project/_none', orphans, 'Not in a project', `${blocksText(orphans.length)}`));
  return cards.join('');
}

function albumsHTML() {
  const albums = S.albums.map((a) => tile(`#/album/${encodeURIComponent(a.id)}`,
    a.ids.map((id) => S.byId.get(id)).filter(Boolean), a.name, `${blocksText(a.ids.length)}`)).join('');
  const favs = S.items.filter(isFav);
  const videos = S.items.filter((i) => i.isVideo);
  const shortcuts = [
    favs.length ? tile('#/favs', favs, 'Favourites', `${blocksText(favs.length)}`) : '',
    videos.length ? tile('#/videos', videos, 'Videos', `${blocksText(videos.length)}`) : '',
    albums,
  ].join('');
  const refresh = S.needsPerm
    ? '<button type="button" class="btn" data-act="reconnect">Reconnect folder</button>'
    : S.root ? '<button type="button" class="btn text" data-act="reconnect">Refresh</button>' : '';
  return `${channelHead('Albums', `${S.albums.length} albums · ${S.takeout.projects.length} projects`,
    `${refresh}<button type="button" class="btn solid" data-act="new-album">${icon('plus')}New album</button>`)}
    <div class="page">
      ${groupHTML('Shortcuts', shortcuts ? `<div class="tiles">${shortcuts}</div>` : '<p class="muted">No albums yet. Select blocks and choose Add to album.</p>')}
      ${smartSectionsHTML()}
    </div>`;
}

function projectsHTML() {
  const tiles = projectTilesHTML();
  return `${channelHead('Projects', blocksText(S.items.length) + ' in ' + S.takeout.projects.length + ' projects')}
    <div class="page">${tiles ? `<div class="tiles tiles-lg">${tiles}</div>` : '<p class="empty">This export has no projects.</p>'}</div>`;
}

/* Collections nest: a parent holds its children, each level indented. */
function collectionTreeHTML(p, items) {
  const pid = encodeURIComponent(p.id);
  const cols = S.takeout.collections.filter((c) => c.projectId === p.id);
  const roots = cols.filter((c) => !c.parentId || !cols.some((x) => x.id === c.parentId));
  const groups = roots.map((c) => {
    return { c, its: items.filter((i) => i.collectionId === c.id), kids: cols.filter((k) => k.parentId === c.id).length };
  });
  const tiles = groups.map(({ c, its, kids }) => tile(`#/project/${pid}/col/${encodeURIComponent(c.id)}`, its, c.name || 'Untitled',
    `${blocksText(its.length)}${kids ? ` · ${kids} ${kids === 1 ? 'sub-collection' : 'sub-collections'}` : ''}`)).join('');
  return roots.length ? groupHTML('Collections', `<div class="rail">${tiles}</div>`) : '';
}

function overviewHTML(p, items) {
  const html = collectionTreeHTML(p, items);
  return html ? `<div class="page overview">${html}</div>` : '';
}

function projectNavHTML(p, kind, sid, items) {
  const pid = encodeURIComponent(p.id);
  const cols = S.takeout.collections.filter((c) => c.projectId === p.id);
  const count = (cid) => items.filter((i) => i.collectionId === cid).length;
  const link = (href, label, n, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}><span>${esc(label)}</span><span class="pn-n">${n}</span></a>`;
  const tree = (parent, depth) => cols
    .filter((c) => c.parentId === parent || (!parent && !cols.some((x) => x.id === c.parentId)))
    .map((c) => `<li style="padding-left:${depth * 0.75}rem">${link(`#/project/${pid}/col/${encodeURIComponent(c.id)}`, c.name || 'Untitled', count(c.id), kind === 'col' && sid === c.id)}</li>`
      + (depth < 6 ? tree(c.id, depth + 1) : ''))
    .join('');
  const stacks = S.takeout.stacks
    .map((st, i) => ({ st, i }))
    .filter(({ st }) => st.projectId === p.id)
    .map(({ st, i }) => `<li>${link(`#/project/${pid}/edit/${i}`, st.name || (st.ts ? `Edit · ${fmtDate(st.ts)}` : 'Edit stack'), st.mediaIds.length, kind === 'edit' && sid === String(i))}</li>`)
    .join('');
  return `<h2 class="pnav-h">Project</h2>
    <ul>${link(`#/project/${pid}`, 'All blocks', items.length, !kind)}</ul>
    ${tree('', 0) ? `<h2 class="pnav-h">Collections</h2><ul>${tree('', 0)}</ul>` : ''}
    ${stacks ? `<h2 class="pnav-h">Edits</h2><ul>${stacks}</ul>` : ''}`;
}

function openProject() {
  const [pid, kind = '', sid = ''] = S.page.arg.split('/');
  const p = pid === '_none' ? { id: '_none', name: 'Not in a project' } : S.takeout.projects.find((x) => x.id === pid);
  if (!p) {
    toast('That project is not in this library.');
    location.hash = '#/projects';
    return;
  }
  const inProject = S.items.filter((i) => (p.id === '_none' ? !i.projectId : i.projectId === p.id));
  let base = inProject, crumb = '', meta = '';
  if (kind === 'col') {
    const c = S.takeout.collections.find((x) => x.id === sid);
    base = inProject.filter((i) => i.collectionId === sid);
    crumb = c ? (c.name || 'Untitled') : '';
    const subs = S.takeout.collections.filter((x) => x.parentId === sid).length;
    meta = `Only photos filed directly here${subs ? ` · ${subs} ${subs === 1 ? 'sub-collection' : 'sub-collections'} below` : ''}`;
  } else if (kind === 'edit') {
    const st = S.takeout.stacks[Number(sid)];
    base = st ? st.mediaIds.map((id) => S.byId.get(id)).filter(Boolean) : [];
    crumb = st ? (st.name || 'Edit stack') : '';
    meta = 'Edit stack';
  }
  const tabs = [['', 'All'], ['photo', 'Images'], ['video', 'Videos']]
    .map(([v, l]) => `<button type="button" data-ptab="${v}" aria-pressed="${S.f.type === v}">${l}</button>`).join('');
  S.base = base;
  S.metaExtra = meta;
  $('#view').innerHTML = `
    <div class="proj">
      <aside class="pnav" aria-label="Project">${projectNavHTML(p, kind, sid, inProject)}</aside>
      <div class="pmain">
        <header class="channel">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="#/projects">Projects</a><span>/</span><a href="#/project/${encodeURIComponent(p.id)}">${esc(p.name)}</a>
            ${kind === 'col' ? collectionTrail(p, sid) : crumb ? `<span>/</span><span>${esc(crumb)}</span>` : ''}
          </nav>
          <div class="channel-head">
            <div>
              <h1 class="channel-title">${esc(crumb || p.name)}</h1>
              <p class="channel-meta" id="meta"></p>
            </div>
            <div class="channel-actions"><div class="seg" role="group" aria-label="Media">${tabs}</div></div>
          </div>
        </header>
        ${kind === 'col' ? subCollectionsHTML(p, sid, inProject) : kind ? '' : overviewHTML(p, inProject)}
        ${wallHTML(base)}
      </div>
    </div>`;
  refreshList();
}

function paintViewer() {
  const it = S.byId.get(curId());
  if (!it) return closeViewer();
  const d = $('#viewer');
  const fav = isFav(it), side = d.classList.contains('side-open');
  const b = (v, label, ic, extra = '', pressed) => `<button type="button" class="btn text${extra}" data-v="${v}" title="${label}" aria-label="${label}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${icon(ic)}<span class="lbl">${label}</span></button>`;
  const project = S.takeout.projects.find((p) => p.id === it.projectId);
  $('#vtop').innerHTML = [
    b('close', 'Close', 'close'),
    `<span class="vcount">${project ? `<span class="muted">${esc(project.name)}</span> · ` : ''}${V.i + 1} of ${V.ids.length}</span>`,
    b('fav', fav ? 'Unfavourite' : 'Favourite', 'star', fav ? ' on' : '', fav),
    b('info', 'Details', 'info', '', side),
    ...(matchMedia('(min-width: 761px)').matches
      ? [b('album', 'Add to album', 'plus'), b('zoom', V.zoom ? 'Fit' : 'Actual size', 'expand', '', V.zoom),
         b('copy', 'Copy image', 'copy'), b('download', 'Download', 'download'), b('delete', 'Delete', 'trash', ' danger')]
      : []),
  ].join('');
  $('.vnav.prev').disabled = V.i === 0;
  $('.vnav.next').disabled = V.i >= V.ids.length - 1;
  if (V.sideFor !== it.id) {
    const peers = promptPeers(it).slice(0, 24);
    V.side = { same: peers.map((o) => o.id), dup: [] };
    V.sideFor = it.id;
    $('#vside').innerHTML = sideHTML(it, peers);
    $$('#vside [data-cell]').forEach(loadMosaicCell);
  }
  paintStrip();
}

function paintStrip() {
  const strip = $('#vstrip');
  if (!strip) return;
  let start = Number(strip.dataset.start);
  if (!strip.dataset.start || V.i < start + 4 || V.i > start + 26) {
    start = Math.max(0, Math.min(V.ids.length - 31, V.i - 15));
    const end = Math.min(V.ids.length, start + 31);
    strip.dataset.start = String(start);
    strip.innerHTML = V.ids.slice(start, end).map((id, k) =>
      `<button type="button" class="cell strip-item" data-cell="${esc(id)}" data-strip="${esc(id)}" aria-label="Show item ${start + k + 1}"><img alt=""></button>`).join('');
    $$('#vstrip [data-cell]').forEach(loadMosaicCell);
  }
  strip.querySelectorAll('.strip-item').forEach((btn) => btn.classList.toggle('on', btn.dataset.strip === curId()));
  strip.querySelector('.on')?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
}

async function loadViewerMedia() {
  const it = S.byId.get(curId());
  if (!it) return;
  const token = {};
  V.token = token;
  const m = $('#vmedia');
  m.classList.toggle('zoomed', V.zoom);
  const thumb = thumbURL.get(it.key);
  m.innerHTML = `${thumb && !it.isVideo ? `<img class="blur" src="${thumb}" alt="">` : ''}<span class="loading" role="status">Loading photo</span>`;
  const u = await originalURL(it);
  if (V.token !== token || !$('#viewer').open) return;
  if (!u) {
    m.innerHTML = thumb && !it.isVideo
      ? `<img src="${thumb}" alt="${esc(it.prompt || it.file)}"><div class="vnote"><span>Preview only. Reconnect the folder for the full image.</span><button type="button" class="btn" data-act="pick">Reconnect folder</button></div>`
      : '<div class="vmsg"><p>The original file is not connected. Reconnect the folder to view it.</p><button type="button" class="btn" data-act="pick">Reconnect folder</button></div>';
    return;
  }
  if (it.isVideo) {
    m.innerHTML = `<video src="${u}" controls playsinline></video>`;
  } else {
    const img = new Image();
    img.alt = it.prompt || it.file;
    img.src = u;
    await (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
    if (V.token !== token) return;
    m.replaceChildren(img);
  }
  prefetchNear();
}

/* Warm the neighbours so the next arrow press shows its photo at once. */
function prefetchNear() {
  for (const d of [1, 2, -1]) {
    const o = S.byId.get(V.ids[V.i + d]);
    if (o && !o.isVideo) originalURL(o).then((u) => { if (u) new Image().src = u; });
  }
}


/* Duplicates are checked when asked for, and each block's answer is kept. */

const vopt = (v, label, ic, extra = '') => `<button type="button" class="btn${extra}" data-v="${v}">${icon(ic)}${label}</button>`;

function sideHTML(it, peers) {
  const u = U(it.id);
  const albums = S.albums.filter((a) => a.ids.includes(it.id));
  const source = it.source ? it.source[0].toUpperCase() + it.source.slice(1) : '—';
  const mini = (o, kind) => `<button type="button" class="cell mini" data-cell="${esc(o.id)}" data-jump="${esc(o.id)}" data-kind="${kind}" style="width:${R(Math.min(160, Math.max(56, 96 * o.ratio)))};height:${R(96)}" aria-label="Open ${esc(o.file)}"><img alt=""></button>`;
  const section = (title, body, open = true) => `<details class="vsec"${open ? ' open' : ''}><summary>${esc(title)}</summary><div class="vsec-body">${body}</div></details>`;
  const prompt = it.prompt
    ? `<p class="vprompt" data-clamp>${esc(it.prompt)}</p><button type="button" class="btn text small" data-expand>Show more</button>`
    : '<p class="muted small">No prompt in the info file.</p>';
  return `
    <div class="vopts">${[vopt('album', 'Add to album', 'plus'), vopt('zoom', V.zoom ? 'Fit' : 'Actual size', 'expand'),
      vopt('copy', 'Copy image', 'copy'), vopt('download', 'Download', 'download'), vopt('delete', 'Delete', 'trash', ' danger')].join('')}</div>
    ${section('Prompt', `${prompt}<div class="vactions"><button type="button" class="btn text" data-v="copy-prompt"${it.prompt ? '' : ' disabled'}>Copy prompt</button></div>`)}
    ${section('Details', `<dl class="kv">
        <dt>Date</dt><dd>${esc(it.ts ? new Date(it.ts).toLocaleString() : 'No date')}</dd>
        <dt>Source</dt><dd>${esc(source)}</dd>
        <dt>Model</dt><dd>${esc(it.model || '—')}</dd>
        <dt>Size</dt><dd>${[it.width ? `${it.width} × ${it.height}` : '—', fmtBytes(it.size)].filter(Boolean).join(' · ')}</dd>
        <dt>Project</dt><dd>${esc(it.project || '—')}</dd>
        <dt>File</dt><dd class="mono">${esc(it.file)}</dd>
      </dl><div class="vactions"><button type="button" class="btn text" data-v="open-image">Open image</button><button type="button" class="btn text" data-v="open-json"${S.infos[it.id] ? '' : ' disabled'}>Open info JSON</button></div>`)}
    ${it.prompt ? section(`Same prompt · ${peers.length}`, peers.length ? `<div class="strip">${peers.map((o) => mini(o, 'same')).join('')}</div>` : '<p class="muted small">No other photos with this prompt.</p>', true) : ''}
    ${albums.length ? section('Albums', `<div class="chips">${albums.map((a) => `<span class="chip">${esc(a.name)}</span>`).join('')}</div>`, false) : ''}`;
}

/* Sub-collections of the open collection, shown above its blocks. */
function subCollectionsHTML(p, parentId, items) {
  const pid = encodeURIComponent(p.id);
  const cols = S.takeout.collections.filter((c) => c.projectId === p.id);
  const kids = cols.filter((c) => c.parentId === parentId);
  if (!kids.length) return '';
  const groups = kids.map((c) => {
    return { c, its: items.filter((i) => i.collectionId === c.id), sub: cols.filter((x) => x.parentId === c.id).length };
  });
  const tiles = groups.map(({ c, its, sub }) => tile(`#/project/${pid}/col/${encodeURIComponent(c.id)}`, its, c.name || 'Untitled',
    `${blocksText(its.length)}${sub ? ` · ${sub} ${sub === 1 ? 'sub-collection' : 'sub-collections'}` : ''}`)).join('');
  return `<div class="page overview">${groupHTML('Sub-collections', `<div class="rail">${tiles}</div>`)}</div>`;
}

/* The path from the top collection down to this one, for the breadcrumb. */
function collectionTrail(p, cid) {
  const pid = encodeURIComponent(p.id);
  const path = [];
  let cur = S.takeout.collections.find((c) => c.id === cid);
  for (let guard = 0; cur && guard < 50; guard++) {
    path.unshift(cur);
    cur = cur.parentId ? S.takeout.collections.find((c) => c.id === cur.parentId) : null;
  }
  return path.map((c, k) => {
    const name = esc(c.name || 'Untitled');
    const label = k === path.length - 1 ? `<span>${name}</span>` : `<a href="#/project/${pid}/col/${encodeURIComponent(c.id)}">${name}</a>`;
    return `<span>/</span>${label}`;
  }).join('');
}

function openViewer(id, ids) {
  V.ids = ids && ids.includes(id) ? ids : [id];
  V.i = V.ids.indexOf(id);
  V.zoom = false;
  const d = $('#viewer');
  if (!d.open) {
    d.innerHTML = viewerShell();
    d.tabIndex = -1;
    d.classList.toggle('side-open', window.matchMedia('(min-width: 761px)').matches);
    d.showModal();
  }
  paintViewer();
  loadViewerMedia();
  keepViewerFocus();
}

/* Keys work while the viewer is open, wherever the focus was. */
function keepViewerFocus() {
  const v = $('#viewer');
  if (!v.contains(document.activeElement)) v.focus();
}

function move(d) {
  const i = Math.min(V.ids.length - 1, Math.max(0, V.i + d));
  if (i === V.i) return;
  V.i = i;
  paintViewer();
  loadViewerMedia();
  keepViewerFocus();
}

function onViewerKey(e) {
  const keys = {
    ArrowRight: () => move(1), ArrowLeft: () => move(-1),
    f: () => viewerAct('fav'), i: () => viewerAct('info'), z: () => viewerAct('zoom'),
  };
  const fn = keys[e.key];
  if (fn) { e.preventDefault(); fn(); }
}


async function boot() {
  syncUnits();
  bindEvents();
  try {
    await DB.open();
    S.items = ((await DB.get('meta', 'index')) || []).map(derive);
    S.byId = new Map(S.items.map((i) => [i.id, i]));
    S.takeout = (await DB.get('meta', 'takeout')) || S.takeout;
    S.infos = (await DB.get('meta', 'infos')) || {};
    const keys = await DB.keys('user');
    const vals = await DB.all('user');
    keys.forEach((k, n) => {
      if (k === '__albums') S.albums = vals[n] || [];
      else S.user.set(k, vals[n]);
    });
    S.root = (await DB.get('handles', 'root')) || null;
    if (S.root && HAS_PICKER) {
      try { S.needsPerm = (await S.root.queryPermission({ mode: 'readwrite' })) !== 'granted'; } catch { S.needsPerm = true; }
    }
  } catch (err) {
    console.error(err);
    toast('Saved data could not be opened. Private browsing can block storage.');
  }
  route();
  if (S.root && !S.needsPerm) scan(walk(S.root));   // the cached library is already on screen
  else probeVideos();
}

$$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (themePref() === 'auto') applyTheme(); });

boot().catch((err) => console.error(err));
