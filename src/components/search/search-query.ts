export interface SearchResult {
  url: string;
  excerpt: string;
  meta: { title?: string };
}

export interface SearchEngine {
  search(
    query: string,
  ): Promise<{ results: { data(): Promise<SearchResult> }[] }>;
}

type SearchState =
  | { status: 'empty' | 'loading' | 'error' }
  | { status: 'results'; matches: SearchResult[]; count: number };

const resultLimit = 15;
const searchTimeout = 8_000;

async function withinTimeout<T>(task: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('Search timed out.')),
      searchTimeout,
    );
  });
  try {
    return await Promise.race([task, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function createSearch(
  loadEngine: () => Promise<SearchEngine>,
  update: (state: SearchState) => void,
) {
  let engine: Promise<SearchEngine> | undefined;
  let revision = 0;
  let lastQuery: string | undefined;

  function reset() {
    revision += 1;
    lastQuery = undefined;
    update({ status: 'empty' });
  }

  async function search(input: string) {
    const query = input.trim();
    if (!query) {
      reset();
      return;
    }
    if (query === lastQuery) return;

    const current = ++revision;
    lastQuery = query;
    update({ status: 'loading' });

    try {
      engine ??= loadEngine().catch((error: unknown) => {
        engine = undefined;
        throw error;
      });
      const { results } = await withinTimeout(
        engine.then((pagefind) => pagefind.search(query)),
      );
      if (current !== revision) return;

      const matches = await withinTimeout(
        Promise.all(
          results.slice(0, resultLimit).map((result) => result.data()),
        ),
      );
      if (current === revision)
        update({ status: 'results', matches, count: results.length });
    } catch {
      if (current === revision) {
        lastQuery = undefined;
        update({ status: 'error' });
      }
    }
  }

  return { search, reset };
}

export function resultHref(
  path: string,
  origin: string,
  base: string,
): string | undefined {
  const url = URL.parse(path, origin);
  if (
    !url ||
    url.origin !== origin ||
    url.pathname.startsWith('//') ||
    !url.pathname.startsWith(base)
  )
    return undefined;
  return `${url.pathname}${url.search}${url.hash}`;
}

export function hasFailedIndexRequest(
  entries: readonly {
    name: string;
    responseStatus?: number;
    contentType?: string;
  }[],
  bundleUrl: string,
): boolean {
  return entries.some(
    ({ name, responseStatus, contentType }) =>
      name.startsWith(bundleUrl) &&
      (responseStatus === 0 ||
        (responseStatus ?? 200) >= 400 ||
        contentType === 'text/html'),
  );
}
