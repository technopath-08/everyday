# Everyday Library (`Everyday`) — Technical Reference & Codebase Audit

> Pure HTML5, CSS3, and Vanilla ES6+ JavaScript digital library & diary application (zero frameworks, zero build steps).

---

## 1. Architecture & Codebase Health Checks

### 1.1 Stack & Asset Verification

| File | Role | External Dependencies |
| :--- | :--- | :--- |
| `index.html` | Semantic DOM shell for Lock Screen, Modals (`#penDrawer`, `#vaultModal`, `#bookbinderModal`, `#coverEditorModal`, `#syncModal`), Walnut Bookcase (`#libraryView`), and Open-Book Workspace (`#bookView`) | Google Fonts stylesheet (`Caveat`, `Cormorant Garamond`, `Great Vibes`, `JetBrains Mono`, `Kalam`, `Lora`, `Newsreader`, `Plus Jakarta Sans`), `@supabase/supabase-js@2` CDN |
| `css/style.css` | Paper-stock CSS tokens (`.paper-*`), walnut cabinet styling, 3D book covers, smooth horizontal shelf tracks, facing spreads, 3D page flip overlay, and custom `.book-select` / modal styling | None |
| `js/sync.js` | IIFE module (`window.EverydaySync`) handling local-first `localStorage` persistence, quota/error reporting, per-tab `CLIENT_ID`, timestamp conflict checks, and optional Supabase Realtime channel sync | `window.supabase` (when configured & online) |
| `js/app.js` | IIFE application controller managing state normalization/migration, PIN hashing, shelf rendering & drag-and-drop, cover studio cropper, front matter (`i–ii+`), writing sheets, Pointer Events ink canvas, and exports | `window.EverydaySync` |
| `supabase/schema.sql` | PostgreSQL schema (`public.everyday_vault`), scoped RLS (`x-room-id` header), `supabase_realtime` publication setup, and security migration options | Supabase / PostgreSQL |

### 1.2 Syntax, DOM, & Dead-Code Checks

- **`node --check js/app.js`**: Passed (exit code `0`, no syntax errors).
- **`node --check js/sync.js`**: Passed (exit code `0`, no syntax errors).
- **DOM ID Integrity**: All **101** `document.getElementById('...')` lookups in `js/app.js` match valid `id="..."` attributes in `index.html`.
- **Native Form Elements Check**:
  - Zero native `<select>` elements exist in `index.html` or `js/app.js`; every dropdown uses the custom themed `.book-select` component (`renderBookSelect` / `mountBookSelect`).
  - Zero `<input type="date">` elements exist; diary date navigation uses the 2×6 month grid + `.fm-cal-popover` mini-calendars.
- **Writing Sheet Placeholders**: `[data-edit-title]` and `[data-edit-body]` have **no** `placeholder` attributes so blank sheets stay uncluttered. Modal, jump, chapter, search, and polaroid caption inputs retain contextual placeholders (`Caption...`, `Search entries...`, `Pg #`, `Chapter title...`, etc.).
- **Unused JavaScript Function (`js/app.js`)**:
  - `formatFullDate(isoStr)` (`js/app.js:1228-1236`) is unreferenced (superseded by `formatFullDateFast(isoStr)` at `js/app.js:549-552` using a shared `Intl.DateTimeFormat`).
- **Orphaned CSS Selectors (`css/style.css`)**:
  - `.activity-heading` (`css/style.css:337`)
  - `.parchment-select` (`css/style.css:428`)
  - `.tome-cover-img` (`css/style.css:643, 772`)
  - `.hero-mini-tome` / `.hero-mini-label` (`css/style.css:811`)
  - `.fm-date-picker` (`css/style.css:2178`)
  *(Note: `.paper-*` and `.size-*` classes are applied dynamically via template literals in `js/app.js` and are actively used.)*

### 1.3 Storage Keys & Quota Risk Audit

| `localStorage` Key | Writer(s) | Contents |
| :--- | :--- | :--- |
| `everyday_library_v1` | `window.EverydaySync`, `init()` | Full serialized `runtime.state` JSON (metadata, pen defaults, volumes, pages, chapters, base64 cover/photo/ink data URLs) |
| `everyday_library_pin_v1` | `lockForm` submit, `verifyStoredPin()`, `btnRemovePin` | SHA-256 hex digest of 4–8 digit numeric PIN (auto-upgrades legacy plaintext PINs on unlock) |
| `everyday_library_sync_v1` | `window.EverydaySync.saveSyncConfig()` | JSON `{ url, anonKey, roomId }` for Supabase Realtime (absent when local-only) |

**Payload & Quota Analysis:**
- **Seed Footprint**: The initial 9 demo volumes contain **615 body pages** (`5 × 50` book pages + `1 × 365` calendar pages) plus front-matter descriptors, totaling ~150 KB before user media.
- **Image & Canvas Sizing**:
  - `compressImageFile(file, 640, 0.82)` converts uploaded covers to JPEG Data URLs (`maxDim = 640`, typically ~45–135 KB as base64 strings).
  - `compressImageFile(file, 720, 0.82)` converts attached page photos to JPEG Data URLs (`maxDim = 720`, typically ~65–200 KB as base64 strings).
  - Brush ink overlays (`canvas.toDataURL('image/png')`) store lossless PNGs matching the editor container dimensions (~20–120 KB per sketched page).
- **Quota Risk**: Standard browser/WebView `localStorage` caps at ~5 MB (~5M UTF-16 code units in Chromium). Approximately **25–45 compressed photos/covers** or ~60–100 ink sketches will trigger `QuotaExceededError`. `window.EverydaySync.safeLocalSet()` wraps every `localStorage.setItem` in `try/catch` and displays `#storageToast` on overflow, preventing silent exceptions—however, further edits remain in-memory only until space is freed or data is backed up.

---

## 2. Full Feature & Control Inventory

### 2.1 Top Header & Global Navigation (`#libraryView`)

Button order inside `.cabinet-crown` → `.subtle-tools`: **`+ Bind`**, **`Pen`**, **`Vault`**, **`Lock`**.

| Control / Button | Selector / ID | Location | Mode Visibility | Action / Handler | Persistence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Brand Mark & Quill SVG | `.crown-brand`, `#everyday-quill-logo` | Header left (`#libraryView`), Lock card, Page `i` bookplate | All modes | Visual brand emblem (`Everyday`) | Static SVG symbol |
| `+ Bind` | `#btnOpenBookbinder` | Header right (`#libraryView`) | Library View | Resets `#binderForm`, mounts `.book-select` controls (`medium`, `cream`, `ruled`, `dear_diaries_daily`), opens `#bookbinderModal` | Opens modal; submit mutates `volumes` + `queueSave()` |
| `Pen` | `#btnTogglePenDrawer` | Header right (`#libraryView`) | Library View | Toggles `#penDrawer` modal (`setPenDrawerOpen`) editing default `runtime.state.pen` | Mutates `runtime.state.pen` + `queueSave()` |
| `Vault` | `#btnOpenVault` | Header right (`#libraryView`) | Library View | Opens `#vaultModal` (`setVaultModalOpen(true)`) and populates Volume/Shelf move dropdowns | Mutates via sub-actions |
| `Lock` | `#btnLockToggle` | Header right (`#libraryView`) | Library View | If `PIN_STORAGE_KEY` exists: locks app (`runtime.isLocked = true`, opens `#lockOverlay` unlock mode); else opens `#lockOverlay` PIN setup mode | Reads/writes `everyday_library_pin_v1` |

---

### 2.2 Cabinet & Shelf View (`#libraryView`)

#### Shelves & Single-Row Horizontal Sliding
- **Upper Shelf (`Dear Diaries`)**: `#dearDiariesShelf` (`.books-track`) — renders all `dear_diaries_*` volumes left-aligned (`justify-content: flex-start; align-items: flex-end;`), `scroll-snap-type: x mandatory`, hidden scrollbar, `scroll-snap-align: start` per book card.
- **Lower Shelf (`Vellum & Ink`)**: `#vellumShelfTrack` (`.books-track.books-track--vellum`) — single non-wrapping horizontal rail (`gap: 32px`, zero divider line) containing two side-by-side flow containers:
  - `#privateShelfRow` (`.vellum-zone.vellum-zone--private`, `flex: 0 0 auto; min-width: 96px`) — left-aligned Private Shelf volumes.
  - `#publicPressRow` (`.vellum-zone.vellum-zone--public`, `flex: 1 0 auto; min-width: 120px`) — flows immediately right of `#privateShelfRow`; dropping books into Private shifts Public rightward along `#vellumShelfTrack`.
- **Trackpad, Wheel & Panning (`bindShelfScrollTrack`)**: Hovering a shelf rail converts vertical mouse-wheel `deltaY` into horizontal scroll (`Shift` or active drag bypasses interception; discrete ticks step `>= 130px` smoothly to clear snap midpoints). Dragging empty shelf rail space pans horizontally without blocking book `draggable="true"`.

#### Book Cards, Drag-and-Drop, & Sidebar
- **Intrinsic Card Styling (`getIntrinsicCardStyle` / `getShelfBookSpec`)**: Volumes retain their intrinsic look (`tome`, `rulebook`, `linen`, `terracotta`, `editorial-white`, `modern-red`), custom `coverColor` gradient/light-cover text class, `coverImage` with CSS `coverCrop` (`scale`, `object-position`, `transform-origin`) + `.cover-scrim`, lining/tabular year numerals (`font-variant-numeric: lining-nums tabular-nums`), and 5 `shelfSize` scale factors (`size-pocket` `0.78`, `size-small` `0.88`, `size-medium` `1.0`, `size-tall` `1.08`, `size-folio` `1.15`).

| Control / Element | Selector / ID | Location | Mode Visibility | Action / Handler | Persistence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Shelf Book Card | `.tome-book` / `.vellum-book` | `#dearDiariesShelf`, `#privateShelfRow`, `#publicPressRow` | Library View | Click calls `selectVolume(vol.id)` (updates `.is-highlighted`, `aria-pressed`, and `#resumeHeroSlot`); drag (`bindBookDrag`) reorders or moves across `#dearDiariesShelf`, `#privateShelfRow`, and `#publicPressRow` via `moveVolumeToShelf()` | `activeVolumeId`, `selectedVolumeId`, `volumes` order & `section`, `queueSave()` |
| Pedestal Book Preview | `#btnHeroResume` | `#resumeHeroSlot` (`.hero-pocket-stage` `188px`, `.hero-book-stage` `178px`) | Library View | Renders exact selected book cover proportionally scaled (`--hero-scale` `0.95`–`0.73` across `pocket`–`folio`) so switching sizes never shifts Recent Musings; click opens target spread | `recordNavigation()` + `queueSave()` |
| `Open` Button | `#btnHeroOpen` | Below `#resumeHeroSlot` pedestal | Library View | Opens currently selected volume in `#bookView` (resuming `lastSpreadIndex` if it matches `lastEditedVolumeId`, else Spread `0`) | `recordNavigation()` + `queueSave()` |
| Recent Musing Slip | `.musing-slip` in `#recentMusingsList` | Right sidebar | Library View | Dynamically lists up to 4 most recently modified non-empty body pages sorted by `updatedAt`; click jumps straight to that spread | `recordNavigation()` + `queueSave()` |

---

### 2.3 Open-Book Workspace & Top Ribbon (`#bookView`)

`.book-top-strip` uses a 3-column CSS grid (`minmax(0, 1fr) auto minmax(0, 1fr)`) so `<` and `>` stay horizontally centered regardless of title/status width.

| Control / Button | Selector / ID | Location | Mode Visibility | Action / Handler | Persistence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `← Shelf` | `#btnBackToLibrary` | `.book-top-left` | Book & Calendar | Exits `#bookView`, clears `focus-active` and `activeSketchPageId`, returns to `#libraryView` and re-renders shelves | Read-only (prior edits already queued) |
| `Contents` / `Calendar` | `#btnGoFrontMatter` | `.book-top-left` | Book (`Contents`) / Calendar (`Calendar`) | Jumps to `runtime.spreadIndex = 0`, animates backward flip, records navigation | `lastEditedVolumeId`, `lastSpreadIndex`, `queueSave()` |
| Volume Badge & Status | `#activeBookBadge`, `#spreadStatusText` | `.book-top-left` | Book & Calendar | Displays active volume title and current range (`Front Matter · i–ii`, `Contents · iii–iv`, or `Pages X–Y`) | N/A |
| Previous Spread (`‹`) | `#btnPrevSpread` | `.book-top-nav` (center) | Book & Calendar | Decrements `runtime.spreadIndex`, triggers `animateFlip('back')`, renders spread (disabled at `0`) | `recordNavigation()` + `queueSave()` |
| Next Spread (`›`) | `#btnNextSpread` | `.book-top-nav` (center) | Book & Calendar | Increments `runtime.spreadIndex`, triggers `animateFlip('forward')`, renders spread (disabled at `maxSpread`) | `recordNavigation()` + `queueSave()` |
| `+ Add Page / Chapter` | `#btnNewPage` | `.book-top-right` | `'book'` body spreads only (`hidden` on front matter & `'calendar'`) | Calls `appendPage(vol)` to push a blank 51st+ body page and jump directly to it | `vol.pages`, `recordNavigation()`, `queueSave()` |
| `Pen & Paper` | `#btnBookPenToggle` | `.book-top-right` | Book & Calendar | Opens `#penDrawer` over `#bookView` without kicking back to Library | Edits `vol` styles + `pen.brushThickness` + `queueSave()` |
| `Focus` | `#btnFocusToggle` | `.book-top-right` | Book & Calendar | Toggles `body.focus-active` (hides `.book-top-strip`, exposes `#btnExitFocus`) | Ephemeral UI state (Esc / `← Shelf` clears) |
| `Exit Focus` | `#btnExitFocus` | Fixed top-right (`body.focus-active`) | Focus Mode | Removes `body.focus-active` | Ephemeral UI state |
| Page-Turn Overlay | `#flipOverlay` (`.flip-overlay`) | Right half of `.spread-grid` | Spread navigation | `animateFlip(dir)` sets active `.paper-*` class + computed `ui.rightLeaf` backgroundColor and runs `turnForward` / `turnBack` CSS 3D rotation (`0.44s`, spine shadow gradient) | Visual transition only |

#### Facing Writing Sheet Controls (`renderFacingLeaf`)

| Control / Element | Selector / Attribute | Location | Mode Visibility | Action / Handler | Persistence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Top Eyebrow Stamp | `.page-stamp` | Page top-left | Calendar (full date), Book (chapter title if assigned; else blank) | Displays read-only date (`Friday, January 1, 2027`) or assigned chapter title | Derived from `page.label` / `page.chapterTitle` |
| `+ Photo` | `[data-attach-photo]` | Page top-right | Book & Calendar | Stores `runtime.pendingPhotoPageId`, triggers `#pagePhotoInput`, compresses (`720px`, `0.82`) into `page.photos` | `page.photos`, `touchPage()`, `queueSave()` |
| `Brush Ink` / `Finish Brush` | `[data-brush-mode]` | Page top-right | Book & Calendar | Toggles `runtime.activeSketchPageId` enabling `.ink-canvas.is-drawing` Pointer Events capture | Sketch saved on `pointerup`/`pointercancel` |
| `Clear Ink` | `[data-clear-brush]` | Page top-right (when `sketchDataUrl` exists) | Book & Calendar | Clears `page.sketchDataUrl` and re-renders sheet | `page.sketchDataUrl = ''`, `touchPage()`, `queueSave()` |
| `☆ Bookmark` / `★ Bookmarked` | `[data-bm-page]` | Page top-right | `'calendar'` mode **only** | Toggles `page.bookmarked` (`aria-pressed`) | `page.bookmarked`, `touchPage()`, `queueSave()` |
| Page Heading Input | `[data-edit-title]` | Below `.page-top-meta` | Book & Calendar | Editable heading (`""` by default in Calendar diaries) | `page.title`, `touchPage()`, `queueSave()` |
| Polaroid Caption & Delete | `.polaroid-caption`, `.polaroid-del` (`[data-del-photo]`) | `.page-photos-bar` (scrolls horizontally at 4+ photos) | Book & Calendar | Edits `photo.caption` or splices photo from `page.photos` | `page.photos`, `touchPage()`, `queueSave()` |
| Ruled Sheet Editor & Ink Canvas | `[data-edit-body]`, `[data-ink-canvas]` | `.sheet-body-wrap` (min 15 lines; `ResizeObserver` synced) | Book & Calendar | Edits `page.body` (updates live `[data-wc]` word count, `--custom-rule` repeating gradient when `vol.isRuled`); captures strokes with active `inkColor` and `brushThickness` | `page.body`, `page.sketchDataUrl`, `touchPage()`, `queueSave()` |
| `+ Add Page` (Unwritten Sheet) | `[data-add-blank-page]` | Odd trailing right leaf | `'book'` mode only | Appends a new blank page on trailing empty leaf | `vol.pages`, `queueSave()` |

---

### 2.4 Mode Distinction & Front Matter (Pages `i–ii+`)

| Feature | Book Mode (`mode: 'book'`) | Calendar Diary Mode (`mode: 'calendar'`) |
| :--- | :--- | :--- |
| **Default Volumes** | `2024`, `2025`, `2026`, `Rulebook`, `Private Musings Vol. 1`, `The Alchemist's Journal`, `Sapiens`, `1984` | `2027` (plus any new `dear_diaries_daily` bound year) |
| **Page Seeding** | Minimum 50 pages (`buildBookPages`); `+ Add Page / Chapter` appends pages | Leap-year-aware 365/366 dated pages (`isLeapYear(year)`) |
| **Page ii Heading & Ribbon** | `Contents` | `Calendar` |
| **Index & Overflow** | Lists only `pg.isChapterStart && pg.chapterTitle`; >14 rows paginate into overflow spreads (`iii–iv`, `v–vi`, +2 pages/spread) | Page `i` shows 2×6 month grid (`Jan–Jun`, `Jul–Dec`) with themed `.fm-cal-popover` day pickers; Page `ii` stays blank until searching or toggling `★ Bookmarks` |
| **Bookmarks** | Hidden on sheets and Page `ii` | Active (`[data-bm-page]` + `#fmBmFilter`) |

#### Front Matter Controls (Page `i` & Page `ii`)

| Control / Button | Selector / ID | Location | Mode Visibility | Action / Handler | Persistence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Edit Cover` | `#btnEditCover` | Page `i` cover banner | Book & Calendar | Opens `#coverEditorModal` for active volume | Saves via `#coverEditorForm` |
| Inline Title & Subtitle Edit | `#btnEditVolMeta` (or `dblclick`), `#fmMetaEditForm`, `#btnSaveVolMeta`, `#btnCancelVolMeta` | Page `i` below banner | Book & Calendar | Toggles inline inputs `#fmEditTitleInput` & `#fmEditSubtitleInput`; updates `vol.title`, `vol.subtitle`, badge, shelves, and hero slot | `vol.title`, `vol.subtitle`, `queueSave()` |
| 2×6 Month Grid & Day Popovers | `#fmMonthGridWrap`, `[data-month-btn]`, `.fm-cal-popover`, `[data-pick-date]` | Page `i` | `'calendar'` only | Opens themed monthly calendar highlighting authored/bookmarked days; clicking a day jumps via `openDailyDate()` | `recordNavigation()`, `queueSave()` |
| Jump to Page (`1–N`) | `#fmPageJumpForm`, `#fmPageJumpInput`, `#fmPageJumpGo` | Page `i` | `'book'` only | Validates `1..bodyPages.length` and flips to target spread via `jumpToBodyPageNumber()` | `recordNavigation()`, `queueSave()` |
| Book Style: Paper Stock | `#fmStylePaper` (`.book-select`) | Page `i` `.fm-book-style` | Book & Calendar | Sets `vol.paperColor` (`cream`, `white`, `kraft`, `pastel-*`) and updates CSS token theme live | `vol.paperColor`, `queueSave()` |
| Book Style: Ruling Lines & Color | `#fmStyleRuling` (`.book-select`), `#fmStyleRuleColor` | Page `i` `.fm-book-style` | Book & Calendar | Toggles `vol.isRuled` (`ruled`/`plain`), enables/disables color picker, sets `vol.ruleColor` | `vol.isRuled`, `vol.ruleColor`, `queueSave()` |
| Book Style: Font Family & Size | `#fmStyleFont` (`.book-select`), `#fmStyleFontSize` | Page `i` `.fm-book-style` | Book & Calendar | Sets `vol.fontFamily` & `vol.fontSize` (`16–30px`) and calls `syncPenStyles()` | `vol.fontFamily`, `vol.fontSize`, `queueSave()` |
| Book Style: Shelf Size & Ink Swatch | `#fmStyleShelfSize` (`.book-select`), `[data-book-ink]` | Page `i` `.fm-book-style` | Book & Calendar | Updates `vol.shelfSize` (`shelfSizeExplicit = true`) + re-renders library, or sets `vol.inkColor` | `vol.shelfSize`, `vol.inkColor`, `queueSave()` |
| Book Style: Shelf / Position | `#fmStyleShelfPlacement` (`.book-select`) | Page `i` `.fm-book-style` | Book & Calendar | Calls `moveVolumeByPlacement(vol.id, val)` to move book to Dear Diaries (Position 1 / End), Private Shelf, or Public Press | `volumes` order & `section`, `queueSave()` |
| Index Search & Bookmark Filter | `#fmSearch`, `#fmBmFilter` | Page `ii` | Search: Both; `#fmBmFilter`: `'calendar'` only | Updates `runtime.tocFilter` / `runtime.tocBookmarksOnly` and re-renders `.fm-index-list` in place without losing search input focus | Ephemeral filter state |
| `+ Add Chapter` Form | `#fmAddChapterForm`, `#fmChapterPageInput`, `#fmChapterTitleInput`, `#fmAddChapterBtn` | Page `ii` | `'book'` only | Marks `bodyPages[pageNum - 1]` with `isChapterStart = true`, `chapterTitle`, recalculates overflow spreads (`syncFrontMatterMetadata`), sorts by page order | `page.isChapterStart`, `page.chapterTitle`, `queueSave()` |
| Chapter Edit / Delete / Jump | `[data-jump-page]`, `[data-edit-chapter]`, `[data-chapter-edit-form]`, `[data-remove-chapter]` | Page `ii+` `.fm-index-list` | `'book'` (Edit/Del); Both (Jump) | Jumps to target page spread, opens inline page/title form to move or rename chapter, or clears `isChapterStart` | `vol.pages`, `touchPage()`, `queueSave()` |

---

### 2.5 Modals & Tools

#### A. Bookbinder Studio (`#bookbinderModal`)

| Field / Button | Selector / ID | Behavior & Validation | Persistence |
| :--- | :--- | :--- | :--- |
| Shelf & Purpose | `#binderSection` (`.book-select`) | Picks `dear_diaries_daily` (`'calendar'`), `dear_diaries_story` (`'book'`), `private_shelf` (`'book'`), or `public_press` (`'book'`) | Sets `vol.section`, `vol.mode`, `vol.cardStyle` |
| Book Title / Year & Subtitle | `#binderTitle`, `#binderSubtitle` | Daily diaries validate `/\b(\d{4})\b/` in `1900..2100`; live-updates `#binderCoverPreview` | `vol.title`, `vol.year`, `vol.subtitle` |
| Paper, Ruling, Rule Color, Shelf Size | `#binderPaper`, `#binderRuling`, `#binderRuleColor`, `#binderShelfSize` | Custom `.book-select` controls + `<input type="color">` | `vol.paperColor`, `vol.isRuled`, `vol.ruleColor`, `vol.shelfSize` |
| Cover Image, Color & Cropper | `#binderCover`, `#binderCoverColors`, `#binderCoverPreview`, `#binderCoverZoom`, `#btnBinderResetCrop`, `#btnBinderRemoveCover` | Compresses upload (`640px`, `0.82`), supports swatch choice, `1.00x–2.50x` zoom, and pointer drag panning (`coverCrop`) | `vol.coverColor`, `vol.coverImage`, `vol.coverCrop` |
| `Cancel` / Close / `Bind & Open` | `#btnCancelBinder`, `#btnCloseBinder`, `button[type="submit"]` | Dismisses or creates `newVol` (with fallback compression if needed), pushes to `volumes`, calls `openVolumeInSpread(id, 0)` | `volumes`, `recordNavigation()`, `queueSave()` |

#### B. Cover Studio (`#coverEditorModal`)
- Triggered by Page `i` `#btnEditCover` or Vault `#btnVaultEditCover`.
- Shares `createCoverStudio()` with `#coverEditPreview` (`.cover-crop-stage--lg`), `#coverEditZoom`, `#btnResetCoverCrop`, `#coverEditFile`, `#btnRemoveCoverImage`, `#coverEditColors`, `#btnCancelCoverModal`, and `#btnSaveCoverModal` (`vol.coverColor`, `vol.coverImage`, `vol.coverCrop` -> `queueSave()`).

#### C. Pen & Paper Studio (`#penDrawer`)
- **Context-Aware**: Inside `#bookView`, font (`#fontSelect`), ink swatches (`#inkSwatches`), and font size (`#fontSizeSlider`, `16–30px`) update the active volume (`getActiveVolume()`); in `#libraryView`, they update global defaults (`runtime.state.pen.*`). `#brushSlider` (`1–12px`) always updates `runtime.state.pen.brushThickness`. Closed via `#btnClosePenModal`, backdrop click, or `Escape`.
- **Brush Ink Canvas (`bindCanvas`)**: Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel` + `setPointerCapture`), `ResizeObserver` + `fullscreenchange` resyncing redrawing `page.sketchDataUrl` to full `(canvas.width, canvas.height)`.

#### D. Vault (`#vaultModal`), Lock Screen (`#lockOverlay`), & Sync Modal (`#syncModal`)

| Control / Button | Selector / ID | Behavior | Persistence |
| :--- | :--- | :--- | :--- |
| `Set / Change PIN` | `#btnConfigurePin` | Closes Vault, opens `#lockOverlay` in `setup` mode (`/^\d{4,8}$/`) | SHA-256 hex stored in `everyday_library_pin_v1` |
| `Remove PIN` | `#btnRemovePin` (hidden if unset) | `window.confirm`, then `localStorage.removeItem(PIN_STORAGE_KEY)` | Clears `everyday_library_pin_v1` |
| `Cloud Sync` | `#btnConfigureSync` (`#syncLabel`) | Opens `#syncModal` (`#syncUrlInput`, `#syncKeyInput`, `#syncRoomInput`, `#btnClearSync` for Local Only, `Save & Connect` form) | Saves/clears `everyday_library_sync_v1` |
| Move Volume Shortcut | `#vaultMoveVolumeSelect`, `#vaultMoveShelfSelect` | Custom `.book-select` pair moving **any** volume via `moveVolumeByPlacement()` | `volumes` order & `section`, `queueSave()` |
| `Edit Cover` | `#btnVaultEditCover` | Closes Vault, opens `#coverEditorModal` for `getActiveVolume()` | Saves to `vol` cover fields + `queueSave()` |
| `Export Active Volume (.md)` | `#btnExportMarkdown` | Builds `# Title` + `## Page` Markdown blob and triggers `<a download="*.md">` | Client file download |
| `Delete Volume` (PIN-Protected) | `#btnDeleteVolume`, `#vaultDeletePanel`, `#deleteVolumeSelect`, `#deleteVolumePinInput`, `#btnCancelDeleteVolume`, `#btnConfirmDeleteVolume` | Requires `volumes.length > 1`; if PIN is set, requires `verifyStoredPin(pin)`; removes target volume, updates fallback `activeVolumeId`/`selectedVolumeId`/`lastEditedVolumeId`, returns to Library | Mutates `volumes`, `queueSave()` |
| Lock Screen (`#lockOverlay`) | `#lockForm`, `#pinInput`, `#lockSubmitBtn`, `#lockCancelBtn` | On startup or manual lock, hides `#libraryView` & `#bookView` until `verifyStoredPin()` passes (`setup` mode exposes `#lockCancelBtn` and `Escape`) | Verifies/writes `everyday_library_pin_v1` |

---

## 3. Data Schema Example (`everyday_library_v1`)

```json
{
  "updatedAt": "2026-12-18T15:30:00.000Z",
  "lastModifiedBy": "6f3e8c24-9c12-4c28-9f5c-3d44f0a8e11b",
  "activeVolumeId": "diary-2027",
  "selectedVolumeId": "diary-2027",
  "lastEditedVolumeId": "diary-2027",
  "lastSpreadIndex": 1,
  "pen": {
    "fontFamily": "Caveat",
    "color": "#241D1A",
    "fontSize": 21,
    "brushThickness": 2
  },
  "volumes": [
    {
      "id": "diary-2027",
      "mode": "calendar",
      "cardStyle": "tome",
      "shelfSize": "medium",
      "section": "dear_diaries_daily",
      "tomeTheme": "tome-cognac",
      "year": 2027,
      "title": "2027",
      "subtitle": "Daily Chronicle · Starts Jan 1, 2027",
      "paperColor": "cream",
      "isRuled": true,
      "ruleColor": "#DDD2BC",
      "coverColor": "#4E301B",
      "coverImage": "",
      "coverCrop": { "scale": 1, "posX": 50, "posY": 50 },
      "frontMatterPages": [
        { "id": "diary-2027-fm-1", "roman": "i", "frontMatter": true, "isIndex": false },
        { "id": "diary-2027-fm-2", "roman": "ii", "frontMatter": true, "isIndex": true }
      ],
      "pages": [
        {
          "id": "2027-01-01",
          "dateStr": "2027-01-01",
          "label": "Friday, January 1, 2027",
          "title": "A Day at the Docks",
          "body": "First page of 2027...",
          "photos": [{ "dataUrl": "data:image/jpeg;base64,...", "caption": "Harbor morning" }],
          "sketchDataUrl": "data:image/png;base64,...",
          "bookmarked": false,
          "updatedAt": "2026-12-18T15:25:10.000Z"
        }
      ]
    }
  ]
}
```

---

## 4. Desktop Portability & Dormant Sync Model

### 4.1 How Local-First & Dormant Sync Works Today
- **Offline / Local-Only Default**: On `init()`, `window.EverydaySync.loadLocalData(seedState)` reads `everyday_library_v1` directly from `localStorage` (or seeds on first launch). `connectRealtime()` checks `loadSyncConfig()`; if `everyday_library_sync_v1` is absent, empty, or offline without `window.supabase`, it tears down any channel cleanly, reports status `'Local'`, and stays 100% dormant.
- **Live Sync When Configured (`js/sync.js` & `supabase/schema.sql`)**:
  - `persistData()` stamps `updatedAt` and per-tab `CLIENT_ID`, writes locally first, and pushes to `public.everyday_vault` (`room_id`, `payload`, `updated_at`).
  - `connectRealtime()` sends `x-room-id` header (enforced by `"Scoped room header access"` RLS in `supabase/schema.sql`), compares `updatedAt` (`isRemoteNewer`) to avoid clobbering newer state, pushes local state if a room is empty, ignores self-echoes (`incoming.lastModifiedBy === CLIENT_ID`), and defers DOM re-renders in `app.js` if the user is actively typing (`isEditingTextInBook()` -> `runtime.pendingRemoteRender`).

### 4.2 Desktop Packaging Checklist (Tauri / `pywebview`)
1. **Bundle Fonts & Assets Locally**: Download Google Fonts (`.woff2`) and remove/fallback external CDN links (`fonts.googleapis.com`, `@supabase/supabase-js`) so offline desktop launches render exact typography with zero network stall.
2. **Replace `localStorage` 5 MB Limit**: Swap `window.EverydaySync` storage adapter (`readStoredPayload` / `safeLocalSet`) to call a native Tauri command or `pywebview.api` saving `library.json` (plus separate image blobs on disk inside the user's AppData/Documents folder) so photos/ink sketches never hit browser `QuotaExceededError`.
3. **Preserve `window.crypto.subtle` Secure Context**: Ensure the desktop shell loads via a secure custom origin (`tauri://localhost` or `https://tauri.localhost` / `http://127.0.0.1` in pywebview) so SHA-256 PIN hashing works without falling back to plaintext.
4. **Native Fullscreen Integration**: Wire `#btnFocusToggle` or `F11` to the desktop window fullscreen API if desired so Focus Mode engages `.is-fullscreen` tight viewport layout automatically.
5. **Add Full JSON Snapshot Backup/Restore**: Expose library-wide `.json` export/import before shipping so users can migrate vaults cleanly across machines.

---

## 5. Known Issues & Audit Findings

1. **Missing JSON Snapshot Export/Import in `#vaultModal`**: While `#btnExportMarkdown` exports the active volume as `.md` and `js/sync.js:38` instructs users on quota warnings to *"export a backup or remove large images"*, there is currently **no `.json` full-library export or import control** in `#vaultModal` or `js/app.js`.
2. **Focus Mode vs. Fullscreen Coupling**: Clicking `#btnFocusToggle` ("Focus") hides `.book-top-strip` via `body.focus-active`, whereas the tight zero-scroll `100dvh` book framing (`css/style.css:1423-1514`) only activates on native fullscreen (`:fullscreen`, `body.is-fullscreen`, `@media (display-mode: fullscreen)`).
3. **Left-Page / Spread Boundary on `animateFlip`**: `.flip-overlay` (`css/style.css:2560-2573`) is anchored strictly to the right leaf (`left: 50%; width: 50%`) and reads `ui.rightLeaf`'s computed background color (`js/app.js:1555-1558`), while `.spread-grid` has `perspective: 2200px` without `overflow: hidden` on `.hardcover-frame`, allowing rotated page corners to extend slightly past the frame during the 440 ms animation.
4. **Local-Only `localStorage` Ceiling (~5 MB)**: Unlimited polaroid photos (`720px`) and PNG ink overlays will eventually trigger `QuotaExceededError` in web browsers until media is offloaded to IndexedDB or desktop file storage.
5. **Dormant Sync & Room Privacy**: Supabase `x-room-id` header scoping secures PostgREST queries against enumeration, whereas Realtime subscriptions (`supabase/schema.sql:11-13`) do not validate custom headers—requiring Option 2 (`auth.uid()`) or Option 3 (client-side `AES-GCM` encryption) before untrusted multi-tenant use.
6. **Dead Code Cleanup Candidates**: Remove unused `formatFullDate()` (`js/app.js:1228-1236`), the 6 unused legacy CSS selectors (`.activity-heading`, `.parchment-select`, `.tome-cover-img`, `.hero-mini-tome`, `.hero-mini-label`, `.fm-date-picker`), and the unreachable unfiltered 1st-of-month branch inside `getCalendarIndexEntries()` (`js/app.js:1365-1375`).
7. **Title Tag Leftover**: `index.html:6` still reads `<title>Everyday - My Digital Library</title>` while the in-app header brand reads strictly `Everyday`.
