import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { PROFILE, PROJECTS, SKILLS, ACHIEVEMENTS } from './src/data.ts'

const SITE = 'https://rajatpandey27.vercel.app'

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
    transformIndexHtml(html) {
      return html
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
  plugins: [react(), staticContent()],
})
