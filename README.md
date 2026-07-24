# NYT Bookshelf

This is a small app where you can browse NYT best-seller books.
You can pick a category, choose a date, and load the book list.
If you click a book, you get more details and reviews in a popup modal window.

## What it can do

- Load book categories from NYT
- Let you search categories
- Let you choose a date
- Show books for that category / date
- Split results into pages
- Open a modal with book info + reviews
- Show loading spinners if internet/images are slow

## Built with

- HTML, CSS, JavaScript
- jQuery + Bootstrap
- Vitest (for tests)

## Architecture

The app follows a modular architecture with separate modules for core functionality, features, and UI components. The main modules include:

- `js/modules/core/` - Core utilities and configuration.
- `js/modules/features/` - Feature-specific modules like book fetching and reviews.
- `js/modules/ui/` - UI components and helpers.

## Quick start

1. Install packages:

```bash
npm install
```

2. Add your NYT API key in [js/modules/core/config.js](js/modules/core/config.js):

```js
export const API_KEY = 'YOUR_API_KEY_HERE';
```

3. Run a local server:

```bash
npx serve .
```
or use any static server of your choice like Python's `http.server` run within the project folder:

```bash
python3 -m http.server 8000
```
4. Open the local URL shown in your terminal.

## Run tests

Run once:

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

## Notes

- This app needs internet access because it calls NYT APIs.
- If the review endpoint is unstable, the app uses fallback logic.
