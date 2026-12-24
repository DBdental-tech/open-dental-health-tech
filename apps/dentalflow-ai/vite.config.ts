import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Production builds ship a Content-Security-Policy that stops the page from
 * contacting any other server. "No data leaves this computer" is therefore
 * enforced by the browser, not only by convention. The dev server needs inline
 * scripts and a websocket, so the policy is added at build time only.
 */
const CSP = [
  "default-src 'self'",
  "connect-src 'self'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

function contentSecurityPolicy(): Plugin {
  return {
    name: 'dentalflow-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
        injectTo: 'head-prepend',
      },
    ],
  };
}

// Same fixed port for dev and preview: localStorage belongs to one origin, so
// changing the port would make the saved data appear to vanish.
const server = { host: '127.0.0.1', port: 5173, strictPort: true };

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  server,
  preview: server,
});
