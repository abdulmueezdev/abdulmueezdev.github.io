import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { reticle } from '@reticlehq/vite-plugin';

const siteUrl = 'https://abdulmueezdev.github.io/'
const personId = `${siteUrl}#person`
const websiteId = `${siteUrl}#website`
const socialProfiles = [
  'https://github.com/abdulmueezdev',
  'https://www.linkedin.com/in/abdulmueezdev/',
  'https://www.instagram.com/abdul.mueez.shahid/',
]

type Page = { path: string; title: string; description: string; schemaType: string; fallback?: string }

const pages: Page[] = [
  {
    path: '/',
    title: 'Abdul Mueez Shahid | Full-Stack Web Developer',
    description: 'Abdul Mueez Shahid builds web applications and cloud projects with React, TypeScript and AWS. Explore Alucard AI, CNCF Peshawar and his profile.',
    schemaType: 'ProfilePage',
  },
  {
    path: '/work/',
    title: 'Selected Work | Abdul Mueez Shahid Portfolio',
    description: 'Explore selected work by Abdul Mueez Shahid, including Alucard AI, a Kafka question-answering app, and the CNCF Peshawar community website redesign.',
    schemaType: 'CollectionPage',
    fallback: '<main><h1>Selected Work by Abdul Mueez Shahid</h1><h2>Alucard AI</h2><p>A question-answering app that retrieves passages from Franz Kafka’s writing and answers in character.</p><p>Gemini embeddings · Supabase pgvector · Groq</p><a href="https://ai-bot-psi-three.vercel.app/">Talk to Kafka</a> · <a href="https://github.com/abdulmueezdev/AI-Bot">Source code</a><h2>CNCF Peshawar</h2><p>A community website redesign that helps local developers find meetups, propose talks and browse resources.</p><p>Astro · TypeScript · Tailwind CSS · GitHub Pages</p><a href="https://cncf-peshawar-redesign.vercel.app/">Visit platform</a></main>',
  },
  {
    path: '/skills/',
    title: 'Skills & Services | Abdul Mueez Shahid',
    description: 'See the web development, cloud, AI and design skills of Abdul Mueez Shahid, including React, TypeScript, AWS, PostgreSQL and more.',
    schemaType: 'WebPage',
    fallback: '<main><h1>Skills and Services</h1><p>Abdul Mueez Shahid builds web and cloud applications with React, TypeScript, JavaScript, Node.js, PostgreSQL and AWS.</p><h2>Services</h2><p>SaaS products, retrieval-augmented generation bots, portfolio sites, full-stack applications, mobile apps and voice agents.</p></main>',
  },
  {
    path: '/profile/',
    title: 'About Abdul Mueez Shahid | Web Developer',
    description: 'Learn about Abdul Mueez Shahid, a web developer and cloud builder from Peshawar studying computer science at FAST-NUCES.',
    schemaType: 'ProfilePage',
    fallback: '<main><h1>About Abdul Mueez Shahid</h1><p>Abdul Mueez Shahid is a web developer and computer science student from Peshawar. He leads the AWS Student Builder Group.</p><p>BS Computer Science, FAST-NUCES Peshawar · Batch of 2024</p><a href="/assets/abdulmueez-cv.pdf">Download CV</a></main>',
  },
  {
    path: '/contact/',
    title: 'Contact Abdul Mueez Shahid | Web Developer',
    description: 'Contact Abdul Mueez Shahid about web development, cloud projects or collaboration. Send a message or use his direct email address.',
    schemaType: 'ContactPage',
    fallback: '<main><h1>Contact Abdul Mueez Shahid</h1><p>Send a project inquiry about web development, cloud applications or collaboration.</p><p>Email: <a href="mailto:abdulmueezshahid550@gmail.com">abdulmueezshahid550@gmail.com</a></p></main>',
  },
]

function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
}

function setMeta(html: string, attribute: 'name' | 'property', name: string, content: string) {
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'i')
  return html.replace(pattern, tag => tag.replace(/\bcontent="[^"]*"/i, `content="${escapeAttribute(content)}"`))
}

function pageHtml(template: string, page: Page) {
  const canonical = new URL(page.path, siteUrl).href
  const title = escapeAttribute(page.title)
  const description = escapeAttribute(page.description)
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: 'Abdul Mueez',
    alternateName: 'Abdul Mueez Shahid',
    jobTitle: 'Full-Stack Web Developer',
    url: siteUrl,
    affiliation: [
      { '@type': 'EducationalOrganization', name: 'FAST-NUCES Peshawar' },
      { '@type': 'Organization', name: 'AWS Student Builder Group' },
    ],
    knowsAbout: ['Web development', 'Full-stack development', 'Cloud computing', 'Amazon Web Services', 'React', 'TypeScript', 'Artificial intelligence', 'Vector search'],
    sameAs: socialProfiles,
  }
  const graph = [
    person,
    { '@type': 'WebSite', '@id': websiteId, url: siteUrl, name: pages[0].title, author: { '@id': personId } },
    {
      '@type': page.schemaType,
      '@id': canonical,
      url: canonical,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      ...(page.schemaType === 'ProfilePage' ? { mainEntity: { '@id': personId } } : {}),
    },
  ]
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i, `<link rel="canonical" href="${escapeAttribute(canonical)}">`)
  html = setMeta(html, 'name', 'description', page.description)
  html = setMeta(html, 'property', 'og:url', canonical)
  html = setMeta(html, 'property', 'og:title', page.title)
  html = setMeta(html, 'property', 'og:description', page.description)
  html = setMeta(html, 'name', 'twitter:title', page.title)
  html = setMeta(html, 'name', 'twitter:description', page.description)
  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`)
  if (page.fallback) html = html.replace(/<noscript\b[\s\S]*?<\/noscript>/i, `<noscript>${page.fallback}</noscript>`)
  return html
}

function sectionPages() {
  return {
    name: 'section-pages',
    apply: 'build' as const,
    async closeBundle() {
      const template = await readFile(resolve('dist/index.html'), 'utf8')
      for (const page of pages) {
        const html = pageHtml(template, page)
        if (page.path === '/') {
          await writeFile(resolve('dist/index.html'), html)
          continue
        }
        const directory = resolve('dist', page.path.slice(1, -1))
        await mkdir(directory, { recursive: true })
        await writeFile(resolve(directory, 'index.html'), html)
      }
      const lastmod = new Date().toISOString().slice(0, 10)
      const urls = pages.map(page => `  <url><loc>${new URL(page.path, siteUrl).href}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')
      await writeFile(resolve('dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
    },
  }
}

export default defineConfig({
  plugins: [reticle(), react(), sectionPages()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
})
