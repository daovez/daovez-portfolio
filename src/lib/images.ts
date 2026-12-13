import { readFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { imageMetadata } from 'astro/assets/utils';

const publicRoot = resolve(process.cwd(), 'public');

export async function getPublicImageMetadata(src: string) {
  const file = resolve(publicRoot, `.${src}`);
  const path = relative(publicRoot, file);
  if (path.startsWith('..') || isAbsolute(path)) throw new Error('Image path must stay inside public/');
  return imageMetadata(await readFile(file), src);
}
