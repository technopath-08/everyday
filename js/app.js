/**
 * EVERYDAY — Walnut Bookcase Library + Front Matter (i-ii) + Facing Two-Page Spreads
 */

(() => {
  'use strict';

  const PIN_STORAGE_KEY = 'everyday_library_pin_v1';
  const DATA_KEY = 'everyday_library_v1';
  const MAX_LINES_PER_PAGE = 19;

  const FULL_DATE_FMT = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const MONTH_DAY_FMT = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  });

  const INDEX_ROWS_PER_PAGE = 14;
  const MONTH_SHORT_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTH_FULL_NAMES = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const PAPER_OPTIONS = [
    { value: 'cream', label: 'Cream / Ivory / Natural' },
    { value: 'white', label: 'White (Sharp Contrast)' },
    { value: 'kraft', label: 'Kraft / Tan / Beige' },
    { value: 'pastel-blue', label: 'Pastel Blue' },
    { value: 'pastel-green', label: 'Pastel Green' },
    { value: 'pastel-yellow', label: 'Pastel Yellow' },
    { value: 'pastel-pink', label: 'Pastel Pink' },
    { value: 'pastel-lavender', label: 'Pastel Lavender' }
  ];
  const FONT_OPTIONS = [
    { value: 'Caveat', label: 'Caveat (Natural Script)' },
    { value: 'Kalam', label: 'Kalam (Fountain Nib)' },
    { value: 'Patrick Hand', label: 'Patrick Hand (Clean Hand)' },
    { value: 'Lora', label: 'Lora (Editorial Serif)' },
    { value: 'Newsreader', label: 'Newsreader (Book Press)' }
  ];
  const INK_OPTIONS = [
    { value: '#241D1A', label: 'Charcoal ink' },
    { value: '#1E3A8A', label: 'Royal blue ink' },
    { value: '#881337', label: 'Burgundy ink' },
    { value: '#14532D', label: 'Forest green ink' },
    { value: '#78350F', label: 'Sepia brown ink' }
  ];
  const RULING_OPTIONS = [
    { value: 'ruled', label: 'Ruled Lines' },
    { value: 'plain', label: 'Plain (Unruled)' }
  ];
  const SECTION_OPTIONS = [
    { value: 'dear_diaries_daily', label: 'Dear Diaries — Calendar Year (365/366 Days)' },
    { value: 'dear_diaries_story', label: 'Dear Diaries — Year Book (50 Pages)' },
    { value: 'private_shelf', label: 'Vellum & Ink — A. Private Shelf (50 Pages)' },
    { value: 'public_press', label: 'Vellum & Ink — B. Public Press (50 Pages)' }
  ];
  const SHELF_SIZE_OPTIONS = [
    { value: 'pocket', label: 'Pocket (Compact)' },
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium (Standard)' },
    { value: 'tall', label: 'Tall' },
    { value: 'folio', label: 'Folio (Oversized)' }
  ];
  const VALID_SHELF_SIZES = new Set(['pocket', 'small', 'medium', 'tall', 'folio']);

  function normalizeShelfSize(val) {
    return VALID_SHELF_SIZES.has(val) ? val : 'medium';
  }
  const DEFAULT_COVER_CROP = { scale: 1, posX: 50, posY: 50 };
  const COVER_COLOR_OPTIONS = [
    { value: '#521417', label: 'Oxblood Crimson', bg: 'linear-gradient(145deg, #742024 0%, #521417 100%)', isLight: false },
    { value: '#15243A', label: 'Midnight Navy', bg: 'linear-gradient(145deg, #213756 0%, #15243A 100%)', isLight: false },
    { value: '#193324', label: 'Forest Emerald', bg: 'linear-gradient(145deg, #274B36 0%, #193324 100%)', isLight: false },
    { value: '#4E301B', label: 'Cognac Leather', bg: 'linear-gradient(145deg, #6E472B 0%, #4E301B 100%)', isLight: false },
    { value: '#191412', label: 'Obsidian', bg: 'linear-gradient(145deg, #2B2420 0%, #191412 100%)', isLight: false },
    { value: '#4A3459', label: 'Plum Velvet', bg: 'linear-gradient(145deg, #644878 0%, #4A3459 100%)', isLight: false },
    { value: '#9F4F2B', label: 'Terracotta', bg: 'linear-gradient(145deg, #B9633C 0%, #8C4120 100%)', isLight: false },
    { value: '#EAE5D9', label: 'Warm Linen', bg: 'linear-gradient(145deg, #F3EFE4 0%, #DFD8C8 100%)', isLight: true }
  ];

  const PHOTO_SLOTS = [
    { x: 64, y: 8 },
    { x: 64, y: 40 },
    { x: 34, y: 24 },
    { x: 6, y: 44 },
    { x: 34, y: 58 },
    { x: 64, y: 68 },
    { x: 6, y: 12 },
    { x: 6, y: 70 },
    { x: 36, y: 6 }
  ];
  const PHOTO_DEFAULT_SIZE = 116;
  const PHOTO_MIN_SIZE = 84;
  const PHOTO_MAX_SIZE = 220;

  function getNextFreePhotoCoords(existingPhotos = []) {
    const placed = existingPhotos.filter(
      (ph) => ph && Number.isFinite(Number(ph.x)) && Number.isFinite(Number(ph.y))
    );
    for (let i = 0; i < PHOTO_SLOTS.length; i++) {
      const slot = PHOTO_SLOTS[i];
      const collides = placed.some(
        (p) => Math.abs(Number(p.x) - slot.x) < 20 && Math.abs(Number(p.y) - slot.y) < 20
      );
      if (!collides) {
        return {
          x: slot.x,
          y: slot.y,
          tilt: 0,
          size: PHOTO_DEFAULT_SIZE
        };
      }
    }
    const base = PHOTO_SLOTS[placed.length % PHOTO_SLOTS.length];
    const nudge = ((placed.length * 4) % 12) + 2;
    return {
      x: Math.min(72, Math.max(4, base.x - nudge)),
      y: Math.min(72, Math.max(4, base.y + nudge)),
      tilt: 0,
      size: PHOTO_DEFAULT_SIZE
    };
  }

  function normalizePagePhotos(photos = []) {
    if (!Array.isArray(photos) || !photos.length) return [];
    const out = [];
    photos.forEach((ph) => {
      if (!ph || !ph.dataUrl) return;
      const hasX = Number.isFinite(Number(ph.x));
      const hasY = Number.isFinite(Number(ph.y));
      const fallback = !hasX || !hasY ? getNextFreePhotoCoords(out) : null;
      const x = hasX ? Math.min(92, Math.max(0, Number(ph.x))) : fallback.x;
      const y = hasY ? Math.min(92, Math.max(0, Number(ph.y))) : fallback.y;
      const tilt = Number.isFinite(Number(ph.tilt))
        ? Math.min(15, Math.max(-15, Number(ph.tilt)))
        : 0;
      const size = Number.isFinite(Number(ph.size))
        ? Math.round(Math.min(PHOTO_MAX_SIZE, Math.max(PHOTO_MIN_SIZE, Number(ph.size))))
        : PHOTO_DEFAULT_SIZE;
      const id =
        typeof ph.id === 'string' && ph.id
          ? ph.id
          : `ph-${out.length}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      out.push({
        ...ph,
        id,
        caption: typeof ph.caption === 'string' ? ph.caption : '',
        x,
        y,
        tilt,
        size
      });
    });
    return out;
  }

  function normalizeCoverCrop(crop) {
    const c = crop && typeof crop === 'object' ? crop : {};
    const scale = Number(c.scale);
    const posX = Number(c.posX);
    const posY = Number(c.posY);
    return {
      scale: Number.isFinite(scale) ? Math.min(2.5, Math.max(1, scale)) : DEFAULT_COVER_CROP.scale,
      posX: Number.isFinite(posX) ? Math.min(100, Math.max(0, posX)) : DEFAULT_COVER_CROP.posX,
      posY: Number.isFinite(posY) ? Math.min(100, Math.max(0, posY)) : DEFAULT_COVER_CROP.posY
    };
  }

  function getCoverColorMeta(colorValue) {
    if (!colorValue) return null;
    const found = COVER_COLOR_OPTIONS.find((opt) => opt.value.toLowerCase() === String(colorValue).toLowerCase());
    if (found) return found;
    return { value: colorValue, label: 'Custom Cover', bg: colorValue, isLight: false };
  }

  function getDefaultCoverColorForVolume(vol) {
    if (vol && vol.coverColor) return vol.coverColor;
    const themeMap = {
      'tome-crimson': '#521417',
      'tome-navy': '#15243A',
      'tome-emerald': '#193324',
      'tome-cognac': '#4E301B',
      'tome-obsidian': '#191412'
    };
    const vellumMap = {
      rulebook: '#191412',
      linen: '#EAE5D9',
      terracotta: '#9F4F2B',
      'editorial-white': '#EAE5D9',
      'modern-red': '#521417'
    };
    if (vol && vol.tomeTheme && themeMap[vol.tomeTheme]) return themeMap[vol.tomeTheme];
    if (vol && vol.vellumStyle && vellumMap[vol.vellumStyle]) return vellumMap[vol.vellumStyle];
    const cardStyle = vol && typeof getIntrinsicCardStyle === 'function' ? getIntrinsicCardStyle(vol) : null;
    if (cardStyle && vellumMap[cardStyle]) return vellumMap[cardStyle];
    return '#4E301B';
  }

  function getCoverImgStyle(crop) {
    const c = normalizeCoverCrop(crop);
    return `object-position: ${c.posX}% ${c.posY}%; transform: scale(${c.scale}); transform-origin: ${c.posX}% ${c.posY}%;`;
  }

  function renderCoverMediaMarkup(vol, altText = '') {
    if (!vol || !vol.coverImage) return '';
    return `
      <span class="cover-media-frame">
        <img
          class="cover-crop-img"
          src="${vol.coverImage}"
          style="${getCoverImgStyle(vol.coverCrop)}"
          alt="${esc(altText)}"
          draggable="false"
        />
        <span class="cover-scrim" aria-hidden="true"></span>
      </span>
    `;
  }

  function applyVolumeCoverTheme(el, vol) {
    if (!el || !vol) return;
    const hasImg = Boolean(vol.coverImage);
    el.classList.toggle('has-cover', hasImg);
    if (hasImg) {
      el.style.background = '';
      el.classList.remove('is-light-cover');
      return;
    }
    const effectiveColor = vol.coverColor || getDefaultCoverColorForVolume(vol);
    const meta = getCoverColorMeta(effectiveColor);
    if (meta) {
      el.style.background = meta.bg;
      el.classList.toggle('is-light-cover', Boolean(meta.isLight));
    } else {
      el.style.background = '';
      el.classList.remove('is-light-cover');
    }
  }

  function createCoverStudio({
    previewEl,
    colorsEl,
    fileInputEl,
    zoomInputEl,
    zoomReadoutEl,
    resetCropBtnEl,
    removeImageBtnEl,
    errorEl,
    getPreviewTitle
  }) {
    const draft = {
      coverColor: '#4E301B',
      coverImage: '',
      coverCrop: { ...DEFAULT_COVER_CROP }
    };

    const renderSwatches = () => {
      if (!colorsEl) return;
      colorsEl.innerHTML = COVER_COLOR_OPTIONS.map(
        (opt) => `
          <button
            type="button"
            class="cover-swatch ${opt.value === draft.coverColor ? 'is-active' : ''}"
            data-cover-color="${opt.value}"
            style="--cover-swatch:${opt.bg}"
            aria-label="${esc(opt.label)}"
          ></button>`
      ).join('');
    };

    const syncImgTransform = () => {
      const img = previewEl && previewEl.querySelector('.cover-crop-img');
      if (img) {
        img.style.objectPosition = `${draft.coverCrop.posX}% ${draft.coverCrop.posY}%`;
        img.style.transform = `scale(${draft.coverCrop.scale})`;
        img.style.transformOrigin = `${draft.coverCrop.posX}% ${draft.coverCrop.posY}%`;
      }
      if (zoomInputEl) zoomInputEl.value = String(draft.coverCrop.scale);
      if (zoomReadoutEl) zoomReadoutEl.textContent = `${draft.coverCrop.scale.toFixed(2)}x`;
    };

    const renderPreview = () => {
      if (!previewEl) return;
      const meta = getCoverColorMeta(draft.coverColor) || COVER_COLOR_OPTIONS[3];
      const hasImg = Boolean(draft.coverImage);
      previewEl.style.background = meta.bg;
      previewEl.classList.toggle('has-image', hasImg);
      previewEl.classList.toggle('is-light-cover', Boolean(meta.isLight));

      const titleText = typeof getPreviewTitle === 'function' ? getPreviewTitle() : 'Book Title';
      previewEl.innerHTML = `
        ${renderCoverMediaMarkup({ coverImage: draft.coverImage, coverCrop: draft.coverCrop }, titleText)}
        <span class="cover-preview-title">${esc(titleText)}</span>
        ${hasImg ? '<span class="cover-crop-hint">Drag to pan</span>' : ''}
      `;
      if (zoomInputEl) {
        zoomInputEl.disabled = !hasImg;
        zoomInputEl.value = String(draft.coverCrop.scale);
      }
      if (zoomReadoutEl) zoomReadoutEl.textContent = `${draft.coverCrop.scale.toFixed(2)}x`;
      if (resetCropBtnEl) resetCropBtnEl.disabled = !hasImg;
      if (removeImageBtnEl) {
        if (removeImageBtnEl.dataset.hideWhenEmpty === '1') {
          removeImageBtnEl.hidden = !hasImg;
        } else {
          removeImageBtnEl.disabled = !hasImg;
        }
      }
    };

    const refreshTitle = () => {
      const titleEl = previewEl && previewEl.querySelector('.cover-preview-title');
      if (titleEl && typeof getPreviewTitle === 'function') {
        titleEl.textContent = getPreviewTitle();
      }
    };

    if (colorsEl) {
      colorsEl.addEventListener('click', (e) => {
        const swatch = e.target.closest('[data-cover-color]');
        if (!swatch) return;
        draft.coverColor = swatch.dataset.coverColor;
        colorsEl.querySelectorAll('.cover-swatch').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.coverColor === draft.coverColor);
        });
        renderPreview();
      });
    }

    if (fileInputEl) {
      fileInputEl.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (errorEl) errorEl.hidden = true;
        try {
          draft.coverImage = await compressImageFile(file, 640, 0.82);
          draft.coverCrop = { ...DEFAULT_COVER_CROP };
          renderPreview();
        } catch (err) {
          if (errorEl) {
            errorEl.textContent = err.message || 'Could not process cover image.';
            errorEl.hidden = false;
          }
        }
      });
    }

    if (zoomInputEl) {
      zoomInputEl.addEventListener('input', (e) => {
        draft.coverCrop.scale = Number(e.target.value) || 1;
        syncImgTransform();
      });
    }

    if (resetCropBtnEl) {
      resetCropBtnEl.addEventListener('click', () => {
        draft.coverCrop = { ...DEFAULT_COVER_CROP };
        syncImgTransform();
      });
    }

    if (removeImageBtnEl) {
      removeImageBtnEl.addEventListener('click', () => {
        draft.coverImage = '';
        draft.coverCrop = { ...DEFAULT_COVER_CROP };
        if (fileInputEl) fileInputEl.value = '';
        renderPreview();
      });
    }

    if (previewEl) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let originPosX = 50;
      let originPosY = 50;
      let activePid = null;

      previewEl.addEventListener('pointerdown', (e) => {
        if (!draft.coverImage || (e.button !== 0 && e.pointerType === 'mouse')) return;
        dragging = true;
        activePid = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        originPosX = draft.coverCrop.posX;
        originPosY = draft.coverCrop.posY;
        try {
          previewEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors
        }
      });

      previewEl.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerId !== activePid) return;
        const rect = previewEl.getBoundingClientRect();
        const dxPct = ((e.clientX - startX) / Math.max(1, rect.width)) * 100;
        const dyPct = ((e.clientY - startY) / Math.max(1, rect.height)) * 100;
        draft.coverCrop.posX = Math.round(Math.min(100, Math.max(0, originPosX - dxPct)) * 10) / 10;
        draft.coverCrop.posY = Math.round(Math.min(100, Math.max(0, originPosY - dyPct)) * 10) / 10;
        syncImgTransform();
      });

      const endPan = (e) => {
        if (!dragging || e.pointerId !== activePid) return;
        dragging = false;
        activePid = null;
        try {
          if (previewEl.hasPointerCapture(e.pointerId)) {
            previewEl.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release errors
        }
      };

      previewEl.addEventListener('pointerup', endPan);
      previewEl.addEventListener('pointercancel', endPan);
    }

    renderSwatches();
    renderPreview();

    return {
      setDraft(nextDraft) {
        draft.coverColor = (nextDraft && nextDraft.coverColor) || '#4E301B';
        draft.coverImage = (nextDraft && nextDraft.coverImage) || '';
        draft.coverCrop = normalizeCoverCrop(nextDraft && nextDraft.coverCrop);
        if (fileInputEl) fileInputEl.value = '';
        renderSwatches();
        renderPreview();
      },
      getDraft() {
        return {
          coverColor: draft.coverColor,
          coverImage: draft.coverImage,
          coverCrop: normalizeCoverCrop(draft.coverCrop)
        };
      },
      refreshTitle
    };
  }

  function renderBookSelectInner(options, currentValue, ariaLabel) {
    const selected =
      options.find((opt) => opt.value === currentValue) ||
      options[0] || { value: '', label: '' };
    return `
      <button
        type="button"
        class="book-select-trigger"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-label="${esc(ariaLabel)}"
      >
        <span class="book-select-text">${esc(selected.label)}</span>
        <span class="book-select-caret" aria-hidden="true">&#9662;</span>
      </button>
      <ul class="book-select-menu" role="listbox" aria-label="${esc(ariaLabel)}" hidden>
        ${options
          .map(
            (opt) => `
            <li
              role="option"
              class="book-select-option ${opt.value === selected.value ? 'is-selected' : ''}"
              data-option-value="${esc(opt.value)}"
              aria-selected="${opt.value === selected.value}"
            >${esc(opt.label)}</li>`
          )
          .join('')}
      </ul>
    `;
  }

  function renderBookSelect(id, options, currentValue, ariaLabel) {
    const selected =
      options.find((opt) => opt.value === currentValue) ||
      options[0] || { value: '', label: '' };
    return `
      <div class="book-select" id="${id}" data-value="${esc(selected.value)}">
        ${renderBookSelectInner(options, selected.value, ariaLabel)}
      </div>
    `;
  }

  function closeBookSelect(selectEl) {
    if (!selectEl) return;
    selectEl.classList.remove('is-open');
    const trigger = selectEl.querySelector('.book-select-trigger');
    const menu = selectEl.querySelector('.book-select-menu');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
  }

  function closeAllBookSelects(exceptEl = null) {
    document.querySelectorAll('.book-select.is-open').forEach((el) => {
      if (el !== exceptEl) closeBookSelect(el);
    });
  }

  function setBookSelectValue(selectEl, value) {
    if (!selectEl) return;
    const options = Array.from(selectEl.querySelectorAll('.book-select-option'));
    const match = options.find((opt) => opt.dataset.optionValue === value);
    if (!match) return;
    selectEl.dataset.value = value;
    const textEl = selectEl.querySelector('.book-select-text');
    if (textEl) textEl.textContent = match.textContent;
    options.forEach((opt) => {
      const isSel = opt === match;
      opt.classList.toggle('is-selected', isSel);
      opt.setAttribute('aria-selected', String(isSel));
    });
  }

  function mountBookSelect(selectEl, options, currentValue, ariaLabel, onChange = null) {
    if (!selectEl) return;
    const selected =
      options.find((opt) => opt.value === currentValue) ||
      options[0] || { value: '', label: '' };
    selectEl.dataset.value = selected.value;
    selectEl.innerHTML = renderBookSelectInner(options, selected.value, ariaLabel);
    bindBookSelect(selectEl, onChange);
  }

  function bindBookSelect(selectEl, onChange) {
    if (!selectEl) return;
    selectEl._onBookSelectChange = onChange;
    if (selectEl.dataset.bound === '1') return;
    selectEl.dataset.bound = '1';

    selectEl.addEventListener('click', (e) => {
      const optEl = e.target.closest('.book-select-option');
      if (optEl) {
        e.stopPropagation();
        const val = optEl.dataset.optionValue;
        setBookSelectValue(selectEl, val);
        closeBookSelect(selectEl);
        if (typeof selectEl._onBookSelectChange === 'function') {
          selectEl._onBookSelectChange(val);
        }
        return;
      }
      const trigger = e.target.closest('.book-select-trigger');
      if (!trigger) return;
      e.stopPropagation();
      const menu = selectEl.querySelector('.book-select-menu');
      if (!menu) return;
      const willOpen = !selectEl.classList.contains('is-open');
      closeAllBookSelects(selectEl);
      selectEl.classList.toggle('is-open', willOpen);
      menu.hidden = !willOpen;
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    selectEl.addEventListener('keydown', (e) => {
      const trigger = e.target.closest('.book-select-trigger');
      const menu = selectEl.querySelector('.book-select-menu');
      if (!trigger || !menu) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const opts = Array.from(menu.querySelectorAll('.book-select-option'));
        if (!opts.length) return;
        const curIdx = opts.findIndex((o) => o.dataset.optionValue === selectEl.dataset.value);
        const nextIdx =
          e.key === 'ArrowDown'
            ? (curIdx + 1) % opts.length
            : (curIdx - 1 + opts.length) % opts.length;
        const nextVal = opts[nextIdx] && opts[nextIdx].dataset.optionValue;
        if (nextVal !== undefined) {
          setBookSelectValue(selectEl, nextVal);
          if (typeof selectEl._onBookSelectChange === 'function') {
            selectEl._onBookSelectChange(nextVal);
          }
        }
      } else if (e.key === 'Escape' && selectEl.classList.contains('is-open')) {
        e.stopPropagation();
        closeBookSelect(selectEl);
      }
    });
  }

  function toRoman(num) {
    const map = [
      [10, 'x'],
      [9, 'ix'],
      [5, 'v'],
      [4, 'iv'],
      [1, 'i']
    ];
    let n = Math.max(1, Math.floor(num));
    let out = '';
    for (const [val, sym] of map) {
      while (n >= val) {
        out += sym;
        n -= val;
      }
    }
    return out;
  }

  function isLeapYear(year) {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  }

  function getVolumeMode(vol) {
    if (!vol) return 'book';
    if (vol.mode === 'calendar' || vol.mode === 'book') return vol.mode;
    return vol.section === 'dear_diaries_daily' ? 'calendar' : 'book';
  }

  function getBodyPages(vol) {
    if (!vol || !Array.isArray(vol.pages)) return [];
    return vol.pages.filter((pg) => pg && !pg.frontMatter && !pg.isFrontMatter);
  }

  function formatFullDateFast(isoStr) {
    const [y, m, d] = isoStr.split('-').map(Number);
    return FULL_DATE_FMT.format(new Date(y, m - 1, d));
  }

  function buildBookPages(volId, _section, existingPages = []) {
    const pages = Array.isArray(existingPages)
      ? existingPages
          .filter((pg) => pg && !pg.frontMatter && !pg.isFrontMatter)
          .map((pg) => ({ ...pg, label: '' }))
      : [];

    while (pages.length < 50) {
      const n = pages.length + 1;
      pages.push({
        id: `${volId}-pg-${n}`,
        label: '',
        title: '',
        body: '',
        photos: [],
        sketchDataUrl: '',
        bookmarked: false,
        isChapterStart: false,
        chapterTitle: ''
      });
    }
    return pages;
  }

  function buildCalendarPages(volId, year, existingPages = []) {
    const byDate = new Map();
    if (Array.isArray(existingPages)) {
      existingPages.forEach((pg) => {
        if (pg && pg.dateStr) {
          byDate.set(pg.dateStr, { ...pg });
        }
      });
    }

    const daysInMonth = [
      31,
      isLeapYear(year) ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31
    ];
    const pages = [];

    for (let month = 1; month <= 12; month++) {
      const mm = String(month).padStart(2, '0');
      const maxDay = daysInMonth[month - 1];
      for (let day = 1; day <= maxDay; day++) {
        const dd = String(day).padStart(2, '0');
        const dateIso = `${year}-${mm}-${dd}`;
        const existing = byDate.get(dateIso);
        const fullLabel = formatFullDateFast(dateIso);
        if (existing) {
          if (!existing.label) existing.label = fullLabel;
          if (existing.title === fullLabel || existing.title === existing.label) {
            existing.title = '';
          }
          pages.push(existing);
        } else {
          pages.push({
            id: `${volId}-${dateIso}`,
            dateStr: dateIso,
            label: fullLabel,
            title: '',
            body: '',
            photos: [],
            sketchDataUrl: '',
            bookmarked: false
          });
        }
      }
    }

    return pages;
  }

  function seedState() {
    return {
      updatedAt: new Date().toISOString(),
      activeVolumeId: 'diary-2027',
      selectedVolumeId: 'diary-2027',
      lastEditedVolumeId: 'diary-2027',
      lastSpreadIndex: 1,
      pen: {
        fontFamily: 'Caveat',
        color: '#241D1A',
        fontSize: 21,
        brushThickness: 2
      },
      volumes: [
        {
          id: 'diary-2024',
          mode: 'book',
          section: 'dear_diaries_story',
          tomeTheme: 'tome-crimson',
          title: '2024',
          subtitle: 'Year in Story · Foundations',
          paperColor: 'cream',
          isRuled: true,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildBookPages(
            'diary-2024',
            'dear_diaries_story',
            [
              {
                id: 'p-24-1',
                label: '2024 · Part I',
                title: 'The Beginning of the Record',
                body: 'A year-summary volume preserving the key milestones and lessons of 2024.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'p-24-2',
                label: '2024 · Part II',
                title: 'Reflections Carried Forward',
                body: 'Quiet foundations built in 2024.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            '2024 · Part'
          )
        },
        {
          id: 'diary-2025',
          mode: 'book',
          section: 'dear_diaries_story',
          tomeTheme: 'tome-navy',
          title: '2025',
          subtitle: 'Year in Story · Discipline & Craft',
          paperColor: 'kraft',
          isRuled: true,
          ruleColor: '#C4AF8C',
          coverImage: '',
          pages: buildBookPages(
            'diary-2025',
            'dear_diaries_story',
            [
              {
                id: 'p-25-1',
                label: '2025 · Story I',
                title: '2025 Narrative Overview',
                body: 'Writing 2025 as a continuous story rather than scattered dates.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'p-25-2',
                label: '2025 · Story II',
                title: 'What Stayed',
                body: 'Consistency in daily habits, training, and deep work.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            '2025 · Story'
          )
        },
        {
          id: 'diary-2026',
          mode: 'book',
          section: 'dear_diaries_story',
          tomeTheme: 'tome-emerald',
          title: '2026',
          subtitle: 'Year in Story · Momentum',
          paperColor: 'cream',
          isRuled: true,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildBookPages(
            'diary-2026',
            'dear_diaries_story',
            [
              {
                id: 'p-26-1',
                label: '2026 · Story I',
                title: 'The Story of 2026',
                body: 'Building projects, sharpening focus, and preparing for daily pages in 2027.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'p-26-2',
                label: '2026 · Story II',
                title: 'Threshold to 2027',
                body: 'Ready to begin day-by-day entries on January 1, 2027.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            '2026 · Story'
          )
        },
        {
          id: 'diary-2027',
          mode: 'calendar',
          section: 'dear_diaries_daily',
          tomeTheme: 'tome-cognac',
          year: 2027,
          title: '2027',
          subtitle: 'Daily Chronicle · Starts Jan 1, 2027',
          paperColor: 'cream',
          isRuled: true,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildCalendarPages('diary-2027', 2027, [
            {
              id: '2027-01-01',
              dateStr: '2027-01-01',
              label: 'Friday, January 1, 2027',
              title: 'A Day at the Docks',
              body: 'First page of 2027. Starting with clarity, calm focus, and unhurried execution.',
              photos: [],
              sketchDataUrl: '',
              bookmarked: false
            },
            {
              id: '2027-01-02',
              dateStr: '2027-01-02',
              label: 'Saturday, January 2, 2027',
              title: 'A New Acquaintance',
              body: 'Second page of the facing spread. Keeping promises to myself.',
              photos: [],
              sketchDataUrl: '',
              bookmarked: false
            },
            {
              id: '2027-01-03',
              dateStr: '2027-01-03',
              label: 'Sunday, January 3, 2027',
              title: 'City of Lights',
              body: 'Evening walk and quiet notes.',
              photos: [],
              sketchDataUrl: '',
              bookmarked: false
            },
            {
              id: '2027-01-04',
              dateStr: '2027-01-04',
              label: 'Monday, January 4, 2027',
              title: 'Morning Coffee',
              body: 'Reviewing the week ahead before opening any messages.',
              photos: [],
              sketchDataUrl: '',
              bookmarked: false
            }
          ])
        },
        {
          id: 'vol-rulebook',
          mode: 'book',
          section: 'private_shelf',
          vellumStyle: 'rulebook',
          title: 'Rulebook',
          subtitle: 'Principles & Standards',
          paperColor: 'white',
          isRuled: true,
          ruleColor: '#D4D4D8',
          coverImage: '',
          pages: buildBookPages(
            'vol-rulebook',
            'private_shelf',
            [
              {
                id: 'rb-1',
                label: 'Code I · Mind',
                title: 'Principles & Standards',
                body: '1. Never make a permanent decision inside a temporary emotion.\n2. Guard your attention like capital.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'rb-2',
                label: 'Code II · Execution',
                title: 'Daily Standards',
                body: '1. Keep your word when no one is watching.\n2. Train the body, eat clean food, and finish what you start.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            'Code'
          )
        },
        {
          id: 'vol-private-musings',
          mode: 'book',
          section: 'private_shelf',
          vellumStyle: 'linen',
          title: 'Private Musings Vol. 1',
          subtitle: 'Personal Essays & Notes',
          paperColor: 'cream',
          isRuled: true,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildBookPages(
            'vol-private-musings',
            'private_shelf',
            [
              {
                id: 'pm-1',
                label: 'Note I',
                title: 'Private Musings Vol. 1',
                body: 'Thoughts written strictly for myself.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'pm-2',
                label: 'Note II',
                title: 'On Stillness',
                body: 'Why quiet rooms produce the clearest thinking.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            'Note'
          )
        },
        {
          id: 'vol-pub-1',
          mode: 'book',
          section: 'public_press',
          vellumStyle: 'terracotta',
          title: "The Alchemist's Journal",
          subtitle: 'Public Press · Manuscript',
          paperColor: 'cream',
          isRuled: false,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildBookPages(
            'vol-pub-1',
            'public_press',
            [
              {
                id: 'pub1-1',
                label: 'Chapter I',
                title: "The Alchemist's Journal",
                body: 'Opening chapter of the manuscript prepared for future publication.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'pub1-2',
                label: 'Chapter II',
                title: 'The Craft of Transformation',
                body: 'Second chapter across the facing leaf.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            'Chapter'
          )
        },
        {
          id: 'vol-pub-2',
          mode: 'book',
          section: 'public_press',
          vellumStyle: 'editorial-white',
          title: 'Sapiens',
          subtitle: 'Collected Reflections',
          paperColor: 'white',
          isRuled: false,
          ruleColor: '#E4E4E7',
          coverImage: '',
          pages: buildBookPages(
            'vol-pub-2',
            'public_press',
            [
              {
                id: 'pub2-1',
                label: 'Chapter I',
                title: 'Collected Reflections',
                body: 'Notes on human systems, history, and behavior.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'pub2-2',
                label: 'Chapter II',
                title: 'Shared Stories',
                body: 'How narratives organize civilization.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            'Chapter'
          )
        },
        {
          id: 'vol-pub-3',
          mode: 'book',
          section: 'public_press',
          vellumStyle: 'modern-red',
          title: '1984',
          subtitle: 'Draft Edition',
          paperColor: 'cream',
          isRuled: false,
          ruleColor: '#DDD2BC',
          coverImage: '',
          pages: buildBookPages(
            'vol-pub-3',
            'public_press',
            [
              {
                id: 'pub3-1',
                label: 'Part I',
                title: 'Draft Edition',
                body: 'Manuscript workspace for long-form writing.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              },
              {
                id: 'pub3-2',
                label: 'Part II',
                title: 'Second Section',
                body: 'Continuing the draft.',
                photos: [],
                sketchDataUrl: '',
                bookmarked: false
              }
            ],
            'Part'
          )
        }
      ]
    };
  }

  function normalizeState(candidate) {
    const base = seedState();
    if (!candidate || !Array.isArray(candidate.volumes) || candidate.volumes.length === 0) {
      return base;
    }
    const pen = Object.assign({}, base.pen, candidate.pen || {});
    const volumes = candidate.volumes.map((vol) => {
      const mode = getVolumeMode(vol);
      const isMeAsYou = Boolean(
        vol.title && vol.title.trim().toLowerCase() === 'me as you'
      );
      const rawCardStyle = getIntrinsicCardStyle(vol);
      const cardStyle =
        isMeAsYou && !vol.cardStyle && (vol.section === 'private_shelf' || vol.section === 'public_press')
          ? (vol.section === 'private_shelf' ? 'linen' : 'terracotta')
          : rawCardStyle;
      const shelfSize =
        isMeAsYou && !vol.shelfSizeExplicit
          ? 'medium'
          : normalizeShelfSize(vol.shelfSize);
      const coverColor = typeof vol.coverColor === 'string' ? vol.coverColor : '';
      const coverImage = typeof vol.coverImage === 'string' ? vol.coverImage : '';
      const coverCrop = normalizeCoverCrop(vol.coverCrop);

      if (mode === 'calendar') {
        const yr = vol.year || parseInt(vol.title, 10) || 2027;
        const expectedDays = isLeapYear(yr) ? 366 : 365;
        const existingBody = getBodyPages(vol);
        const rawPages =
          existingBody.length < expectedDays
            ? buildCalendarPages(vol.id, yr, existingBody)
            : existingBody;
        const pages = rawPages.map((pg) => {
          const fullLabel = pg.label || (pg.dateStr ? formatFullDateFast(pg.dateStr) : '');
          const photos = normalizePagePhotos(pg.photos);
          if (fullLabel && pg.title === fullLabel) {
            return { ...pg, label: fullLabel, title: '', photos };
          }
          return fullLabel && !pg.label
            ? { ...pg, label: fullLabel, photos }
            : { ...pg, photos };
        });
        return syncFrontMatterMetadata({ ...vol, mode, cardStyle, shelfSize, year: yr, coverColor, coverImage, coverCrop, pages });
      }

      const rawBookPages = getBodyPages(vol);
      const pages = (
        rawBookPages.length < 50
          ? buildBookPages(vol.id, vol.section, rawBookPages)
          : rawBookPages
      ).map((pg) => ({ ...pg, label: '', photos: normalizePagePhotos(pg.photos) }));
      return syncFrontMatterMetadata({ ...vol, mode, cardStyle, shelfSize, coverColor, coverImage, coverCrop, pages });
    });

    const validIds = new Set(volumes.map((v) => v.id));
    const activeVolumeId = validIds.has(candidate.activeVolumeId)
      ? candidate.activeVolumeId
      : volumes[0].id;
    const selectedVolumeId = validIds.has(candidate.selectedVolumeId)
      ? candidate.selectedVolumeId
      : activeVolumeId;
    const lastEditedVolumeId = validIds.has(candidate.lastEditedVolumeId)
      ? candidate.lastEditedVolumeId
      : activeVolumeId;
    const lastSpreadIndex =
      Number.isInteger(candidate.lastSpreadIndex) && candidate.lastSpreadIndex >= 0
        ? candidate.lastSpreadIndex
        : 1;

    return {
      ...candidate,
      volumes,
      pen,
      activeVolumeId,
      selectedVolumeId,
      lastEditedVolumeId,
      lastSpreadIndex
    };
  }

  const runtime = {
    state: null,
    currentView: 'library',
    spreadIndex: 0,
    searchQueryByVolId: {},
    tocBookmarksOnly: false,
    pendingPhotoPageId: null,
    pendingReplacePhoto: null,
    selectedPhoto: null,
    activeSketchPageId: null,
    editingChapterPageIdx: null,
    editingCoverVolId: null,
    coverStudios: null,
    draggedVolId: null,
    saveTimer: null,
    toastTimer: null,
    isLocked: false,
    pendingRemoteRender: false,
    leafCleanups: new WeakMap()
  };

  const ui = {
    storageToast: document.getElementById('storageToast'),

    lockOverlay: document.getElementById('lockOverlay'),
    lockTitle: document.getElementById('lockTitle'),
    lockSubtitle: document.getElementById('lockSubtitle'),
    lockForm: document.getElementById('lockForm'),
    pinInput: document.getElementById('pinInput'),
    pinToggleBtn: document.getElementById('pinToggleBtn'),
    lockCancelBtn: document.getElementById('lockCancelBtn'),
    lockSubmitBtn: document.getElementById('lockSubmitBtn'),
    lockError: document.getElementById('lockError'),

    libraryView: document.getElementById('libraryView'),
    dearDiariesShelf: document.getElementById('dearDiariesShelf'),
    vellumShelfTrack: document.getElementById('vellumShelfTrack'),
    privateShelfRow: document.getElementById('privateShelfRow'),
    publicPressRow: document.getElementById('publicPressRow'),
    resumeHeroSlot: document.getElementById('resumeHeroSlot'),
    recentMusingsList: document.getElementById('recentMusingsList'),

    btnTogglePenDrawer: document.getElementById('btnTogglePenDrawer'),
    btnBookPenToggle: document.getElementById('btnBookPenToggle'),
    penDrawer: document.getElementById('penDrawer'),
    btnClosePenModal: document.getElementById('btnClosePenModal'),
    vaultModal: document.getElementById('vaultModal'),
    btnOpenVault: document.getElementById('btnOpenVault'),
    btnCloseVaultModal: document.getElementById('btnCloseVaultModal'),
    btnOpenBookbinder: document.getElementById('btnOpenBookbinder'),
    btnLockToggle: document.getElementById('btnLockToggle'),

    fontSelect: document.getElementById('fontSelect'),
    inkSwatches: document.getElementById('inkSwatches'),
    fontSizeSlider: document.getElementById('fontSizeSlider'),
    fontSizeReadout: document.getElementById('fontSizeReadout'),
    brushSlider: document.getElementById('brushSlider'),
    brushReadout: document.getElementById('brushReadout'),
    btnConfigurePin: document.getElementById('btnConfigurePin'),
    btnRemovePin: document.getElementById('btnRemovePin'),
    btnExportVaultJson: document.getElementById('btnExportVaultJson'),
    btnImportVaultJson: document.getElementById('btnImportVaultJson'),
    vaultImportInput: document.getElementById('vaultImportInput'),
    btnExportPdf: document.getElementById('btnExportPdf'),
    btnExportWord: document.getElementById('btnExportWord'),
    btnExportMarkdown: document.getElementById('btnExportMarkdown'),
    btnDeleteVolume: document.getElementById('btnDeleteVolume'),
    vaultAdvancedDetails: document.getElementById('vaultAdvancedDetails'),
    vaultDeletePanel: document.getElementById('vaultDeletePanel'),
    deleteVolumeForm: document.getElementById('deleteVolumeForm'),
    deleteVolumeSelect: document.getElementById('deleteVolumeSelect'),
    vaultDeletePinGroup: document.getElementById('vaultDeletePinGroup'),
    deleteVolumePinInput: document.getElementById('deleteVolumePinInput'),
    vaultDeleteConfirmCopy: document.getElementById('vaultDeleteConfirmCopy'),
    deleteVolumeError: document.getElementById('deleteVolumeError'),
    btnCancelDeleteVolume: document.getElementById('btnCancelDeleteVolume'),

    bookView: document.getElementById('bookView'),
    btnBackToLibrary: document.getElementById('btnBackToLibrary'),
    btnGoFrontMatter: document.getElementById('btnGoFrontMatter'),
    activeBookBadge: document.getElementById('activeBookBadge'),
    btnFocusToggle: document.getElementById('btnFocusToggle'),
    btnExitFocus: document.getElementById('btnExitFocus'),

    leftLeaf: document.getElementById('leftLeaf'),
    rightLeaf: document.getElementById('rightLeaf'),
    flipOverlay: document.getElementById('flipOverlay'),
    btnPrevSpread: document.getElementById('btnPrevSpread'),
    btnNextSpread: document.getElementById('btnNextSpread'),
    spreadStatusText: document.getElementById('spreadStatusText'),
    btnNewPage: document.getElementById('btnNewPage'),

    pagePhotoInput: document.getElementById('pagePhotoInput'),

    bookbinderModal: document.getElementById('bookbinderModal'),
    btnCloseBinder: document.getElementById('btnCloseBinder'),
    btnCancelBinder: document.getElementById('btnCancelBinder'),
    binderForm: document.getElementById('binderForm'),
    binderSection: document.getElementById('binderSection'),
    binderTitle: document.getElementById('binderTitle'),
    binderSubtitle: document.getElementById('binderSubtitle'),
    binderPaper: document.getElementById('binderPaper'),
    binderRuling: document.getElementById('binderRuling'),
    binderRuleColor: document.getElementById('binderRuleColor'),
    binderCover: document.getElementById('binderCover'),
    binderShelfSize: document.getElementById('binderShelfSize'),
    binderCoverColors: document.getElementById('binderCoverColors'),
    binderCoverPreview: document.getElementById('binderCoverPreview'),
    binderCoverZoom: document.getElementById('binderCoverZoom'),
    binderCoverZoomReadout: document.getElementById('binderCoverZoomReadout'),
    btnBinderResetCrop: document.getElementById('btnBinderResetCrop'),
    btnBinderRemoveCover: document.getElementById('btnBinderRemoveCover'),
    binderError: document.getElementById('binderError'),

    coverEditorModal: document.getElementById('coverEditorModal'),
    btnCloseCoverModal: document.getElementById('btnCloseCoverModal'),
    btnCancelCoverModal: document.getElementById('btnCancelCoverModal'),
    coverEditorForm: document.getElementById('coverEditorForm'),
    coverEditTitle: document.getElementById('coverEditTitle'),
    coverEditSubtitle: document.getElementById('coverEditSubtitle'),
    coverEditPreview: document.getElementById('coverEditPreview'),
    coverEditZoom: document.getElementById('coverEditZoom'),
    coverEditZoomReadout: document.getElementById('coverEditZoomReadout'),
    btnResetCoverCrop: document.getElementById('btnResetCoverCrop'),
    coverEditFile: document.getElementById('coverEditFile'),
    btnRemoveCoverImage: document.getElementById('btnRemoveCoverImage'),
    coverEditColors: document.getElementById('coverEditColors'),
    coverEditError: document.getElementById('coverEditError'),

    photoLightboxModal: document.getElementById('photoLightboxModal'),
    btnCloseLightbox: document.getElementById('btnCloseLightbox'),
    lightboxImage: document.getElementById('lightboxImage'),
    lightboxCaption: document.getElementById('lightboxCaption')
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function countWords(text) {
    const clean = String(text || '').trim();
    return clean ? clean.split(/\s+/).length : 0;
  }

  function getTodayIsoLocal() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatMonthDay(isoStr) {
    const [y, m, d] = isoStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }

  function formatMusingStamp(isoStr, fallbackTitle) {
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return fallbackTitle;
    const d = new Date(ts);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const timeStr = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
    if (sameDay) return `${fallbackTitle} · Today, ${timeStr}`;
    const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fallbackTitle} · ${datePart}, ${timeStr}`;
  }

  function showToast(message) {
    if (!ui.storageToast) return;
    ui.storageToast.textContent = message;
    ui.storageToast.hidden = false;
    clearTimeout(runtime.toastTimer);
    runtime.toastTimer = setTimeout(() => {
      ui.storageToast.hidden = true;
    }, 6000);
  }

  async function hashPin(pin) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const data = new TextEncoder().encode(pin);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return pin;
  }

  async function verifyStoredPin(pin) {
    const stored = localStorage.getItem(PIN_STORAGE_KEY);
    if (!stored) return true;
    if (!pin) return false;
    const hashed = await hashPin(pin);
    const isLegacyMatch = Boolean(!/^[a-f0-9]{64}$/i.test(stored) && pin === stored);
    if (hashed === stored || isLegacyMatch) {
      if (isLegacyMatch) {
        window.EverydaySync.safeLocalSet(PIN_STORAGE_KEY, hashed);
      }
      return true;
    }
    return false;
  }

  function updatePinButtons() {
    const hasPin = Boolean(localStorage.getItem(PIN_STORAGE_KEY));
    ui.btnRemovePin.hidden = !hasPin;
  }

  function compressImageFile(file, maxDim = 720, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read selected image.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Selected file is not a valid image.'));
        img.onload = () => {
          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * ratio));
          c.height = Math.max(1, Math.round(img.height * ratio));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getBookIndexEntries(vol, query = '', bookmarksOnly = false) {
    const q = String(query || '').trim().toLowerCase();
    return getBodyPages(vol)
      .map((pg, idx) => ({ pg, idx }))
      .filter(({ pg }) => {
        const chTitle = String(pg.chapterTitle || '').trim();
        if (!pg.isChapterStart || !chTitle) return false;
        if (bookmarksOnly && !pg.bookmarked) return false;
        if (!q) return true;
        return `${chTitle} ${pg.title || ''} ${pg.body || ''}`.toLowerCase().includes(q);
      });
  }

  function getCalendarIndexEntries(vol, query = '', bookmarksOnly = false) {
    const q = String(query || '').trim().toLowerCase();
    const bodyPages = getBodyPages(vol);

    if (bookmarksOnly) {
      return bodyPages
        .map((pg, idx) => ({ pg, idx }))
        .filter(({ pg }) => {
          if (!pg.bookmarked) return false;
          if (!q) return true;
          return `${pg.dateStr || ''} ${pg.label || ''} ${pg.title || ''} ${pg.body || ''}`
            .toLowerCase()
            .includes(q);
        });
    }

    if (q) {
      return bodyPages
        .map((pg, idx) => ({ pg, idx }))
        .filter(({ pg }) =>
          `${pg.dateStr || ''} ${pg.label || ''} ${pg.title || ''} ${pg.body || ''}`
            .toLowerCase()
            .includes(q)
        );
    }

    return [];
  }

  function getVolumeSearchQuery(volId) {
    if (!volId || !runtime.searchQueryByVolId) return '';
    return runtime.searchQueryByVolId[volId] || '';
  }

  function setVolumeSearchQuery(volId, query) {
    if (!volId) return;
    if (!runtime.searchQueryByVolId) runtime.searchQueryByVolId = {};
    const val = String(query || '');
    if (val) {
      runtime.searchQueryByVolId[volId] = val;
    } else {
      delete runtime.searchQueryByVolId[volId];
    }
  }

  function getIndexEntries(vol, { applyFilter = true } = {}) {
    const isCalendar = getVolumeMode(vol) === 'calendar';
    const query = applyFilter ? getVolumeSearchQuery(vol && vol.id) : '';
    const bmOnly = applyFilter && isCalendar ? runtime.tocBookmarksOnly : false;
    return isCalendar
      ? getCalendarIndexEntries(vol, query, bmOnly)
      : getBookIndexEntries(vol, query, bmOnly);
  }

  function getFrontMatterSpreadCount(vol) {
    if (getVolumeMode(vol) === 'calendar') return 1;
    const totalEntries = getIndexEntries(vol, { applyFilter: false }).length;
    const extraEntries = Math.max(0, totalEntries - INDEX_ROWS_PER_PAGE);
    const extraSpreads = Math.ceil(extraEntries / (INDEX_ROWS_PER_PAGE * 2));
    return 1 + extraSpreads;
  }

  function syncFrontMatterMetadata(vol) {
    if (!vol) return vol;
    const fmSpreads = getFrontMatterSpreadCount(vol);
    const fmTotal = fmSpreads * 2;
    vol.frontMatterPages = Array.from({ length: fmTotal }, (_, i) => ({
      id: `${vol.id}-fm-${i + 1}`,
      roman: toRoman(i + 1),
      frontMatter: true,
      isIndex: i >= 1
    }));
    return vol;
  }

  function getSpreadForBodyPage(vol, bodyIdx) {
    const safeIdx = Math.max(0, bodyIdx);
    return getFrontMatterSpreadCount(vol) + Math.floor(safeIdx / 2);
  }

  function getVolumeById(volId) {
    if (!runtime.state || !Array.isArray(runtime.state.volumes) || runtime.state.volumes.length === 0) {
      runtime.state = seedState();
    }
    return (
      runtime.state.volumes.find((v) => v.id === volId) ||
      runtime.state.volumes[0]
    );
  }

  function getActiveVolume() {
    return getVolumeById(runtime.state && runtime.state.activeVolumeId);
  }

  function touchPage(vol, page) {
    const nowIso = new Date().toISOString();
    if (page) page.updatedAt = nowIso;
    if (vol && runtime.state) {
      runtime.state.lastEditedVolumeId = vol.id;
      runtime.state.lastSpreadIndex = runtime.spreadIndex;
    }
  }

  function recordNavigation(vol) {
    if (vol && runtime.state) {
      runtime.state.activeVolumeId = vol.id;
      runtime.state.selectedVolumeId = vol.id;
      runtime.state.lastEditedVolumeId = vol.id;
      runtime.state.lastSpreadIndex = runtime.spreadIndex;
    }
  }

  function getVolumeStyle(vol) {
    const basePen = (runtime.state && runtime.state.pen) || {
      fontFamily: 'Caveat',
      color: '#241D1A',
      fontSize: 21,
      brushThickness: 2
    };
    const v = vol || {};
    const rawSize = Number(v.fontSize);
    return {
      paperColor: v.paperColor || 'cream',
      isRuled: typeof v.isRuled === 'boolean' ? v.isRuled : true,
      ruleColor: v.ruleColor || '#DDD2BC',
      fontFamily: v.fontFamily || basePen.fontFamily || 'Caveat',
      inkColor: v.inkColor || basePen.color || '#241D1A',
      fontSize: Number.isFinite(rawSize) && rawSize >= 14 ? rawSize : (basePen.fontSize || 21),
      brushThickness: Number(basePen.brushThickness) || 2
    };
  }

  function syncPenStyles() {
    const effective =
      runtime.currentView === 'book'
        ? getVolumeStyle(getActiveVolume())
        : getVolumeStyle(null);
    const { fontFamily, inkColor, fontSize, brushThickness } = effective;
    const stack =
      fontFamily === 'Lora' || fontFamily === 'Newsreader'
        ? `'${fontFamily}', Georgia, serif`
        : `'${fontFamily}', cursive`;

    document.documentElement.style.setProperty('--pen-font', stack);
    document.documentElement.style.setProperty('--pen-color', inkColor);
    document.documentElement.style.setProperty('--pen-size', `${fontSize}px`);

    setBookSelectValue(ui.fontSelect, fontFamily);
    ui.fontSizeSlider.value = fontSize;
    ui.fontSizeReadout.textContent = `${fontSize}px`;
    ui.brushSlider.value = brushThickness;
    ui.brushReadout.textContent = `${brushThickness}px`;

    ui.inkSwatches.querySelectorAll('.ink-swatch').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.ink === inkColor);
    });

    if (ui.leftLeaf) {
      const fmFont = ui.leftLeaf.querySelector('#fmStyleFont');
      if (fmFont) setBookSelectValue(fmFont, fontFamily);
      const fmSize = ui.leftLeaf.querySelector('#fmStyleFontSize');
      const fmSizeOut = ui.leftLeaf.querySelector('#fmStyleFontSizeReadout');
      if (fmSize) fmSize.value = fontSize;
      if (fmSizeOut) fmSizeOut.textContent = `${fontSize}px`;
      ui.leftLeaf.querySelectorAll('[data-book-ink]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.bookInk === inkColor);
      });
    }
  }

  function setPenDrawerOpen(isOpen) {
    if (!isOpen) closeAllBookSelects();
    ui.penDrawer.hidden = !isOpen;
    ui.btnTogglePenDrawer.setAttribute('aria-expanded', String(isOpen));
    ui.btnBookPenToggle.setAttribute('aria-expanded', String(isOpen));
  }

  function setVaultModalOpen(isOpen) {
    if (!isOpen) {
      closeAllBookSelects();
      if (ui.vaultDeletePanel) ui.vaultDeletePanel.hidden = true;
      if (ui.deleteVolumeError) ui.deleteVolumeError.hidden = true;
      if (ui.deleteVolumePinInput) ui.deleteVolumePinInput.value = '';
      if (ui.vaultAdvancedDetails) ui.vaultAdvancedDetails.open = false;
    } else {
      if (ui.vaultAdvancedDetails) ui.vaultAdvancedDetails.open = false;
    }
    ui.vaultModal.hidden = !isOpen;
  }

  function openCoverEditorModal(volId) {
    const vol = getVolumeById(volId);
    if (!vol || !runtime.coverStudios || !runtime.coverStudios.edit) return;
    runtime.editingCoverVolId = vol.id;
    ui.coverEditError.hidden = true;
    if (ui.coverEditTitle) ui.coverEditTitle.value = vol.title || '';
    if (ui.coverEditSubtitle) ui.coverEditSubtitle.value = vol.subtitle || '';
    runtime.coverStudios.edit.setDraft({
      coverColor: vol.coverColor || getDefaultCoverColorForVolume(vol),
      coverImage: vol.coverImage || '',
      coverCrop: normalizeCoverCrop(vol.coverCrop)
    });
    ui.coverEditorModal.hidden = false;
  }

  function closeCoverEditorModal() {
    runtime.editingCoverVolId = null;
    ui.coverEditError.hidden = true;
    ui.coverEditorModal.hidden = true;
  }

  function openPhotoLightbox(photo) {
    if (!photo || !photo.dataUrl || !ui.photoLightboxModal) return;
    ui.lightboxImage.src = photo.dataUrl;
    ui.lightboxImage.alt = photo.caption || 'Attached photo';
    ui.lightboxCaption.textContent = (photo.caption && photo.caption.trim()) || '';
    ui.photoLightboxModal.hidden = false;
  }

  function closePhotoLightbox() {
    if (!ui.photoLightboxModal) return;
    ui.photoLightboxModal.hidden = true;
    ui.lightboxImage.src = '';
    ui.lightboxCaption.textContent = '';
  }

  function queueSave() {
    clearTimeout(runtime.saveTimer);
    runtime.saveTimer = setTimeout(() => {
      window.EverydaySync.persistData(runtime.state);
    }, 260);
  }

  function animateFlip(dir) {
    const el = ui.flipOverlay;
    const vol = getActiveVolume();
    const paperCls = `paper-${(vol && vol.paperColor) || 'cream'}`;
    el.className = `flip-overlay ${paperCls}`;
    el.style.backgroundColor =
      ui.rightLeaf && ui.rightLeaf.classList.contains(paperCls)
        ? getComputedStyle(ui.rightLeaf).backgroundColor
        : '';
    void el.offsetWidth;
    el.classList.add(dir === 'back' ? 'turn-back' : 'turn-forward');
    el.addEventListener(
      'animationend',
      () => {
        el.classList.remove('turn-forward', 'turn-back');
      },
      { once: true }
    );
  }

  /* ------------------------------------------------------------------------
     Smooth Shelf Scroll Rails, Edge-Fade Masks & Direct Shelf Placement
     ------------------------------------------------------------------------ */
  const SHELF_PLACEMENT_OPTIONS = [
    { value: 'dear_diaries:front', label: 'Dear Diaries (Position 1)' },
    { value: 'dear_diaries:end', label: 'Dear Diaries (End)' },
    { value: 'private_shelf:end', label: 'Vellum & Ink — Private Shelf' },
    { value: 'public_press:end', label: 'Vellum & Ink — Public Press' }
  ];

  function getVolumeShelfPlacementValue(vol) {
    if (!vol) return 'dear_diaries:end';
    if (vol.section && vol.section.startsWith('dear_diaries')) {
      const diaries = runtime.state.volumes.filter((v) => v.section.startsWith('dear_diaries'));
      return diaries[0] && diaries[0].id === vol.id ? 'dear_diaries:front' : 'dear_diaries:end';
    }
    if (vol.section === 'private_shelf') return 'private_shelf:end';
    return 'public_press:end';
  }

  function scrollVolumeCardIntoView(volId) {
    if (!volId) return;
    const cards = [
      ...Array.from((ui.dearDiariesShelf && ui.dearDiariesShelf.querySelectorAll('.tome-book, .vellum-book')) || []),
      ...Array.from((ui.vellumShelfTrack && ui.vellumShelfTrack.querySelectorAll('.tome-book, .vellum-book')) || [])
    ];
    const card = cards.find((el) => el.dataset.volId === volId);
    if (card && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }

  function bindShelfScrollTrack(trackEl) {
    if (!trackEl) return;
    trackEl.addEventListener(
      'wheel',
      (e) => {
        if (
          e.shiftKey ||
          runtime.draggedVolId ||
          document.body.classList.contains('is-dragging-book')
        ) {
          return;
        }
        if (trackEl.scrollWidth <= trackEl.clientWidth + 1) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
          e.preventDefault();
          const delta =
            e.deltaMode === 1
              ? e.deltaY * 36
              : e.deltaMode === 2
                ? e.deltaY * trackEl.clientWidth * 0.6
                : e.deltaY;
          if (Math.abs(delta) >= 48) {
            const step = Math.sign(delta) * Math.max(Math.abs(delta), 130);
            trackEl.scrollBy({ left: step, behavior: 'smooth' });
          } else {
            trackEl.scrollLeft += delta;
          }
        }
      },
      { passive: false }
    );

    let panStartX = 0;
    let panStartScroll = 0;
    let isPanning = false;
    trackEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.tome-book, .vellum-book')) return;
      if (trackEl.scrollWidth <= trackEl.clientWidth + 1) return;
      isPanning = true;
      panStartX = e.clientX;
      panStartScroll = trackEl.scrollLeft;
      if (trackEl.setPointerCapture) trackEl.setPointerCapture(e.pointerId);
    });
    trackEl.addEventListener('pointermove', (e) => {
      if (!isPanning) return;
      trackEl.scrollLeft = panStartScroll - (e.clientX - panStartX);
    });
    const stopPan = () => {
      isPanning = false;
    };
    trackEl.addEventListener('pointerup', stopPan);
    trackEl.addEventListener('pointercancel', stopPan);
  }

  const SHELF_TOME_THEMES = ['tome-crimson', 'tome-navy', 'tome-emerald', 'tome-cognac'];
  const SHELF_PUB_STYLES = [
    { cls: 'vellum-book--terracotta', titleCls: 'pub-title-serif' },
    { cls: 'vellum-book--editorial-white', titleCls: 'pub-title-crimson' },
    { cls: 'vellum-book--modern-red', titleCls: 'pub-title-bold' }
  ];

  const VALID_CARD_STYLES = new Set([
    'tome',
    'rulebook',
    'linen',
    'terracotta',
    'editorial-white',
    'modern-red'
  ]);

  function getIntrinsicCardStyle(vol) {
    if (vol && VALID_CARD_STYLES.has(vol.cardStyle)) return vol.cardStyle;
    if (vol && VALID_CARD_STYLES.has(vol.vellumStyle)) return vol.vellumStyle;
    if (
      vol &&
      (vol.mode === 'calendar' ||
        vol.tomeTheme ||
        (vol.section && vol.section.startsWith('dear_diaries')))
    ) {
      return 'tome';
    }
    if (vol && vol.section === 'private_shelf') return 'linen';
    return 'terracotta';
  }

  function getShelfBookSpec(vol, diaries, publics) {
    const cardStyle = getIntrinsicCardStyle(vol);
    const sizeCls = `size-${normalizeShelfSize(vol && vol.shelfSize)}`;

    if (cardStyle === 'tome') {
      const dIdx = Math.max(0, diaries.findIndex((v) => v.id === vol.id));
      const themeCls = vol.tomeTheme || SHELF_TOME_THEMES[dIdx % SHELF_TOME_THEMES.length];
      return {
        cls: `tome-book ${themeCls} ${sizeCls}`,
        innerHtml: `${renderCoverMediaMarkup(vol, vol.title)}<span class="tome-year-text">${esc(vol.title)}</span>`
      };
    }

    if (cardStyle === 'rulebook') {
      return {
        cls: `vellum-book vellum-book--rulebook ${sizeCls}`,
        innerHtml: `
          ${renderCoverMediaMarkup(vol, vol.title)}
          <span class="rb-kicker">${esc(vol.title)}</span>
          <span class="rb-title">${esc(vol.subtitle || 'Principles & Standards')}</span>
        `
      };
    }

    if (cardStyle === 'linen') {
      return {
        cls: `vellum-book vellum-book--linen ${sizeCls}`,
        innerHtml: `
          ${renderCoverMediaMarkup(vol, vol.title)}
          <span class="linen-title">${esc(vol.title)}</span>
        `
      };
    }

    const pubIdx = Math.max(0, publics.findIndex((v) => v.id === vol.id));
    const matchedStyle = SHELF_PUB_STYLES.find((s) => s.cls === `vellum-book--${cardStyle}`);
    const styleCfg = matchedStyle || SHELF_PUB_STYLES[pubIdx % SHELF_PUB_STYLES.length];
    return {
      cls: `vellum-book ${styleCfg.cls} ${sizeCls}`,
      innerHtml: `
        ${renderCoverMediaMarkup(vol, vol.title)}
        <span class="${styleCfg.titleCls}">${esc(vol.title)}</span>
        ${vol.subtitle ? `<span class="pub-sub-caption">${esc(vol.subtitle)}</span>` : ''}
      `
    };
  }

  function renderHeroSlot() {
    const diaries = runtime.state.volumes.filter((v) => getIntrinsicCardStyle(v) === 'tome');
    const publics = runtime.state.volumes.filter((v) => {
      const st = getIntrinsicCardStyle(v);
      return st === 'terracotta' || st === 'editorial-white' || st === 'modern-red';
    });

    const selectedId =
      runtime.state.selectedVolumeId ||
      runtime.state.activeVolumeId ||
      runtime.state.lastEditedVolumeId;
    const resumeVol = getVolumeById(selectedId);
    const maxResumeSpread =
      getFrontMatterSpreadCount(resumeVol) +
      Math.max(1, Math.ceil(getBodyPages(resumeVol).length / 2)) -
      1;
    const targetSpread =
      resumeVol.id === runtime.state.lastEditedVolumeId &&
      Number.isInteger(runtime.state.lastSpreadIndex)
        ? Math.max(0, Math.min(runtime.state.lastSpreadIndex, maxResumeSpread))
        : 0;

    const spec = getShelfBookSpec(resumeVol, diaries, publics);
    ui.resumeHeroSlot.innerHTML = `
      <div class="hero-pocket-stage">
        <div class="hero-book-stage">
          <button type="button" class="${spec.cls} hero-shelf-book" id="btnHeroResume" aria-label="Open ${esc(resumeVol.title)}">
            ${spec.innerHtml}
          </button>
        </div>
        <div class="hero-pedestal-ledge" aria-hidden="true"></div>
      </div>
      <button type="button" class="brass-btn brass-btn--primary hero-open-btn" id="btnHeroOpen">Open</button>
    `;

    const heroBtn = ui.resumeHeroSlot.querySelector('#btnHeroResume');
    applyVolumeCoverTheme(heroBtn, resumeVol);
    const openSelected = () => openVolumeInSpread(resumeVol.id, targetSpread);
    heroBtn.addEventListener('click', openSelected);
    ui.resumeHeroSlot.querySelector('#btnHeroOpen').addEventListener('click', openSelected);
  }

  function selectVolume(volId) {
    runtime.state.activeVolumeId = volId;
    runtime.state.selectedVolumeId = volId;
    document
      .querySelectorAll(
        '#dearDiariesShelf .tome-book, #dearDiariesShelf .vellum-book, #privateShelfRow .tome-book, #privateShelfRow .vellum-book, #publicPressRow .tome-book, #publicPressRow .vellum-book'
      )
      .forEach((btn) => {
        const active = btn.dataset.volId === volId;
        btn.classList.toggle('is-highlighted', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    renderHeroSlot();
    queueSave();
  }

  function clearDragIndicators() {
    document.body.classList.remove('is-dragging-book');
    document
      .querySelectorAll('.is-drag-over, .is-dragging')
      .forEach((el) => el.classList.remove('is-drag-over', 'is-dragging'));
  }

  function bindBookDrag(btn, vol) {
    btn.draggable = true;
    btn.addEventListener('dragstart', (e) => {
      runtime.draggedVolId = vol.id;
      document.body.classList.add('is-dragging-book');
      btn.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', vol.id);
      }
    });
    btn.addEventListener('dragend', () => {
      runtime.draggedVolId = null;
      clearDragIndicators();
    });
  }

  function getDropInsertTarget(containerEl, clientX, draggedId) {
    const cards = Array.from(containerEl.querySelectorAll('.tome-book, .vellum-book')).filter(
      (el) => el.dataset.volId !== draggedId
    );
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      if (clientX < rect.left + rect.width / 2) {
        return card.dataset.volId;
      }
    }
    return null;
  }

  function moveVolumeToShelf(volId, targetSection, beforeVolId, isDearDiariesZone) {
    const vols = runtime.state.volumes;
    const movingIdx = vols.findIndex((v) => v.id === volId);
    if (movingIdx === -1) return;

    const [vol] = vols.splice(movingIdx, 1);
    if (!VALID_CARD_STYLES.has(vol.cardStyle)) {
      vol.cardStyle = getIntrinsicCardStyle(vol);
    }
    if (vol.cardStyle === 'tome' && !vol.tomeTheme) {
      const tomeIndex = Math.max(0, vols.filter((v) => getIntrinsicCardStyle(v) === 'tome').length);
      vol.tomeTheme = SHELF_TOME_THEMES[tomeIndex % SHELF_TOME_THEMES.length];
    }

    if (isDearDiariesZone) {
      vol.section =
        vol.section === 'dear_diaries_daily' || vol.mode === 'calendar'
          ? 'dear_diaries_daily'
          : 'dear_diaries_story';
    } else {
      vol.section = targetSection;
    }

    if (beforeVolId) {
      const targetIdx = vols.findIndex((v) => v.id === beforeVolId);
      if (targetIdx !== -1) {
        vols.splice(targetIdx, 0, vol);
      } else {
        vols.push(vol);
      }
    } else {
      const matcher = isDearDiariesZone
        ? (v) => v.section.startsWith('dear_diaries')
        : (v) => v.section === targetSection;
      let lastGroupIdx = -1;
      for (let i = vols.length - 1; i >= 0; i--) {
        if (matcher(vols[i])) {
          lastGroupIdx = i;
          break;
        }
      }
      if (lastGroupIdx !== -1) {
        vols.splice(lastGroupIdx + 1, 0, vol);
      } else {
        vols.push(vol);
      }
    }

    runtime.state.activeVolumeId = vol.id;
    runtime.state.selectedVolumeId = vol.id;
    queueSave();
    renderLibrary();
    requestAnimationFrame(() => scrollVolumeCardIntoView(vol.id));
  }

  function moveVolumeByPlacement(volId, placementValue) {
    const vol = getVolumeById(volId);
    if (!vol) return;
    const [destSection, pos] = String(placementValue || '').split(':');
    if (destSection === 'dear_diaries') {
      const firstOtherDiary = runtime.state.volumes.find(
        (v) => v.id !== vol.id && v.section && v.section.startsWith('dear_diaries')
      );
      const beforeVolId = pos === 'front' && firstOtherDiary ? firstOtherDiary.id : null;
      moveVolumeToShelf(vol.id, 'dear_diaries_story', beforeVolId, true);
    } else {
      const nextSection = destSection === 'private_shelf' ? 'private_shelf' : 'public_press';
      moveVolumeToShelf(vol.id, nextSection, null, false);
    }
    const opt = SHELF_PLACEMENT_OPTIONS.find((o) => o.value === placementValue);
    showToast(`Moved "${vol.title}" to ${opt ? opt.label : 'shelf'}.`);
  }

  function bindShelfDropZone(zoneEl, targetSection, isDearDiariesZone = false, appendOnly = false) {
    if (!zoneEl) return;
    zoneEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      document.querySelectorAll('.is-drag-over').forEach((el) => {
        if (el !== zoneEl) el.classList.remove('is-drag-over');
      });
      zoneEl.classList.add('is-drag-over');
    });

    zoneEl.addEventListener('dragleave', (e) => {
      if (!zoneEl.contains(e.relatedTarget)) {
        zoneEl.classList.remove('is-drag-over');
      }
    });

    zoneEl.addEventListener('drop', (e) => {
      e.preventDefault();
      clearDragIndicators();
      const volId = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || runtime.draggedVolId;
      runtime.draggedVolId = null;
      if (!volId) return;
      const beforeVolId = appendOnly ? null : getDropInsertTarget(zoneEl, e.clientX, volId);
      moveVolumeToShelf(volId, targetSection, beforeVolId, isDearDiariesZone);
    });
  }

  /* ------------------------------------------------------------------------
     Render Walnut Bookcase Landing Page
     ------------------------------------------------------------------------ */
  function renderShelves() {
    const selectedId = runtime.state.selectedVolumeId || runtime.state.activeVolumeId;
    const tomeBooks = runtime.state.volumes.filter((v) => getIntrinsicCardStyle(v) === 'tome');
    const pubBooks = runtime.state.volumes.filter((v) => {
      const st = getIntrinsicCardStyle(v);
      return st === 'terracotta' || st === 'editorial-white' || st === 'modern-red';
    });

    const appendShelfBook = (containerEl, vol) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.volId = vol.id;
      const spec = getShelfBookSpec(vol, tomeBooks, pubBooks);
      const isHighlighted = vol.id === selectedId;
      btn.className = `${spec.cls} ${isHighlighted ? 'is-highlighted' : ''}`;
      btn.setAttribute('aria-pressed', String(isHighlighted));
      btn.innerHTML = spec.innerHtml;
      applyVolumeCoverTheme(btn, vol);
      btn.addEventListener('click', () => selectVolume(vol.id));
      bindBookDrag(btn, vol);
      containerEl.appendChild(btn);
    };

    const diaries = runtime.state.volumes.filter((v) => v.section.startsWith('dear_diaries'));
    const privates = runtime.state.volumes.filter((v) => v.section === 'private_shelf');
    const publics = runtime.state.volumes.filter((v) => v.section === 'public_press');

    ui.dearDiariesShelf.innerHTML = '';
    diaries.forEach((vol) => appendShelfBook(ui.dearDiariesShelf, vol));

    ui.privateShelfRow.innerHTML = '';
    privates.forEach((vol) => appendShelfBook(ui.privateShelfRow, vol));

    ui.publicPressRow.innerHTML = '';
    publics.forEach((vol) => appendShelfBook(ui.publicPressRow, vol));
  }

  function renderLibrary() {
    renderShelves();

    // Right Sidebar: Continue Writing (from active/selected volume, with explicit Open button)
    renderHeroSlot();

    // Right Sidebar: Recent Musings (real per-page updatedAt across all volumes)
    ui.recentMusingsList.innerHTML = '';
    const recentItems = [];
    runtime.state.volumes.forEach((vol) => {
      getBodyPages(vol).forEach((pg, idx) => {
        const hasContent = Boolean((pg.title && pg.title.trim()) || (pg.body && pg.body.trim()));
        if (pg.updatedAt && hasContent) {
          recentItems.push({ vol, pg, idx, ts: Date.parse(pg.updatedAt) || 0 });
        }
      });
    });

    recentItems.sort((a, b) => b.ts - a.ts);
    const topMusings = recentItems.slice(0, 4);

    if (topMusings.length === 0) {
      ui.recentMusingsList.innerHTML =
        '<p class="musing-empty">No recent edits yet. Open any volume and write a note to see it here.</p>';
    } else {
      topMusings.forEach(({ vol, pg, idx }) => {
        const slip = document.createElement('button');
        slip.type = 'button';
        slip.className = 'musing-slip';
        const stamp = formatMusingStamp(pg.updatedAt, vol.title);
        const snippet =
          (pg.chapterTitle && pg.chapterTitle.trim()) ||
          (pg.title && pg.title.trim()) ||
          (pg.body && pg.body.trim()) ||
          pg.label ||
          `Page ${idx + 1}`;
        slip.innerHTML = `
          <span class="musing-date">${esc(stamp)}</span>
          <span class="musing-snippet">${esc(snippet)}</span>
        `;
        slip.addEventListener('click', () => {
          openVolumeInSpread(vol.id, getSpreadForBodyPage(vol, idx));
        });
        ui.recentMusingsList.appendChild(slip);
      });
    }

    ui.btnDeleteVolume.disabled = runtime.state.volumes.length <= 1;
  }

  /* ------------------------------------------------------------------------
     Open Book View: Front Matter (Pages i-ii) + Facing Spreads
     ------------------------------------------------------------------------ */
  function openVolumeInSpread(volId, targetSpread = 0) {
    const vol = getVolumeById(volId);
    runtime.spreadIndex = targetSpread;
    runtime.currentView = 'book';
    runtime.activeSketchPageId = null;
    runtime.editingChapterPageIdx = null;
    recordNavigation(vol);
    queueSave();
    switchView();
  }

  function clearLeafCleanups() {
    [ui.leftLeaf, ui.rightLeaf].forEach((leaf) => {
      const cleanup = runtime.leafCleanups.get(leaf);
      if (typeof cleanup === 'function') cleanup();
      runtime.leafCleanups.delete(leaf);
    });
  }

  function switchView() {
    if (runtime.isLocked) {
      ui.libraryView.hidden = true;
      ui.bookView.hidden = true;
      setPenDrawerOpen(false);
      setVaultModalOpen(false);
      document.body.classList.remove('focus-active');
      return;
    }

    const inBook = runtime.currentView === 'book';
    ui.libraryView.hidden = inBook;
    ui.bookView.hidden = !inBook;

    if (!inBook) {
      document.body.classList.remove('focus-active');
      runtime.editingChapterPageIdx = null;
      runtime.selectedPhoto = null;
      closePhotoLightbox();
      clearLeafCleanups();
      renderLibrary();
    } else {
      setVaultModalOpen(false);
      renderSpread();
    }
  }

  function syncPhotoSelectionDom() {
    const sel = runtime.selectedPhoto;
    [ui.leftLeaf, ui.rightLeaf].forEach((leafEl) => {
      if (!leafEl) return;
      const ctxEl = leafEl.querySelector('[data-photo-ctx]');
      if (ctxEl) {
        ctxEl.hidden = !(sel && ctxEl.dataset.pageId === sel.pageId);
      }
      leafEl.querySelectorAll('.polaroid-card').forEach((card) => {
        const layer = card.closest('[data-photos-layer]');
        const isMatch = Boolean(
          sel &&
            layer &&
            layer.dataset.pageId === sel.pageId &&
            card.dataset.photoId === sel.photoId
        );
        card.classList.toggle('is-selected', isMatch);
      });
    });
  }

  function selectPhoto(volId, pageId, photoId) {
    if (!volId || !pageId || !photoId) return;
    const prev = runtime.selectedPhoto;
    if (prev && prev.volId === volId && prev.pageId === pageId && prev.photoId === photoId) {
      return;
    }
    runtime.selectedPhoto = { volId, pageId, photoId };
    syncPhotoSelectionDom();
  }

  function clearSelectedPhoto() {
    if (!runtime.selectedPhoto) return;
    runtime.selectedPhoto = null;
    syncPhotoSelectionDom();
  }

  function removeSelectedPhoto() {
    const sel = runtime.selectedPhoto;
    if (!sel) return;
    const vol = getActiveVolume();
    if (!vol || vol.id !== sel.volId) {
      clearSelectedPhoto();
      return;
    }
    const page = vol.pages.find((p) => p.id === sel.pageId);
    if (!page || !Array.isArray(page.photos)) {
      clearSelectedPhoto();
      return;
    }
    const idx = page.photos.findIndex((p) => p.id === sel.photoId);
    if (idx === -1) {
      clearSelectedPhoto();
      return;
    }
    page.photos.splice(idx, 1);
    runtime.selectedPhoto = null;
    touchPage(vol, page);
    queueSave();
    renderSpread();
    showToast('Photo removed.');
  }

  function highlightQueryHtml(text, rawQuery) {
    const src = String(text || '');
    const q = String(rawQuery || '').trim();
    if (!q) return esc(src);
    const lowerSrc = src.toLowerCase();
    const lowerQ = q.toLowerCase();
    let out = '';
    let cursor = 0;
    while (cursor < src.length) {
      const hit = lowerSrc.indexOf(lowerQ, cursor);
      if (hit === -1) {
        out += esc(src.slice(cursor));
        break;
      }
      out += esc(src.slice(cursor, hit));
      out += `<mark class="fm-search-hit">${esc(src.slice(hit, hit + q.length))}</mark>`;
      cursor = hit + q.length;
    }
    return out;
  }

  function buildSearchSnippetHtml(pg, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    const bodyText = String(pg.body || '').replace(/\s+/g, ' ').trim();
    if (!bodyText) return '';
    const idx = bodyText.toLowerCase().indexOf(q);
    if (idx === -1) {
      const preview = bodyText.length > 88 ? `${bodyText.slice(0, 88).trim()}…` : bodyText;
      return esc(preview);
    }
    const start = Math.max(0, idx - 32);
    const end = Math.min(bodyText.length, idx + q.length + 52);
    let snippet = bodyText.slice(start, end).trim();
    if (start > 0) snippet = `…${snippet}`;
    if (end < bodyText.length) snippet = `${snippet}…`;
    return highlightQueryHtml(snippet, rawQuery);
  }

  function getVolumeSearchMatches(vol, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return [];
    return getBodyPages(vol)
      .map((pg, idx) => ({ pg, idx }))
      .filter(({ pg }) =>
        `${pg.title || ''} ${pg.chapterTitle || ''} ${pg.label || ''} ${pg.dateStr || ''} ${pg.body || ''}`
          .toLowerCase()
          .includes(q)
      );
  }

  function buildSearchResultRows(vol, rawQuery) {
    const isCalendar = getVolumeMode(vol) === 'calendar';
    const matches = getVolumeSearchMatches(vol, rawQuery);
    if (matches.length === 0) {
      return '<li class="fm-index-row fm-index-empty"><span>No matching pages found.</span></li>';
    }
    return matches
      .slice(0, 200)
      .map(({ pg, idx }) => {
        const primaryTitle = isCalendar
          ? pg.title || pg.label || pg.dateStr || `Page ${idx + 1}`
          : String(pg.chapterTitle || '').trim() || String(pg.title || '').trim() || `Page ${idx + 1}`;
        const dateBadge = isCalendar && pg.dateStr ? formatMonthDay(pg.dateStr) : '';
        const snippetHtml = buildSearchSnippetHtml(pg, rawQuery);
        return `
          <li class="fm-index-row fm-search-result-row" data-jump-page="${idx}">
            <div class="fm-sr-content">
              <div class="fm-sr-head">
                <span class="fm-sr-title">${highlightQueryHtml(primaryTitle, rawQuery)}</span>
                ${dateBadge ? `<span class="fm-sr-date">${esc(dateBadge)}</span>` : ''}
              </div>
              ${snippetHtml ? `<p class="fm-sr-snippet">${snippetHtml}</p>` : ''}
            </div>
            <span class="fm-index-row-meta">
              <span class="fm-index-row-page">${idx + 1}</span>
            </span>
          </li>
        `;
      })
      .join('');
  }

  function buildFrontMatterRows(vol, startIdx = 0, count = INDEX_ROWS_PER_PAGE) {
    const isCalendar = getVolumeMode(vol) === 'calendar';
    const entries = getIndexEntries(vol, { applyFilter: true });
    const slice = entries.slice(startIdx, startIdx + count);

    if (slice.length === 0) {
      if (startIdx === 0 && !isCalendar && getIndexEntries(vol, { applyFilter: false }).length === 0) {
        return '';
      }
      if (startIdx === 0 && isCalendar && runtime.tocBookmarksOnly && !getVolumeSearchQuery(vol && vol.id).trim()) {
        return '<li class="fm-index-row fm-index-empty"><span>No bookmarked pages yet.</span></li>';
      }
      return startIdx === 0
        ? '<li class="fm-index-row fm-index-empty"><span>No matching entries.</span></li>'
        : '<li class="fm-index-row fm-index-empty"><span>End of index.</span></li>';
    }

    const totalPages = getBodyPages(vol).length;
    return slice
      .map(({ pg, idx }) => {
        const mark = isCalendar && pg.bookmarked ? '★ ' : '';
        const displayTitle = isCalendar
          ? pg.title || pg.label || `Page ${idx + 1}`
          : String(pg.chapterTitle || '').trim();

        if (!isCalendar && runtime.editingChapterPageIdx === idx) {
          return `
            <li class="fm-index-row fm-index-row--editing">
              <form class="fm-chapter-inline-form" data-chapter-edit-form="${idx}" novalidate autocomplete="off">
                <input
                  type="number"
                  class="fm-chapter-page-input"
                  data-edit-ch-page
                  min="1"
                  max="${totalPages}"
                  value="${idx + 1}"
                  aria-label="Chapter page number"
                  autocomplete="off"
                  spellcheck="false"
                />
                <input
                  type="text"
                  class="fm-chapter-title-input"
                  data-edit-ch-title
                  value="${esc(displayTitle)}"
                  aria-label="Chapter title"
                  autocomplete="off"
                  spellcheck="false"
                />
                <button type="submit" class="fm-pill fm-chapter-save-btn">Save</button>
                <button type="button" class="fm-pill fm-chapter-cancel-btn" data-cancel-ch-edit>Cancel</button>
              </form>
            </li>
          `;
        }

        const chapterBtnsHtml = !isCalendar
          ? `<span class="fm-ch-menu-wrap">
               <button
                 type="button"
                 class="fm-ch-menu-btn"
                 data-ch-menu-toggle="${idx}"
                 aria-haspopup="menu"
                 aria-expanded="false"
                 aria-label="Chapter options"
               >&#8942;</button>
               <div class="fm-ch-menu-popover" role="menu" hidden>
                 <button type="button" class="fm-ch-menu-item" role="menuitem" data-edit-chapter="${idx}">Edit</button>
                 <button type="button" class="fm-ch-menu-item fm-ch-menu-item--danger" role="menuitem" data-remove-chapter="${idx}">Delete</button>
               </div>
             </span>`
          : '';
        return `
          <li class="fm-index-row" data-jump-page="${idx}">
            <span class="fm-index-row-title">${mark}${esc(displayTitle)}</span>
            <span class="fm-index-row-meta">
              <span class="fm-index-row-page">${idx + 1}</span>
              ${chapterBtnsHtml}
            </span>
          </li>
        `;
      })
      .join('');
  }

  function jumpToBodyPageNumber(vol, pageNumber) {
    const bodyPages = getBodyPages(vol);
    if (!bodyPages.length) return;
    const clamped = Math.max(1, Math.min(pageNumber, bodyPages.length));
    runtime.spreadIndex = getSpreadForBodyPage(vol, clamped - 1);
    recordNavigation(vol);
    queueSave();
    animateFlip('forward');
    renderSpread();
  }

  function closeAllMonthPopovers(exceptCell = null) {
    document.querySelectorAll('.fm-month-cell.is-open').forEach((cell) => {
      if (cell === exceptCell) return;
      cell.classList.remove('is-open');
      const btn = cell.querySelector('.fm-month-tile');
      const pop = cell.querySelector('.fm-cal-popover');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      if (pop) pop.hidden = true;
    });
  }

  function closeAllChapterMenus(exceptWrap = null) {
    document.querySelectorAll('.fm-ch-menu-wrap.is-open').forEach((wrap) => {
      if (wrap === exceptWrap) return;
      wrap.classList.remove('is-open', 'is-dropup');
      const btn = wrap.querySelector('[data-ch-menu-toggle]');
      const pop = wrap.querySelector('.fm-ch-menu-popover');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      if (pop) pop.hidden = true;
    });
  }

  function hasCalendarPageContent(pg) {
    if (!pg) return false;
    return Boolean(
      (pg.body && pg.body.trim()) ||
        (pg.title && pg.title.trim() && pg.title !== pg.label) ||
        (pg.photos && pg.photos.length > 0) ||
        pg.sketchDataUrl
    );
  }

  function buildMonthPopoverHtml(yearNum, monthIdx, pageByDate) {
    const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();
    const firstWeekday = new Date(yearNum, monthIdx, 1).getDay();
    const monthStr = String(monthIdx + 1).padStart(2, '0');
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
      .map((d) => `<span class="fm-cal-weekday">${d}</span>`)
      .join('');
    const spacers = Array.from({ length: firstWeekday }, () => '<span class="fm-cal-spacer"></span>').join('');
    const daysHtml = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const dateIso = `${yearNum}-${monthStr}-${String(dayNum).padStart(2, '0')}`;
      const pg = pageByDate.get(dateIso);
      const hasEntry = hasCalendarPageContent(pg);
      const isBm = Boolean(pg && pg.bookmarked);
      const cls = ['fm-cal-day', hasEntry ? 'has-entry' : '', isBm ? 'is-bookmarked' : '']
        .filter(Boolean)
        .join(' ');
      const titleTip = pg && pg.title ? `${dateIso} · ${pg.title}` : dateIso;
      return `<button type="button" class="${cls}" data-pick-date="${dateIso}" aria-label="${esc(titleTip)}">${dayNum}</button>`;
    }).join('');

    return `
      <div class="fm-cal-head">
        <span class="fm-cal-title">${MONTH_FULL_NAMES[monthIdx]} ${yearNum}</span>
      </div>
      <div class="fm-cal-weekdays">${weekdays}</div>
      <div class="fm-cal-days">${spacers}${daysHtml}</div>
    `;
  }

  function renderFrontMatter(vol, fmSpreadIdx = 0) {
    clearLeafCleanups();
    syncFrontMatterMetadata(vol);

    const isCalendar = getVolumeMode(vol) === 'calendar';
    const yearNum = vol.year || parseInt(vol.title, 10) || 2027;
    const bodyPages = getBodyPages(vol);
    const style = getVolumeStyle(vol);

    const bindIndexActions = (listEl) => {
      if (!listEl) return;
      listEl.addEventListener('click', (e) => {
        const menuToggle = e.target.closest('[data-ch-menu-toggle]');
        if (menuToggle) {
          e.stopPropagation();
          const wrap = menuToggle.closest('.fm-ch-menu-wrap');
          const pop = wrap && wrap.querySelector('.fm-ch-menu-popover');
          if (!wrap || !pop) return;
          const willOpen = !wrap.classList.contains('is-open');
          closeAllChapterMenus(willOpen ? wrap : null);
          wrap.classList.toggle('is-open', willOpen);
          menuToggle.setAttribute('aria-expanded', String(willOpen));
          pop.hidden = !willOpen;
          if (willOpen) {
            const btnRect = menuToggle.getBoundingClientRect();
            const container = wrap.closest('.leaf') || wrap.closest('.fm-index-list');
            const containerBottom = container ? container.getBoundingClientRect().bottom : window.innerHeight;
            wrap.classList.toggle('is-dropup', btnRect.bottom + 84 > containerBottom);
          } else {
            wrap.classList.remove('is-dropup');
          }
          return;
        }
        const editBtn = e.target.closest('[data-edit-chapter]');
        if (editBtn) {
          e.stopPropagation();
          closeAllChapterMenus();
          runtime.editingChapterPageIdx = Number(editBtn.dataset.editChapter);
          renderSpread();
          const targetLeaf = listEl.closest('.leaf') || ui.rightLeaf;
          const titleInp = targetLeaf && targetLeaf.querySelector('[data-edit-ch-title]');
          if (titleInp) {
            titleInp.focus();
            titleInp.select();
          }
          return;
        }
        const cancelBtn = e.target.closest('[data-cancel-ch-edit]');
        if (cancelBtn) {
          e.stopPropagation();
          runtime.editingChapterPageIdx = null;
          renderSpread();
          return;
        }
        const delBtn = e.target.closest('[data-remove-chapter]');
        if (delBtn) {
          e.stopPropagation();
          closeAllChapterMenus();
          const pageIdx = Number(delBtn.dataset.removeChapter);
          const targetPage = bodyPages[pageIdx];
          if (targetPage) {
            targetPage.isChapterStart = false;
            targetPage.chapterTitle = '';
            if (runtime.editingChapterPageIdx === pageIdx) {
              runtime.editingChapterPageIdx = null;
            }
            syncFrontMatterMetadata(vol);
            touchPage(vol, targetPage);
            queueSave();
            renderSpread();
          }
          return;
        }
        if (e.target.closest('.fm-index-row--editing, .fm-ch-menu-wrap')) return;
        const item = e.target.closest('[data-jump-page]');
        if (!item) return;
        const pageIdx = Number(item.dataset.jumpPage);
        runtime.editingChapterPageIdx = null;
        runtime.spreadIndex = getSpreadForBodyPage(vol, pageIdx);
        recordNavigation(vol);
        queueSave();
        animateFlip('forward');
        renderSpread();
      });

      listEl.addEventListener('submit', (e) => {
        const form = e.target.closest('[data-chapter-edit-form]');
        if (!form) return;
        e.preventDefault();
        const oldIdx = Number(form.dataset.chapterEditForm);
        const pageInput = form.querySelector('[data-edit-ch-page]');
        const titleInput = form.querySelector('[data-edit-ch-title]');
        const nextPageNum = parseInt(pageInput && pageInput.value, 10);
        const nextTitle = (titleInput && titleInput.value.trim()) || '';
        if (!Number.isInteger(nextPageNum) || nextPageNum < 1 || nextPageNum > bodyPages.length) {
          showToast(`Enter a page between 1 and ${bodyPages.length}.`);
          return;
        }
        if (!nextTitle) {
          showToast('Enter a chapter title.');
          return;
        }
        const nextIdx = nextPageNum - 1;
        const oldPage = bodyPages[oldIdx];
        const nextPage = bodyPages[nextIdx];
        if (!nextPage) return;

        if (oldPage && nextIdx !== oldIdx) {
          oldPage.isChapterStart = false;
          oldPage.chapterTitle = '';
          touchPage(vol, oldPage);
        }
        nextPage.isChapterStart = true;
        nextPage.chapterTitle = nextTitle;
        touchPage(vol, nextPage);

        runtime.editingChapterPageIdx = null;
        syncFrontMatterMetadata(vol);
        queueSave();
        renderSpread();
        showToast(`Updated "${nextTitle}" on Page ${nextPageNum}.`);
      });

      listEl.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && e.target.closest('[data-chapter-edit-form]')) {
          e.stopPropagation();
          runtime.editingChapterPageIdx = null;
          renderSpread();
        }
      });
    };

    if (fmSpreadIdx === 0) {
      const pageByDate = new Map();
      const monthsWithEntries = new Set();
      if (isCalendar) {
        bodyPages.forEach((pg) => {
          if (!pg.dateStr) return;
          pageByDate.set(pg.dateStr, pg);
          if (pg.bookmarked || hasCalendarPageContent(pg)) {
            monthsWithEntries.add(pg.dateStr.slice(5, 7));
          }
        });
      }

      const monthGridHtml = isCalendar
        ? `
          <div class="fm-month-grid-wrap" id="fmMonthGridWrap">
            <div class="fm-month-grid">
              ${MONTH_SHORT_NAMES.map((mName, mIdx) => {
                const col = mIdx % 6;
                const alignCls =
                  col <= 1
                    ? 'fm-cal-align-left'
                    : col <= 3
                      ? 'fm-cal-align-center'
                      : 'fm-cal-align-right';
                const mCode = String(mIdx + 1).padStart(2, '0');
                const dotHtml = monthsWithEntries.has(mCode)
                  ? '<span class="fm-month-dot" aria-hidden="true"></span>'
                  : '';
                return `
                  <div class="fm-month-cell ${alignCls}" data-month-cell="${mIdx}">
                    <button
                      type="button"
                      class="fm-month-tile"
                      data-month-btn="${mIdx}"
                      aria-expanded="false"
                      aria-haspopup="dialog"
                    >
                      <span>${mName}</span>
                      ${dotHtml}
                    </button>
                    <div class="fm-cal-popover" role="dialog" aria-label="${MONTH_FULL_NAMES[mIdx]} ${yearNum}" hidden></div>
                  </div>`;
              }).join('')}
            </div>
          </div>`
        : '';

      const bookControlsHtml = !isCalendar
        ? `
          <div class="fm-section-partition">
            <p class="fm-style-heading">Navigation &amp; Chapters</p>
            <div class="fm-book-controls-row">
              <form class="fm-jump-inputs" id="fmPageJumpForm" novalidate autocomplete="off">
                <input
                  type="number"
                  id="fmPageJumpInput"
                  class="fm-page-input"
                  min="1"
                  max="${bodyPages.length}"
                  placeholder="1–${bodyPages.length}"
                  aria-label="Page number"
                  autocomplete="off"
                  spellcheck="false"
                />
                <button type="submit" class="mini-chip fm-chip-btn fm-jump-go" id="fmPageJumpGo">Go</button>
              </form>
              <span class="fm-controls-sep" aria-hidden="true"></span>
              <form class="fm-chapter-form" id="fmAddChapterForm" novalidate autocomplete="off">
                <input
                  type="number"
                  id="fmChapterPageInput"
                  class="fm-chapter-page-input"
                  min="1"
                  max="${bodyPages.length}"
                  placeholder="Pg"
                  aria-label="Chapter page number"
                  autocomplete="off"
                  spellcheck="false"
                />
                <input
                  type="text"
                  id="fmChapterTitleInput"
                  class="fm-chapter-title-input"
                  placeholder="Chapter title..."
                  aria-label="Chapter title"
                  autocomplete="off"
                  spellcheck="false"
                />
                <button type="submit" class="mini-chip fm-chip-btn fm-chapter-add-btn" id="fmAddChapterBtn">+ Chapter</button>
              </form>
            </div>
          </div>`
        : '';

      const calendarSectionHtml = isCalendar
        ? `
          <div class="fm-section-partition">
            <p class="fm-style-heading">Calendar</p>
            ${monthGridHtml}
          </div>`
        : '';

      const paperSelectHtml = renderBookSelect('fmStylePaper', PAPER_OPTIONS, style.paperColor, 'Paper Stock');
      const rulingSelectHtml = renderBookSelect(
        'fmStyleRuling',
        RULING_OPTIONS,
        style.isRuled ? 'ruled' : 'plain',
        'Ruling Lines'
      );
      const fontSelectHtml = renderBookSelect('fmStyleFont', FONT_OPTIONS, style.fontFamily, 'Font Family');
      const shelfSizeSelectHtml = renderBookSelect(
        'fmStyleShelfSize',
        SHELF_SIZE_OPTIONS,
        normalizeShelfSize(vol.shelfSize),
        'Shelf Size'
      );
      const shelfPlacementSelectHtml = renderBookSelect(
        'fmStyleShelfPlacement',
        SHELF_PLACEMENT_OPTIONS,
        getVolumeShelfPlacementValue(vol),
        'Shelf / Position'
      );

      const inkSwatchesHtml = INK_OPTIONS.map(
        (opt) => `
          <button
            type="button"
            class="ink-swatch ${opt.value === style.inkColor ? 'is-active' : ''}"
            data-book-ink="${opt.value}"
            style="--ink:${opt.value}"
            aria-label="${esc(opt.label)}"
          ></button>`
      ).join('');

      ui.leftLeaf.innerHTML = `
        <div class="leaf-pad">
          <div class="fm-bookplate">
            <div class="fm-bookplate-top">
              <div class="fm-bookplate-head">
                <span class="app-logo app-logo--bookplate" aria-hidden="true">
                  <svg class="quill-ink-icon" viewBox="0 0 36 32" fill="none"><use href="#everyday-quill-logo"/></svg>
                </span>
                <span class="fm-bookplate-brand">Everyday</span>
                <span class="fm-bookplate-kicker">Ex Libris</span>
              </div>
              <div class="fm-cover-img ${vol.coverImage ? 'has-cover' : ''}" id="fmCoverBanner">
                ${renderCoverMediaMarkup(vol, vol.title)}
                <div class="fm-cover-text">
                  <span class="fm-cover-title">${esc(vol.title)}</span>
                  ${vol.subtitle ? `<span class="fm-cover-sub">${esc(vol.subtitle)}</span>` : ''}
                </div>
                <button type="button" class="fm-edit-cover-btn" id="btnEditCover">Edit Cover</button>
              </div>
            </div>

            <div class="fm-bookplate-bottom">
              ${calendarSectionHtml}
              ${bookControlsHtml}
              <div class="fm-book-style">
              <p class="fm-style-heading">Book Style</p>
              <div class="fm-style-grid">
                <div class="fm-style-field">
                  <span class="fm-style-label">Paper Stock</span>
                  ${paperSelectHtml}
                </div>
                <div class="fm-style-field">
                  <span class="fm-style-label">Ruling Lines</span>
                  <div class="fm-style-ruling-row">
                    ${rulingSelectHtml}
                    <input
                      type="color"
                      id="fmStyleRuleColor"
                      class="fm-style-rule-color"
                      value="${esc(style.ruleColor)}"
                      ${style.isRuled ? '' : 'disabled'}
                      aria-label="Ruling line color"
                    />
                  </div>
                </div>
                <div class="fm-style-field">
                  <span class="fm-style-label">Font Family</span>
                  ${fontSelectHtml}
                </div>
                <div class="fm-style-field">
                  <label for="fmStyleFontSize">
                    <span>Font Size</span>
                    <strong id="fmStyleFontSizeReadout">${style.fontSize}px</strong>
                  </label>
                  <input
                    type="range"
                    id="fmStyleFontSize"
                    class="fm-style-range"
                    min="16"
                    max="30"
                    value="${style.fontSize}"
                  />
                </div>
                <div class="fm-style-field">
                  <span class="fm-style-label">Shelf Size</span>
                  ${shelfSizeSelectHtml}
                </div>
                <div class="fm-style-field">
                  <span class="fm-style-label">Ink Swatch</span>
                  <div class="fm-style-ink-row" id="fmStyleInkRow">
                    ${inkSwatchesHtml}
                  </div>
                </div>
                <div class="fm-style-field fm-style-field--wide">
                  <span class="fm-style-label">Shelf / Position</span>
                  ${shelfPlacementSelectHtml}
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      `;

      const fmCoverBannerEl = ui.leftLeaf.querySelector('#fmCoverBanner');
      if (fmCoverBannerEl) {
        applyVolumeCoverTheme(fmCoverBannerEl, vol);
      }
      const editCoverBtnEl = ui.leftLeaf.querySelector('#btnEditCover');
      if (editCoverBtnEl) {
        editCoverBtnEl.addEventListener('click', () => openCoverEditorModal(vol.id));
      }

      const monthGridWrapEl = ui.leftLeaf.querySelector('#fmMonthGridWrap');
      if (monthGridWrapEl) {
        monthGridWrapEl.addEventListener('click', (e) => {
          const dayBtn = e.target.closest('[data-pick-date]');
          if (dayBtn) {
            e.stopPropagation();
            const dateIso = dayBtn.dataset.pickDate;
            closeAllMonthPopovers();
            openDailyDate(vol, dateIso);
            return;
          }

          const monthBtn = e.target.closest('[data-month-btn]');
          if (!monthBtn) return;
          e.stopPropagation();
          const cell = monthBtn.closest('.fm-month-cell');
          const pop = cell && cell.querySelector('.fm-cal-popover');
          if (!cell || !pop) return;

          const willOpen = !cell.classList.contains('is-open');
          closeAllMonthPopovers(cell);
          if (willOpen) {
            const mIdx = Number(monthBtn.dataset.monthBtn);
            if (!pop.dataset.built) {
              pop.innerHTML = buildMonthPopoverHtml(yearNum, mIdx, pageByDate);
              pop.dataset.built = '1';
            }
            cell.classList.add('is-open');
            monthBtn.setAttribute('aria-expanded', 'true');
            pop.hidden = false;
          } else {
            cell.classList.remove('is-open');
            monthBtn.setAttribute('aria-expanded', 'false');
            pop.hidden = true;
          }
        });
      }

      const jumpForm = ui.leftLeaf.querySelector('#fmPageJumpForm');
      const jumpInput = ui.leftLeaf.querySelector('#fmPageJumpInput');
      if (jumpForm && jumpInput) {
        jumpForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const num = parseInt(jumpInput.value, 10);
          if (!Number.isInteger(num) || num < 1 || num > bodyPages.length) {
            showToast(`Enter a page between 1 and ${bodyPages.length}.`);
            return;
          }
          jumpToBodyPageNumber(vol, num);
        });
      }

      const stylePaperEl = ui.leftLeaf.querySelector('#fmStylePaper');
      const styleRulingEl = ui.leftLeaf.querySelector('#fmStyleRuling');
      const styleRuleColorEl = ui.leftLeaf.querySelector('#fmStyleRuleColor');
      const styleFontEl = ui.leftLeaf.querySelector('#fmStyleFont');
      const styleSizeEl = ui.leftLeaf.querySelector('#fmStyleFontSize');
      const styleSizeReadoutEl = ui.leftLeaf.querySelector('#fmStyleFontSizeReadout');
      const styleShelfSizeEl = ui.leftLeaf.querySelector('#fmStyleShelfSize');
      const styleShelfPlacementEl = ui.leftLeaf.querySelector('#fmStyleShelfPlacement');
      const styleInkRowEl = ui.leftLeaf.querySelector('#fmStyleInkRow');

      bindBookSelect(stylePaperEl, (val) => {
        vol.paperColor = val;
        const paperCls = `paper-${vol.paperColor}`;
        ui.leftLeaf.className = `leaf leaf--left ${paperCls}`;
        ui.rightLeaf.className = `leaf leaf--right ${paperCls}`;
        queueSave();
      });

      bindBookSelect(styleRulingEl, (val) => {
        vol.isRuled = val === 'ruled';
        if (styleRuleColorEl) styleRuleColorEl.disabled = !vol.isRuled;
        queueSave();
      });

      if (styleRuleColorEl) {
        styleRuleColorEl.addEventListener('input', (e) => {
          vol.ruleColor = e.target.value;
          queueSave();
        });
      }

      bindBookSelect(styleFontEl, (val) => {
        vol.fontFamily = val;
        syncPenStyles();
        queueSave();
      });

      bindBookSelect(styleShelfSizeEl, (val) => {
        vol.shelfSize = normalizeShelfSize(val);
        vol.shelfSizeExplicit = true;
        queueSave();
        renderLibrary();
      });

      bindBookSelect(styleShelfPlacementEl, (val) => {
        moveVolumeByPlacement(vol.id, val);
        if (styleShelfPlacementEl) {
          setBookSelectValue(styleShelfPlacementEl, getVolumeShelfPlacementValue(vol));
        }
      });

      if (styleSizeEl) {
        styleSizeEl.addEventListener('input', (e) => {
          vol.fontSize = Number(e.target.value);
          if (styleSizeReadoutEl) styleSizeReadoutEl.textContent = `${vol.fontSize}px`;
          syncPenStyles();
          queueSave();
        });
      }

      if (styleInkRowEl) {
        styleInkRowEl.addEventListener('click', (e) => {
          const swatch = e.target.closest('[data-book-ink]');
          if (!swatch) return;
          vol.inkColor = swatch.dataset.bookInk;
          syncPenStyles();
          queueSave();
        });
      }

      const currentQuery = getVolumeSearchQuery(vol.id);
      const hasSearch = Boolean(currentQuery.trim());
      runtime.tocBookmarksOnly = isCalendar && !hasSearch;

      const buildRightListHtml = (query) => {
        if (String(query || '').trim()) {
          return buildSearchResultRows(vol, query);
        }
        if (isCalendar) {
          const bmEntries = getCalendarIndexEntries(vol, '', true);
          if (!bmEntries.length) {
            return '<li class="fm-index-row fm-index-empty"><span>No bookmarked pages yet.</span></li>';
          }
          return bmEntries
            .slice(0, 200)
            .map(({ pg, idx }) => {
              const titleText = pg.title || pg.label || pg.dateStr || `Page ${idx + 1}`;
              return `
                <li class="fm-index-row" data-jump-page="${idx}">
                  <span class="fm-index-row-title">&#9733; ${esc(titleText)}</span>
                  <span class="fm-index-row-meta">
                    <span class="fm-index-row-page">${idx + 1}</span>
                  </span>
                </li>
              `;
            })
            .join('');
        }
        return buildFrontMatterRows(vol, 0, INDEX_ROWS_PER_PAGE);
      };

      const getTocHeadingText = (query) => {
        if (!String(query || '').trim()) return isCalendar ? 'Bookmarks' : 'Contents';
        const count = getVolumeSearchMatches(vol, query).length;
        return `Search Results (${count})`;
      };

      ui.rightLeaf.innerHTML = `
        <div class="leaf-pad">
          <div class="fm-toc-header">
            <h2 class="fm-toc-title" id="fmTocTitle">${getTocHeadingText(currentQuery)}</h2>
            <div class="fm-search-wrap">
              <input
                type="text"
                class="fm-search fm-header-search"
                id="fmSearch"
                placeholder="${isCalendar ? 'Search in diary...' : 'Search in book...'}"
                value="${esc(currentQuery)}"
                aria-label="${isCalendar ? 'Search in diary' : 'Search in book'}"
                autocomplete="off"
                spellcheck="false"
              />
              <button
                type="button"
                class="fm-search-clear"
                id="fmSearchClear"
                aria-label="Clear search"
                ${currentQuery ? '' : 'hidden'}
              >&times;</button>
            </div>
          </div>
          <ul class="fm-index-list">
            ${buildRightListHtml(currentQuery)}
          </ul>
        </div>
      `;

      const indexListEl = ui.rightLeaf.querySelector('.fm-index-list');
      const tocTitleEl = ui.rightLeaf.querySelector('#fmTocTitle');
      const searchEl = ui.rightLeaf.querySelector('#fmSearch');
      const searchClearEl = ui.rightLeaf.querySelector('#fmSearchClear');

      const syncSearchView = () => {
        const q = getVolumeSearchQuery(vol.id);
        if (tocTitleEl) tocTitleEl.textContent = getTocHeadingText(q);
        if (searchClearEl) searchClearEl.hidden = !q;
        runtime.tocBookmarksOnly = isCalendar && !q.trim();
        indexListEl.hidden = false;
        indexListEl.innerHTML = buildRightListHtml(q);
      };

      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          setVolumeSearchQuery(vol.id, e.target.value);
          syncSearchView();
        });
      }

      if (searchClearEl && searchEl) {
        searchClearEl.addEventListener('click', () => {
          searchEl.value = '';
          setVolumeSearchQuery(vol.id, '');
          syncSearchView();
          searchEl.focus();
        });
      }

      const chapterFormEl = ui.leftLeaf.querySelector('#fmAddChapterForm');
      const chapterPageEl = ui.leftLeaf.querySelector('#fmChapterPageInput');
      const chapterTitleEl = ui.leftLeaf.querySelector('#fmChapterTitleInput');
      if (chapterFormEl && chapterPageEl && chapterTitleEl) {
        chapterFormEl.addEventListener('submit', (e) => {
          e.preventDefault();
          const pageNum = parseInt(chapterPageEl.value, 10);
          const chTitle = chapterTitleEl.value.trim();
          if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > bodyPages.length) {
            showToast(`Enter a page between 1 and ${bodyPages.length}.`);
            chapterPageEl.focus();
            return;
          }
          if (!chTitle) {
            showToast('Enter a chapter title.');
            chapterTitleEl.focus();
            return;
          }
          const targetPage = bodyPages[pageNum - 1];
          targetPage.isChapterStart = true;
          targetPage.chapterTitle = chTitle;
          syncFrontMatterMetadata(vol);
          touchPage(vol, targetPage);
          queueSave();
          renderSpread();
          showToast(`Added "${chTitle}" on Page ${pageNum}.`);
        });
      }

      bindIndexActions(indexListEl);
      return;
    }

    // Overflow Front-Matter Index Spread
    const leftOffset = INDEX_ROWS_PER_PAGE + (fmSpreadIdx - 1) * INDEX_ROWS_PER_PAGE * 2;
    const rightOffset = leftOffset + INDEX_ROWS_PER_PAGE;

    const renderOverflowLeaf = (leafEl, offset) => {
      leafEl.innerHTML = `
        <div class="leaf-pad">
          <div class="fm-toc-header">
            <h2 class="fm-toc-title">${isCalendar ? 'Bookmarks (cont.)' : 'Contents (cont.)'}</h2>
          </div>
          <ul class="fm-index-list">
            ${buildFrontMatterRows(vol, offset, INDEX_ROWS_PER_PAGE)}
          </ul>
        </div>
      `;
      bindIndexActions(leafEl.querySelector('.fm-index-list'));
    };

    renderOverflowLeaf(ui.leftLeaf, leftOffset);
    renderOverflowLeaf(ui.rightLeaf, rightOffset);
  }

  function openDailyDate(vol, dateIso) {
    const bodyPages = getBodyPages(vol);
    let idx = bodyPages.findIndex((p) => p.dateStr === dateIso);
    if (idx === -1) {
      const yearNum = vol.year || parseInt(vol.title, 10) || 2027;
      if (!String(dateIso).startsWith(`${yearNum}-`)) {
        showToast(`Choose a date inside ${yearNum}.`);
        return;
      }
      vol.pages.push({
        id: `${vol.id}-${dateIso}`,
        dateStr: dateIso,
        label: formatFullDateFast(dateIso),
        title: '',
        body: '',
        photos: [],
        sketchDataUrl: '',
        bookmarked: false,
        updatedAt: new Date().toISOString()
      });
      vol.pages.sort((a, b) => (a.dateStr || '').localeCompare(b.dateStr || ''));
      idx = getBodyPages(vol).findIndex((p) => p.dateStr === dateIso);
    }
    runtime.spreadIndex = getSpreadForBodyPage(vol, idx);
    recordNavigation(vol);
    queueSave();
    animateFlip('forward');
    renderSpread();
  }

  function renderFacingLeaf(leafEl, vol, page, pageIndex) {
    const prevCleanup = runtime.leafCleanups.get(leafEl);
    if (typeof prevCleanup === 'function') {
      prevCleanup();
      runtime.leafCleanups.delete(leafEl);
    }

    if (!page) {
      const isBookMode = getVolumeMode(vol) === 'book';
      leafEl.innerHTML = isBookMode
        ? `
        <div class="leaf-pad" style="justify-content:center;align-items:center;opacity:0.75;">
          <p style="font-family:var(--font-display);font-style:italic;font-size:1.2rem;margin-bottom:10px;">Unwritten Sheet</p>
          <button type="button" class="fm-pill" data-add-blank-page>+ Add Page</button>
        </div>
      `
        : `
        <div class="leaf-pad" style="justify-content:center;align-items:center;opacity:0.65;">
          <p style="font-family:var(--font-display);font-style:italic;font-size:1.2rem;">End of ${esc(vol.title)}</p>
        </div>
      `;
      const addBtn = leafEl.querySelector('[data-add-blank-page]');
      if (addBtn) addBtn.addEventListener('click', () => appendPage(vol));
      return;
    }

    const isCalendar = getVolumeMode(vol) === 'calendar';
    const stampText = isCalendar
      ? (page.label || (page.dateStr ? formatFullDateFast(page.dateStr) : `Page ${pageIndex + 1}`))
      : (page.isChapterStart && page.chapterTitle ? String(page.chapterTitle).trim() : '');
    const headingValue =
      isCalendar && page.title && page.title === stampText ? '' : page.title || '';
    page.photos = normalizePagePhotos(page.photos);
    const photos = page.photos;
    const selPhoto = runtime.selectedPhoto;
    const hasSelectedOnPage = Boolean(
      selPhoto &&
        selPhoto.volId === vol.id &&
        selPhoto.pageId === page.id &&
        photos.some((p) => p.id === selPhoto.photoId)
    );
    const drawingHere = runtime.activeSketchPageId === page.id;
    const photosMarkup = photos
      .map(
        (ph, idx) => {
          const isSel = hasSelectedOnPage && selPhoto.photoId === ph.id;
          return `
        <figure
          class="polaroid-card ${isSel ? 'is-selected' : ''}"
          data-photo-idx="${idx}"
          data-photo-id="${esc(ph.id)}"
          style="left:${ph.x}%;top:${ph.y}%;width:${ph.size || PHOTO_DEFAULT_SIZE}px;--photo-tilt:${ph.tilt || 0}deg;"
        >
          <img src="${ph.dataUrl}" alt="${esc(ph.caption || 'Attached photo')}" draggable="false" />
          <textarea
            rows="1"
            class="polaroid-caption"
            data-cap-idx="${idx}"
            placeholder="Caption..."
            aria-label="Photo caption"
          >${esc(ph.caption || '')}</textarea>
          <button type="button" class="polaroid-resize" data-resize-photo="${idx}" aria-label="Resize photo"></button>
        </figure>
      `;
        }
      )
      .join('');

    leafEl.innerHTML = `
      <div class="leaf-pad">
        <div class="page-top-meta">
          <span class="page-stamp">${esc(stampText)}</span>
          <div class="page-actions-inline">
            <button type="button" class="mini-chip" data-attach-photo>+ Photo</button>
            <button type="button" class="mini-chip ${drawingHere ? 'is-on' : ''}" data-brush-mode aria-pressed="${drawingHere}">
              ${drawingHere ? 'Finish Brush' : 'Brush Ink'}
            </button>
            ${page.sketchDataUrl ? '<button type="button" class="mini-chip" data-clear-brush>Clear Ink</button>' : ''}
            <span class="page-photo-ctx" data-photo-ctx data-page-id="${esc(page.id)}" ${hasSelectedOnPage ? '' : 'hidden'}>
              <button type="button" class="mini-chip" data-photo-replace>Replace</button>
              <button type="button" class="mini-chip" data-photo-tilt>Tilt</button>
              <button type="button" class="mini-chip mini-chip--danger" data-photo-remove>Remove</button>
            </span>
            ${
              isCalendar
                ? `<button
                    type="button"
                    class="mini-chip ${page.bookmarked ? 'is-on' : ''}"
                    data-bm-page
                    aria-pressed="${Boolean(page.bookmarked)}"
                  >
                    ${page.bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
                  </button>`
                : ''
            }
          </div>
        </div>

        <input
          type="text"
          class="page-heading-input"
          data-edit-title
          aria-label="Page heading"
          value="${esc(headingValue)}"
        />

        <div class="sheet-body-wrap">
          <textarea
            class="sheet-editor ${vol.isRuled ? 'is-ruled' : ''}"
            data-edit-body
            style="--custom-rule:${esc(vol.ruleColor || '#DDD2BC')}"
            aria-label="Page body"
          >${esc(page.body)}</textarea>
          <div class="page-photos-layer" data-photos-layer data-page-id="${esc(page.id)}">${photosMarkup}</div>
          <canvas class="ink-canvas ${drawingHere ? 'is-drawing' : ''}" data-ink-canvas></canvas>
        </div>

        <div class="page-foot-meta">
          <span data-wc>${countWords(page.body)} words</span>
          <span>Page ${pageIndex + 1}</span>
        </div>
      </div>
    `;

    const titleEl = leafEl.querySelector('[data-edit-title]');
    const bodyEl = leafEl.querySelector('[data-edit-body]');
    const wcEl = leafEl.querySelector('[data-wc]');

    titleEl.addEventListener('input', (e) => {
      page.title = e.target.value;
      touchPage(vol, page);
      queueSave();
    });

    bodyEl.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      const atEnd =
        bodyEl.selectionStart === bodyEl.value.length &&
        bodyEl.selectionEnd === bodyEl.value.length;

      // PageDown at the end of a page -> move focus to the next page's editor cleanly.
      if (e.key === 'PageDown' && !e.ctrlKey && !e.altKey && !e.shiftKey && atEnd) {
        const bodyPages = getBodyPages(vol);
        if (pageIndex + 1 < bodyPages.length) {
          e.preventDefault();
          focusBodyPage(vol, pageIndex + 1, 0);
        }
      }
    });

    bodyEl.addEventListener('input', (e) => {
      const prevBody = page.body;
      const rawText = e.target.value;
      const inputType = e.inputType || '';
      const rawSelStart =
        typeof bodyEl.selectionStart === 'number' ? bodyEl.selectionStart : rawText.length;
      const isDeletion =
        inputType.startsWith('delete') || rawText.length < prevBody.length;
      const isOverflowing = bodyEl.scrollHeight > bodyEl.clientHeight + 1;

      if (!e.isComposing && !isDeletion && isOverflowing) {
        bodyEl.value = prevBody;
        bodyEl.scrollTop = 0;
        wcEl.textContent = `${countWords(prevBody)} words`;

        if (
          (inputType === 'insertLineBreak' || inputType === 'insertParagraph') &&
          rawSelStart === rawText.length
        ) {
          const targetInfo = ensureNextBodyPage(vol, pageIndex);
          if (targetInfo) {
            queueSave();
            focusBodyPage(vol, targetInfo.index, 0);
            return;
          }
        }

        showPageFullToast();
        return;
      }

      bodyEl.scrollTop = 0;
      page.body = rawText;
      wcEl.textContent = `${countWords(page.body)} words`;
      touchPage(vol, page);
      queueSave();
    });

    bodyEl.scrollTop = 0;

    [titleEl, bodyEl].forEach((inputEl) => {
      inputEl.addEventListener('blur', () => {
        if (runtime.pendingRemoteRender) {
          runtime.pendingRemoteRender = false;
          syncPenStyles();
          switchView();
        }
      });
    });

    const bmPageBtn = leafEl.querySelector('[data-bm-page]');
    if (bmPageBtn) {
      bmPageBtn.addEventListener('click', () => {
        page.bookmarked = !page.bookmarked;
        touchPage(vol, page);
        queueSave();
        renderSpread();
      });
    }

    leafEl.querySelector('[data-attach-photo]').addEventListener('click', () => {
      runtime.pendingReplacePhoto = null;
      runtime.pendingPhotoPageId = page.id;
      ui.pagePhotoInput.multiple = true;
      ui.pagePhotoInput.click();
    });

    const replacePhotoBtn = leafEl.querySelector('[data-photo-replace]');
    if (replacePhotoBtn) {
      replacePhotoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sel = runtime.selectedPhoto;
        if (!sel || sel.volId !== vol.id || sel.pageId !== page.id) return;
        runtime.pendingPhotoPageId = null;
        runtime.pendingReplacePhoto = { ...sel };
        ui.pagePhotoInput.multiple = false;
        ui.pagePhotoInput.click();
      });
    }

    const tiltPhotoBtn = leafEl.querySelector('[data-photo-tilt]');
    if (tiltPhotoBtn) {
      tiltPhotoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sel = runtime.selectedPhoto;
        if (!sel || sel.volId !== vol.id || sel.pageId !== page.id) return;
        const target = page.photos.find((p) => p.id === sel.photoId);
        if (!target) return;
        const cur = Number(target.tilt) || 0;
        const nextTilt = cur === 0 ? -3 : cur < 0 ? 3 : 0;
        target.tilt = nextTilt;
        const cardEl = Array.from(leafEl.querySelectorAll('.polaroid-card')).find(
          (c) => c.dataset.photoId === target.id
        );
        if (cardEl) cardEl.style.setProperty('--photo-tilt', `${nextTilt}deg`);
        touchPage(vol, page);
        queueSave();
      });
    }

    const removePhotoBtn = leafEl.querySelector('[data-photo-remove]');
    if (removePhotoBtn) {
      removePhotoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeSelectedPhoto();
      });
    }

    const autoSizeCaption = (ta) => {
      if (!ta) return;
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
    };

    leafEl.querySelectorAll('[data-cap-idx]').forEach((inp) => {
      autoSizeCaption(inp);
      inp.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const idx = Number(inp.dataset.capIdx);
        const ph = page.photos[idx];
        if (ph) selectPhoto(vol.id, page.id, ph.id);
      });
      inp.addEventListener('click', (e) => {
        e.stopPropagation();
      });
      inp.addEventListener('dblclick', (e) => {
        e.stopPropagation();
      });
      inp.addEventListener('focus', () => {
        const idx = Number(inp.dataset.capIdx);
        const ph = page.photos[idx];
        if (ph) selectPhoto(vol.id, page.id, ph.id);
      });
      inp.addEventListener('input', (e) => {
        autoSizeCaption(inp);
        const idx = Number(e.target.dataset.capIdx);
        if (page.photos[idx]) {
          page.photos[idx].caption = e.target.value;
          touchPage(vol, page);
          queueSave();
        }
      });
    });

    const photosLayerEl = leafEl.querySelector('[data-photos-layer]');
    if (photosLayerEl) {
      const clampPhotoPosition = (card, leftPx, topPx) => {
        const layerRect = photosLayerEl.getBoundingClientRect();
        const padX = 6;
        const padY = 6;
        const maxLeft = Math.max(padX, layerRect.width - card.offsetWidth - padX);
        const maxTop = Math.max(padY, layerRect.height - card.offsetHeight - padY);
        const nextLeft = Math.max(padX, Math.min(maxLeft, leftPx));
        const nextTop = Math.max(padY, Math.min(maxTop, topPx));
        return {
          xPct: Math.round(((nextLeft / Math.max(1, layerRect.width)) * 100) * 10) / 10,
          yPct: Math.round(((nextTop / Math.max(1, layerRect.height)) * 100) * 10) / 10
        };
      };

      photosLayerEl.querySelectorAll('.polaroid-card').forEach((card) => {
        const idx = Number(card.dataset.photoIdx);
        const photoObj = page.photos[idx];
        if (!photoObj) return;

        const resizeBtn = card.querySelector('[data-resize-photo]');
        if (resizeBtn) {
          let resizing = false;
          let resPid = null;
          let resStartX = 0;
          let resStartY = 0;
          let resStartSize = photoObj.size || PHOTO_DEFAULT_SIZE;
          let latestSize = resStartSize;

          resizeBtn.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            e.preventDefault();
            e.stopPropagation();
            selectPhoto(vol.id, page.id, photoObj.id);
            resizing = true;
            resPid = e.pointerId;
            resStartX = e.clientX;
            resStartY = e.clientY;
            resStartSize = card.offsetWidth || photoObj.size || PHOTO_DEFAULT_SIZE;
            latestSize = resStartSize;
            card.classList.add('is-resizing');
            try {
              resizeBtn.setPointerCapture(e.pointerId);
            } catch {
              // Ignore capture errors
            }
          });

          resizeBtn.addEventListener('pointermove', (e) => {
            if (!resizing || e.pointerId !== resPid) return;
            e.stopPropagation();
            const dx = e.clientX - resStartX;
            const dy = e.clientY - resStartY;
            const layerRect = photosLayerEl.getBoundingClientRect();
            const curLeftPx = (Number(photoObj.x) / 100) * layerRect.width;
            const curTopPx = (Number(photoObj.y) / 100) * layerRect.height;
            const maxWidthByRight = Math.max(PHOTO_MIN_SIZE, layerRect.width - curLeftPx - 6);
            const rawNext = Math.round(resStartSize + dx * 0.85 + dy * 0.45);
            const nextSize = Math.min(
              PHOTO_MAX_SIZE,
              maxWidthByRight,
              Math.max(PHOTO_MIN_SIZE, rawNext)
            );
            latestSize = nextSize;
            card.style.width = `${nextSize}px`;
            autoSizeCaption(card.querySelector('.polaroid-caption'));
            const clamped = clampPhotoPosition(card, curLeftPx, curTopPx);
            photoObj.x = clamped.xPct;
            photoObj.y = clamped.yPct;
            card.style.left = `${clamped.xPct}%`;
            card.style.top = `${clamped.yPct}%`;
          });

          const finishResize = (e) => {
            if (!resizing || e.pointerId !== resPid) return;
            e.stopPropagation();
            resizing = false;
            resPid = null;
            card.classList.remove('is-resizing');
            try {
              if (resizeBtn.hasPointerCapture(e.pointerId)) {
                resizeBtn.releasePointerCapture(e.pointerId);
              }
            } catch {
              // Ignore release errors
            }
            photoObj.size = latestSize;
            touchPage(vol, page);
            queueSave();
          };

          resizeBtn.addEventListener('pointerup', finishResize);
          resizeBtn.addEventListener('pointercancel', finishResize);
        }

        let dragging = false;
        let moved = false;
        let activePid = null;
        let startX = 0;
        let startY = 0;
        let originLeftPx = 0;
        let originTopPx = 0;
        let latestX = photoObj.x;
        let latestY = photoObj.y;

        card.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          if (e.target.closest('.polaroid-resize, .polaroid-caption')) return;
          e.preventDefault();
          selectPhoto(vol.id, page.id, photoObj.id);
          dragging = true;
          moved = false;
          activePid = e.pointerId;
          startX = e.clientX;
          startY = e.clientY;
          const layerRect = photosLayerEl.getBoundingClientRect();
          originLeftPx = (Number(photoObj.x) / 100) * layerRect.width;
          originTopPx = (Number(photoObj.y) / 100) * layerRect.height;
          latestX = photoObj.x;
          latestY = photoObj.y;
          try {
            card.setPointerCapture(e.pointerId);
          } catch {
            // Ignore pointer capture errors
          }
        });

        card.addEventListener('pointermove', (e) => {
          if (!dragging || e.pointerId !== activePid) return;
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          if (!moved && Math.hypot(dx, dy) > 4) {
            moved = true;
            card.classList.add('is-dragging');
          }
          if (!moved) return;

          const clamped = clampPhotoPosition(card, originLeftPx + dx, originTopPx + dy);
          latestX = clamped.xPct;
          latestY = clamped.yPct;
          card.style.left = `${latestX}%`;
          card.style.top = `${latestY}%`;
        });

        const finishPhotoPointer = (e) => {
          if (!dragging || e.pointerId !== activePid) return;
          dragging = false;
          activePid = null;
          card.classList.remove('is-dragging');
          try {
            if (card.hasPointerCapture(e.pointerId)) {
              card.releasePointerCapture(e.pointerId);
            }
          } catch {
            // Ignore release errors
          }
          if (moved) {
            photoObj.x = latestX;
            photoObj.y = latestY;
            touchPage(vol, page);
            queueSave();
          }
        };

        card.addEventListener('pointerup', finishPhotoPointer);
        card.addEventListener('pointercancel', finishPhotoPointer);
        card.addEventListener('dblclick', (e) => {
          if (e.target.closest('.polaroid-resize, .polaroid-caption')) return;
          e.stopPropagation();
          openPhotoLightbox(photoObj);
        });
      });
    }

    const canvas = leafEl.querySelector('[data-ink-canvas]');
    bindCanvas(canvas, vol, page, drawingHere, leafEl);

    leafEl.querySelector('[data-brush-mode]').addEventListener('click', () => {
      runtime.activeSketchPageId = drawingHere ? null : page.id;
      renderSpread();
    });

    const clearBtn = leafEl.querySelector('[data-clear-brush]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        page.sketchDataUrl = '';
        touchPage(vol, page);
        queueSave();
        renderSpread();
      });
    }
  }

  function bindCanvas(canvas, vol, page, active, leafEl) {
    const parent = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    let sketchToken = 0;

    const drawSavedSketch = () => {
      if (!page.sketchDataUrl) return;
      const token = ++sketchToken;
      const img = new Image();
      img.onload = () => {
        if (token !== sketchToken) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = page.sketchDataUrl;
    };

    const sizeCanvasAndRedraw = (forceRedraw = false) => {
      const rect = parent.getBoundingClientRect();
      const nextW = Math.max(280, Math.floor(rect.width || 480));
      const nextH = Math.max(300, Math.floor(rect.height || 300));
      if (!forceRedraw && canvas.width === nextW && canvas.height === nextH) return;
      canvas.width = nextW;
      canvas.height = nextH;
      ctx.clearRect(0, 0, nextW, nextH);
      drawSavedSketch();
    };

    const initRect = parent.getBoundingClientRect();
    canvas.width = Math.max(280, Math.floor(initRect.width || 480));
    canvas.height = Math.max(300, Math.floor(initRect.height || 300));
    drawSavedSketch();

    const controller = new AbortController();
    const { signal } = controller;

    let resizeObserver = null;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(() => sizeCanvasAndRedraw(false));
      });
      resizeObserver.observe(parent);
    }

    document.addEventListener(
      'fullscreenchange',
      () => {
        requestAnimationFrame(() => sizeCanvasAndRedraw(true));
      },
      { signal }
    );

    if (active) {
      let isDown = false;
      let activePointerId = null;

      const point = (ev) => {
        const b = canvas.getBoundingClientRect();
        return {
          x: ((ev.clientX - b.left) / (b.width || 1)) * canvas.width,
          y: ((ev.clientY - b.top) / (b.height || 1)) * canvas.height
        };
      };

      canvas.addEventListener(
        'pointerdown',
        (ev) => {
          if (ev.button !== 0 && ev.pointerType === 'mouse') return;
          isDown = true;
          activePointerId = ev.pointerId;
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // Ignore capture errors on synthetic events
          }
          const p = point(ev);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.strokeStyle = getVolumeStyle(vol).inkColor;
          ctx.lineWidth = runtime.state.pen.brushThickness;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        },
        { signal }
      );

      canvas.addEventListener(
        'pointermove',
        (ev) => {
          if (!isDown || ev.pointerId !== activePointerId) return;
          const p = point(ev);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        },
        { signal }
      );

      const finishStroke = (ev) => {
        if (!isDown || ev.pointerId !== activePointerId) return;
        isDown = false;
        activePointerId = null;
        try {
          if (canvas.hasPointerCapture(ev.pointerId)) {
            canvas.releasePointerCapture(ev.pointerId);
          }
        } catch {
          // Ignore release errors
        }
        page.sketchDataUrl = canvas.toDataURL('image/png');
        touchPage(vol, page);
        queueSave();
      };

      canvas.addEventListener('pointerup', finishStroke, { signal });
      canvas.addEventListener('pointercancel', finishStroke, { signal });
    }

    runtime.leafCleanups.set(leafEl, () => {
      controller.abort();
      if (resizeObserver) resizeObserver.disconnect();
    });
  }

  let lastPageFullToastAt = 0;

  function showPageFullToast() {
    const now = Date.now();
    if (now - lastPageFullToastAt < 2500) return;
    lastPageFullToastAt = now;
    showToast('Page reached 19 lines — turn to the next page to continue.');
  }

  function focusBodyPage(vol, targetBodyIdx, cursorOffset) {
    const targetSpread = getSpreadForBodyPage(vol, targetBodyIdx);
    if (targetSpread !== runtime.spreadIndex) {
      runtime.spreadIndex = targetSpread;
      runtime.selectedPhoto = null;
      recordNavigation(vol);
    }
    renderSpread();
    const fmSpreads = getFrontMatterSpreadCount(vol);
    const localOffset = targetBodyIdx - (runtime.spreadIndex - fmSpreads) * 2;
    const targetLeaf = localOffset === 0 ? ui.leftLeaf : ui.rightLeaf;
    const targetEditor = targetLeaf.querySelector('[data-edit-body]');
    if (targetEditor) {
      targetEditor.focus();
      const pos = Math.max(0, Math.min(cursorOffset, targetEditor.value.length));
      try {
        targetEditor.setSelectionRange(pos, pos);
      } catch (_err) {}
    }
  }

  function ensureNextBodyPage(vol, currentBodyIndex) {
    const bodyPages = getBodyPages(vol);
    const nextIdx = currentBodyIndex + 1;
    if (nextIdx < bodyPages.length) {
      return { page: bodyPages[nextIdx], index: nextIdx };
    }
    if (getVolumeMode(vol) === 'calendar') {
      return null;
    }
    const newPage = {
      id: `${vol.id}-pg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: '',
      title: '',
      body: '',
      photos: [],
      sketchDataUrl: '',
      bookmarked: false,
      isChapterStart: false,
      chapterTitle: ''
    };
    vol.pages.push(newPage);
    return { page: newPage, index: nextIdx };
  }

  function appendPage(vol) {
    if (getVolumeMode(vol) === 'calendar') return;

    const bodyPages = getBodyPages(vol);
    const n = bodyPages.length + 1;
    const newPage = {
      id: `${vol.id}-pg-${Date.now()}`,
      label: '',
      title: '',
      body: '',
      photos: [],
      sketchDataUrl: '',
      bookmarked: false,
      isChapterStart: false,
      chapterTitle: ''
    };
    vol.pages.push(newPage);
    const newBodyIdx = getBodyPages(vol).length - 1;
    runtime.spreadIndex = getSpreadForBodyPage(vol, newBodyIdx);
    recordNavigation(vol);
    queueSave();
    renderSpread();
  }

  function renderSpread() {
    const vol = getActiveVolume();
    const isBookMode = getVolumeMode(vol) === 'book';
    const fmSpreads = getFrontMatterSpreadCount(vol);
    const bodyPages = getBodyPages(vol);

    syncPenStyles();
    ui.activeBookBadge.textContent = vol.title;
    ui.btnGoFrontMatter.textContent = 'Menu';
    const paperCls = `paper-${vol.paperColor || 'cream'}`;
    ui.leftLeaf.className = `leaf leaf--left ${paperCls}`;
    ui.rightLeaf.className = `leaf leaf--right ${paperCls}`;

    const maxSpread = fmSpreads + Math.max(1, Math.ceil(bodyPages.length / 2)) - 1;
    runtime.spreadIndex = Math.max(0, Math.min(runtime.spreadIndex, maxSpread));

    if (runtime.spreadIndex < fmSpreads) {
      renderFrontMatter(vol, runtime.spreadIndex);
      ui.spreadStatusText.textContent =
        runtime.spreadIndex === 0
          ? 'Front Matter'
          : isBookMode
            ? 'Contents'
            : 'Bookmarks';
      ui.btnNewPage.hidden = true;
    } else {
      const bodySpreadIdx = runtime.spreadIndex - fmSpreads;
      const leftIdx = bodySpreadIdx * 2;
      const rightIdx = leftIdx + 1;
      renderFacingLeaf(ui.leftLeaf, vol, bodyPages[leftIdx], leftIdx);
      renderFacingLeaf(ui.rightLeaf, vol, bodyPages[rightIdx], rightIdx);
      ui.spreadStatusText.textContent =
        rightIdx < bodyPages.length
          ? `Pages ${leftIdx + 1}–${rightIdx + 1}`
          : `Page ${leftIdx + 1}`;
      ui.btnNewPage.hidden = !isBookMode || runtime.spreadIndex < maxSpread;
    }

    ui.btnPrevSpread.disabled = runtime.spreadIndex <= 0;
    ui.btnNextSpread.disabled = runtime.spreadIndex >= maxSpread;
  }

  function setPinVisibility(visible) {
    if (!ui.pinInput) return;
    ui.pinInput.type = visible ? 'text' : 'password';
    if (!ui.pinToggleBtn) return;
    ui.pinToggleBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
    ui.pinToggleBtn.setAttribute('aria-label', visible ? 'Hide passcode' : 'Show passcode');
    const showIcon = ui.pinToggleBtn.querySelector('.pin-eye-icon--show');
    const hideIcon = ui.pinToggleBtn.querySelector('.pin-eye-icon--hide');
    if (showIcon) showIcon.hidden = visible;
    if (hideIcon) hideIcon.hidden = !visible;
  }

  function openLock(setupMode) {
    ui.pinInput.value = '';
    setPinVisibility(false);
    ui.lockError.hidden = true;
    ui.lockOverlay.dataset.mode = setupMode ? 'setup' : 'unlock';
    ui.lockCancelBtn.hidden = !setupMode;
    ui.lockTitle.textContent = setupMode ? 'Set Passcode' : 'Unlock Everyday';
    ui.lockSubtitle.textContent = setupMode
      ? 'Choose a 4–8 digit numeric PIN to lock Everyday.'
      : 'Enter your passcode to continue.';
    ui.lockSubmitBtn.textContent = setupMode ? 'Save Passcode' : 'Unlock';
    ui.lockOverlay.hidden = false;
    setTimeout(() => ui.pinInput.focus(), 40);
  }

  function bindEvents() {
    ui.lockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = ui.pinInput.value.trim();

      if (ui.lockOverlay.dataset.mode === 'setup') {
        if (!/^\d{4,8}$/.test(pin)) {
          ui.lockError.textContent = 'Passcode must be 4 to 8 numeric digits.';
          ui.lockError.hidden = false;
          return;
        }
        const hashed = await hashPin(pin);
        window.EverydaySync.safeLocalSet(PIN_STORAGE_KEY, hashed);
        updatePinButtons();
        ui.lockError.hidden = true;
        ui.lockOverlay.hidden = true;
        return;
      }

      if (!pin) return;
      const isValidPin = await verifyStoredPin(pin);

      if (isValidPin) {
        runtime.isLocked = false;
        ui.lockOverlay.hidden = true;
        ui.lockError.hidden = true;
        switchView();
      } else {
        ui.lockError.textContent = 'Incorrect passcode. Try again.';
        ui.lockError.hidden = false;
      }
    });

    ui.lockCancelBtn.addEventListener('click', () => {
      if (ui.lockOverlay.dataset.mode === 'setup') {
        ui.lockOverlay.hidden = true;
        ui.lockError.hidden = true;
      }
    });

    if (ui.pinToggleBtn) {
      ui.pinToggleBtn.addEventListener('click', () => {
        const show = ui.pinInput.type === 'password';
        setPinVisibility(show);
        ui.pinInput.focus();
      });
    }

    ui.btnLockToggle.addEventListener('click', () => {
      const hasPin = Boolean(localStorage.getItem(PIN_STORAGE_KEY));
      if (hasPin) {
        runtime.isLocked = true;
        switchView();
        openLock(false);
      } else {
        openLock(true);
      }
    });

    ui.btnConfigurePin.addEventListener('click', () => {
      setVaultModalOpen(false);
      openLock(true);
    });

    ui.btnRemovePin.addEventListener('click', () => {
      if (!localStorage.getItem(PIN_STORAGE_KEY)) return;
      if (!window.confirm('Remove the passcode lock from this browser?')) return;
      localStorage.removeItem(PIN_STORAGE_KEY);
      updatePinButtons();
      showToast('Passcode removed.');
    });

    bindShelfScrollTrack(ui.dearDiariesShelf);
    bindShelfScrollTrack(ui.vellumShelfTrack);

    document.addEventListener('fullscreenchange', () => {
      document.body.classList.toggle('is-fullscreen', Boolean(document.fullscreenElement));
    });

    bindShelfDropZone(ui.dearDiariesShelf, 'dear_diaries_story', true, false);
    bindShelfDropZone(ui.privateShelfRow, 'private_shelf', false, false);
    bindShelfDropZone(ui.publicPressRow, 'public_press', false, false);

    ui.btnBackToLibrary.addEventListener('click', () => {
      runtime.currentView = 'library';
      runtime.activeSketchPageId = null;
      runtime.selectedPhoto = null;
      switchView();
    });

    ui.btnGoFrontMatter.addEventListener('click', () => {
      const vol = getActiveVolume();
      runtime.spreadIndex = 0;
      runtime.activeSketchPageId = null;
      runtime.selectedPhoto = null;
      recordNavigation(vol);
      queueSave();
      animateFlip('back');
      renderSpread();
    });

    ui.btnOpenVault.addEventListener('click', () => setVaultModalOpen(true));
    ui.btnCloseVaultModal.addEventListener('click', () => setVaultModalOpen(false));
    ui.vaultModal.addEventListener('click', (e) => {
      if (e.target === ui.vaultModal) setVaultModalOpen(false);
    });

    const toggleDrawer = () => {
      setPenDrawerOpen(ui.penDrawer.hidden);
    };
    ui.btnTogglePenDrawer.addEventListener('click', toggleDrawer);
    ui.btnBookPenToggle.addEventListener('click', toggleDrawer);
    ui.btnClosePenModal.addEventListener('click', () => setPenDrawerOpen(false));
    ui.penDrawer.addEventListener('click', (e) => {
      if (e.target === ui.penDrawer) setPenDrawerOpen(false);
    });

    mountBookSelect(
      ui.fontSelect,
      FONT_OPTIONS,
      'Caveat',
      'Handwriting and editorial type',
      (val) => {
        if (runtime.currentView === 'book') {
          getActiveVolume().fontFamily = val;
        } else {
          runtime.state.pen.fontFamily = val;
        }
        syncPenStyles();
        queueSave();
      }
    );

    ui.inkSwatches.addEventListener('click', (e) => {
      const swatch = e.target.closest('.ink-swatch');
      if (!swatch) return;
      if (runtime.currentView === 'book') {
        getActiveVolume().inkColor = swatch.dataset.ink;
      } else {
        runtime.state.pen.color = swatch.dataset.ink;
      }
      syncPenStyles();
      queueSave();
    });

    ui.fontSizeSlider.addEventListener('input', (e) => {
      const sz = Number(e.target.value);
      if (runtime.currentView === 'book') {
        getActiveVolume().fontSize = sz;
      } else {
        runtime.state.pen.fontSize = sz;
      }
      syncPenStyles();
      queueSave();
    });

    ui.brushSlider.addEventListener('input', (e) => {
      runtime.state.pen.brushThickness = Number(e.target.value);
      syncPenStyles();
      queueSave();
    });

    ui.btnFocusToggle.addEventListener('click', () => {
      document.body.classList.toggle('focus-active');
    });

    ui.btnExitFocus.addEventListener('click', () => {
      document.body.classList.remove('focus-active');
    });

    ui.btnPrevSpread.addEventListener('click', () => {
      const vol = getActiveVolume();
      animateFlip('back');
      runtime.spreadIndex = Math.max(0, runtime.spreadIndex - 1);
      runtime.selectedPhoto = null;
      recordNavigation(vol);
      queueSave();
      renderSpread();
    });

    ui.btnNextSpread.addEventListener('click', () => {
      const vol = getActiveVolume();
      animateFlip('forward');
      runtime.spreadIndex += 1;
      runtime.selectedPhoto = null;
      recordNavigation(vol);
      queueSave();
      renderSpread();
    });

    ui.btnNewPage.addEventListener('click', () => appendPage(getActiveVolume()));

    ui.pagePhotoInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      ui.pagePhotoInput.multiple = true;
      const replaceTarget = runtime.pendingReplacePhoto;
      const targetPageId = runtime.pendingPhotoPageId;
      runtime.pendingReplacePhoto = null;
      runtime.pendingPhotoPageId = null;
      if (!files.length) return;

      if (replaceTarget) {
        const vol = getActiveVolume();
        if (!vol || vol.id !== replaceTarget.volId) return;
        const pg = vol.pages.find((p) => p.id === replaceTarget.pageId);
        if (!pg) return;
        pg.photos = normalizePagePhotos(pg.photos);
        const targetPhoto = pg.photos.find((p) => p.id === replaceTarget.photoId);
        if (!targetPhoto) return;
        try {
          targetPhoto.dataUrl = await compressImageFile(files[0], 720, 0.82);
          runtime.selectedPhoto = { volId: vol.id, pageId: pg.id, photoId: targetPhoto.id };
          touchPage(vol, pg);
          queueSave();
          renderSpread();
          showToast('Photo replaced.');
        } catch {
          showToast('Unable to process replacement photo.');
        }
        return;
      }

      if (!targetPageId) return;

      const vol = getActiveVolume();
      const pg = vol.pages.find((p) => p.id === targetPageId);
      if (!pg) return;

      pg.photos = normalizePagePhotos(pg.photos);
      let addedCount = 0;
      let failedCount = 0;

      for (const file of files) {
        try {
          const dataUrl = await compressImageFile(file, 720, 0.82);
          const { x, y, tilt, size } = getNextFreePhotoCoords(pg.photos);
          const id = `ph-${pg.photos.length}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
          pg.photos.push({ id, dataUrl, caption: '', x, y, tilt, size });
          addedCount += 1;
        } catch {
          failedCount += 1;
        }
      }

      if (addedCount > 0) {
        touchPage(vol, pg);
        queueSave();
        renderSpread();
        showToast(
          addedCount === 1
            ? 'Photo added — drag anywhere or double-click to view.'
            : `Added ${addedCount} photos — drag to arrange or double-click to view.`
        );
      } else if (failedCount > 0) {
        showToast('Unable to process selected photo(s).');
      }
    });

    if (ui.btnCloseLightbox) {
      ui.btnCloseLightbox.addEventListener('click', closePhotoLightbox);
    }
    if (ui.photoLightboxModal) {
      ui.photoLightboxModal.addEventListener('click', (e) => {
        if (e.target === ui.photoLightboxModal) closePhotoLightbox();
      });
    }

    const binderCoverStudio = createCoverStudio({
      previewEl: ui.binderCoverPreview,
      colorsEl: ui.binderCoverColors,
      fileInputEl: ui.binderCover,
      zoomInputEl: ui.binderCoverZoom,
      zoomReadoutEl: ui.binderCoverZoomReadout,
      resetCropBtnEl: ui.btnBinderResetCrop,
      removeImageBtnEl: ui.btnBinderRemoveCover,
      errorEl: ui.binderError,
      getPreviewTitle: () => ui.binderTitle.value.trim() || 'New Volume'
    });
    if (ui.btnBinderRemoveCover) {
      ui.btnBinderRemoveCover.dataset.hideWhenEmpty = '1';
      ui.btnBinderRemoveCover.hidden = true;
    }

    const editCoverStudio = createCoverStudio({
      previewEl: ui.coverEditPreview,
      colorsEl: ui.coverEditColors,
      fileInputEl: ui.coverEditFile,
      zoomInputEl: ui.coverEditZoom,
      zoomReadoutEl: ui.coverEditZoomReadout,
      resetCropBtnEl: ui.btnResetCoverCrop,
      removeImageBtnEl: ui.btnRemoveCoverImage,
      errorEl: ui.coverEditError,
      getPreviewTitle: () => {
        const typed = ui.coverEditTitle && ui.coverEditTitle.value.trim();
        if (typed) return typed;
        const vol = getVolumeById(runtime.editingCoverVolId);
        return (vol && vol.title) || 'Book Cover';
      }
    });

    if (ui.coverEditTitle) {
      ui.coverEditTitle.addEventListener('input', () => {
        editCoverStudio.refreshTitle();
      });
    }

    runtime.coverStudios = {
      binder: binderCoverStudio,
      edit: editCoverStudio
    };

    ui.btnCloseCoverModal.addEventListener('click', closeCoverEditorModal);
    ui.btnCancelCoverModal.addEventListener('click', closeCoverEditorModal);
    ui.coverEditorModal.addEventListener('click', (e) => {
      if (e.target === ui.coverEditorModal) closeCoverEditorModal();
    });

    ui.coverEditorForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const vol = getVolumeById(runtime.editingCoverVolId);
      if (!vol) {
        closeCoverEditorModal();
        return;
      }
      const nextTitle = ui.coverEditTitle ? ui.coverEditTitle.value.trim() : vol.title;
      if (!nextTitle) {
        if (ui.coverEditError) {
          ui.coverEditError.textContent = 'Title cannot be empty.';
          ui.coverEditError.hidden = false;
        }
        if (ui.coverEditTitle) ui.coverEditTitle.focus();
        return;
      }
      const nextSub = ui.coverEditSubtitle ? ui.coverEditSubtitle.value.trim() : (vol.subtitle || '');
      const draft = editCoverStudio.getDraft();
      vol.title = nextTitle;
      vol.subtitle = nextSub;
      vol.coverColor = draft.coverColor;
      vol.coverImage = draft.coverImage;
      vol.coverCrop = draft.coverCrop;
      ui.activeBookBadge.textContent = vol.title;
      closeCoverEditorModal();
      queueSave();
      renderLibrary();
      if (runtime.currentView === 'book') {
        renderSpread();
      }
      showToast(`Updated "${vol.title}".`);
    });

    mountBookSelect(ui.binderSection, SECTION_OPTIONS, 'dear_diaries_daily', 'Shelf and Purpose');
    mountBookSelect(ui.binderPaper, PAPER_OPTIONS, 'cream', 'Paper Stock');
    mountBookSelect(ui.binderRuling, RULING_OPTIONS, 'ruled', 'Page Ruling');
    mountBookSelect(ui.binderShelfSize, SHELF_SIZE_OPTIONS, 'medium', 'Shelf Size');

    ui.binderTitle.addEventListener('input', () => {
      binderCoverStudio.refreshTitle();
    });

    ui.btnOpenBookbinder.addEventListener('click', () => {
      ui.binderForm.reset();
      setBookSelectValue(ui.binderSection, 'dear_diaries_daily');
      setBookSelectValue(ui.binderPaper, 'cream');
      setBookSelectValue(ui.binderRuling, 'ruled');
      setBookSelectValue(ui.binderShelfSize, 'medium');
      binderCoverStudio.setDraft({
        coverColor: '#4E301B',
        coverImage: '',
        coverCrop: { ...DEFAULT_COVER_CROP }
      });
      ui.binderError.hidden = true;
      ui.bookbinderModal.hidden = false;
      setTimeout(() => ui.binderTitle.focus(), 30);
    });

    const closeBinder = () => {
      closeAllBookSelects();
      ui.bookbinderModal.hidden = true;
      ui.binderError.hidden = true;
    };
    ui.btnCloseBinder.addEventListener('click', closeBinder);
    ui.btnCancelBinder.addEventListener('click', closeBinder);
    ui.bookbinderModal.addEventListener('click', (e) => {
      if (e.target === ui.bookbinderModal) closeBinder();
    });

    ui.binderForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      ui.binderError.hidden = true;
      const section = ui.binderSection.dataset.value || 'dear_diaries_daily';
      const title = ui.binderTitle.value.trim();
      if (!title) {
        ui.binderError.textContent = 'Please enter a book title or year.';
        ui.binderError.hidden = false;
        ui.binderTitle.focus();
        return;
      }

      let yr = 2028;
      if (section === 'dear_diaries_daily') {
        const match = title.match(/\b(\d{4})\b/);
        yr = match ? Number(match[1]) : NaN;
        if (!Number.isInteger(yr) || yr < 1900 || yr > 2100) {
          ui.binderError.textContent = 'Daily diaries require a 4-digit year between 1900 and 2100.';
          ui.binderError.hidden = false;
          return;
        }
      }

      const coverDraft = binderCoverStudio.getDraft();
      let coverImage = coverDraft.coverImage;
      const coverFile = ui.binderCover.files && ui.binderCover.files[0];
      if (!coverImage && coverFile) {
        try {
          coverImage = await compressImageFile(coverFile, 640, 0.82);
        } catch (err) {
          ui.binderError.textContent = err.message || 'Could not process cover image.';
          ui.binderError.hidden = false;
          return;
        }
      }

      const id = `vol-${Date.now()}`;
      const mode = section === 'dear_diaries_daily' ? 'calendar' : 'book';
      const cardStyle = section.startsWith('dear_diaries')
        ? 'tome'
        : section === 'private_shelf'
          ? 'linen'
          : 'terracotta';
      const pages =
        mode === 'calendar'
          ? buildCalendarPages(id, yr)
          : buildBookPages(id, section, []);

      const newVol = syncFrontMatterMetadata({
        id,
        mode,
        cardStyle,
        shelfSize: normalizeShelfSize(ui.binderShelfSize.dataset.value),
        shelfSizeExplicit: true,
        isCustom: true,
        section,
        tomeTheme: 'tome-cognac',
        year: yr,
        title,
        subtitle: ui.binderSubtitle.value.trim(),
        paperColor: ui.binderPaper.dataset.value || 'cream',
        isRuled: (ui.binderRuling.dataset.value || 'ruled') === 'ruled',
        ruleColor: ui.binderRuleColor.value,
        coverColor: coverDraft.coverColor,
        coverImage,
        coverCrop: coverDraft.coverCrop,
        pages
      });
      runtime.state.volumes.push(newVol);

      closeBinder();
      openVolumeInSpread(id, 0);
    });

    ui.btnExportVaultJson.addEventListener('click', () => {
      const jsonStr = JSON.stringify(runtime.state, null, 2);
      const filename = `everyday-backup-${getTodayIsoLocal()}.json`;
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported backup "${filename}".`);
    });

    ui.btnImportVaultJson.addEventListener('click', () => {
      ui.vaultImportInput.value = '';
      ui.vaultImportInput.click();
    });

    ui.vaultImportInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;

      let parsed;
      try {
        const text = await file.text();
        parsed = JSON.parse(text);
      } catch {
        showToast('Invalid JSON file. Could not read backup snapshot.');
        return;
      }

      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.volumes) || parsed.volumes.length === 0) {
        showToast('Invalid backup snapshot: missing a non-empty "volumes" array.');
        return;
      }

      if (
        !window.confirm(
          `Import backup "${file.name}" (${parsed.volumes.length} volume${parsed.volumes.length === 1 ? '' : 's'})? This will replace your current Everyday shelf.`
        )
      ) {
        return;
      }

      const normalized = normalizeState(parsed);
      runtime.state = normalized;
      runtime.spreadIndex = 0;
      runtime.currentView = 'library';
      runtime.activeSketchPageId = null;
      runtime.editingChapterPageIdx = null;
      setVaultModalOpen(false);
      syncPenStyles();
      queueSave();
      switchView();
      showToast(`Imported ${normalized.volumes.length} volume(s) from "${file.name}".`);
    });

    const slugifyFilename = (title) => {
      const slug = String(title || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      return slug || 'everyday-volume';
    };

    const getPublishVolumeData = (vol) => {
      const isCalendar = getVolumeMode(vol) === 'calendar';
      const bodyPages = getBodyPages(vol);
      const chapters = !isCalendar ? getBookIndexEntries(vol, '', false) : [];
      const nonEmptyPages = bodyPages
        .map((pg, idx) => ({ pg, idx }))
        .filter(({ pg }) => {
          if (isCalendar) return hasCalendarPageContent(pg);
          return Boolean(
            (pg.chapterTitle && pg.chapterTitle.trim()) ||
              (pg.title && pg.title.trim()) ||
              (pg.body && pg.body.trim()) ||
              (pg.photos && pg.photos.length > 0) ||
              pg.sketchDataUrl
          );
        });
      const coverMeta = getCoverColorMeta(vol.coverColor || getDefaultCoverColorForVolume(vol)) || {
        bg: '#4E301B',
        isLight: false
      };
      return { isCalendar, chapters, nonEmptyPages, coverMeta };
    };

    const formatBodyParagraphsHtml = (text) => {
      const lines = String(text || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length) return '';
      return lines.map((line) => `<p>${esc(line)}</p>`).join('');
    };

    const buildPrintHtml = (vol) => {
      const { isCalendar, chapters, nonEmptyPages, coverMeta } = getPublishVolumeData(vol);
      const coverVisualHtml = vol.coverImage
        ? `<div class="cover-art"><img src="${vol.coverImage}" style="${getCoverImgStyle(vol.coverCrop)}" alt="${esc(vol.title)}" /></div>`
        : `<div class="cover-swatch" style="background:${esc(coverMeta.bg)};"></div>`;

      const tocHtml =
        !isCalendar && chapters.length > 0
          ? `
            <section class="toc-page">
              <h2>Contents</h2>
              <ul class="toc-list">
                ${chapters
                  .map(
                    ({ pg, idx }) => `
                  <li>
                    <span class="toc-name">${esc(pg.chapterTitle)}</span>
                    <span class="toc-dots"></span>
                    <span class="toc-pg">Page ${idx + 1}</span>
                  </li>`
                  )
                  .join('')}
              </ul>
            </section>`
          : '';

      const entriesHtml =
        nonEmptyPages.length === 0
          ? '<p class="empty-note">No written pages yet.</p>'
          : nonEmptyPages
              .map(({ pg, idx }, entryIdx) => {
                const needsBreak = entryIdx > 0 && (isCalendar || pg.isChapterStart);
                const eyebrow = isCalendar
                  ? pg.label || (pg.dateStr ? formatFullDateFast(pg.dateStr) : `Page ${idx + 1}`)
                  : pg.isChapterStart && pg.chapterTitle
                    ? pg.chapterTitle
                    : '';
                const heading = isCalendar
                  ? pg.title && pg.title !== eyebrow
                    ? pg.title
                    : ''
                  : pg.title || '';
                const photosHtml = (pg.photos || [])
                  .map(
                    (ph) => `
                  <figure class="entry-photo">
                    <img src="${ph.dataUrl}" alt="${esc(ph.caption || 'Attached photo')}" />
                    ${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}
                  </figure>`
                  )
                  .join('');
                const sketchHtml = pg.sketchDataUrl
                  ? `<div class="entry-sketch"><img src="${pg.sketchDataUrl}" alt="Ink sketch" /></div>`
                  : '';
                return `
                  <article class="entry-block ${needsBreak ? 'page-break' : entryIdx > 0 ? 'entry-flow' : ''}">
                    ${eyebrow ? `<p class="entry-eyebrow">${esc(eyebrow)}</p>` : ''}
                    ${heading ? `<h2>${esc(heading)}</h2>` : ''}
                    ${formatBodyParagraphsHtml(pg.body)}
                    ${photosHtml ? `<div class="entry-photos">${photosHtml}</div>` : ''}
                    ${sketchHtml}
                    <p class="entry-page-num">Page ${idx + 1}</p>
                  </article>`;
              })
              .join('');

      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(vol.title)}</title>
  <style>
    @page {
      size: letter portrait;
      margin: 0.85in 0.9in;
      @bottom-center {
        content: counter(page);
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 9pt;
        color: #78716c;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, 'Times New Roman', serif;
      color: #1c1917;
      font-size: 11.5pt;
      line-height: 1.65;
      background: #ffffff;
    }
    .cover-page {
      min-height: 8.8in;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      border: 1px solid #d6cfc2;
      padding: 0.8in 0.7in;
      page-break-after: always;
      break-after: page;
    }
    .cover-kicker {
      font-size: 9pt;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #78716c;
      margin: 0 0 22pt;
    }
    .cover-art {
      width: 2.3in;
      height: 3.3in;
      border-radius: 6px;
      overflow: hidden;
      margin: 0 auto 24pt;
      box-shadow: 0 6px 18px rgba(0,0,0,0.16);
    }
    .cover-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cover-swatch {
      width: 2.1in;
      height: 0.18in;
      border-radius: 2px;
      margin: 0 auto 24pt;
    }
    .cover-page h1 {
      font-size: 28pt;
      font-weight: 600;
      margin: 0 0 10pt;
      line-height: 1.18;
      color: #1c1917;
    }
    .cover-sub {
      font-style: italic;
      font-size: 13pt;
      color: #57534e;
      max-width: 4.5in;
      margin: 0;
    }
    .toc-page {
      page-break-after: always;
      break-after: page;
    }
    .toc-page h2 {
      font-size: 18pt;
      font-weight: 600;
      border-bottom: 1px solid #d6cfc2;
      padding-bottom: 6pt;
      margin: 0 0 16pt;
    }
    .toc-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .toc-list li {
      display: flex;
      align-items: baseline;
      gap: 8pt;
      margin-bottom: 8pt;
      font-size: 11pt;
    }
    .toc-dots {
      flex: 1;
      border-bottom: 1px dotted #a8a29e;
    }
    .toc-pg {
      font-size: 9.5pt;
      color: #57534e;
    }
    .entry-block.page-break {
      page-break-before: always;
      break-before: page;
    }
    .entry-block.entry-flow {
      margin-top: 24pt;
      padding-top: 18pt;
      border-top: 1px solid #e7e5e4;
    }
    .entry-eyebrow {
      font-size: 9.5pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #78716c;
      margin: 0 0 4pt;
    }
    .entry-block h2 {
      font-size: 16pt;
      font-weight: 600;
      margin: 0 0 12pt;
      line-height: 1.25;
    }
    .entry-block p {
      margin: 0 0 10pt;
      text-align: left;
    }
    .entry-photos {
      display: flex;
      flex-wrap: wrap;
      gap: 12pt;
      margin: 14pt 0;
    }
    .entry-photo {
      margin: 0;
      width: 2.2in;
      border: 1px solid #e7e5e4;
      padding: 4pt;
    }
    .entry-photo img {
      width: 100%;
      height: auto;
      display: block;
    }
    .entry-photo figcaption {
      font-size: 8.5pt;
      font-style: italic;
      color: #57534e;
      text-align: center;
      margin-top: 4pt;
    }
    .entry-sketch {
      margin: 12pt 0;
    }
    .entry-sketch img {
      max-width: 100%;
      max-height: 3.4in;
      border: 1px solid #e7e5e4;
    }
    .entry-page-num {
      margin-top: 12pt;
      font-size: 8.5pt;
      color: #a8a29e;
      text-align: right;
    }
    .empty-note {
      font-style: italic;
      color: #78716c;
    }
  </style>
</head>
<body>
  <section class="cover-page">
    <p class="cover-kicker">Everyday</p>
    ${coverVisualHtml}
    <h1>${esc(vol.title)}</h1>
    ${vol.subtitle ? `<p class="cover-sub">${esc(vol.subtitle)}</p>` : ''}
  </section>
  ${tocHtml}
  ${entriesHtml}
</body>
</html>`;
    };

    const buildWordExport = (vol) => {
      const { isCalendar, chapters, nonEmptyPages } = getPublishVolumeData(vol);
      const imageParts = [];
      const registerWordImage = (rawDataUrl) => {
        if (typeof rawDataUrl !== 'string' || !rawDataUrl.trim()) return '';
        const match = /^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i.exec(rawDataUrl.trim());
        if (!match) return rawDataUrl;
        const mimeType = match[1].toLowerCase();
        const base64 = match[2].replace(/\s+/g, '');
        let ext = mimeType.split('/')[1] || 'png';
        if (ext === 'jpeg') ext = 'jpg';
        if (ext.includes('+')) ext = ext.split('+')[0];
        ext = ext.replace(/[^a-z0-9]/g, '') || 'png';
        const contentLocation = `file:///everyday/img_${imageParts.length + 1}.${ext}`;
        imageParts.push({ mimeType, base64, contentLocation });
        return contentLocation;
      };

      const coverSrc = vol.coverImage ? registerWordImage(vol.coverImage) : '';
      const coverImgHtml = coverSrc
        ? `<p style="text-align:center;"><img src="${esc(coverSrc)}" width="220" style="max-width:100%;height:auto;display:inline-block;" alt="${esc(vol.title)}" /></p>`
        : '';
      const tocHtml =
        !isCalendar && chapters.length > 0
          ? `
            <h2>Contents</h2>
            <table style="width:100%;border-collapse:collapse;margin-bottom:14pt;">
              ${chapters
                .map(
                  ({ pg, idx }) => `
                <tr>
                  <td style="padding:4pt 0;border-bottom:1pt dotted #c7c2b8;font-family:Georgia,serif;font-size:11pt;">${esc(pg.chapterTitle)}</td>
                  <td style="padding:4pt 0;border-bottom:1pt dotted #c7c2b8;text-align:right;font-family:Georgia,serif;font-size:10pt;color:#57534e;">Page ${idx + 1}</td>
                </tr>`
                )
                .join('')}
            </table>
            <br class="page-break" />`
          : '';

      const entriesHtml =
        nonEmptyPages.length === 0
          ? '<p><em>No written pages yet.</em></p>'
          : nonEmptyPages
              .map(({ pg, idx }, entryIdx) => {
                const needsBreak = entryIdx > 0 && (isCalendar || pg.isChapterStart);
                const breakTag = needsBreak ? '<br class="page-break" />' : '';
                const headingText = isCalendar
                  ? pg.label || (pg.dateStr ? formatFullDateFast(pg.dateStr) : `Page ${idx + 1}`)
                  : (pg.isChapterStart && pg.chapterTitle) || pg.title || `Page ${idx + 1}`;
                const subTitleText = isCalendar
                  ? pg.title && pg.title !== headingText
                    ? pg.title
                    : ''
                  : pg.isChapterStart && pg.chapterTitle && pg.title && pg.title !== pg.chapterTitle
                    ? pg.title
                    : '';
                const photosHtml = (pg.photos || [])
                  .map((ph) => {
                    const imgSrc = registerWordImage(ph && (ph.dataUrl || ph.src));
                    if (!imgSrc) return '';
                    return `
                  <p style="margin:10pt 0;page-break-inside:avoid;">
                    <img src="${esc(imgSrc)}" width="320" style="max-width:100%;height:auto;" alt="${esc(ph.caption || 'Photo')}" />
                    ${ph.caption ? `<br /><span style="font-size:9pt;color:#57534e;font-style:italic;">${esc(ph.caption)}</span>` : ''}
                  </p>`;
                  })
                  .join('');
                const sketchSrc = pg.sketchDataUrl ? registerWordImage(pg.sketchDataUrl) : '';
                const sketchHtml = sketchSrc
                  ? `<p style="margin:10pt 0;page-break-inside:avoid;"><img src="${esc(sketchSrc)}" width="360" style="max-width:100%;height:auto;" alt="Ink sketch" /></p>`
                  : '';
                return `
                  ${breakTag}
                  <h2>${esc(headingText)}</h2>
                  ${subTitleText ? `<p><strong><em>${esc(subTitleText)}</em></strong></p>` : ''}
                  ${formatBodyParagraphsHtml(pg.body)}
                  ${photosHtml}
                  ${sketchHtml}
                  <p style="font-size:8.5pt;color:#78716c;text-align:right;margin-top:10pt;">Page ${idx + 1}</p>
                `;
              })
              .join('');

      const htmlDoc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns:v="urn:schemas-microsoft-com:vml" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="UTF-8" />
  <title>${esc(vol.title)}</title>
  <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
  <style>
    @page Section1 { size: 8.5in 11.0in; margin: 0.9in 0.9in 0.9in 0.9in; }
    div.Section1 { page: Section1; }
    body { font-family: Georgia, 'Times New Roman', serif; font-size: 11.5pt; line-height: 1.6; color: #1c1917; }
    h1 { font-size: 24pt; font-weight: 600; text-align: center; margin: 24pt 0 8pt; }
    h2 { font-size: 15pt; font-weight: 600; margin: 16pt 0 8pt; color: #292524; }
    p { margin: 0 0 10pt; }
    br.page-break { page-break-before: always; clear: both; mso-special-character: line-break; }
  </style>
</head>
<body>
  <div class="Section1">
    <p style="text-align:center;font-size:9pt;letter-spacing:2pt;color:#78716c;text-transform:uppercase;margin-top:60pt;">Everyday</p>
    ${coverImgHtml}
    <h1>${esc(vol.title)}</h1>
    ${vol.subtitle ? `<p style="text-align:center;font-style:italic;color:#57534e;font-size:12.5pt;">${esc(vol.subtitle)}</p>` : ''}
    <br class="page-break" />
    ${tocHtml}
    ${entriesHtml}
  </div>
</body>
</html>`;

      if (imageParts.length === 0) {
        return new Blob(['\ufeff', htmlDoc], { type: 'application/msword;charset=utf-8' });
      }

      const wrapBase64 = (b64) => (b64.match(/.{1,76}/g) || [b64]).join('\r\n');
      const boundary = `----=_NextPart_Everyday_${Date.now().toString(36)}`;
      const mhtmlParts = [
        'MIME-Version: 1.0',
        `Content-Type: multipart/related; boundary="${boundary}"; type="text/html"`,
        '',
        `--${boundary}`,
        'Content-Location: file:///everyday/document.html',
        'Content-Transfer-Encoding: 8bit',
        'Content-Type: text/html; charset="utf-8"',
        '',
        htmlDoc
      ];

      imageParts.forEach((part) => {
        mhtmlParts.push(
          `--${boundary}`,
          `Content-Location: ${part.contentLocation}`,
          'Content-Transfer-Encoding: base64',
          `Content-Type: ${part.mimeType}`,
          '',
          wrapBase64(part.base64)
        );
      });

      mhtmlParts.push(`--${boundary}--`, '');
      return new Blob([mhtmlParts.join('\r\n')], { type: 'application/msword' });
    };

    ui.btnExportPdf.addEventListener('click', () => {
      const vol = getActiveVolume();
      const html = buildPrintHtml(vol);
      const frame = document.createElement('iframe');
      frame.style.position = 'fixed';
      frame.style.right = '0';
      frame.style.bottom = '0';
      frame.style.width = '0';
      frame.style.height = '0';
      frame.style.border = '0';
      frame.style.visibility = 'hidden';
      frame.setAttribute('aria-hidden', 'true');
      document.body.appendChild(frame);

      const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
      if (!doc || !frame.contentWindow) {
        frame.remove();
        showToast('Could not open print preview.');
        return;
      }

      doc.open();
      doc.write(html);
      doc.close();

      let printed = false;
      const cleanup = () => {
        setTimeout(() => {
          if (frame.parentNode) frame.remove();
        }, 500);
      };
      const triggerPrint = () => {
        if (printed) return;
        printed = true;
        try {
          frame.contentWindow.addEventListener('afterprint', cleanup, { once: true });
          frame.contentWindow.focus();
          frame.contentWindow.print();
          setTimeout(cleanup, 60000);
        } catch {
          cleanup();
          showToast('Print dialog could not be opened.');
        }
      };

      const imgs = Array.from(doc.images || []);
      if (!imgs.length) {
        setTimeout(triggerPrint, 80);
      } else {
        let remaining = imgs.length;
        const doneOne = () => {
          remaining -= 1;
          if (remaining <= 0) triggerPrint();
        };
        imgs.forEach((img) => {
          if (img.complete) {
            doneOne();
          } else {
            img.addEventListener('load', doneOne, { once: true });
            img.addEventListener('error', doneOne, { once: true });
          }
        });
        setTimeout(triggerPrint, 650);
      }
    });

    ui.btnExportWord.addEventListener('click', () => {
      const vol = getActiveVolume();
      const blob = buildWordExport(vol);
      const filename = `${slugifyFilename(vol.title)}.doc`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported "${filename}".`);
    });

    ui.btnExportMarkdown.addEventListener('click', () => {
      const vol = getActiveVolume();
      const md = [
        `# ${vol.title}`,
        vol.subtitle ? `*${vol.subtitle}*` : '',
        '',
        ...getBodyPages(vol).flatMap((p, i) => [
          `## ${p.chapterTitle || p.title || p.label || `Page ${i + 1}`}`,
          '',
          p.body || '',
          ''
        ])
      ].join('\n');

      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugifyFilename(vol.title)}.md`;
      a.click();
      URL.revokeObjectURL(url);
    });

    const closeDeletePanel = () => {
      closeAllBookSelects();
      ui.vaultDeletePanel.hidden = true;
      ui.deleteVolumeError.hidden = true;
      ui.deleteVolumePinInput.value = '';
    };

    ui.btnDeleteVolume.addEventListener('click', () => {
      if (runtime.state.volumes.length <= 1) {
        showToast('At least one volume must remain on the shelf.');
        return;
      }
      const volOptions = runtime.state.volumes.map((v) => ({ value: v.id, label: v.title }));
      const activeVol = getActiveVolume();
      mountBookSelect(ui.deleteVolumeSelect, volOptions, activeVol.id, 'Target volume to delete');

      const hasPin = Boolean(localStorage.getItem(PIN_STORAGE_KEY));
      ui.vaultDeletePinGroup.hidden = !hasPin;
      ui.vaultDeleteConfirmCopy.hidden = hasPin;
      ui.deleteVolumeError.hidden = true;
      ui.deleteVolumePinInput.value = '';
      ui.vaultDeletePanel.hidden = false;

      if (hasPin) {
        setTimeout(() => ui.deleteVolumePinInput.focus(), 30);
      }
    });

    ui.btnCancelDeleteVolume.addEventListener('click', closeDeletePanel);

    ui.deleteVolumeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      ui.deleteVolumeError.hidden = true;

      if (runtime.state.volumes.length <= 1) {
        ui.deleteVolumeError.textContent = 'At least one volume must remain on the shelf.';
        ui.deleteVolumeError.hidden = false;
        return;
      }

      const hasPin = Boolean(localStorage.getItem(PIN_STORAGE_KEY));
      if (hasPin) {
        const pin = ui.deleteVolumePinInput.value.trim();
        const isValid = await verifyStoredPin(pin);
        if (!isValid) {
          ui.deleteVolumeError.textContent = 'Incorrect PIN. Volume was not deleted.';
          ui.deleteVolumeError.hidden = false;
          ui.deleteVolumePinInput.focus();
          return;
        }
      }

      const targetId = ui.deleteVolumeSelect.dataset.value;
      const targetVol = getVolumeById(targetId);
      if (!targetVol) return;

      runtime.state.volumes = runtime.state.volumes.filter((v) => v.id !== targetVol.id);
      const fallback = runtime.state.volumes[0];
      if (runtime.state.activeVolumeId === targetVol.id) {
        runtime.state.activeVolumeId = fallback.id;
      }
      if (runtime.state.selectedVolumeId === targetVol.id) {
        runtime.state.selectedVolumeId = fallback.id;
      }
      if (runtime.state.lastEditedVolumeId === targetVol.id) {
        runtime.state.lastEditedVolumeId = fallback.id;
        runtime.state.lastSpreadIndex = 0;
      }
      runtime.spreadIndex = 0;
      runtime.currentView = 'library';

      closeDeletePanel();
      setVaultModalOpen(false);
      queueSave();
      switchView();
      showToast(`Deleted "${targetVol.title}".`);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.book-select')) closeAllBookSelects();
      if (!e.target.closest('.fm-month-cell')) closeAllMonthPopovers();
      if (!e.target.closest('.fm-ch-menu-wrap')) closeAllChapterMenus();
      if (!e.target.closest('.polaroid-card, [data-photo-ctx], #photoLightboxModal')) {
        clearSelectedPhoto();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'F11') {
        e.preventDefault();
        if (window.pywebview?.api?.toggle_fullscreen) {
          Promise.resolve(window.pywebview.api.toggle_fullscreen())
            .then((isFs) => {
              if (typeof isFs === 'boolean') {
                document.body.classList.toggle('is-fullscreen', isFs);
              }
            })
            .catch(() => {});
        } else if (document.fullscreenElement) {
          document.exitFullscreen?.();
        } else {
          document.documentElement.requestFullscreen?.();
        }
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (runtime.selectedPhoto && runtime.currentView === 'book' && !runtime.isLocked) {
          const modalOpen =
            (ui.photoLightboxModal && !ui.photoLightboxModal.hidden) ||
            !ui.coverEditorModal.hidden ||
            !ui.bookbinderModal.hidden ||
            !ui.lockOverlay.hidden ||
            !ui.vaultModal.hidden ||
            !ui.penDrawer.hidden;
          const active = document.activeElement;
          const isTypingTarget = Boolean(
            active &&
              (active.tagName === 'INPUT' ||
                active.tagName === 'TEXTAREA' ||
                active.isContentEditable)
          );
          if (!modalOpen && !isTypingTarget) {
            e.preventDefault();
            removeSelectedPhoto();
            return;
          }
        }
      }
      if (e.key !== 'Escape') return;
      if (ui.photoLightboxModal && !ui.photoLightboxModal.hidden) {
        closePhotoLightbox();
      } else if (document.querySelector('.fm-month-cell.is-open')) {
        closeAllMonthPopovers();
      } else if (document.querySelector('.fm-ch-menu-wrap.is-open')) {
        closeAllChapterMenus();
      } else if (document.querySelector('.book-select.is-open')) {
        closeAllBookSelects();
      } else if (!ui.coverEditorModal.hidden) {
        closeCoverEditorModal();
      } else if (!ui.bookbinderModal.hidden) {
        closeBinder();
      } else if (!ui.lockOverlay.hidden && ui.lockOverlay.dataset.mode === 'setup') {
        ui.lockOverlay.hidden = true;
        ui.lockError.hidden = true;
      } else if (!ui.vaultModal.hidden) {
        setVaultModalOpen(false);
      } else if (!ui.penDrawer.hidden) {
        setPenDrawerOpen(false);
      } else if (runtime.selectedPhoto) {
        clearSelectedPhoto();
      } else if (document.body.classList.contains('focus-active')) {
        document.body.classList.remove('focus-active');
      }
    });
  }

  function isEditingTextInBook() {
    const el = document.activeElement;
    if (!el || !ui.bookView.contains(el)) return false;
    return el.matches(
      '[data-edit-title], [data-edit-body], .polaroid-caption, #fmSearch, #fmPageJumpInput, #fmChapterPageInput, #fmChapterTitleInput, #fmEditTitleInput, #fmEditSubtitleInput, [data-edit-ch-page], [data-edit-ch-title]'
    );
  }

  function init() {
    window.EverydaySync.setStorageErrorHandler(showToast);
    let loaded = window.EverydaySync.loadLocalData(seedState);
    loaded = normalizeState(loaded);
    window.EverydaySync.safeLocalSet(DATA_KEY, JSON.stringify(loaded));
    runtime.state = loaded;

    syncPenStyles();
    updatePinButtons();
    bindEvents();

    if (localStorage.getItem(PIN_STORAGE_KEY)) {
      runtime.isLocked = true;
      switchView();
      openLock(false);
    } else {
      switchView();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
