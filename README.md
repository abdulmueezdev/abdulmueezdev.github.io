# Abdul Mueez Shahid — Portfolio

[View the live portfolio](https://abdulmueezdev.github.io/)

An interactive CRT monitor introduces selected projects, a draggable 3D tech globe, and an expanding services gallery.
Web Audio sound effects accompany interactions, and a custom cloud transition opens the contact form.

## Tech stack

- React and TypeScript, built with Vite
- Lenis for scrolling, Motion for transitions, and the Web Audio API for sound
- Formspree for contact form delivery
- GitHub Actions for deployment to GitHub Pages

## Project structure

```text
src/                 React components, hooks, styles, and bundled assets
public/              Fonts, images, sound effects, and static files
.github/workflows/   GitHub Pages deployment
vite.config.ts       Build settings and section page generation
```

## Local development

Install dependencies and start the development server with Node.js 20 and npm.

```sh
npm install
npm run dev
```

Build the production site in `dist/` and preview it locally.

```sh
npm run build
npm run preview
```
