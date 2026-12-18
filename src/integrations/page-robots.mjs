import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';

/** Read the robots tag emitted by BaseLayout from the prerendered page. */
export async function readPageRobots(dir, pathname, base) {
  const prefix = base.replace(/\/$/, '');
  const page = pathname.slice(prefix.length).replace(/^\/|\/$/g, '');
  const files = page
    ? [`${page}/index.html`, page.endsWith('.html') ? page : `${page}.html`]
    : ['index.html'];

  for (const file of files) {
    try {
      const html = await readFile(new URL(`./${file}`, dir), 'utf8');
      const head = html.slice(0, html.indexOf('</head>'));
      return head.match(/<meta name="robots" content="([^"]*)"/i)?.[1];
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
    }
  }
}
