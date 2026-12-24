# M Muthu Sahana Portfolio

A responsive, single-page Paris-themed personal portfolio built with HTML, CSS and vanilla JavaScript. Navigate between sections with smooth scrolling.

## Run locally

Open `index.html` directly in a browser, or run a simple local server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Files

- `index.html` — homepage and all portfolio sections
- `style.css` — theme variables, Paris visual design, smooth scrolling and responsive styles
- `script.js` — active section navigation, theme toggle, lightbox and interactions
- `assets/images/profile/` — profile photograph
- `assets/images/creative/` — supplied artwork
- `assets/images/achievements/` — supplied certificates
- `assets/images/references/` — Paris scenery illustrations used as page backgrounds

## Customise animations

Animation settings are controlled by CSS custom properties in `style.css`, including `--duration`, `--duration-fast`, `--ease`, `--ease-out`, `--hover-lift` and `--reveal-distance`. Smooth in-page navigation respects reduced-motion preferences.

The Interests & Skills section uses gold-framed cards connected by a dotted route that draws as you scroll; the cards stack into a vertical timeline on smaller screens.

The decorative butterfly follows a left-to-right spiral behind the content from the home call-to-action to each section heading, growing in flight and shrinking as it lands.

Achievements use a perspective carousel with category filters, previous/next controls and swipe navigation; selecting a certificate opens the image viewer.

## GitHub Pages

Push the project files to a repository, open repository Settings → Pages, and select the branch and `/ (root)` folder. Relative paths in this project are compatible with GitHub Pages.
