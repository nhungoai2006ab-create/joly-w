---
name: joly-workspace-instructions
description: "Always-on workspace instructions for the joly frontend project (Vite + vanilla JS + CSS)."
applyTo: "**"
---

## Project summary

- Vanilla frontend project built with Vite (`type: module`).
- Primary UI files: `index.html`, `dashboard.html`, `test1.html`...`test5.html`.
- Application code under `src/` and styles under `src/*.css`.
- Auxiliary scripts: `replace.py`, `update_business.js`, `update_brutalist.js`.

## Key commands

- `npm install`
- `npm run dev` - start local development server
- `npm run build` - create production assets
- `npm run preview` - preview built output

## Architecture

- No framework. Pure HTML/CSS/JS and Vite bundling.
- `src/main.js` contains landing page logic and form handling.
- `src/dashboard.js` + `src/counter.js` are dashboard widgets.
- `src/style.css` includes global theme tokens and utility classes.

## Conventions

- Keep JavaScript modular under `src/`.
- Use CSS custom properties for theme colors and radii.
- Vietnamese text/content is primary locale; maintain current tone.
- Avoid introducing framework-specific patterns (React/Vue) unless a new architecture is explicitly approved.

## Quality guardrails

- Keep dependencies minimal (currently only Vite). Avoid adding heavy libraries without justification.
- Changes should preserve:
  - responsive behavior in `dashboard.html`
  - theme token usage in `src/style.css`
  - assembly of local static assets in `img/` and `public/`

## Typical tasks

- Add a new landing section to `index.html` and update `src/style.css`.
- Improve dashboard widgets in `src/dashboard.js`.
- Add tests via manual smoke scripts or document steps (project has no test framework set up yet).

## Tips for AI assistant prompts

- "Read project structure, then propose a safe enhancement for the dashboard analytics UI."
- "Given `src/main.js`, suggest a smaller DOM update path for form validation and submission handling."
- "How to add a mobile-first navigation menu for `index.html` using existing CSS variables?"
- "What is the best minimal way to add unit tests to this project?"

## Link, don't embed

- Use external docs instead of repeating large sections when possible.
- Reference `package.json` for script names.
- Reference `src/style.css` for current design tokens.
