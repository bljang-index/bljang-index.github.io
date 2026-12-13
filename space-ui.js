/* ============================================================
   BLjang Index - "My Space" screens
   ISO Tracker, My BL Collection, Storage & Backup.
   Uses the helpers of the main page (t, escapeHTML, indexedDatabase, ...)
   and SpaceCore (space-core.js).
   ============================================================ */
(function () {
  "use strict";

  const C = window.SpaceCore;
  const esc = s => escapeHTML(s == null ? "" : s);
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function tf(key, vars) {
    let s = t(key);
    if (vars) Object.keys(vars).forEach(k => { s = s.split("{" + k + "}").join(String(vars[k])); });
    return s;
  }

  const ICON = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><polyline points="21 16 15 10 5 21"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    folderIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="10 12 12 14 16 10"/></svg>',
    folderPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><line x1="12" y1="10.5" x2="12" y2="15.5"/><line x1="9.5" y1="13" x2="14.5" y2="13"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    star: '<svg class="kw-chip-star" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };

  /* ---------- state ---------- */
  const SP = {
    view: null,
    iso: [], items: [], sections: [], imgs: new Map(), urls: new Map(), stats: null,
    isoQuery: "",
    coll: { sectionId: null, query: "", sort: "newest" },
    filters: { iso: { titleKey: null, kw: [] }, collection: { titleKey: null, kw: [] } },
    pickFav: { titles: false, kw: false },
    filtersDlg: null,
    dialogs: [],
    lastFocus: null,
    inerted: []
  };

  /* ---------- helpers ---------- */
  const locale = () => (typeof getLangConfig === "function" && getLangConfig().locale) || "en";
  function fmtBytes(n) {
    if (!n) return "0 KB";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB";
    if (n < 1024 * 1024 * 1024) return (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + " MB";
    return (n / 1073741824).toFixed(2) + " GB";
  }
  function fmtDate(ts) {
    try { return new Intl.DateTimeFormat(locale(), { dateStyle: "medium" }).format(new Date(ts)); } catch (e) { return new Date(ts).toLocaleDateString(); }
  }
  let kwMap = null;
  function kwById(id) {
    if (!kwMap) kwMap = new Map(ALL_KEYWORD_ITEMS.map(k => [k.id, k]));
    return kwMap.get(id) || null;
  }
  function titleItem(it) {
    return it.titleKey ? indexedDatabase.find(x => x._favKey === it.titleKey) || null : null;
  }
  function titleLabel(it) {
    const ti = titleItem(it);
    return ti ? getDisplayTitle(ti) : it.titleText || "";
  }
  function queryFor(it) {
    const ti = titleItem(it);
    const base = ti ? (ti._koreanTitle || ti._bunjangQuery || ti.title) : it.titleText;
    const terms = (it.keywordIds || []).map(id => (kwById(id) || {}).term).filter(Boolean).concat(it.customTerms || []);
    return [base].concat(terms).filter(Boolean).join(" ").trim();
  }
  function searchUrl(it) {
    const q = queryFor(it);
    return q ? `https://globalbunjang.com/search?q=${encodeBunjangSpaces(q)}&sort=date` : "";
  }
  function imgUrl(id) {
    if (!id) return null;
    if (SP.urls.has(id)) return SP.urls.get(id);
    const rec = SP.imgs.get(id);
    if (!rec) return null;
    const u = URL.createObjectURL(rec.blob);
    SP.urls.set(id, u);
    return u;
  }
  function revokeUrls() {
    SP.urls.forEach(u => URL.revokeObjectURL(u));
    SP.urls.clear();
  }
  function hydrate(root) {
    $$("img[data-img]", root).forEach(img => {
      const u = imgUrl(img.dataset.img);
      if (u) img.src = u;
      else img.replaceWith(Object.assign(document.createElement("div"), { className: "sp-thumb-ph", innerHTML: ICON.image }));
    });
  }
  const byName = (a, b) => a.name.localeCompare(b.name, locale());

  /* ---------- sections helpers ---------- */
  const secMap = () => new Map(SP.sections.map(s => [s.id, s]));
  const childrenOf = pid => SP.sections.filter(s => (s.parentId || null) === (pid || null)).sort(byName);
  const depthOf = id => C.sectionDepth(secMap(), id);
  function pathOf(id) {
    const map = secMap();
    const out = [];
    let cur = map.get(id);
    const seen = new Set();
    while (cur && !seen.has(cur.id)) { seen.add(cur.id); out.unshift(cur); cur = cur.parentId ? map.get(cur.parentId) : null; }
    return out;
  }
  function nestedCounts(id) {
    const desc = C.sectionDescendants(SP.sections, id);
    const ids = new Set([id, ...desc]);
    return { items: SP.items.filter(i => ids.has(i.sectionId)).length, subs: desc.size };
  }
  function sectionTree() {
    const out = [];
    const walk = (pid, depth) => childrenOf(pid).forEach(s => { out.push({ s, depth }); walk(s.id, depth + 1); });
    walk(null, 1);
    return out;
  }
  function sectionOptionsHTML(selectedId, firstLabel, filter) {
    return `<option value="">${esc(firstLabel)}</option>` + sectionTree()
      .filter(x => !filter || filter(x.s, x.depth))
      .map(x => `<option value="${esc(x.s.id)}"${x.s.id === selectedId ? " selected" : ""}>${" ".repeat(x.depth - 1)}${x.depth > 1 ? "↳ " : ""}${esc(x.s.name)}</option>`)
      .join("");
  }

  /* ---------- dialogs, toast ---------- */
  function ensureDom() {
    if ($("#spaceLayer")) return;
    document.body.insertAdjacentHTML("beforeend", `
      <div id="spaceLayer" class="space-layer" hidden role="dialog" aria-modal="true" aria-labelledby="spaceTitle">
        <div class="space-header">
          <button type="button" class="sp-icon-btn" data-sp="close" id="spaceCloseBtn">${ICON.close}</button>
          <h2 id="spaceTitle" tabindex="-1"></h2>
          <div class="space-header-actions" id="spaceActions"></div>
        </div>
        <div class="space-body" id="spaceBody"></div>
      </div>
      <div id="spDialogRoot"></div>
      <div id="spToast" class="sp-toast" hidden role="status" aria-live="polite"></div>
      <div id="spReminder" class="sp-reminder" hidden role="region"></div>
    `);
    $("#spaceLayer").addEventListener("click", onLayerClick);
    $("#spaceLayer").addEventListener("input", onLayerInput);
    $("#spaceLayer").addEventListener("change", onLayerChange);
    $("#spReminder").addEventListener("click", onReminderClick);
  }

  let toastTimer = null, toastLeave = null;
  function toast(msg, action) {
    const el = $("#spToast");
    clearTimeout(toastTimer); clearTimeout(toastLeave);
    // Same pink bubble as the Favorites notifications (.fav-toast in the main page).
    el.className = "fav-toast sp-toast";
    el.innerHTML = `<span class="fav-toast-icon">${ICON.check}</span><span class="fav-toast-text">${esc(msg)}</span>${action ? `<button type="button" class="sp-toast-btn">${esc(action.label)}</button>` : ""}`;
    el.hidden = false;
    el.style.pointerEvents = action ? "auto" : "";
    el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
    if (action) $(".sp-toast-btn", el).onclick = () => { el.hidden = true; action.run(); };
    toastTimer = setTimeout(() => {
      el.classList.add("is-leaving");
      toastLeave = setTimeout(() => { el.hidden = true; }, 260);
    }, action ? 6500 : 3800);
  }

  function setInert(on) {
    if (on) {
      SP.inerted = [];
      Array.from(document.body.children).forEach(el => {
        if (["spaceLayer", "spDialogRoot", "spToast", "spReminder"].includes(el.id) || el.tagName === "SCRIPT") return;
        if (!el.inert) { el.inert = true; SP.inerted.push(el); }
      });
    } else {
      SP.inerted.forEach(el => { el.inert = false; });
      SP.inerted = [];
    }
  }

  function openDialog({ title, body, footer, wide, layer, onOpen, onCancel }) {
    const root = $("#spDialogRoot");
    const backdrop = document.createElement("div");
    backdrop.className = "sp-dialog-backdrop";
    backdrop.innerHTML = `
      <div class="sp-dialog${wide ? " wide" : ""}${layer ? " layer" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="sp-dialog-head"><h3>${esc(title)}</h3><button type="button" class="sp-icon-btn sm" data-dlg="cancel" aria-label="${esc(t("spClose"))}">${ICON.close}</button></div>
        <div class="sp-dialog-body">${body}</div>
        ${footer ? `<div class="sp-dialog-foot">${footer}</div>` : ""}
      </div>`;
    const dlg = { el: backdrop, prevFocus: document.activeElement, onCancel, closed: false };
    dlg.close = () => {
      if (dlg.closed) return;
      dlg.closed = true;
      backdrop.remove();
      SP.dialogs = SP.dialogs.filter(d => d !== dlg);
      const below = SP.dialogs[SP.dialogs.length - 1];
      if (below) below.el.inert = false;
      else if ($("#spaceLayer") && !$("#spaceLayer").hidden) $("#spaceLayer").inert = false;
      if (dlg.prevFocus && dlg.prevFocus.focus && document.contains(dlg.prevFocus)) dlg.prevFocus.focus();
    };
    dlg.cancel = () => { if (dlg.onCancel) dlg.onCancel(); dlg.close(); };
    backdrop.addEventListener("click", e => {
      if (e.target.closest("[data-dlg='cancel']")) dlg.cancel();
    });
    const below = SP.dialogs[SP.dialogs.length - 1];
    if (below) below.el.inert = true;
    else if ($("#spaceLayer")) $("#spaceLayer").inert = true;
    SP.dialogs.push(dlg);
    root.appendChild(backdrop);
    if (onOpen) onOpen(dlg);
    const first = $("[autofocus], input:not([type=hidden]):not([type=file]), select, textarea, .sp-btn", $(".sp-dialog-body", backdrop)) || $(".sp-btn", backdrop);
    if (first) first.focus();
    return dlg;
  }

  function confirmDialog({ title, body, confirmLabel, danger }) {
    return new Promise(resolve => {
      let answer = false;
      openDialog({
        title,
        body: `<p class="sp-text">${body}</p>`,
        footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button>
                 <button type="button" class="sp-btn ${danger ? "danger-solid" : "primary"}" data-yes>${esc(confirmLabel)}</button>`,
        onOpen: dlg => { $("[data-yes]", dlg.el).addEventListener("click", () => { answer = true; dlg.close(); resolve(true); }); },
        onCancel: () => { if (!answer) resolve(false); }
      });
    });
  }

  function promptName({ title, label, value }) {
    return new Promise(resolve => {
      let done = false;
      openDialog({
        title,
        body: `<label class="sp-field"><span>${esc(label)}</span><input class="sp-input" id="spPromptInput" maxlength="80" value="${esc(value || "")}" autocomplete="off"></label>`,
        footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button>
                 <button type="button" class="sp-btn primary" data-ok>${esc(t("spSave"))}</button>`,
        onOpen: dlg => {
          const input = $("#spPromptInput", dlg.el);
          const submit = () => {
            const v = input.value.trim();
            if (!v) { input.focus(); return; }
            done = true; dlg.close(); resolve(v);
          };
          $("[data-ok]", dlg.el).addEventListener("click", submit);
          input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
        },
        onCancel: () => { if (!done) resolve(null); }
      });
    });
  }

  function errorMessage(err) {
    const name = err && (err.name || err.message);
    if (name === "QuotaExceededError") return t("spQuotaError");
    return t("spError");
  }

  /* ---------- opening / closing ---------- */
  async function loadData() {
    if (C.available) {
      try {
        await C.ready();
        const [iso, items, sections, images] = await Promise.all([C.getAll("iso"), C.getAll("collection"), C.getAll("sections"), C.getAll("images")]);
        SP.iso = iso;
        SP.items = items;
        SP.sections = sections;
        SP.imgs = new Map(images.map(i => [i.id, i]));
        SP.unavailable = false;
        if (SP.coll.sectionId && !sections.some(s => s.id === SP.coll.sectionId)) SP.coll.sectionId = null;
      } catch (e) {
        SP.unavailable = true;
      }
    } else {
      SP.unavailable = true;
    }
    if (SP.view === "storage") {
      try { SP.stats = await C.getStats(); } catch (e) { SP.stats = null; }
    }
  }

  async function openSpace(view, opts) {
    ensureDom();
    if (typeof closeAllNavLayers === "function") closeAllNavLayers();
    SP.view = view;
    if (opts && opts.sectionId !== undefined) SP.coll.sectionId = opts.sectionId;
    SP.lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : navMorphTrigger;
    const layer = $("#spaceLayer");
    layer.hidden = false;
    layer.inert = false;
    setInert(true);
    document.body.style.overflow = "hidden";
    await loadData();
    render();
    $("#spaceTitle").focus();
  }

  function closeSpace() {
    SP.dialogs.slice().forEach(d => d.close());
    const layer = $("#spaceLayer");
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    setInert(false);
    document.body.style.overflow = "";
    SP.view = null;
    revokeUrls();
    SP.imgs.clear();
    SP.unavailable = false;
    if (SP.lastFocus && SP.lastFocus.focus && document.contains(SP.lastFocus)) SP.lastFocus.focus();
    refreshReminder();
  }

  async function refresh() {
    await loadData();
    render();
  }

  /* ---------- rendering ---------- */
  function render() {
    const body = $("#spaceBody");
    const actions = $("#spaceActions");
    $("#spaceCloseBtn").setAttribute("aria-label", t("spClose"));
    const keepScroll = body.scrollTop;
    const titles = { iso: "isoTitle", collection: "collectionTitle", storage: "storageTitle" };
    $("#spaceTitle").textContent = t(titles[SP.view]);

    if (SP.unavailable && SP.view !== "storage") {
      actions.innerHTML = "";
      body.innerHTML = `<div class="sp-wrap"><div class="sp-empty">${esc(t("spUnsupported"))}</div></div>`;
      return;
    }
    if (SP.view === "iso") {
      actions.innerHTML = "";
      body.innerHTML = renderIso();
    } else if (SP.view === "collection") {
      actions.innerHTML = "";
      body.innerHTML = renderCollection();
    } else if (SP.view === "storage") {
      actions.innerHTML = "";
      body.innerHTML = renderStorage();
    }
    hydrate(body);
    body.scrollTop = keepScroll;
  }

  function chipsHTML(it, max) {
    const labels = (it.keywordIds || []).map(id => (kwById(id) || {}).label).filter(Boolean).concat(it.customTerms || []);
    if (!labels.length) return "";
    const shown = labels.slice(0, max).map(l => `<span class="sp-tag" title="${esc(l)}">${esc(l)}</span>`).join("");
    return `<div class="sp-tags">${shown}${labels.length > max ? `<span class="sp-tag more">+${labels.length - max}</span>` : ""}</div>`;
  }

  function cardHTML(it, kind) {
    const url = searchUrl(it);
    const title = titleLabel(it);
    const thumb = it.imageId ? `<img class="sp-thumb-img" data-img="${esc(it.imageId)}" alt="" loading="lazy" decoding="async">` : `<div class="sp-thumb-ph">${ICON.image}</div>`;
    const where = kind === "collection" && isFiltering("collection") ? `<p class="sp-card-path">${esc(it.sectionId ? pathOf(it.sectionId).map(s => s.name).join(" › ") : t("spUnsorted"))}</p>` : "";
    const iconBtn = (cls, attrs, label, icon) => `<button type="button" class="sp-icon-btn sm${cls}" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${icon}</button>`;
    const searchBtn = url ? `<a class="sp-icon-btn sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t("spSearchBunjang"))}" title="${esc(t("spSearchBunjang"))}">${ICON.search}</a>` : "";
    const second = kind === "iso"
      ? iconBtn(" success", `data-sp="iso-found" data-id="${esc(it.id)}"`, t("spFoundIt"), ICON.folderIn)
      : iconBtn("", `data-sp="item-move" data-id="${esc(it.id)}"`, t("spMoveItem"), ICON.move);
    const editAct = kind === "iso" ? "iso-edit" : "item-edit";
    const delAct = kind === "iso" ? "iso-delete" : "item-delete";
    return `
      <article class="card sp-card">
        <div class="sp-thumb">${thumb}</div>
        <div class="card-content">
          <div>
            <h2>${esc(it.name)}</h2>
            ${title ? `<div class="status">${esc(title)}</div>` : ""}
            ${where}
            ${chipsHTML(it, 2)}
            ${it.notes ? `<p class="sp-card-notes">${esc(it.notes)}</p>` : ""}
          </div>
          <div class="sp-card-actions">
            <span class="sp-card-tools">${searchBtn}${second}</span>
            <span class="sp-card-tools">
              ${iconBtn("", `data-sp="${editAct}" data-id="${esc(it.id)}"`, t("spEdit"), ICON.edit)}
              ${iconBtn(" danger", `data-sp="${delAct}" data-id="${esc(it.id)}"`, t("spDelete"), ICON.trash)}
            </span>
          </div>
        </div>
      </article>`;
  }

  function searchHaystack(it) {
    return norm2([it.name, titleLabel(it), it.titleText, it.notes, (it.keywordIds || []).map(id => (kwById(id) || {}).label).join(" "), (it.customTerms || []).join(" ")].join(" "));
  }
  const norm2 = s => normalizeText(s || "");

  /* ---------- filters: search + title + keywords (+ sort for the collection) ---------- */
  const SORTS = [["az", "sortAZ"], ["za", "sortZA"], ["newest", "sortNewest"], ["oldest", "sortOldest"]];
  const sortLabel = v => v === "az" ? "A–Z" : v === "za" ? "Z–A" : t(v === "newest" ? "sortNewest" : "sortOldest");
  const curF = () => SP.filters[SP.view === "iso" ? "iso" : "collection"];
  const queryOf = view => view === "iso" ? SP.isoQuery : SP.coll.query;
  const activeFilterCount = view => { const f = SP.filters[view]; return (f.titleKey ? 1 : 0) + (f.kw.length ? 1 : 0); };
  const isFiltering = view => Boolean(norm2(queryOf(view)) || activeFilterCount(view));
  function matches(it, view) {
    const f = SP.filters[view];
    const q = norm2(queryOf(view));
    if (q && !searchHaystack(it).includes(q)) return false;
    if (f.titleKey && it.titleKey !== f.titleKey) return false;
    if (f.kw.length && !f.kw.every(id => (it.keywordIds || []).includes(id))) return false;
    return true;
  }
  function sorter(sort) {
    if (sort === "az") return byName;
    if (sort === "za") return (a, b) => byName(b, a);
    if (sort === "oldest") return (a, b) => a.createdAt - b.createdAt;
    return (a, b) => b.createdAt - a.createdAt;
  }
  const titleNameByKey = key => { const ti = indexedDatabase.find(x => x._favKey === key); return ti ? getDisplayTitle(ti) : ""; };
  const countHTML = n => `<div class="list-toolbar"><div class="results-left"><p class="results" id="spCount" aria-live="polite">${esc(tf("spFoundCount", { n }))}</p></div></div>`;
  const gridHTML = (list, kind) => `<div class="grid sp-grid">${list.map(it => cardHTML(it, kind)).join("")}</div>`;

  function isoListHTML() {
    if (!SP.iso.length) return `<div class="sp-empty"><p>${esc(t("spIsoEmpty"))}</p></div>`;
    const list = SP.iso.filter(it => matches(it, "iso")).sort(sorter("newest"));
    return countHTML(list.length) + (list.length ? gridHTML(list, "iso") : `<div class="sp-empty"><p>${esc(t("spNoResults"))}</p></div>`);
  }

  function pillsHTML() {
    const view = SP.view;
    const f = SP.filters[view];
    const coll = view === "collection";
    const dk = coll ? " sp-desktop" : "";
    const out = [`<button type="button" class="filter-btn sp-pill-primary" data-sp="${coll ? "col-add" : "iso-add"}">${ICON.plus}<span>${esc(t("spAddItem"))}</span></button>`];
    if (coll) {
      const atMax = SP.coll.sectionId ? depthOf(SP.coll.sectionId) >= C.MAX_DEPTH : false;
      const secLabel = t(SP.coll.sectionId ? "spNewSubsection" : "spNewSection");
      out.push(`<button type="button" class="filter-btn sp-pill-primary" data-sp="sec-new"${atMax ? ` disabled title="${esc(t("spMaxDepth"))}"` : ""}>${ICON.folderPlus}<span>${esc(secLabel)}</span></button>`);
    }
    const tName = f.titleKey ? titleNameByKey(f.titleKey) : "";
    out.push(`<button type="button" class="filter-btn${f.titleKey ? " active" : ""}${dk}" data-sp="pick-title" aria-haspopup="dialog"><span class="sp-pill-text">${esc(tName ? `${t("spPillTitle")}: ${tName}` : t("spPillTitle"))}</span></button>`);
    out.push(`<button type="button" class="filter-btn${f.kw.length ? " active" : ""}${dk}" data-sp="pick-kw" aria-haspopup="dialog"><span>${esc(t("spPillKeywords"))}</span>${f.kw.length ? `<span class="pill-count">${f.kw.length}</span>` : ""}</button>`);
    if (coll) {
      out.push(`<div class="pill-dropdown-wrap sp-desktop" id="spSortWrap">
        <button type="button" class="filter-btn" id="spSortTrigger" data-sp="sort-toggle" aria-haspopup="listbox" aria-expanded="false"><span>${esc(t("sortPillPrefix"))}: ${esc(sortLabel(SP.coll.sort))}</span>${ICON.chevron.replace("<svg ", '<svg class="pill-chevron" ')}</button>
        <div class="pill-menu" role="listbox" aria-label="${esc(t("sortBy"))}">${SORTS.map(([v, k]) => `<button type="button" role="option" aria-selected="${v === SP.coll.sort}" class="pill-menu-item${v === SP.coll.sort ? " active" : ""}" data-sp="sort-set" data-id="${v}">${esc(t(k))}</button>`).join("")}</div>
      </div>`);
      const n = activeFilterCount("collection");
      out.push(`<button type="button" class="filter-btn sp-mobile${n ? " active" : ""}" data-sp="filters" aria-haspopup="dialog">${ICON.filter}<span>${esc(t("spFiltersBtn"))}</span>${n ? `<span class="pill-count">${n}</span>` : ""}</button>`);
    }
    return out.join("");
  }
  function refreshPills() { const el = $("#spFilters"); if (el) el.innerHTML = pillsHTML(); }

  function searchBarHTML(id, value) {
    return `<div class="sp-top">
      <div class="search-wrapper sp-search-wrap">
        <input type="text" id="${id}" class="search-box" placeholder="${esc(t("spSearchPh"))}" value="${esc(value)}" aria-label="${esc(t("spSearchPh"))}" autocomplete="off">
        <button type="button" class="clear-search${value ? " visible" : ""}" data-sp="search-clear" aria-label="${esc(t("clearBtn"))}" title="${esc(t("clearBtn"))}">&times;</button>
      </div>
      <div class="filters sp-filters" id="spFilters">${pillsHTML()}</div>
    </div>`;
  }
  function refreshSearchUI() {
    $("#spList").innerHTML = SP.view === "iso" ? isoListHTML() : collectionListHTML();
    hydrate($("#spList"));
    const x = $(".clear-search", $("#spaceBody")); if (x) x.classList.toggle("visible", queryOf(SP.view).length > 0);
  }
  function afterFilterChange() {
    refreshPills();
    refreshSearchUI();
    if (SP.filtersDlg && !SP.filtersDlg.closed) SP.filtersDlg.fill();
  }
  function renderIso() {
    return `<div class="sp-wrap">
      ${searchBarHTML("spIsoSearch", SP.isoQuery)}
      <div id="spList" class="sp-list-area">${isoListHTML()}</div>
    </div>`;
  }

  function collectionListHTML() {
    const { sectionId, sort } = SP.coll;
    const sort_ = sorter(sort);
    if (isFiltering("collection")) {
      const list = SP.items.filter(it => matches(it, "collection")).sort(sort_);
      return countHTML(list.length) + (list.length ? gridHTML(list, "collection") : `<div class="sp-empty"><p>${esc(t("spNoResults"))}</p></div>`);
    }
    if (!SP.items.length && !SP.sections.length) return `<div class="sp-empty"><p>${esc(t("spCollEmpty"))}</p></div>`;
    const folders = childrenOf(sectionId);
    const items = SP.items.filter(it => (it.sectionId || null) === (sectionId || null)).sort(sort_);
    const folderHTML = folders.length ? `<section class="sp-block">
      <h3 class="sp-subhead">${esc(t("spSections"))}</h3>
      <div class="sp-folders">${folders.map(sec => {
        const c = nestedCounts(sec.id);
        return `<div class="sp-folder">
          <button type="button" class="sp-folder-main" data-sp="sec-open" data-id="${esc(sec.id)}">
            <span class="sp-folder-icon">${ICON.folder}</span>
            <span class="sp-folder-text"><strong>${esc(sec.name)}</strong><small>${esc(tf("spItemsCount", { n: c.items }))}${c.subs ? " · " + esc(tf("spSubCount", { n: c.subs })) : ""}</small></span>
          </button>
          <span class="sp-card-tools">
            <button type="button" class="sp-icon-btn sm" data-sp="sec-rename" data-id="${esc(sec.id)}" aria-label="${esc(t("spRename"))}" title="${esc(t("spRename"))}">${ICON.edit}</button>
            <button type="button" class="sp-icon-btn sm" data-sp="sec-move" data-id="${esc(sec.id)}" aria-label="${esc(t("spMoveItem"))}" title="${esc(t("spMoveItem"))}">${ICON.move}</button>
            <button type="button" class="sp-icon-btn sm danger" data-sp="sec-delete" data-id="${esc(sec.id)}" aria-label="${esc(t("spDelete"))}" title="${esc(t("spDelete"))}">${ICON.trash}</button>
          </span>
        </div>`;
      }).join("")}</div></section>` : "";
    const itemsHTML = items.length ? `<section class="sp-block">
      ${folders.length && !sectionId ? `<h3 class="sp-subhead">${esc(t("spUnsorted"))}</h3>` : ""}
      ${countHTML(items.length)}${gridHTML(items, "collection")}</section>` : "";
    const emptyHere = !folders.length && !items.length ? `<div class="sp-empty"><p>${esc(t("spSectionEmpty"))}</p></div>` : "";
    return folderHTML + itemsHTML + emptyHere;
  }

  function renderCollection() {
    const path = SP.coll.sectionId ? pathOf(SP.coll.sectionId) : [];
    const here = path[path.length - 1];
    const parentId = here ? here.parentId || "" : "";
    return `<div class="sp-wrap">
      ${here ? `<div class="sp-sec-head"><button type="button" class="sp-icon-btn" data-sp="sec-open" data-id="${esc(parentId)}" aria-label="${esc(t("spBack"))}" title="${esc(t("spBack"))}">${ICON.back}</button><h2>${esc(here.name)}</h2></div>` : ""}
      ${searchBarHTML("spCollSearch", SP.coll.query)}
      <div id="spList" class="sp-list-area">${collectionListHTML()}</div>
    </div>`;
  }

  /* ---------- shared keyword list (same chips, stars and search as Advanced Search) ---------- */
  function kwGroupsHTML({ filter, onlyFav, selected, openCats }) {
    const groups = getFilteredKeywordGroups(filter, { favoritesOnly: onlyFav });
    if (!groups.length) return `<div class="kw-empty-filter">${esc(onlyFav ? t("advNoFavKeywordMatch") : t("keywordNoMatch"))}</div>`;
    return groups.map(g => {
      const open = filter.trim() || onlyFav || openCats.has(g.category);
      const full = KEYWORD_GROUPS.find(x => x.category === g.category) || g;
      const n = full.items.filter(k => selected.has(k.id)).length;
      return `<details data-cat="${esc(g.category)}"${open ? " open" : ""}>
        <summary><span>${esc(translateCategory(g.category))}</span>${n ? `<span class="sp-chip more">${n}</span>` : ""}</summary>
        <div class="keyword-chips">${g.items.map(k => `<button type="button" class="keyword-chip${selected.has(k.id) ? " selected" : ""}" data-kw="${esc(k.id)}" title="${esc(k.term)}" aria-pressed="${selected.has(k.id)}">${isKeywordFavorited(k.id) ? ICON.star : ""}<span>${esc(k.label)}</span></button>`).join("")}</div>
      </details>`;
    }).join("");
  }
  const switchRowHTML = (id, label, manageLabel, kind = "") => `<div class="adv-switch-row">
      <label class="fav-switch-label" for="${id}"><input type="checkbox" id="${id}" class="fav-switch-input"><span class="fav-switch-track" aria-hidden="true"></span><span>${esc(label)}</span></label>
      <button type="button" class="adv-manage-kw-btn" data-pick="manage" data-kind="${kind}">${ICON.star.replace("<svg ", '<svg width="13" height="13" ')}<span>${esc(manageLabel)}</span></button>
    </div>`;

  /* Opens the main page's own "Manage Favorites" window above My Space, then comes back */
  function launchManage(viewName, dlg, after) {
    if (typeof openFeatureView !== "function") { after(); return; }
    if (dlg) dlg.el.inert = true; // the picker stays open underneath, so there is no flash when coming back
    const mods = [desktopModalBackdrop, mobileSubLayer].filter(Boolean);
    const wasInert = mods.filter(m => m.inert);
    mods.forEach(m => { m.inert = false; });
    document.body.classList.add("sp-manage-open");
    openFeatureView(viewName);
    const timer = setInterval(() => {
      if (activeFeatureView) return;
      clearInterval(timer);
      document.body.classList.remove("sp-manage-open");
      wasInert.forEach(m => { m.inert = true; });
      if (dlg && !dlg.closed) { dlg.el.inert = false; after(); }
    }, 150);
  }

  /* ---------- "Select a BL title" picker ---------- */
  function openTitlePicker() {
    const f = curF();
    const st = { q: "" };
    openDialog({
      title: t("spSelectTitle"), layer: true,
      body: `${buildKeywordFilterInputHTML("sp-pick-search", "sp-pick-clear", "", t("favSearchTitlesPlaceholder"), t("favSearchTitlesAria"))}
        ${switchRowHTML("spPickFav", t("favTitlesOnlySwitch"), t("manageFavTitlesBtn"))}
        <div class="adv-picker-dropdown open sp-picklist" id="spPickList" role="listbox" aria-label="${esc(t("spSelectTitle"))}"></div>`,
      footer: `<button type="button" class="sp-btn" data-pick="clear">${esc(t("clearBtn"))}</button>
               <button type="button" class="sp-btn primary" data-dlg="cancel">${esc(t("spDone"))}</button>`,
      onCancel: afterFilterChange,
      onOpen: dlg => {
        const el = dlg.el;
        const fav = $("#spPickFav", el); fav.checked = SP.pickFav.titles;
        const input = $(".sp-pick-search", el);
        const list = $("#spPickList", el);
        const render = () => {
          const q = norm2(input.value);
          $(".sp-pick-clear", el).classList.toggle("visible", input.value.length > 0);
          const found = indexedDatabase
            .filter(it => (!fav.checked || isTitleFavorited(it._favKey)) && (!q || it._searchText.includes(q)))
            .sort((a, b) => getDisplayTitle(a).localeCompare(getDisplayTitle(b), locale()));
          if (!found.length) { list.innerHTML = `<div class="adv-picker-empty">${esc(fav.checked ? t("advNoFavTitleMatch") : t("advNoTitleMatch"))}</div>`; return; }
          list.innerHTML = found.map(it => {
            const thumb = it.cover ? `<img class="adv-option-thumb" src="${esc(it.cover)}" alt="" loading="lazy">` : `<div class="adv-option-thumb-ph">${esc(t("coverFallback"))}</div>`;
            const star = isTitleFavorited(it._favKey) ? ICON.star.replace("<svg ", '<svg width="12" height="12" style="color:var(--accent);flex-shrink:0;" ') : "";
            const chosen = it._favKey === f.titleKey;
            return `<button type="button" role="option" aria-selected="${chosen}" class="adv-picker-option${chosen ? " selected" : ""}" data-title-key="${esc(it._favKey)}">${thumb}<span class="adv-option-meta"><span class="adv-option-title">${star}<span>${esc(getDisplayTitle(it))}</span></span><span class="adv-option-sub">${esc(it._koreanTitle)}</span></span></button>`;
          }).join("");
        };
        render();
        input.addEventListener("input", render);
        fav.addEventListener("change", () => { SP.pickFav.titles = fav.checked; render(); });
        el.addEventListener("click", e => {
          const opt = e.target.closest("[data-title-key]");
          if (opt) { f.titleKey = f.titleKey === opt.dataset.titleKey ? null : opt.dataset.titleKey; dlg.cancel(); return; }
          if (e.target.closest(".sp-pick-clear")) { input.value = ""; render(); input.focus(); return; }
          const b = e.target.closest("[data-pick]");
          if (!b) return;
          if (b.dataset.pick === "clear") { f.titleKey = null; dlg.cancel(); }
          else if (b.dataset.pick === "manage") launchManage("adv-fav-titles", dlg, render);
        });
      }
    });
  }

  /* ---------- "Select keywords" picker ---------- */
  function openKeywordPicker() {
    const f = curF();
    const sel = new Set(f.kw);
    const openCats = new Set();
    openDialog({
      title: t("spSelectKeywords"), layer: true, wide: true,
      body: `${buildKeywordFilterInputHTML("sp-pick-search", "sp-pick-clear", "", t("keywordFilterPlaceholder"))}
        ${switchRowHTML("spPickFav", t("favKeywordsOnlySwitch"), t("manageFavKeywordsBtn"))}
        <div class="sp-kwlist sp-picklist" id="spPickList"></div>`,
      footer: `<button type="button" class="sp-btn" data-pick="clear">${esc(t("clearBtn"))}</button>
               <button type="button" class="sp-btn primary" data-dlg="cancel">${esc(t("spDone"))}</button>`,
      onCancel: () => { f.kw = [...sel]; afterFilterChange(); },
      onOpen: dlg => {
        const el = dlg.el;
        const fav = $("#spPickFav", el); fav.checked = SP.pickFav.kw;
        const input = $(".sp-pick-search", el);
        const list = $("#spPickList", el);
        const render = () => {
          $(".sp-pick-clear", el).classList.toggle("visible", input.value.length > 0);
          list.innerHTML = kwGroupsHTML({ filter: input.value, onlyFav: fav.checked, selected: sel, openCats });
        };
        render();
        input.addEventListener("input", render);
        fav.addEventListener("change", () => { SP.pickFav.kw = fav.checked; render(); });
        list.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.cat) (d.open ? openCats.add(d.dataset.cat) : openCats.delete(d.dataset.cat)); }, true);
        el.addEventListener("click", e => {
          const chip = e.target.closest("[data-kw]");
          if (chip) { sel.has(chip.dataset.kw) ? sel.delete(chip.dataset.kw) : sel.add(chip.dataset.kw); render(); return; }
          if (e.target.closest(".sp-pick-clear")) { input.value = ""; render(); input.focus(); return; }
          const b = e.target.closest("[data-pick]");
          if (!b) return;
          if (b.dataset.pick === "clear") { sel.clear(); render(); }
          else if (b.dataset.pick === "manage") launchManage("adv-fav-keywords", dlg, render);
        });
      }
    });
  }

  /* ---------- mobile "Filters" layer (sort + title + keywords on one page) ---------- */
  function openFiltersDialog() {
    const f = SP.filters.collection;
    const kwText = () => f.kw.map(id => (kwById(id) || {}).label).filter(Boolean).join(", ");
    const body = () => `
      <div class="sp-fsec"><h4 class="sp-subhead">${esc(t("sortBy"))}</h4>
        <div class="sp-sortlist">${SORTS.map(([v, k]) => `<button type="button" role="radio" aria-checked="${v === SP.coll.sort}" class="pill-menu-item${v === SP.coll.sort ? " active" : ""}" data-fsort="${v}">${esc(t(k))}</button>`).join("")}</div></div>
      <div class="sp-fsec"><h4 class="sp-subhead">${esc(t("spPillTitle"))}</h4>
        <button type="button" class="sp-row-btn${f.titleKey ? " has-value" : ""}" data-fopen="title"><span>${esc(f.titleKey ? titleNameByKey(f.titleKey) : t("spAnyTitle"))}</span>${ICON.chevron}</button></div>
      <div class="sp-fsec"><h4 class="sp-subhead">${esc(t("spPillKeywords"))}</h4>
        <button type="button" class="sp-row-btn${f.kw.length ? " has-value" : ""}" data-fopen="kw"><span>${esc(f.kw.length ? kwText() : t("spAnyKeywords"))}</span>${ICON.chevron}</button></div>`;
    const dlg = openDialog({
      title: t("spFiltersBtn"), layer: true,
      body: `<div id="spFilterBody" class="sp-fbody">${body()}</div>`,
      footer: `<button type="button" class="sp-btn" data-fclear>${esc(t("spClearFilters"))}</button>
               <button type="button" class="sp-btn primary" data-dlg="cancel">${esc(t("spDone"))}</button>`,
      onCancel: () => { SP.filtersDlg = null; },
      onOpen: d => {
        d.fill = () => { $("#spFilterBody", d.el).innerHTML = body(); };
        SP.filtersDlg = d;
        d.el.addEventListener("click", e => {
          const so = e.target.closest("[data-fsort]");
          if (so) { SP.coll.sort = so.dataset.fsort; afterFilterChange(); return; }
          const op = e.target.closest("[data-fopen]");
          if (op) { op.dataset.fopen === "title" ? openTitlePicker() : openKeywordPicker(); return; }
          if (e.target.closest("[data-fclear]")) { f.titleKey = null; f.kw = []; afterFilterChange(); }
        });
      }
    });
    return dlg;
  }

  /* ---------- storage view ---------- */
  function renderStorage() {
    const st = SP.stats;
    if (!st) return `<div class="sp-wrap"><div class="sp-empty">${esc(t("spError"))}</div></div>`;
    const total = st.totalBytes || 1;
    const COLORS = ["var(--accent)", "#7fb5e0", "var(--status-completed)", "#b79be6", "var(--status-hiatus)", "var(--muted)", "var(--border)"];
    const rows = [
      [t("spRowIsoImages"), tf("spPhotosCount", { n: st.iso.imageCount }), st.iso.imageBytes],
      [t("spRowCollImages"), tf("spPhotosCount", { n: st.collection.imageCount }), st.collection.imageBytes],
      [t("spRowIsoData"), tf("spItemsCount", { n: st.iso.count }), st.iso.dataBytes],
      [t("spRowCollData"), tf("spItemsCount", { n: st.collection.count }) + " · " + tf("spSectionsCount", { n: st.collection.sections }), st.collection.dataBytes],
      [t("spRowFavs"), tf("spFavsCount", { t: st.favorites.titles, k: st.favorites.keywords }), st.favorites.bytes],
      [t("spRowPrefs"), "", st.prefs.bytes]
    ];
    if (st.unused.count) rows.push([t("spRowUnused"), tf("spPhotosCount", { n: st.unused.count }), st.unused.bytes]);
    const pct = b => total ? (b / total) * 100 : 0;
    const segs = rows.map((r, i) => r[2] > 0 ? `<span class="sp-seg" style="width:${pct(r[2]).toFixed(2)}%;background:${COLORS[i]}" title="${esc(r[0] + ": " + fmtBytes(r[2]))}"></span>` : "").join("");
    const rowsHTML = rows.map((r, i) => `
      <li class="sp-legend-row">
        <span class="sp-dot" style="background:${COLORS[i]}" aria-hidden="true"></span>
        <span class="sp-row-label">${esc(r[0])}${r[1] ? `<small>${esc(r[1])}</small>` : ""}</span>
        <span class="sp-row-size"><strong>${esc(fmtBytes(r[2]))}</strong><small>${r[2] ? (pct(r[2]) < 1 ? "<1" : Math.round(pct(r[2]))) : 0}%</small></span>
      </li>`).join("");

    const hasEst = st.estimate && st.estimate.quota;
    const estPct = hasEst ? ((st.estimate.usage || 0) / st.estimate.quota) * 100 : 0;
    const browserPanel = hasEst ? `<section class="sp-panel sp-browser">
        <h3>${esc(t("spBrowserTitle"))}</h3>
        <p class="sp-big sp-browser-line">${esc(tf("spBrowserOf", { used: fmtBytes(st.estimate.usage || 0), quota: fmtBytes(st.estimate.quota) }))}</p>
        <div class="sp-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(estPct)}"><span style="width:${Math.max(1.5, Math.min(100, estPct)).toFixed(1)}%"></span></div>
        <p class="sp-hint">${esc(estPct < 0.1 ? "<0.1%" : estPct.toFixed(estPct < 10 ? 1 : 0) + "%")} · ${esc(t("spBrowserHint"))}</p>
      </section>` : "";
    const rem = C.reminderState();
    const lastBackup = rem.lastBackupAt ? fmtDate(rem.lastBackupAt) : t("spNever");
    const idbNote = C.available && !SP.unavailable ? "" : `<p class="sp-warn">${esc(t("spUnsupported"))}</p>`;
    const chk = (id, label, checked, extra) => `<label class="sp-check"><input type="checkbox" id="${id}"${checked ? " checked" : ""}><span>${esc(label)}${extra ? `<small>${esc(extra)}</small>` : ""}</span></label>`;

    return `<div class="sp-wrap sp-storage">
      <p class="sp-privacy">${esc(t("spPrivacy"))}</p>
      ${idbNote}
      ${browserPanel}
      <section class="sp-panel">
        <h3>${esc(t("spOverview"))}</h3>
        <p class="sp-big">${esc(fmtBytes(st.totalBytes))}<small>${esc(t("spUsedByApp"))}</small></p>
        <div class="sp-stack" role="img" aria-label="${esc(fmtBytes(st.totalBytes))}">${segs}</div>
        <ul class="sp-legend">${rowsHTML}</ul>
        ${st.unused.count ? `<button type="button" class="sp-btn small" data-sp="st-clean">${ICON.trash}<span>${esc(t("spCleanUnused"))}</span></button>` : ""}
      </section>

      <section class="sp-panel">
        <h3>${esc(t("spBackupTitle"))}</h3>
        <p class="sp-hint">${esc(t("spBackupWhat"))}</p>
        <div class="sp-checks">
          ${chk("spExIso", t("spBackupIso"), true, tf("spItemsCount", { n: st.iso.count }))}
          ${chk("spExColl", t("spBackupColl"), true, tf("spItemsCount", { n: st.collection.count }))}
          ${chk("spExFavs", t("spBackupFavs"), true, tf("spFavsCount", { t: st.favorites.titles, k: st.favorites.keywords }))}
          ${chk("spExPrefs", t("spBackupPrefs"), false)}
          ${chk("spExPhotos", t("spBackupPhotos"), true, fmtBytes(st.iso.imageBytes + st.collection.imageBytes))}
        </div>
        <button type="button" class="sp-btn primary" data-sp="st-export">${ICON.download}<span>${esc(t("spBackupBtn"))}</span></button>
        <p class="sp-hint" id="spExportMsg"></p>
      </section>

      <section class="sp-panel">
        <h3>${esc(t("spImportTitle"))}</h3>
        <p class="sp-hint">${esc(t("spImportHint"))}</p>
        <button type="button" class="sp-btn" data-sp="st-import">${ICON.upload}<span>${esc(t("spImportBtn"))}</span></button>
        <input type="file" id="spImportFile" accept=".zip,application/zip,application/x-zip-compressed" hidden>
      </section>

      <section class="sp-panel">
        <h3>${esc(t("spRemTitle"))}</h3>
        <label class="sp-check"><input type="checkbox" id="spRemOn"${rem.enabled ? " checked" : ""}><span>${esc(t("spRemEnable"))}</span></label>
        <label class="sp-inline">${esc(t("spRemEvery"))}
          <select id="spRemDays" class="sp-input sp-select-sm">${[14, 30, 60, 90].map(d => `<option value="${d}"${rem.days === d ? " selected" : ""}>${esc(tf("spRemDays", { n: d }))}</option>`).join("")}</select>
        </label>
        <p class="sp-hint">${esc(t("spLastBackup"))}: ${esc(lastBackup)}</p>
      </section>

      <section class="sp-panel danger-zone">
        <h3>${esc(t("spClearTitle"))}</h3>
        <p class="sp-hint">${esc(t("spClearHint"))}</p>
        <div class="sp-checks">
          ${chk("spClIso", t("spBackupIso"), false, tf("spItemsCount", { n: st.iso.count }))}
          ${chk("spClColl", t("spBackupColl"), false, tf("spItemsCount", { n: st.collection.count }) + " · " + tf("spSectionsCount", { n: st.collection.sections }))}
          ${chk("spClFavs", t("spBackupFavs"), false, tf("spFavsCount", { t: st.favorites.titles, k: st.favorites.keywords }))}
          ${chk("spClPrefs", t("spBackupPrefs"), false)}
          ${chk("spClAll", t("spClearAll"), false)}
        </div>
        <button type="button" class="sp-btn danger" data-sp="st-clear">${ICON.trash}<span>${esc(t("spClearBtn"))}</span></button>
      </section>

    </div>`;
  }

  /* ---------- item form ---------- */
  function openItemForm({ kind, item, sectionId }) {
    const isEdit = Boolean(item);
    const st = { kw: new Set(item ? item.keywordIds : []), custom: item ? [...item.customTerms] : [], newImg: null, removeImg: false, blobUrl: null, openCats: new Set(), titleKey: item ? item.titleKey || null : null, pending: null };
    const initialTitle = item ? titleLabel(item) : "";

    const sectionField = kind === "collection" ? `
      <label class="sp-field"><span>${esc(t("spMoveSection"))}</span>
        <select id="spSection" class="sp-input">${sectionOptionsHTML(item ? item.sectionId : sectionId, t("spNoSection"))}</select>
      </label>` : "";

    const body = `
      <div class="sp-field">
        <span>${esc(t("spPhoto"))}</span>
        <div class="sp-photo">
          <div class="sp-photo-prev" id="spPhotoPrev"></div>
          <div class="sp-photo-side">
            <button type="button" class="sp-btn small" data-f="pick">${ICON.image}<span id="spPickLabel"></span></button>
            <button type="button" class="sp-btn small ghost" data-f="rm" hidden>${esc(t("spRemovePhoto"))}</button>
            <input type="file" id="spFile" accept="image/*" hidden>
            <p class="sp-hint" id="spPhotoHint">${esc(t("spPhotoHint"))}</p>
            <p class="sp-error" id="spPhotoErr" hidden></p>
          </div>
        </div>
      </div>
      <label class="sp-field"><span>${esc(t("spItemName"))}<span class="sp-req" aria-hidden="true">*</span></span>
        <input id="spName" class="sp-input" maxlength="200" placeholder="${esc(t("spItemNamePh"))}" value="${esc(item ? item.name : "")}" autocomplete="off">
        <small class="sp-error" id="spNameErr" hidden>${esc(t("spNameRequired"))}</small>
      </label>
      <div class="sp-field">
        <span>${esc(t("spLinkedTitle"))}<span class="sp-req" aria-hidden="true">*</span></span>
        ${switchRowHTML("spFavTitlesOnly", t("favTitlesOnlySwitch"), t("manageFavTitlesBtn"), "titles")}
        <div class="adv-picker-wrap" id="spTitlePicker">
          <div class="adv-picker-input-row">
            <input type="text" id="spTitle" class="adv-picker-input" maxlength="200" placeholder="${esc(t("spLinkedTitlePh"))}" value="${esc(initialTitle)}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="spTitleDd">
            <button type="button" class="adv-picker-clear" data-f="titleclear" aria-label="${esc(t("clearBtn"))}" title="${esc(t("clearBtn"))}">&times;</button>
            <button type="button" class="adv-picker-toggle" data-f="titletoggle" aria-label="${esc(t("spLinkedTitle"))}">${ICON.chevron}</button>
          </div>
          <div class="adv-picker-dropdown" id="spTitleDd" role="listbox" aria-label="${esc(t("spLinkedTitle"))}"></div>
        </div>
        <small class="sp-hint" id="spTitleHint"></small>
        <small class="sp-error" id="spTitleErr" hidden>${esc(t("spTitleRequired"))}</small>
      </div>
      <div class="sp-field">
        <span>${esc(t("spKeywords"))}</span>
        <div id="spKwSel" class="keyword-chips"></div>
        ${switchRowHTML("spFavKwOnly", t("favKeywordsOnlySwitch"), t("manageFavKeywordsBtn"), "kw")}
        ${buildKeywordFilterInputHTML("sp-kw-filter", "sp-kw-filter-clear", "")}
        <div id="spKwList" class="sp-kwlist"></div>
        <div class="sp-inline-add">
          <input id="spCustom" class="sp-input" maxlength="60" placeholder="${esc(t("spCustomKeywordPh"))}" aria-label="${esc(t("spCustomKeyword"))}">
          <button type="button" class="sp-btn small" data-f="addcustom">${esc(t("spAdd"))}</button>
        </div>
        <small class="sp-hint" id="spCustomHint">${esc(t("spCustomKoHint"))}</small>
      </div>
      ${sectionField}
      <label class="sp-field"><span>${esc(t("spNotes"))}</span>
        <textarea id="spNotes" class="sp-input" rows="3" maxlength="2000" placeholder="${esc(t("spNotesPh"))}">${esc(item ? item.notes : "")}</textarea>
      </label>
      <div class="sp-querybox" id="spQuery"></div>`;

    const title = kind === "iso" ? t(isEdit ? "spIsoEdit" : "spIsoAdd") : t(isEdit ? "spEditItem" : "spAddItem");
    openDialog({
      title, body, wide: true,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button>
               <button type="button" class="sp-btn primary" data-f="save">${esc(t("spSave"))}</button>`,
      onCancel: () => { if (st.blobUrl) URL.revokeObjectURL(st.blobUrl); },
      onOpen: dlg => {
        const el = dlg.el;
        const nameIn = $("#spName", el);
        const titleIn = $("#spTitle", el);
        const dd = $("#spTitleDd", el);
        const favTitles = $("#spFavTitlesOnly", el);
        const favKw = $("#spFavKwOnly", el);
        const kwFilter = $(".sp-kw-filter", el);

        const selectedTitleItem = () => st.titleKey ? indexedDatabase.find(x => x._favKey === st.titleKey) || null : null;
        const currentTitleItem = () => {
          const sel = selectedTitleItem();
          if (sel && norm2(titleIn.value) === norm2(getDisplayTitle(sel))) return sel;
          const n = norm2(titleIn.value);
          if (!n) return null;
          return indexedDatabase.find(x => norm2(getDisplayTitle(x)) === n || norm2(x.title) === n || norm2(x._koreanTitle) === n) || null;
        };
        const draft = () => {
          const ti = currentTitleItem();
          return { titleKey: ti ? ti._favKey : null, titleText: ti ? "" : titleIn.value.trim(), keywordIds: [...st.kw], customTerms: st.custom };
        };
        const updateQuery = () => {
          const ti = currentTitleItem();
          $("#spTitleHint", el).textContent = titleIn.value.trim() ? (ti ? "" : t("spTitleCustom")) : t("spLinkedTitleHint");
          $(".adv-picker-clear", el).classList.toggle("visible", titleIn.value.length > 0);
          const q = queryFor(draft());
          $("#spQuery", el).innerHTML = q
            ? `<span>${esc(t("spSearchPreview"))}</span> <strong>${esc(q)}</strong>`
            : `<span>${esc(t("spNoQuery"))}</span>`;
        };

        /* ----- title picker (same look and options as Advanced Search, Step 1) ----- */
        const setDd = open => {
          dd.classList.toggle("open", open);
          titleIn.setAttribute("aria-expanded", String(open));
          if (open) renderTitleDd();
        };
        const renderTitleDd = () => {
          const sel = selectedTitleItem();
          const typed = sel && norm2(titleIn.value) === norm2(getDisplayTitle(sel)) ? "" : norm2(titleIn.value);
          const onlyFav = favTitles.checked;
          const matches = indexedDatabase
            .filter(it => (!onlyFav || isTitleFavorited(it._favKey)) && (!typed || it._searchText.includes(typed)))
            .sort((a, b) => getDisplayTitle(a).localeCompare(getDisplayTitle(b), locale()));
          if (!matches.length) { dd.innerHTML = `<div class="adv-picker-empty">${esc(onlyFav ? t("advNoFavTitleMatch") : t("advNoTitleMatch"))}</div>`; return; }
          dd.innerHTML = matches.map(it => {
            const thumb = it.cover ? `<img class="adv-option-thumb" src="${esc(it.cover)}" alt="" loading="lazy">` : `<div class="adv-option-thumb-ph">${esc(t("coverFallback"))}</div>`;
            const star = isTitleFavorited(it._favKey) ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" stroke="currentColor" stroke-width="1.8" style="color:var(--accent);flex-shrink:0;" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>` : "";
            const chosen = it._favKey === st.titleKey;
            return `<button type="button" role="option" aria-selected="${chosen}" class="adv-picker-option${chosen ? " selected" : ""}" data-title-key="${esc(it._favKey)}">
              ${thumb}<span class="adv-option-meta"><span class="adv-option-title">${star}<span>${esc(getDisplayTitle(it))}</span></span>
              <span class="adv-option-sub">${esc(it._koreanTitle)}</span></span></button>`;
          }).join("");
        };

        /* ----- keyword picker (same chips, search and favorites as Advanced Search, Step 2) ----- */
        const renderSelected = () => {
          const chips = [...st.kw].map(id => kwById(id)).filter(Boolean).map(k => `<button type="button" class="keyword-chip selected" data-kwrm="${esc(k.id)}" title="${esc(k.term)}"><span>${esc(k.label)}</span><span class="kw-chip-sign" aria-hidden="true">&times;</span></button>`)
            .concat(st.custom.map((c, i) => `<button type="button" class="keyword-chip selected" data-customrm="${i}"><span>${esc(c)}</span><span class="kw-chip-sign" aria-hidden="true">&times;</span></button>`));
          $("#spKwSel", el).innerHTML = chips.length ? chips.join("") : `<span class="sp-hint">${esc(t("spKeywordsNone"))}</span>`;
        };
        const renderKwList = () => {
          $(".sp-kw-filter-clear", el).classList.toggle("visible", kwFilter.value.length > 0);
          $("#spKwList", el).innerHTML = kwGroupsHTML({ filter: kwFilter.value, onlyFav: favKw.checked, selected: st.kw, openCats: st.openCats });
        };
        const renderPhoto = () => {
          const prev = $("#spPhotoPrev", el);
          let src = null;
          if (st.newImg) src = st.blobUrl;
          else if (item && item.imageId && !st.removeImg) src = imgUrl(item.imageId);
          prev.innerHTML = src ? `<img src="${esc(src)}" alt="">` : `<div class="sp-thumb-ph">${ICON.image}</div>`;
          $("#spPickLabel", el).textContent = src ? t("spChangePhoto") : t("spAddPhoto");
          $("[data-f='rm']", el).hidden = !src;
          $("#spPhotoHint", el).textContent = st.newImg ? `${t("spPhotoReady")} (${fmtBytes(st.newImg.bytes)}, ${st.newImg.w}×${st.newImg.h})` : t("spPhotoHint");
        };

        el.addEventListener("click", async e => {
          const opt = e.target.closest("[data-title-key]");
          if (opt) {
            st.titleKey = opt.dataset.titleKey;
            const it = selectedTitleItem();
            titleIn.value = it ? getDisplayTitle(it) : "";
            setDd(false); updateQuery();
            return;
          }
          if (!e.target.closest("#spTitlePicker")) { if (dd.classList.contains("open")) setDd(false); }
          const b = e.target.closest("button");
          if (!b) return;
          if (b.dataset.pick === "manage") {
            const titles = b.dataset.kind === "titles";
            launchManage(titles ? "adv-fav-titles" : "adv-fav-keywords", dlg, () => { renderKwList(); if (dd.classList.contains("open")) renderTitleDd(); });
          }
          else if (b.dataset.kw) { st.kw.has(b.dataset.kw) ? st.kw.delete(b.dataset.kw) : st.kw.add(b.dataset.kw); renderSelected(); renderKwList(); updateQuery(); }
          else if (b.dataset.kwrm) { st.kw.delete(b.dataset.kwrm); renderSelected(); renderKwList(); updateQuery(); }
          else if (b.dataset.customrm) { st.custom.splice(Number(b.dataset.customrm), 1); renderSelected(); updateQuery(); }
          else if (b.classList.contains("sp-kw-filter-clear")) { kwFilter.value = ""; renderKwList(); kwFilter.focus(); }
          else if (b.dataset.f === "titleclear") { titleIn.value = ""; st.titleKey = null; setDd(false); updateQuery(); titleIn.focus(); }
          else if (b.dataset.f === "titletoggle") setDd(!dd.classList.contains("open"));
          else if (b.dataset.f === "addcustom") addCustom();
          else if (b.dataset.f === "pick") $("#spFile", el).click();
          else if (b.dataset.f === "rm") {
            if (st.blobUrl) { URL.revokeObjectURL(st.blobUrl); st.blobUrl = null; }
            st.newImg = null; st.removeImg = true; renderPhoto();
          } else if (b.dataset.f === "save") save(b);
        });
        $("#spKwList", el).addEventListener("toggle", e => {
          const d = e.target;
          if (!d.dataset || !d.dataset.cat) return;
          d.open ? st.openCats.add(d.dataset.cat) : st.openCats.delete(d.dataset.cat);
        }, true);
        kwFilter.addEventListener("input", renderKwList);
        favKw.addEventListener("change", renderKwList);
        favTitles.addEventListener("change", () => setDd(true));
        titleIn.addEventListener("focus", () => setDd(true));
        titleIn.addEventListener("input", () => {
          $("#spTitleErr", el).hidden = true;
          const sel = selectedTitleItem();
          if (!sel || norm2(titleIn.value) !== norm2(getDisplayTitle(sel))) st.titleKey = null;
          setDd(true); updateQuery();
        });
        titleIn.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); setDd(false); } });
        const customIn = $("#spCustom", el);
        const hint = $("#spCustomHint", el);
        const isLatinOnly = v => /[A-Za-z]/.test(v) && !/[\u3131-\u318E\uAC00-\uD7A3]/.test(v);
        const addCustom = () => {
          const v = customIn.value.trim();
          if (v && !st.custom.includes(v) && st.custom.length < 20) { st.custom.push(v); renderSelected(); updateQuery(); }
          customIn.value = "";
          hint.textContent = t("spCustomKoHint"); hint.classList.remove("warn");
          customIn.focus();
        };
        customIn.addEventListener("input", () => {
          const warn = isLatinOnly(customIn.value);
          hint.textContent = warn ? t("spCustomKoWarn") : t("spCustomKoHint");
          hint.classList.toggle("warn", warn);
        });
        customIn.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } });

        $("#spFile", el).addEventListener("change", async e => {
          const file = e.target.files && e.target.files[0];
          e.target.value = "";
          if (!file) return;
          const err = $("#spPhotoErr", el);
          err.hidden = true;
          $("#spPhotoHint", el).textContent = t("spPhotoWorking");
          let done; st.pending = new Promise(r => { done = r; });
          try {
            const rec = await C.fileToImage(file);
            if (st.blobUrl) URL.revokeObjectURL(st.blobUrl);
            st.newImg = rec;
            st.blobUrl = URL.createObjectURL(rec.blob);
            st.removeImg = false;
          } catch (ex) {
            err.textContent = t("spPhotoError");
            err.hidden = false;
          }
          done(); st.pending = null;
          renderPhoto();
        });

        async function save(btn) {
          const name = nameIn.value.trim();
          $("#spNameErr", el).hidden = Boolean(name);
          const titleOk = Boolean(titleIn.value.trim());
          $("#spTitleErr", el).hidden = titleOk;
          if (!name) { nameIn.focus(); return; }
          if (!titleOk) { titleIn.focus(); return; }
          btn.disabled = true;
          if (st.pending) await st.pending;
          const d = draft();
          const now = Date.now();
          const next = {
            id: item ? item.id : C.uid(), name, titleKey: d.titleKey, titleText: d.titleText,
            keywordIds: d.keywordIds, customTerms: d.customTerms, notes: $("#spNotes", el).value.trim().slice(0, 2000),
            imageId: item ? item.imageId : null, createdAt: item ? item.createdAt : now, updatedAt: now
          };
          if (kind === "collection") {
            next.sectionId = $("#spSection", el).value || null;
            next.sourceUrl = item ? (item.sourceUrl || "") : "";
          }
          if (st.newImg) next.imageId = st.newImg.id;
          else if (st.removeImg) next.imageId = null;
          try {
            await C.saveItem(kind, next, st.newImg);
            if (st.blobUrl) URL.revokeObjectURL(st.blobUrl);
            dlg.close();
            await refresh();
            toast(t("spSaved"));
          } catch (ex) {
            btn.disabled = false;
            toast(errorMessage(ex));
          }
        }

        renderPhoto();
        renderSelected();
        renderKwList();
        updateQuery();
      }
    });
  }

  /* ---------- actions ---------- */
  function foundDialog(item) {
    openDialog({
      title: t("spMoveTitle"),
      body: `<p class="sp-text">${esc(item.name)}</p>
        <label class="sp-field"><span>${esc(t("spMoveSection"))}</span><select id="spMvSection" class="sp-input">${sectionOptionsHTML(SP.coll.sectionId, t("spNoSection"))}</select></label>`,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button>
               <button type="button" class="sp-btn success-solid" data-ok>${esc(t("spMoveConfirm"))}</button>`,
      onOpen: dlg => {
        $("[data-ok]", dlg.el).addEventListener("click", async () => {
          const sectionId = $("#spMvSection", dlg.el).value || null;
          try {
            await C.moveIsoToCollection(item.id, { sectionId, sourceUrl: "" });
            dlg.close();
            await refresh();
            toast(t("spMovedToast"), { label: t("spView"), run: () => { SP.view = "collection"; SP.coll.sectionId = sectionId; SP.coll.query = ""; refresh(); } });
          } catch (ex) { toast(errorMessage(ex)); }
        });
      }
    });
  }

  function moveItemDialog(item) {
    openDialog({
      title: t("spMoveItem"),
      body: `<p class="sp-text">${esc(item.name)}</p>
        <label class="sp-field"><span>${esc(t("spMoveSection"))}</span><select id="spMvSection" class="sp-input">${sectionOptionsHTML(item.sectionId, t("spNoSection"))}</select></label>`,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button><button type="button" class="sp-btn primary" data-ok>${esc(t("spMoveConfirm"))}</button>`,
      onOpen: dlg => {
        $("[data-ok]", dlg.el).addEventListener("click", async () => {
          try {
            await C.saveItem("collection", { ...item, sectionId: $("#spMvSection", dlg.el).value || null });
            dlg.close();
            await refresh();
            toast(t("spSaved"));
          } catch (ex) { toast(errorMessage(ex)); }
        });
      }
    });
  }

  async function newSection() {
    const parent = SP.coll.sectionId;
    if (parent && depthOf(parent) >= C.MAX_DEPTH) { toast(t("spMaxDepth")); return; }
    const name = await promptName({ title: t(parent ? "spNewSubsection" : "spNewSection"), label: t("spSectionName") });
    if (!name) return;
    try {
      await C.saveSection({ id: C.uid(), name, parentId: parent || null, createdAt: Date.now() });
      await refresh();
    } catch (ex) { toast(errorMessage(ex)); }
  }
  async function renameSection(id) {
    const s = SP.sections.find(x => x.id === id);
    if (!s) return;
    const name = await promptName({ title: t("spRename"), label: t("spSectionName"), value: s.name });
    if (!name || name === s.name) return;
    try { await C.saveSection({ ...s, name }); await refresh(); } catch (ex) { toast(errorMessage(ex)); }
  }
  function moveSectionDialog(id) {
    const s = SP.sections.find(x => x.id === id);
    if (!s) return;
    const desc = C.sectionDescendants(SP.sections, id);
    const height = C.sectionHeight(SP.sections, id);
    const filter = (sec, depth) => sec.id !== id && !desc.has(sec.id) && depth + height <= C.MAX_DEPTH;
    openDialog({
      title: t("spMoveSectionTitle"),
      body: `<p class="sp-text">${esc(s.name)}</p>
        <label class="sp-field"><span>${esc(t("spDestination"))}</span><select id="spMvParent" class="sp-input">${sectionOptionsHTML(s.parentId, t("spTopLevel"), filter)}</select></label>
        <p class="sp-hint">${esc(t("spMaxDepth"))}</p>`,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button><button type="button" class="sp-btn primary" data-ok>${esc(t("spMoveConfirm"))}</button>`,
      onOpen: dlg => {
        $("[data-ok]", dlg.el).addEventListener("click", async () => {
          try {
            await C.moveSection(id, $("#spMvParent", dlg.el).value || null);
            dlg.close();
            await refresh();
          } catch (ex) { toast(ex && (ex.message === "depth" || ex.message === "cycle") ? t("spMaxDepth") : errorMessage(ex)); }
        });
      }
    });
  }
  function deleteSectionDialog(id) {
    const s = SP.sections.find(x => x.id === id);
    if (!s) return;
    const c = nestedCounts(id);
    const hasContent = c.items > 0 || c.subs > 0;
    const run = async mode => {
      try {
        await C.deleteSection(id, mode);
        if (SP.coll.sectionId === id) SP.coll.sectionId = s.parentId || null;
        await refresh();
        toast(t("spDeleted"));
      } catch (ex) { toast(errorMessage(ex)); }
    };
    if (!hasContent) {
      confirmDialog({ title: tf("spDeleteSectionTitle", { name: s.name }), body: esc(t("spDeleteBody")), confirmLabel: t("spDelete"), danger: true }).then(ok => { if (ok) run("keep"); });
      return;
    }
    openDialog({
      title: tf("spDeleteSectionTitle", { name: s.name }),
      body: `<p class="sp-text">${esc(tf("spDeleteSectionBody", { items: c.items, subs: c.subs }))}</p>`,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button>
               <button type="button" class="sp-btn primary" data-keep>${esc(t("spKeepContent"))}</button>
               <button type="button" class="sp-btn danger-solid" data-all>${esc(t("spDeleteContent"))}</button>`,
      onOpen: dlg => {
        $("[data-keep]", dlg.el).addEventListener("click", () => { dlg.close(); run("keep"); });
        $("[data-all]", dlg.el).addEventListener("click", () => { dlg.close(); run("delete"); });
      }
    });
  }

  async function deleteItemFlow(kind, id) {
    const list = kind === "iso" ? SP.iso : SP.items;
    const it = list.find(x => x.id === id);
    if (!it) return;
    const ok = await confirmDialog({ title: t("spDeleteItemQ"), body: `<strong>${esc(it.name)}</strong><br>${esc(t("spDeleteBody"))}`, confirmLabel: t("spDelete"), danger: true });
    if (!ok) return;
    try { await C.deleteItem(kind === "iso" ? "iso" : "collection", id); await refresh(); toast(t("spDeleted")); } catch (ex) { toast(errorMessage(ex)); }
  }

  /* ---------- storage actions ---------- */
  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  async function doExport(btn) {
    const opts = { iso: $("#spExIso").checked, collection: $("#spExColl").checked, favorites: $("#spExFavs").checked, prefs: $("#spExPrefs").checked, photos: $("#spExPhotos").checked };
    const msg = $("#spExportMsg");
    if (!opts.iso && !opts.collection && !opts.favorites && !opts.prefs) { msg.textContent = t("spBackupNothing"); return; }
    btn.disabled = true;
    msg.textContent = t("spWorking");
    try {
      const res = await C.exportBackup(opts);
      download(res.blob, res.filename);
      toast(t("spBackupDone"));
      await refresh();
    } catch (ex) {
      btn.disabled = false;
      msg.textContent = errorMessage(ex);
    }
  }

  async function doImportFile(file) {
    let parsed;
    try {
      parsed = await C.parseBackup(file);
    } catch (ex) {
      toast(ex && ex.message === "newer-backup" ? t("spImportNewer") : t("spImportBad"));
      return;
    }
    const info = await C.analyzeImport(parsed);
    const dupes = (info.iso ? info.iso.dupes : 0) + (info.collection ? info.collection.dupes : 0);
    const chk = (id, label, extra) => `<label class="sp-check"><input type="checkbox" id="${id}" checked><span>${esc(label)}${extra ? `<small>${esc(extra)}</small>` : ""}</span></label>`;
    const radio = (name, value, label, checked, hint) => `<label class="sp-check"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}><span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ""}</span></label>`;
    const date = parsed.manifest.exportedAt ? fmtDate(parsed.manifest.exportedAt) : "?";
    openDialog({
      title: t("spImportTitle"), wide: true,
      body: `<p class="sp-text">${esc(tf("spImportPreview", { date }))}</p>
        <div class="sp-checks">
          ${info.iso ? chk("spImIso", t("spBackupIso"), tf("spItemsCount", { n: info.iso.total })) : ""}
          ${info.collection ? chk("spImColl", t("spBackupColl"), tf("spItemsCount", { n: info.collection.total }) + " · " + tf("spSectionsCount", { n: info.collection.sections })) : ""}
          ${info.favorites ? chk("spImFavs", t("spBackupFavs"), tf("spFavsCount", { t: info.favorites.titles, k: info.favorites.keywords })) : ""}
          ${info.settings ? chk("spImSet", t("spBackupPrefs")) : ""}
        </div>
        <p class="sp-hint">${esc(tf("spPhotosCount", { n: info.photos }))}</p>
        <h4 class="sp-subhead">${esc(t("spImportMode"))}</h4>
        <div class="sp-checks">
          ${radio("spMode", "merge", t("spModeMerge"), true)}
          ${radio("spMode", "replace", t("spModeReplace"), false)}
        </div>
        <h4 class="sp-subhead">${esc(t("spDupTitle"))} ${dupes ? `<span class="sp-chip more">${esc(tf("spDupFound", { n: dupes }))}</span>` : ""}</h4>
        <p class="sp-hint">${esc(t("spDupHint"))}</p>
        <div class="sp-checks">
          ${radio("spDup", "newest", t("spDupNewest"), true)}
          ${radio("spDup", "skip", t("spDupSkip"), false)}
          ${radio("spDup", "overwrite", t("spDupOverwrite"), false)}
          ${radio("spDup", "both", t("spDupBoth"), false)}
        </div>`,
      footer: `<button type="button" class="sp-btn" data-dlg="cancel">${esc(t("spCancel"))}</button><button type="button" class="sp-btn primary" data-ok>${esc(t("spImportConfirm"))}</button>`,
      onOpen: dlg => {
        $("[data-ok]", dlg.el).addEventListener("click", async e => {
          const val = id => { const n = $("#" + id, dlg.el); return Boolean(n && n.checked); };
          const parts = { iso: val("spImIso"), collection: val("spImColl"), favorites: val("spImFavs"), settings: val("spImSet") };
          if (!parts.iso && !parts.collection && !parts.favorites && !parts.settings) return;
          const mode = $("input[name='spMode']:checked", dlg.el).value;
          const dup = $("input[name='spDup']:checked", dlg.el).value;
          if (mode === "replace") {
            const ok = await confirmDialog({ title: t("spModeReplace"), body: esc(t("spReplaceWarn")), confirmLabel: t("spImportConfirm"), danger: true });
            if (!ok) return;
          }
          e.target.disabled = true;
          try {
            const res = await C.applyImport(parsed, { parts, mode, dup });
            dlg.close();
            await refresh();
            toast(tf("spImportDone", res));
          } catch (ex) {
            e.target.disabled = false;
            toast(errorMessage(ex));
          }
        });
      }
    });
  }

  async function doClear() {
    const val = id => Boolean($("#" + id) && $("#" + id).checked);
    const which = { iso: val("spClIso"), collection: val("spClColl"), favorites: val("spClFavs"), prefs: val("spClPrefs") };
    if (val("spClAll")) { which.iso = which.collection = which.favorites = which.prefs = true; }
    if (!which.iso && !which.collection && !which.favorites && !which.prefs) return;
    const st = SP.stats;
    const lines = [];
    if (which.iso) lines.push(`${t("spBackupIso")} (${tf("spItemsCount", { n: st.iso.count })})`);
    if (which.collection) lines.push(`${t("spBackupColl")} (${tf("spItemsCount", { n: st.collection.count })})`);
    if (which.favorites) lines.push(t("spBackupFavs"));
    if (which.prefs) lines.push(t("spBackupPrefs"));
    const ok = await confirmDialog({
      title: t("spClearConfirmTitle"),
      body: `${esc(t("spClearConfirmBody"))}<ul class="sp-list">${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>${esc(t("spClearHint"))}`,
      confirmLabel: t("spClearConfirmBtn"), danger: true
    });
    if (!ok) return;
    try {
      await C.clearData(which);
      SP.coll = { sectionId: null, query: "", sort: SP.coll.sort };
      await refresh();
      toast(t("spClearDone"));
    } catch (ex) { toast(errorMessage(ex)); }
  }

  /* ---------- events ---------- */
  function onLayerClick(e) {
    const sortWrap = $("#spSortWrap");
    if (sortWrap && sortWrap.classList.contains("open") && !e.target.closest("#spSortWrap")) {
      sortWrap.classList.remove("open"); $("#spSortTrigger").setAttribute("aria-expanded", "false");
    }
    const el = e.target.closest("[data-sp]");
    if (!el) return;
    const act = el.dataset.sp;
    const id = el.dataset.id;
    switch (act) {
      case "close": closeSpace(); break;
      case "pick-title": openTitlePicker(); break;
      case "pick-kw": openKeywordPicker(); break;
      case "filters": openFiltersDialog(); break;
      case "sort-toggle": {
        const w = $("#spSortWrap"); const open = !w.classList.contains("open");
        w.classList.toggle("open", open); el.setAttribute("aria-expanded", String(open));
        break;
      }
      case "sort-set": SP.coll.sort = id; afterFilterChange(); break;
      case "search-clear": {
        const inp = $(".search-box", $("#spaceBody"));
        if (SP.view === "iso") SP.isoQuery = ""; else SP.coll.query = "";
        if (inp) { inp.value = ""; inp.focus(); }
        refreshSearchUI();
        break;
      }
      case "iso-add": openItemForm({ kind: "iso" }); break;
      case "iso-edit": openItemForm({ kind: "iso", item: SP.iso.find(x => x.id === id) }); break;
      case "iso-delete": deleteItemFlow("iso", id); break;
      case "iso-found": foundDialog(SP.iso.find(x => x.id === id)); break;
      case "col-add": openItemForm({ kind: "collection", sectionId: SP.coll.sectionId }); break;
      case "item-edit": openItemForm({ kind: "collection", item: SP.items.find(x => x.id === id) }); break;
      case "item-delete": deleteItemFlow("collection", id); break;
      case "item-move": moveItemDialog(SP.items.find(x => x.id === id)); break;
      case "sec-open": SP.coll.sectionId = id || null; SP.coll.query = ""; render(); $("#spaceBody").scrollTop = 0; break;
      case "sec-new": newSection(); break;
      case "sec-rename": renameSection(id); break;
      case "sec-move": moveSectionDialog(id); break;
      case "sec-delete": deleteSectionDialog(id); break;
      case "st-export": doExport(el); break;
      case "st-import": $("#spImportFile").click(); break;
      case "st-clear": doClear(); break;
      case "st-clean":
        C.gcImages().then(() => refresh()).then(() => toast(t("spDeleted")));
        break;
      case "st-persist":
        C.requestPersist().then(ok => {
          if (ok) { toast(t("spPersistOn")); refresh(); return; }
          openDialog({
            title: t("spPersistDeniedTitle"),
            body: `<p class="sp-text">${esc(t("spPersistDenied"))}</p>`,
            footer: `<button type="button" class="sp-btn primary" data-dlg="cancel">${esc(t("spGotIt"))}</button>`
          });
          refresh();
        });
        break;
      default: break;
    }
  }

  function onLayerInput(e) {
    if (e.target.id === "spIsoSearch") { SP.isoQuery = e.target.value; refreshSearchUI(); }
    else if (e.target.id === "spCollSearch") { SP.coll.query = e.target.value; refreshSearchUI(); }
  }

  function onLayerChange(e) {
    const id = e.target.id;
    if (id === "spImportFile") {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) doImportFile(f);
    } else if (id === "spRemOn") {
      C.saveReminder({ enabled: e.target.checked });
    } else if (id === "spRemDays") {
      C.saveReminder({ days: Number(e.target.value) || 30 });
    } else if (id === "spClAll") {
      ["spClIso", "spClColl", "spClFavs", "spClPrefs"].forEach(x => { $("#" + x).checked = e.target.checked; });
    } else if (/^spCl(Iso|Coll|Favs|Prefs)$/.test(id) && !e.target.checked) {
      $("#spClAll").checked = false;
    }
  }

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (document.body.classList.contains("sp-manage-open")) return; // the main page's own Manage Favorites window is on top
    if (SP.dialogs.length) {
      e.stopPropagation();
      SP.dialogs[SP.dialogs.length - 1].cancel();
      return;
    }
    const layer = $("#spaceLayer");
    if (layer && !layer.hidden) {
      e.stopPropagation();
      closeSpace();
    }
  }, true);

  /* ---------- backup reminder ---------- */
  let reminderDue = null;
  async function refreshReminder() {
    try { reminderDue = await C.checkReminderDue(); } catch (e) { reminderDue = null; }
    const badge = $("#sidebarStorageBadge");
    if (badge) badge.hidden = !reminderDue;
    const bar = $("#spReminder");
    if (!bar) return;
    if (!reminderDue || (SP.view && !$("#spaceLayer").hidden)) { bar.hidden = true; return; }
    const msg = reminderDue.never ? t("spReminderNever") : tf("spReminderBanner", { n: reminderDue.daysSince });
    bar.innerHTML = `<p>${esc(msg)}</p>
      <div class="sp-reminder-actions">
        <button type="button" class="sp-btn small primary" data-rem="export">${esc(t("spReminderExport"))}</button>
        <button type="button" class="sp-btn small" data-rem="later">${esc(t("spReminderLater"))}</button>
        <button type="button" class="sp-btn small ghost" data-rem="stop">${esc(t("spReminderStop"))}</button>
      </div>`;
    bar.hidden = false;
  }
  function onReminderClick(e) {
    const b = e.target.closest("[data-rem]");
    if (!b) return;
    if (b.dataset.rem === "export") { $("#spReminder").hidden = true; openSpace("storage"); }
    else if (b.dataset.rem === "later") { C.saveReminder({ snoozeUntil: Date.now() + 7 * 86400000 }); $("#spReminder").hidden = true; }
    else if (b.dataset.rem === "stop") { C.saveReminder({ enabled: false }); $("#spReminder").hidden = true; const bd = $("#sidebarStorageBadge"); if (bd) bd.hidden = true; }
  }

  /* ---------- wiring ---------- */
  function init() {
    ensureDom();
    const bind = (id, view) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", () => openSpace(view));
    };
    bind("openIsoBtn", "iso");
    bind("openCollectionBtn", "collection");
    bind("openStorageBtn", "storage");
    setTimeout(refreshReminder, 2500);
  }
  init();

  window.BLJSpace = { open: openSpace, close: closeSpace, refreshReminder };
})();
