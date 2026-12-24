# Abdul Mueez Shahid — Portfolio

[View the live portfolio](https://abdulmueezdev.github.io/)

An interactive CRT monitor introduces selected projects, a draggable 3D tech globe, and an expanding services gallery.
Web Audio sound effects accompany interactions, and a custom cloud transition opens the contact form.

## Screenshots

Live site captures at desktop (1366×768) and mobile (390×844). Select an image to view it at full size.

| Section | Desktop | Mobile |
| --- | --- | --- |
| Hero | <a href="docs/screenshots/desktop-hero.png"><img src="docs/screenshots/desktop-hero.png" alt="Hero on desktop" width="520"></a> | <a href="docs/screenshots/mobile-hero.png"><img src="docs/screenshots/mobile-hero.png" alt="Hero on mobile" width="140"></a> |
| Selected Work | <a href="docs/screenshots/desktop-work.png"><img src="docs/screenshots/desktop-work.png" alt="Selected Work on desktop" width="520"></a> | <a href="docs/screenshots/mobile-work.png"><img src="docs/screenshots/mobile-work.png" alt="Selected Work on mobile" width="140"></a> |
| Skills & Assets | <a href="docs/screenshots/skills-desktop.png"><img src="docs/screenshots/skills-desktop.png" alt="Skills and rotating TechGlobe on desktop" width="520"></a> | <a href="docs/screenshots/skills-mobile.png"><img src="docs/screenshots/skills-mobile.png" alt="Skills and rotating TechGlobe on mobile" width="140"></a> |
| Services | <a href="docs/screenshots/services-desktop.png"><img src="docs/screenshots/services-desktop.png" alt="Six-card Services gallery on desktop" width="520"></a> | <a href="docs/screenshots/services-mobile.png"><img src="docs/screenshots/services-mobile.png" alt="Six-card Services gallery on mobile" width="140"></a> |
| Profile | <a href="docs/screenshots/profile-desktop.png"><img src="docs/screenshots/profile-desktop.png" alt="Profile on desktop" width="520"></a> | <a href="docs/screenshots/profile-mobile.png"><img src="docs/screenshots/profile-mobile.png" alt="Profile on mobile" width="140"></a> |
| Contact | <a href="docs/screenshots/contact-desktop.png"><img src="docs/screenshots/contact-desktop.png" alt="Contact form on desktop" width="520"></a> | <a href="docs/screenshots/contact-mobile.png"><img src="docs/screenshots/contact-mobile.png" alt="Contact form on mobile" width="140"></a> |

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
