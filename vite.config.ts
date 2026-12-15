/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Content-Security-Policy for production builds only (Vite's dev server injects an inline
 * script that a strict policy would block). Headers that can't be set from a <meta> tag
 * (frame-ancestors, HSTS…) live in public/_headers.
 */
function contentSecurityPolicy(apiBaseUrl: string): Plugin {
  const apiOrigin = (() => {
    try {
      return apiBaseUrl ? new URL(apiBaseUrl).origin : '';
    } catch {
      return '';
    }
  })();
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    // Inline style attributes (React `style`) and the toast library's injected styles.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ''}`,
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  return {
    name: 'paysplit-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`),
  };
}

/** Public pages listed in sitemap.xml; everything under /app and /admin is signed-in only and disallowed. */
const PUBLIC_PATHS = ['/', '/login', '/signup', '/forgot-password'];
const DEFAULT_SITE_URL = 'https://paysplittn.vercel.app';

/**
 * Fills the site origin into index.html (canonical / Open Graph) and emits robots.txt and
 * sitemap.xml. Falls back to DEFAULT_SITE_URL when VITE_SITE_URL is unset.
 */
function siteMetadata(siteUrl: string): Plugin {
  const origin = siteUrl.replace(/\/+$/, '');
  return {
    name: 'paysplit-site-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        origin
          ? html.replaceAll('%VITE_SITE_URL%', origin)
          : html
              .split('\n')
              .filter((line) => !line.includes('%VITE_SITE_URL%'))
              .join('\n'),
    },
    generateBundle() {
      const robots = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /app',
        'Disallow: /admin',
        'Disallow: /welcome',
        'Disallow: /verify-email',
        'Disallow: /set-password',
      ];
      if (origin) robots.push('', `Sitemap: ${origin}/sitemap.xml`);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` });

      if (!origin) return;
      const urls = PUBLIC_PATHS.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [
      react(),
      tailwindcss(),
      siteMetadata(env.VITE_SITE_URL || DEFAULT_SITE_URL),
      contentSecurityPolicy(env.VITE_API_BASE_URL ?? ''),
    ],
    test: {
      environment: 'node',
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
