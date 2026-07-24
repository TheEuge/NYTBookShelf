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

- `core` - Core utilities and configuration.
- `features` - Feature-specific modules like book fetching and reviews.
- `app` - App initialization and orchestration logic.

## Quick start

### For other devs

If you want to work on this project yourself, clone the repo first:

```bash
git clone <repo-url>
cd <repo-folder>
```

Then install packages and start the app:

```bash
npm install
npx serve .
```

If you already have the project folder, just run:

```bash
npm install
```

Add your NYT API key in 'js/modules/core/config.js':

```js
export const API_KEY = 'YOUR_API_KEY_HERE';
```

Run a local server:

```bash
npx serve .
```

You can also use any static server you like, such as Python's `http.server`:

```bash
python3 -m http.server 8000
```

Then open the local URL shown in your terminal.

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
