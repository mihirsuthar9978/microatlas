# Indus Microatlas

A static site for browsing 163 development boards (microcontrollers, Linux SBCs and robot
controllers) available in India: filter and search the catalog, compare boards side by side,
and get a shortlist from the board advisor.

Everything lives in `dist/` and needs no build step: open `dist/index.html` or serve the folder.

- `boards.js`: board data (`boards`) and photo mapping (`photos`, which keeps each photo's author and license)
- `app.js`: catalog, filters, sorting and the compare dialog
- `advisor.js`: rule-based board advisor (runs entirely in the browser)
- `style.css`, `fonts/`: styles and self-hosted fonts (Nunito Sans, JetBrains Mono)
- `photos/`: board photos
