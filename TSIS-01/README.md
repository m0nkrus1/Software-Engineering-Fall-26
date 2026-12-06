# Rauan Aldaniyazov — Personal Website

Static personal portfolio website for Rauan Aldaniyazov (KBTU, Information Systems), supporting three languages (`kk`, `ru`, `en`).

- **Live:** https://xcarsk.42web.io

## Stack

- **HTML5** — semantic layout and accessible landmarks (`index.html`)
- **CSS3** — responsive layout, custom properties, grid and showcase styles (`style.css`)
- **Vanilla JS** — client-side `kk`/`ru`/`en` language switching, `localStorage` persistence, mobile menu, and `mailto:` form validation (`app.js`, `content.js`)

## File Structure

- `index.html` — page markup and section structure
- `style.css` — styling, responsive breakpoints, and component layout
- `app.js` — rendering from `CONTENT`, language switcher, navigation drawer, and contact form handler
- `content.js` — localized copy (`kk`, `ru`, `en`) and `CONTACT_EMAIL`

## Local Run

Start a local static server in the project directory:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.
