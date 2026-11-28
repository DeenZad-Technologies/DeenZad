# AgriGuard – Agricultural Warehouse Quality Inspection System

## Files
- `index.html` – page structure and navigation
- `styles.css` – responsive UI styling for desktop and mobile
- `script.js` – sample data, inspection evaluation, warnings, maintenance tasks, search and CSV export

## Run it
1. Extract the ZIP file.
2. Open `index.html` in a modern browser.
3. Navigate using the left menu (on mobile, use the menu button).

## Inspection logic in this prototype
- Any **Critical issue** results in **QUARANTINE**.
- One or more **Needs attention** selections result in **CAUTION**.
- All **Acceptable** selections result in **PASS**.

## Important limitation
This is a front-end demonstration. Sample records are stored in browser memory and reset when the page is refreshed. It does not yet have a backend, database, user authentication, multi-user access, or validated crop-specific standards. Those are required before operational deployment.
