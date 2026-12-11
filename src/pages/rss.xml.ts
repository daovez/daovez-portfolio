import type { APIRoute } from 'astro';
import { getNotes } from '../lib/notes';

const escapeXml = (value: string) => value.replace(/[<>&"']/g, character => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character]!);

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://daovez.dev');
  const notes = await getNotes();
  const items = notes.map(note => {
    const url = new URL(`/blog/${note.id}/`, origin).href;
    const categories = [note.data.category, ...note.data.tags]
      .map(category => `<category>${escapeXml(category)}</category>`)
      .join('');
    return `<item><title>${escapeXml(note.data.title)}</title><link>${escapeXml(url)}</link><guid isPermaLink="true">${escapeXml(url)}</guid><description>${escapeXml(note.data.description)}</description><pubDate>${note.data.date.toUTCString()}</pubDate>${categories}</item>`;
  }).join('');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Blog de David López</title><link>${escapeXml(new URL('/blog/', origin).href)}</link><description>Ideas, código y tecnología. Desarrollo de software, automatización e inteligencia artificial.</description><language>es-ES</language>${items}</channel></rss>`, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
