import { createApp } from '../server/app.js';

const app = createApp();

export default function handler(req, res) {
  // The explicit Vercel rewrite carries the original API path in `path`.
  // Rebuild it before Express matches routes such as /api/resumes/:id/pdf.
  const url = new URL(req.url, 'http://localhost');
  const path = url.searchParams.get('path');
  if (path) {
    url.searchParams.delete('path');
    const query = url.searchParams.toString();
    req.url = `/api/${path}${query ? `?${query}` : ''}`;
  }
  return app(req, res);
}
