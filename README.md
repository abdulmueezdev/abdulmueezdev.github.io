# Abdul Mueez Shahid — Portfolio

[View the live portfolio](https://abdulmueezdev.github.io/)

An interactive CRT monitor introduces selected projects, a draggable 3D tech globe, and an expanding services gallery.
Web Audio sound effects accompany interactions, and a custom cloud transition opens the contact form.

## Desktop walkthrough

[Watch the 1080p60 portfolio video](docs/portfolio_desktop_1080p60.mp4) (40 seconds, MP4).

## Tech stack

- React and TypeScript, built with Vite
- Lenis for scrolling, Motion for transitions, and the Web Audio API for sound
- Formspree for contact form delivery
- GitHub Actions for deployment to GitHub Pages

## Project structure

```text
src/                 React components, hooks, styles, and bundled assets
public/              Fonts, images, sound effects, and static files
docs/                Repository documentation and portfolio video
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
