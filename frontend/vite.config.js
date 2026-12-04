import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function createDynamicSeoPlugin(backendOrigin) {
  return {
    name: 'dynamic-seo-head-injector',
    async transformIndexHtml(html, ctx) {
      if (!ctx?.server) return html;

      const reqPath = ctx.originalUrl || '/';
      const port = ctx.server.config?.server?.port || 5173;
      const hostHeader = ctx.server.resolvedUrls?.local?.[0] || `http://localhost:${port}`;
      const devOrigin = hostHeader.replace(/\/+$/, '');

      try {
        const endpoint = `${backendOrigin}/api/seo/head?path=${encodeURIComponent(
          reqPath
        )}&origin=${encodeURIComponent(devOrigin)}`;
        const response = await fetch(endpoint, {
          signal: AbortSignal.timeout(1500),
        });
        if (!response.ok) return html;

        const payload = await response.json();
        const headHtml = payload?.data?.headHtml;
        if (!headHtml) return html;

        return html.replace(
          /<!--\s*SEO_HEAD_START\s*-->[\s\S]*?<!--\s*SEO_HEAD_END\s*-->/,
          `<!-- SEO_HEAD_START -->\n    ${headHtml}\n    <!-- SEO_HEAD_END -->`
        );
      } catch {
        return html;
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBaseUrl = env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const backendOrigin = apiBaseUrl.replace(/\/api\/?$/, '');

  return {
    plugins: [react(), tailwindcss(), createDynamicSeoPlugin(backendOrigin)],
    server: {
      port: 5173,
      proxy: {
        '/robots.txt': {
          target: backendOrigin,
          changeOrigin: true,
        },
        '/sitemap.xml': {
          target: backendOrigin,
          changeOrigin: true,
        },
        '/uploads': {
          target: backendOrigin,
          changeOrigin: true,
        },
      },
    },
  };
});
