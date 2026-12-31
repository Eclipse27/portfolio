import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { JOURNEY, PROFILE, PROJECTS, SKILLS, ACHIEVEMENTS } from './src/data.ts'

import { CASES } from './src/cases.ts'
import type { Connect } from 'vite'

const SITE = 'https://rajatpandey.is-a.dev'
const routes: Connect.NextHandleFunction = (req, _res, next) => {
  const path = req.url?.split('?')[0] || '/'
  if (path === '/mountain' || path === '/mountain/' || CASES.some(c=>path.replace(/\/$/,'')==='/projects/'+c.slug)) req.url = '/mountain.html'
  else if(req.headers.accept?.includes('text/html') && !['/', '/index.html','/mountain.html','/byte','/byte/'].includes(path) && !path.includes('.')){
    _res.statusCode=404
    _res.setHeader('Content-Type', 'text/html; charset=utf-8')
    _res.end(readFileSync('public/404.html'))
    return
  }
  if (/^\/byte\/?$/.test(path)) req.url = '/index.html'
  next()
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// The site is a React app, so its HTML is empty until JavaScript runs. Crawlers, link
// previews and AI assistants that read only the raw HTML then see a blank page. This
// writes the real content into #root at build time; React replaces it when it mounts.
function staticContent(): Plugin {
  const projects = PROJECTS.map(
    (p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p><p>${esc(p.stack.join(' · '))}</p>` +
      `<p>${p.repo ? `<a href="${p.repo}">Source code</a>` : ''}${p.live ? ` · <a href="${p.live}">Live demo</a>` : ''}</p></li>`,
  ).join('')
  const body = `<main class="seo-fallback">
<h1>${esc(PROFILE.name)}</h1>
<p><strong>${esc(PROFILE.role)}</strong> · ${esc(PROFILE.location)}</p>
<p>${esc(PROFILE.intro)}</p>
<h2>About</h2>${PROFILE.about.map((a) => `<p>${esc(a)}</p>`).join('')}
<h2>Projects</h2><ul>${projects}</ul>
<h2>Skills</h2><ul>${SKILLS.map((g) => `<li><strong>${esc(g.group)}:</strong> ${esc(g.items.join(', '))}</li>`).join('')}</ul>
<h2>Achievements</h2><ul>${ACHIEVEMENTS.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
<h2>Contact</h2>
<p><a href="mailto:${PROFILE.email}">${PROFILE.email}</a> · <a href="${PROFILE.github}">GitHub</a> · <a href="${PROFILE.linkedin}">LinkedIn</a> · <a href="${PROFILE.resumeUrl}">Résumé (PDF)</a></p>
</main>`
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    description: PROFILE.intro,
    url: `${SITE}/`,
    image: `${SITE}/og.jpg`,
    email: `mailto:${PROFILE.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'SRM Institute of Science and Technology' },
    sameAs: [PROFILE.github, PROFILE.linkedin],
  }
  return {
    name: 'static-content',
    configureServer(server) { server.middlewares.use(routes) },
    configurePreviewServer(server) { server.middlewares.use(routes) },
    transformIndexHtml(html) {
      // Feed the legacy Byte scripts from the same typed records as Mountain.
      const data = JSON.stringify([PROFILE, PROJECTS, JOURNEY, SKILLS, ACHIEVEMENTS, CASES]).replaceAll('<', '\\u003c')
      return html
        .replace('<!--portfolio-data-->', () => `<script>const [P,ps,js,ss,as,cases]=${data}</script>`)
        .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
        .replace(
          '</head>',
          `  <script type="application/ld+json">${JSON.stringify(person)}</script>\n  </head>`,
        )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  build: { rolldownOptions: { input: ['index.html', 'mountain.html'] } },
  plugins: [react(), staticContent()],
})
