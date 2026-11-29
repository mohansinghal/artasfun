import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function socialMetadataPlugin() {
  return {
    name: 'page-social-metadata',
    apply: 'build' as const,
    async closeBundle() {
      const outputDirectory = resolve('dist')
      const [html, rawSiteConfig, rawPackage] = await Promise.all([
        readFile(resolve(outputDirectory, 'index.html'), 'utf8'),
        readFile(resolve('src/site-config.json'), 'utf8'),
        readFile(resolve('package.json'), 'utf8'),
      ])
      const siteConfig = JSON.parse(rawSiteConfig)
      const { homepage } = JSON.parse(rawPackage)
      const siteUrl = new URL(homepage)
      const template = html
        .replace(/<title>[\s\S]*?<\/title>/i, '')
        .replace(/<meta\s+name=["']description["'][^>]*>/gi, '')
        .replace(/<meta\s+(?:property|name)=["'](?:og:|twitter:)[^>]*>/gi, '')
        .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')

      const pages = [
        ...siteConfig.pages,
        { id: 'login', title: 'Log in', href: '/login' },
        { id: 'dashboard', title: 'Dashboard', href: '/dashboard' },
      ]

      for (const page of pages) {
        const pageUrl = new URL(page.href, siteUrl)
        if (pageUrl.origin !== siteUrl.origin) {
          throw new Error(`Social metadata route must be local: ${page.href}`)
        }

        const pathSegments = pageUrl.pathname.split('/').filter(Boolean).map(decodeURIComponent)
        if (pathSegments.some((segment: string) => segment === '.' || segment === '..' || /[\\/]/.test(segment))) {
          throw new Error(`Unsafe social metadata route: ${page.href}`)
        }

        const gallery = siteConfig.imageGalleries.find((item: { id: string }) => item.id === page.imageGalleryId)
        const imageSource = gallery?.items[0]?.imageSource
          || page.featuredImage?.imageSource
          || siteConfig.logoImageSource
        const imageUrl = new URL(imageSource, siteUrl)
        const title = page.title || siteConfig.siteName
        const description = gallery?.description || page.pageDescription || siteConfig.siteDescription
        const imageAlt = page.featuredImage?.altText || title
        const metadata = [
          `<title>${escapeHtml(`${title} | ${siteConfig.siteName}`)}</title>`,
          `<meta name="description" content="${escapeHtml(description)}">`,
          '<meta property="og:type" content="website">',
          `<meta property="og:url" content="${escapeHtml(pageUrl.href)}">`,
          `<meta property="og:title" content="${escapeHtml(title)}">`,
          `<meta property="og:description" content="${escapeHtml(description)}">`,
          `<meta property="og:image" content="${escapeHtml(imageUrl.href)}">`,
          `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`,
          '<meta name="twitter:card" content="summary_large_image">',
          `<meta name="twitter:title" content="${escapeHtml(title)}">`,
          `<meta name="twitter:description" content="${escapeHtml(description)}">`,
          `<meta name="twitter:image" content="${escapeHtml(imageUrl.href)}">`,
        ].join('\n    ')
        const pageHtml = template.replace('</head>', `    ${metadata}\n  </head>`)
        const routeDirectory = resolve(outputDirectory, ...pathSegments)
        await mkdir(routeDirectory, { recursive: true })
        await writeFile(resolve(routeDirectory, 'index.html'), pageHtml)
      }

      const fallbackHtml = await readFile(resolve(outputDirectory, 'index.html'), 'utf8')
      await writeFile(resolve(outputDirectory, '404.html'), fallbackHtml)
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    socialMetadataPlugin(),
  ],
})
