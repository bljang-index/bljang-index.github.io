/* ============================================================
   BLjang Index - "My Space" core
   IndexedDB storage, photo conversion (WebP, 600 px), .zip backups,
   import with duplicate handling, clearing data, backup reminder.
   No external library: the .zip reader/writer is built in.
   ============================================================ */
(function () {
  "use strict";

  const DB_NAME = "bljang-space";
  const DB_VERSION = 1;
  const STORES = ["images", "iso", "collection", "sections"];
  const MAX_IMAGE_PX = 600;
  const MAX_DEPTH = 4; // 1 section level + 3 subsection levels
  const SCHEMA_VERSION = 1;
  const REMINDER_KEY = "bljang-backup-reminder";
  const MAX_BACKUP_BYTES = 300 * 1024 * 1024;
  const MAX_ENTRY_BYTES = 60 * 1024 * 1024;
  const FAV_KEY = typeof FAVORITES_STORAGE_KEY !== "undefined" ? FAVORITES_STORAGE_KEY : "bljang-favorites-v1";

  const available = typeof indexedDB !== "undefined" && indexedDB !== null;

  /* ---------- small helpers ---------- */
  function uid() {
    try {
      if (crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) { /* ignore */ }
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  }
  const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const num = v => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  function cleanUrl(v) {
    const s = str(v, 600);
    return /^https?:\/\//i.test(s) ? s : "";
  }
  function norm(v) {
    return typeof normalizeText === "function" ? normalizeText(v || "") : String(v || "").toLowerCase().trim();
  }
  const enc = new TextEncoder();
  const jsonBytes = obj => enc.encode(JSON.stringify(obj)).length;

  /* ---------- IndexedDB ---------- */
  let dbPromise = null;

  function openDB() {
    if (!available) return Promise.reject(new Error("no-indexeddb"));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      let req;
      try {
        req = indexedDB.open(DB_NAME, DB_VERSION);
      } catch (e) {
        reject(e);
        return;
      }
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach(name => {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "id" });
        });
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("blocked"));
    });
    dbPromise.catch(() => { dbPromise = null; });
    return dbPromise;
  }

  function run(stores, mode, fn) {
    return openDB().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let out;
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("aborted"));
      Promise.resolve().then(() => fn(tx)).then(v => { out = v; }).catch(err => {
        try { tx.abort(); } catch (e) { /* ignore */ }
        reject(err);
      });
    }));
  }

  const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const getAll = store => run(store, "readonly", tx => reqP(tx.objectStore(store).getAll()));
  const getAllKeys = store => run(store, "readonly", tx => reqP(tx.objectStore(store).getAllKeys()));
  const getOne = (store, id) => run(store, "readonly", tx => reqP(tx.objectStore(store).get(id)));

  async function ping() {
    await openDB();
    return true;
  }

  /* ---------- photos ---------- */
  async function decodeImage(file) {
    if (typeof createImageBitmap === "function") {
      try {
        const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
        return { source: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close && bmp.close() };
      } catch (e) { /* fall back below */ }
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ source: img, w: img.naturalWidth, h: img.naturalHeight, close: () => URL.revokeObjectURL(url) });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad-image")); };
      img.src = url;
    });
  }

  const canvasToBlob = (canvas, type, q) => new Promise(resolve => canvas.toBlob(resolve, type, q));

  async function fileToImage(file) {
    if (!file || !/^image\//.test(file.type || "image/")) throw new Error("bad-image");
    const dec = await decodeImage(file);
    try {
      if (!dec.w || !dec.h) throw new Error("bad-image");
      const scale = Math.min(1, MAX_IMAGE_PX / Math.max(dec.w, dec.h));
      const w = Math.max(1, Math.round(dec.w * scale));
      const h = Math.max(1, Math.round(dec.h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(dec.source, 0, 0, w, h);
      let blob = await canvasToBlob(canvas, "image/webp", 0.8);
      if (!blob || blob.type !== "image/webp") {
        // Browsers that cannot encode WebP (older Safari): JPEG on a white background
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        blob = await canvasToBlob(canvas, "image/jpeg", 0.82);
      }
      if (!blob) throw new Error("bad-image");
      return { id: uid(), blob, type: blob.type, w, h, bytes: blob.size, createdAt: Date.now() };
    } finally {
      dec.close();
    }
  }

  async function gcImages() {
    const [images, iso, coll] = await Promise.all([getAllKeys("images"), getAll("iso"), getAll("collection")]);
    const used = new Set();
    iso.concat(coll).forEach(i => { if (i.imageId) used.add(i.imageId); });
    const orphans = images.filter(id => !used.has(id));
    if (orphans.length) {
      await run("images", "readwrite", tx => { orphans.forEach(id => tx.objectStore("images").delete(id)); });
    }
    return orphans.length;
  }

  /* ---------- reminder + persistence ---------- */
  function reminderState() {
    const base = { enabled: true, days: 30, lastBackupAt: 0, snoozeUntil: 0, firstDataAt: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem(REMINDER_KEY) || "null");
      if (raw && typeof raw === "object") return { ...base, ...raw };
    } catch (e) { /* ignore */ }
    return base;
  }
  function saveReminder(patch) {
    const next = { ...reminderState(), ...patch };
    try { localStorage.setItem(REMINDER_KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
    return next;
  }
  function noteDataCreated() {
    const s = reminderState();
    if (!s.firstDataAt) saveReminder({ firstDataAt: Date.now() });
  }
  async function countData() {
    const [iso, coll] = await Promise.all([getAllKeys("iso"), getAllKeys("collection")]);
    return iso.length + coll.length;
  }
  async function checkReminderDue() {
    if (!available) return null;
    const s = reminderState();
    if (!s.enabled) return null;
    let total = 0;
    try { total = await countData(); } catch (e) { return null; }
    if (total === 0) return null;
    const now = Date.now();
    if (!s.lastBackupAt && !s.firstDataAt) {
      saveReminder({ firstDataAt: now });
      return null;
    }
    const ref = s.lastBackupAt || s.firstDataAt;
    const daysSince = Math.floor((now - ref) / 86400000);
    if (daysSince >= s.days && now >= s.snoozeUntil) return { daysSince, never: !s.lastBackupAt };
    return null;
  }

  async function requestPersist() {
    try {
      if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist();
    } catch (e) { /* ignore */ }
    return false;
  }
  async function isPersisted() {
    try {
      if (navigator.storage && navigator.storage.persisted) return await navigator.storage.persisted();
    } catch (e) { /* ignore */ }
    return false;
  }

  /* ---------- sanitizers ---------- */
  function cleanItem(raw, kind) {
    if (!raw || typeof raw !== "object") return null;
    const name = str(raw.name, 200);
    if (!name) return null;
    const ids = Array.isArray(raw.keywordIds) ? raw.keywordIds.map(x => str(x, 80)).filter(Boolean) : [];
    const terms = Array.isArray(raw.customTerms) ? raw.customTerms.map(x => str(x, 60)).filter(Boolean) : [];
    const created = num(raw.createdAt) || Date.now();
    const item = {
      id: str(raw.id, 80) || uid(),
      name,
      titleKey: str(raw.titleKey, 200) || null,
      titleText: str(raw.titleText, 200),
      keywordIds: [...new Set(ids)].slice(0, 60),
      customTerms: [...new Set(terms)].slice(0, 20),
      notes: str(raw.notes, 2000),
      imageId: str(raw.imageId, 80) || null,
      createdAt: created,
      updatedAt: num(raw.updatedAt) || created
    };
    if (kind === "collection") {
      item.sectionId = str(raw.sectionId, 80) || null;
      item.sourceUrl = cleanUrl(raw.sourceUrl);
    }
    return item;
  }
  function cleanSection(raw) {
    if (!raw || typeof raw !== "object") return null;
    const name = str(raw.name, 80);
    const id = str(raw.id, 80);
    if (!name || !id) return null;
    return { id, name, parentId: str(raw.parentId, 80) || null, createdAt: num(raw.createdAt) || Date.now() };
  }
  const dupKey = it => norm(it.name) + "|" + norm(it.titleKey || it.titleText);

  /* ---------- sections ---------- */
  function sectionDepth(map, id) {
    let d = 0;
    let cur = map.get(id);
    const seen = new Set();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      d += 1;
      cur = cur.parentId ? map.get(cur.parentId) : null;
    }
    return d;
  }
  function sectionDescendants(sections, id) {
    const out = new Set();
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      sections.forEach(s => {
        if (s.parentId === cur && !out.has(s.id)) {
          out.add(s.id);
          stack.push(s.id);
        }
      });
    }
    return out;
  }
  function sectionHeight(sections, id) {
    let max = 1;
    const walk = (cur, h) => {
      max = Math.max(max, h);
      sections.forEach(s => { if (s.parentId === cur) walk(s.id, h + 1); });
    };
    walk(id, 1);
    return max;
  }

  /* ---------- item + section operations ---------- */
  async function saveItem(kind, item, newImg) {
    item.updatedAt = Date.now();
    await run(["images", kind], "readwrite", tx => {
      if (newImg) tx.objectStore("images").put(newImg);
      tx.objectStore(kind).put(item);
    });
    noteDataCreated();
    await gcImages();
    requestPersist();
    return item;
  }
  async function deleteItem(kind, id) {
    await run(kind, "readwrite", tx => { tx.objectStore(kind).delete(id); });
    await gcImages();
  }
  async function moveIsoToCollection(isoId, { sectionId, sourceUrl }) {
    const iso = await getOne("iso", isoId);
    if (!iso) throw new Error("missing");
    const item = cleanItem({ ...iso, sectionId: sectionId || null, sourceUrl, createdAt: Date.now(), updatedAt: Date.now() }, "collection");
    item.imageId = iso.imageId || null;
    await run(["iso", "collection"], "readwrite", tx => {
      tx.objectStore("collection").put(item);
      tx.objectStore("iso").delete(isoId);
    });
    return item;
  }
  async function saveSection(section) {
    await run("sections", "readwrite", tx => { tx.objectStore("sections").put(section); });
    noteDataCreated();
    return section;
  }
  async function moveSection(id, newParentId) {
    const sections = await getAll("sections");
    const map = new Map(sections.map(s => [s.id, s]));
    const target = map.get(id);
    if (!target) throw new Error("missing");
    if (newParentId) {
      if (newParentId === id || sectionDescendants(sections, id).has(newParentId)) throw new Error("cycle");
      if (sectionDepth(map, newParentId) + sectionHeight(sections, id) > MAX_DEPTH) throw new Error("depth");
    } else if (sectionHeight(sections, id) > MAX_DEPTH) {
      throw new Error("depth");
    }
    target.parentId = newParentId || null;
    await saveSection(target);
  }
  async function deleteSection(id, mode) {
    const [sections, items] = await Promise.all([getAll("sections"), getAll("collection")]);
    const target = sections.find(s => s.id === id);
    if (!target) return;
    const parentId = target.parentId || null;
    const desc = sectionDescendants(sections, id);
    await run(["sections", "collection"], "readwrite", tx => {
      const secStore = tx.objectStore("sections");
      const itemStore = tx.objectStore("collection");
      if (mode === "delete") {
        secStore.delete(id);
        desc.forEach(d => secStore.delete(d));
        items.forEach(it => { if (it.sectionId === id || desc.has(it.sectionId)) itemStore.delete(it.id); });
      } else {
        secStore.delete(id);
        sections.forEach(s => { if (s.parentId === id) secStore.put({ ...s, parentId }); });
        items.forEach(it => { if (it.sectionId === id) itemStore.put({ ...it, sectionId: parentId }); });
      }
    });
    await gcImages();
  }

  /* ---------- storage stats ---------- */
  function favoritesInfo() {
    let raw = "";
    try { raw = localStorage.getItem(FAV_KEY) || ""; } catch (e) { /* ignore */ }
    let titles = 0;
    let keywords = 0;
    try {
      const p = JSON.parse(raw || "null");
      titles = Array.isArray(p && p.titles) ? p.titles.length : 0;
      keywords = Array.isArray(p && p.keywords) ? p.keywords.length : 0;
    } catch (e) { /* ignore */ }
    return { titles, keywords, bytes: raw ? enc.encode(FAV_KEY + raw).length : 0 };
  }
  function prefKeys() {
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf("bljang-") === 0 && k !== FAV_KEY) keys.push(k);
      }
    } catch (e) { /* ignore */ }
    return keys;
  }
  function prefsBytes() {
    let n = 0;
    prefKeys().forEach(k => {
      try { n += enc.encode(k + (localStorage.getItem(k) || "")).length; } catch (e) { /* ignore */ }
    });
    return n;
  }

  async function getStats() {
    const stats = {
      iso: { count: 0, dataBytes: 0, imageCount: 0, imageBytes: 0 },
      collection: { count: 0, sections: 0, dataBytes: 0, imageCount: 0, imageBytes: 0 },
      unused: { count: 0, bytes: 0 },
      favorites: favoritesInfo(),
      prefs: { bytes: prefsBytes() },
      estimate: null,
      persisted: await isPersisted(),
      totalBytes: 0
    };
    if (available) try {
      const [images, iso, coll, sections] = await Promise.all([getAll("images"), getAll("iso"), getAll("collection"), getAll("sections")]);
      const imgMap = new Map(images.map(i => [i.id, i]));
      const used = new Set();
      iso.forEach(it => {
        stats.iso.count += 1;
        if (it.imageId && imgMap.has(it.imageId)) { used.add(it.imageId); stats.iso.imageCount += 1; stats.iso.imageBytes += imgMap.get(it.imageId).bytes || 0; }
      });
      coll.forEach(it => {
        stats.collection.count += 1;
        if (it.imageId && imgMap.has(it.imageId)) { used.add(it.imageId); stats.collection.imageCount += 1; stats.collection.imageBytes += imgMap.get(it.imageId).bytes || 0; }
      });
      images.forEach(i => { if (!used.has(i.id)) { stats.unused.count += 1; stats.unused.bytes += i.bytes || 0; } });
      stats.iso.dataBytes = jsonBytes(iso);
      stats.collection.dataBytes = jsonBytes(coll) + jsonBytes(sections);
      stats.collection.sections = sections.length;
    } catch (e) { /* IndexedDB not usable: only favorites and preferences are counted */ }
    try {
      if (navigator.storage && navigator.storage.estimate) stats.estimate = await navigator.storage.estimate();
    } catch (e) { /* ignore */ }
    stats.totalBytes = stats.iso.dataBytes + stats.iso.imageBytes + stats.collection.dataBytes + stats.collection.imageBytes
      + stats.unused.bytes + stats.favorites.bytes + stats.prefs.bytes;
    return stats;
  }

  /* ---------- .zip writer / reader (no dependency) ---------- */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZip(entries) {
    const parts = [];
    const central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let cenSize = 0;
    entries.forEach(e => {
      const nameBytes = enc.encode(e.name);
      const size = e.data.length;
      const crc = crc32(e.data);
      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      parts.push(local, e.data);

      const cen = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cen.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      cen.set(nameBytes, 46);
      central.push(cen);
      cenSize += cen.length;
      offset += local.length + size;
    });
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cenSize, true);
    ev.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end]), { type: "application/zip" });
  }

  async function readZip(file) {
    if (file.size > MAX_BACKUP_BYTES) throw new Error("too-big");
    const buf = await file.arrayBuffer();
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 22 - 65535); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("not-zip");
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    if (count > 6000) throw new Error("too-many");
    const dec = new TextDecoder();
    const entries = new Map();
    for (let i = 0; i < count; i++) {
      if (p + 46 > u8.length || dv.getUint32(p, true) !== 0x02014b50) throw new Error("not-zip");
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const usize = dv.getUint32(p + 24, true);
      const nlen = dv.getUint16(p + 28, true);
      const elen = dv.getUint16(p + 30, true);
      const clen = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      entries.set(name, { method, csize, usize, lho });
      p += 46 + nlen + elen + clen;
    }
    async function read(name) {
      const e = entries.get(name);
      if (!e) return null;
      if (e.usize > MAX_ENTRY_BYTES || e.csize > MAX_ENTRY_BYTES) throw new Error("too-big");
      const n2 = dv.getUint16(e.lho + 26, true);
      const x2 = dv.getUint16(e.lho + 28, true);
      const start = e.lho + 30 + n2 + x2;
      const raw = u8.subarray(start, start + e.csize);
      if (e.method === 0) return raw.slice();
      if (e.method === 8 && typeof DecompressionStream !== "undefined") {
        const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      }
      throw new Error("unsupported-zip");
    }
    return { names: [...entries.keys()], read };
  }

  /* ---------- backup (export) ---------- */
  async function exportBackup(opts) {
    const entries = [];
    const counts = {};
    const addJson = (name, obj) => entries.push({ name, data: enc.encode(JSON.stringify(obj, null, 1)) });
    const wantedImages = new Set();

    if (opts.iso) {
      const iso = await getAll("iso");
      addJson("iso.json", { items: iso });
      counts.iso = iso.length;
      iso.forEach(i => i.imageId && wantedImages.add(i.imageId));
    }
    if (opts.collection) {
      const [sections, items] = await Promise.all([getAll("sections"), getAll("collection")]);
      addJson("collection.json", { sections, items });
      counts.collection = items.length;
      counts.sections = sections.length;
      items.forEach(i => i.imageId && wantedImages.add(i.imageId));
    }
    if (opts.favorites) {
      let fav = { titles: [], keywords: [] };
      try { fav = JSON.parse(localStorage.getItem(FAV_KEY) || "null") || fav; } catch (e) { /* ignore */ }
      addJson("favorites.json", { version: 1, titles: fav.titles || [], keywords: fav.keywords || [] });
      counts.favorites = (fav.titles || []).length + (fav.keywords || []).length;
    }
    if (opts.prefs) {
      const settings = {};
      try {
        settings.theme = localStorage.getItem("bljang-theme") || "auto";
        settings.lang = localStorage.getItem("bljang-lang") || "";
      } catch (e) { /* ignore */ }
      addJson("settings.json", settings);
    }

    const imageMeta = {};
    if (opts.photos && wantedImages.size) {
      for (const id of wantedImages) {
        const rec = await getOne("images", id);
        if (!rec) continue;
        const ext = rec.type === "image/jpeg" ? "jpg" : "webp";
        entries.push({ name: `images/${id}.${ext}`, data: new Uint8Array(await rec.blob.arrayBuffer()) });
        imageMeta[id] = { type: rec.type, w: rec.w, h: rec.h };
      }
    }
    counts.photos = Object.keys(imageMeta).length;

    entries.unshift({
      name: "manifest.json",
      data: enc.encode(JSON.stringify({
        app: "bljang-index",
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        includes: { iso: !!opts.iso, collection: !!opts.collection, favorites: !!opts.favorites, settings: !!opts.prefs, photos: !!opts.photos },
        counts,
        images: imageMeta
      }, null, 1))
    });

    const blob = buildZip(entries);
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    const filename = `bljang-backup-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.zip`;
    saveReminder({ lastBackupAt: Date.now(), snoozeUntil: 0 });
    return { blob, filename, counts };
  }

  /* ---------- import ---------- */
  async function parseBackup(file) {
    const zip = await readZip(file);
    const readJson = async name => {
      const bytes = await zip.read(name);
      if (!bytes) return null;
      try { return JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { throw new Error("bad-backup"); }
    };
    const manifest = await readJson("manifest.json");
    if (!manifest || manifest.app !== "bljang-index") throw new Error("bad-backup");
    if (typeof manifest.schemaVersion !== "number" || manifest.schemaVersion > SCHEMA_VERSION) throw new Error("newer-backup");

    const isoRaw = await readJson("iso.json");
    const collRaw = await readJson("collection.json");
    const favRaw = await readJson("favorites.json");
    const setRaw = await readJson("settings.json");

    const iso = isoRaw && Array.isArray(isoRaw.items) ? isoRaw.items.map(i => cleanItem(i, "iso")).filter(Boolean) : null;
    const collection = collRaw && Array.isArray(collRaw.items) ? collRaw.items.map(i => cleanItem(i, "collection")).filter(Boolean) : null;
    const sections = collRaw && Array.isArray(collRaw.sections) ? collRaw.sections.map(cleanSection).filter(Boolean) : [];

    const imageNames = new Map();
    zip.names.forEach(n => {
      const m = /^images\/([^/]+)\.(webp|jpg)$/.exec(n);
      if (m) imageNames.set(m[1], n);
    });
    const favorites = favRaw && typeof favRaw === "object"
      ? {
        titles: Array.isArray(favRaw.titles) ? favRaw.titles.map(x => str(x, 200)).filter(Boolean) : [],
        keywords: Array.isArray(favRaw.keywords) ? favRaw.keywords.map(x => str(x, 80)).filter(Boolean) : []
      }
      : null;
    const settings = setRaw && typeof setRaw === "object"
      ? { theme: ["light", "dark", "auto"].includes(setRaw.theme) ? setRaw.theme : null, lang: str(setRaw.lang, 5) }
      : null;

    return {
      manifest, iso, collection, sections, favorites, settings,
      photoCount: imageNames.size,
      async getImage(id) {
        const name = imageNames.get(id);
        if (!name) return null;
        const bytes = await zip.read(name);
        if (!bytes || bytes.length > 8 * 1024 * 1024) return null;
        const meta = (manifest.images && manifest.images[id]) || {};
        const type = name.endsWith(".jpg") ? "image/jpeg" : "image/webp";
        const blob = new Blob([bytes], { type });
        return { id, blob, type, w: num(meta.w), h: num(meta.h), bytes: blob.size, createdAt: Date.now() };
      }
    };
  }

  async function analyzeImport(parsed) {
    const [localIso, localColl] = await Promise.all([getAll("iso"), getAll("collection")]);
    const countDupes = (imported, local) => {
      if (!imported) return 0;
      const ids = new Set(local.map(i => i.id));
      const keys = new Set(local.map(dupKey));
      return imported.filter(i => ids.has(i.id) || keys.has(dupKey(i))).length;
    };
    return {
      iso: parsed.iso ? { total: parsed.iso.length, dupes: countDupes(parsed.iso, localIso) } : null,
      collection: parsed.collection ? { total: parsed.collection.length, dupes: countDupes(parsed.collection, localColl), sections: parsed.sections.length } : null,
      favorites: parsed.favorites ? { titles: parsed.favorites.titles.length, keywords: parsed.favorites.keywords.length } : null,
      settings: !!parsed.settings,
      photos: parsed.photoCount
    };
  }

  async function applyImport(parsed, o) {
    const res = { added: 0, updated: 0, skipped: 0 };
    const replace = o.mode === "replace";
    const dup = o.dup;
    const parts = o.parts;

    const [localIso, localColl, localSecs, localImgKeys] = await Promise.all([
      replace && parts.iso ? [] : getAll("iso"),
      replace && parts.collection ? [] : getAll("collection"),
      replace && parts.collection ? [] : getAll("sections"),
      getAllKeys("images")
    ]);
    const writes = { iso: [], collection: [], sections: [], images: [] };
    const knownImages = new Set(localImgKeys);

    async function ensureImage(id) {
      if (!id) return null;
      if (knownImages.has(id)) return id;
      const rec = await parsed.getImage(id);
      if (!rec) return null;
      writes.images.push(rec);
      knownImages.add(id);
      return id;
    }

    // sections: merge by id, then by name under the same parent
    const sectionMap = new Map(); // imported id -> local id
    if (parts.collection && parsed.sections.length) {
      const importedById = new Map(parsed.sections.map(s => [s.id, s]));
      const depthOfImported = id => {
        let d = 0;
        let cur = importedById.get(id);
        const seen = new Set();
        while (cur && !seen.has(cur.id)) { seen.add(cur.id); d += 1; cur = cur.parentId ? importedById.get(cur.parentId) : null; }
        return d;
      };
      const all = localSecs.map(s => ({ ...s }));
      const allById = new Map(all.map(s => [s.id, s]));
      const pathKey = (parentId, name) => (parentId || "") + "/" + norm(name);
      const byPath = new Map(all.map(s => [pathKey(s.parentId, s.name), s]));
      const ordered = [...parsed.sections].sort((a, b) => depthOfImported(a.id) - depthOfImported(b.id));
      ordered.forEach(s => {
        let parentLocal = s.parentId ? (sectionMap.get(s.parentId) || null) : null;
        if (allById.has(s.id)) { sectionMap.set(s.id, s.id); return; }
        const existing = byPath.get(pathKey(parentLocal, s.name));
        if (existing) { sectionMap.set(s.id, existing.id); return; }
        // keep the depth limit
        while (parentLocal && sectionDepth(allById, parentLocal) >= MAX_DEPTH) parentLocal = (allById.get(parentLocal) || {}).parentId || null;
        const created = { id: allById.has(s.id) ? uid() : s.id, name: s.name, parentId: parentLocal, createdAt: s.createdAt };
        all.push(created);
        allById.set(created.id, created);
        byPath.set(pathKey(parentLocal, s.name), created);
        writes.sections.push(created);
        sectionMap.set(s.id, created.id);
      });
    }

    async function importItems(kind, imported, local) {
      const byId = new Map(local.map(i => [i.id, i]));
      const byKey = new Map(local.map(i => [dupKey(i), i]));
      for (const imp of imported) {
        if (kind === "collection") imp.sectionId = imp.sectionId ? (sectionMap.get(imp.sectionId) || null) : null;
        const match = byId.get(imp.id) || byKey.get(dupKey(imp));
        if (!match) {
          imp.imageId = await ensureImage(imp.imageId);
          writes[kind].push(imp);
          byId.set(imp.id, imp);
          byKey.set(dupKey(imp), imp);
          res.added += 1;
          continue;
        }
        let action = dup;
        if (dup === "newest") action = imp.updatedAt > match.updatedAt ? "overwrite" : "skip";
        if (action === "skip") { res.skipped += 1; continue; }
        if (action === "overwrite") {
          const merged = { ...imp, id: match.id, createdAt: match.createdAt };
          merged.imageId = (await ensureImage(imp.imageId)) || match.imageId || null;
          writes[kind].push(merged);
          res.updated += 1;
          continue;
        }
        const copy = { ...imp, id: uid() };
        copy.imageId = await ensureImage(imp.imageId);
        writes[kind].push(copy);
        res.added += 1;
      }
    }

    if (parts.iso && parsed.iso) await importItems("iso", parsed.iso, localIso);
    if (parts.collection && parsed.collection) await importItems("collection", parsed.collection, localColl);

    await run(STORES, "readwrite", tx => {
      if (replace && parts.iso) tx.objectStore("iso").clear();
      if (replace && parts.collection) { tx.objectStore("collection").clear(); tx.objectStore("sections").clear(); }
      writes.images.forEach(r => tx.objectStore("images").put(r));
      writes.sections.forEach(r => tx.objectStore("sections").put(r));
      writes.iso.forEach(r => tx.objectStore("iso").put(r));
      writes.collection.forEach(r => tx.objectStore("collection").put(r));
    });
    await gcImages();
    if (writes.iso.length || writes.collection.length) noteDataCreated();

    // favorites (merged or replaced), then settings
    if (parts.favorites && parsed.favorites && typeof favoritesState !== "undefined") {
      const validTitles = typeof VALID_TITLE_KEYS !== "undefined" ? VALID_TITLE_KEYS : null;
      const validKw = typeof VALID_KEYWORD_IDS !== "undefined" ? VALID_KEYWORD_IDS : null;
      const titles = parsed.favorites.titles.filter(k => !validTitles || validTitles.has(k));
      const keywords = parsed.favorites.keywords.filter(k => !validKw || validKw.has(k));
      favoritesState = replace
        ? { titles: [...new Set(titles)], keywords: [...new Set(keywords)] }
        : { titles: [...new Set([...favoritesState.titles, ...titles])], keywords: [...new Set([...favoritesState.keywords, ...keywords])] };
      saveFavoritesToStorage();
      onFavoritesMutated();
    }
    if (parts.settings && parsed.settings) {
      if (parsed.settings.theme) applyTheme(parsed.settings.theme);
      if (parsed.settings.lang && typeof LANGUAGE_META !== "undefined" && LANGUAGE_META[parsed.settings.lang]) await setLanguage(parsed.settings.lang);
    }
    return res;
  }

  /* ---------- clear ---------- */
  async function clearData(which) {
    if (available && (which.iso || which.collection)) {
      await run(["iso", "collection", "sections"], "readwrite", tx => {
        if (which.iso) tx.objectStore("iso").clear();
        if (which.collection) { tx.objectStore("collection").clear(); tx.objectStore("sections").clear(); }
      });
    }
    if (available && (which.iso || which.collection || which.unused)) await gcImages();
    if (which.favorites && typeof favoritesState !== "undefined") {
      favoritesState = { titles: [], keywords: [] };
      try { localStorage.removeItem(FAV_KEY); } catch (e) { /* ignore */ }
      onFavoritesMutated();
    }
    if (which.prefs) {
      prefKeys().forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
      if (typeof themeChoice !== "undefined") { themeChoice = "auto"; syncThemeUI(); }
      const code = detectBrowserLanguage();
      if (code !== currentLang && (await loadLanguage(code))) {
        currentLang = code;
        applyTranslations();
      }
    }
  }

  window.SpaceCore = {
    available, ready: ping, uid, MAX_DEPTH, MAX_IMAGE_PX,
    getAll, getOne, fileToImage, gcImages,
    saveItem, deleteItem, moveIsoToCollection, saveSection, moveSection, deleteSection,
    sectionDepth, sectionDescendants, sectionHeight,
    getStats, exportBackup, parseBackup, analyzeImport, applyImport, clearData,
    reminderState, saveReminder, checkReminderDue, requestPersist, countData
  };
})();
