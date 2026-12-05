import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * Public origin of the site, without a trailing slash. Set SITE_URL once the custom domain is live;
 * until then Vercel's production domain is used (system env, exposed to builds by default).
 */
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

/**
 * SEO files that need the absolute origin: `%SITE_URL%` in index.html (og:image, og:url, canonical,
 * JSON-LD), robots.txt and sitemap.xml. Without a known origin the tags fall back to relative paths
 * and the sitemap is skipped (local builds).
 */
function seo() {
  return {
    name: 'klaptuk-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /admin', siteUrl && `Sitemap: ${siteUrl}/sitemap.xml`]
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.filter(Boolean).join('\n') + '\n' })
      if (!siteUrl) return
      // The site is one page; custom pages (/p/:slug) are not in use yet, add them here when they are.
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}

/** Framework code in its own long-cached chunks: a content or UI change does not re-download React. */
const vendor = (name, pkgs) => ({ name, test: new RegExp(`node_modules[\\\\/](${pkgs.join('|')})[\\\\/]`) })

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            vendor('react', ['react', 'react-dom', 'scheduler']),
            vendor('router', ['react-router', 'cookie', 'set-cookie-parser']),
            vendor('query', ['@tanstack']),
            vendor('i18n', ['i18next', 'react-i18next', 'i18next-browser-languagedetector', 'html-parse-stringify', 'void-elements']),
          ],
        },
      },
    },
  },
})
