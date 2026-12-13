import type { APIRoute } from 'astro';
import { getNotes } from '../lib/notes';

import { escapeXml } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://daovez.dev');
  const notes = await getNotes();
  const paths = ['/', '/blog/', ...notes.map(note => `/blog/${note.id}/`)];
  const urls = paths.map(path => `<url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`).join('');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
