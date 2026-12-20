<div align="center">
  <img src="assets/icon.ico" alt="Everyday Logo" width="84" />
  <h1>Everyday</h1>
  <p><strong>A local-first desktop diary and digital bookshelf built for calm, private writing.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white" />
    <img src="https://img.shields.io/badge/Python-pywebview-3776AB?style=flat-square&logo=python&logoColor=white" />
    <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
    <img src="https://img.shields.io/badge/Privacy-Local--First-4B2E1E?style=flat-square" />
  </p>
</div>

---

## Why I Built Everyday
I’ve been journaling in Microsoft Word since 2024, and over time I wanted something that actually felt like opening a private desk diary; no cloud accounts, no clutter, and no flat documents. So I built **Everyday**, with development assistance from Gemini, as a standalone Windows desktop app to bring my yearly diaries and personal books into one distraction-free place.

## Preview
<table align="center">
  <tr>
    <th align="center">Library Bookshelf</th>
    <th align="center">Open Book Spread</th>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/bookshelf-home.png" alt="Library Bookshelf" width="480" />
    </td>
    <td align="center">
      <img src="assets/screenshots/book-open.png" alt="Open Book Spread" width="480" />
    </td>
  </tr>
</table>

## Key Features
- **Local-First & Private:** All entries stay on your machine (`localStorage`) protected by a SHA-256 PIN lock; zero cloud dependencies.
- **Dual-Page Facing Spreads:** Realistic book layout with a clean 19-line writing area, custom paper stock, ink swatches, and ruling styles.
- **Yearly Diaries & Books:** Organize volumes under *Dear Diaries* and *Vellum & Ink* with custom covers and spine titles.
- **Per-Volume Keyword Search:** Fast search scoped directly inside each book or diary.
- **True Desktop Experience:** Packaged via PyInstaller (`Everyday.exe`) with deterministic `F11` fullscreen/maximize support and dark-mode window framing.

## Download & Run
Download the latest Windows executable from the **[Releases](../../releases)** page and run `Everyday.exe`.

### Build From Source
```bash
git clone [https://github.com/technopath-08/everyday.git](https://github.com/technopath-08/everyday.git)
cd everyday
python main.py
