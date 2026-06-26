# Trouble Ticket Tracker

A simple IT help desk trouble ticket tracker. Runs entirely in the browser — no server, no build step, no dependencies.

## Features

- Add tickets with title, description, priority, and status
- Dashboard showing ticket counts by status
- Search tickets by title or description
- Filter by status or priority
- Update a ticket's status inline
- Delete tickets
- Data persists across page reloads via `localStorage`
- Sample tickets loaded on first visit
- **Reset Demo Data** button restores the original sample tickets (confirms before resetting)

## How to run locally

**Option 1 — Open directly in a browser**

Double-click `index.html`. Most features will work, but some browsers restrict `localStorage` for `file://` URLs. If you see a blank page or errors, use Option 2.

**Option 2 — Use a local web server (recommended)**

If you have Python installed, open a terminal in this folder and run:

```bash
# Python 3
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

**Option 3 — VS Code Live Server**

Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer), right-click `index.html`, and choose **Open with Live Server**.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Source**, select your branch (usually `main`) and the root folder (`/`).
4. Save. GitHub will give you a URL like `https://yourusername.github.io/trouble-ticket-tracker/`.

No build step needed — GitHub Pages serves the static files directly.

## File structure

```
trouble-ticket-tracker/
├── index.html        # Page structure
├── css/
│   └── styles.css    # All styles
├── js/
│   └── app.js        # All JavaScript logic
└── README.md
```

## Technologies

- HTML5
- CSS3 (custom properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- `localStorage` for persistence

No frameworks. No npm. No build tools.
