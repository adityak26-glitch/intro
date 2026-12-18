# Aditya Kaushal · Digital Portfolio

A responsive static portfolio for an engineering student offering websites, ecommerce, AI assisted ad creative and web interfaces.

**Live site:** [Portfolio](https://adityak26-glitch.github.io/intro/)  
**Interactive project:** [LabLoop](https://adityak26-glitch.github.io/intro/projects/labloop/)  
**Featured external project:** [SnakeCharmers](https://snakecharmers.vercel.app/), a warehouse optimization dashboard.

## Files

- `index.html` contains the portfolio content and project cards.
- `style.css` contains the responsive portfolio design.
- `script.js` handles concept dialogs and the mobile menu.
- `knot.js` renders the slowly rotating 3D hero illustration. It uses the included image as a fallback and respects reduced motion preferences.
- `assets/` contains the original illustrations and the portfolio mark.
- `projects/labloop/` contains the standalone LabLoop demo and its styles and script.
- `tools/render_hero.py` can regenerate the hero artwork. It requires Python, NumPy and Pillow. The published site uses the included image and needs no build step.

## LabLoop

LabLoop explores a small but important problem in shared labs. Equipment can be returned late or with a changed condition that nobody records. The demo lets visitors add equipment, record a checkout and due date, record a return and condition notes, search the inventory and view recent activity.

The demo starts with fictional sample equipment. Changes are stored in the current browser on the current device. There is no shared database, account system or server. If browser storage is unavailable, changes last only for the current page session.

## Edit locally

Open `index.html` for a quick preview. For a local web server, run `python -m http.server 8000` from this folder and visit `http://localhost:8000/`.

Edit the portfolio text in `index.html`, concept descriptions in `script.js`, and styles in `style.css`. Edit LabLoop in its project folder. The three design concepts use original illustrations and are labeled as concepts. Review the listed skills and contact details before sharing.

## Publish

This repository is set up for GitHub Pages from the `main` branch and repository root. Changes committed to `main` are published by GitHub Pages. In repository settings, open Pages to see the deployment status and site address.
