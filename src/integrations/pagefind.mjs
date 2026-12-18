import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export function pagefindIndex() {
  let root;

  return {
    name: 'astro-starter:pagefind',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = config.root;
      },
      'astro:build:done': ({ dir }) => {
        const result = spawnSync(
          'bun',
          [
            'run',
            'pagefind',
            '--site',
            fileURLToPath(dir),
            '--output-subdir',
            'pagefind',
            '--root-selector',
            'main[data-pagefind-body]',
          ],
          { cwd: root, stdio: 'inherit' },
        );
        if (result.error || result.status !== 0) {
          throw new Error('Pagefind could not generate the search index.', {
            cause: result.error,
          });
        }
      },
    },
  };
}
