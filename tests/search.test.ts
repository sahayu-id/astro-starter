import { expect, test, vi } from 'vitest';

import {
  createSearch,
  hasFailedIndexRequest,
  resultHref,
  type SearchEngine,
} from '../src/components/search/search-query';

const match = {
  url: '/starter/about/',
  excerpt: 'Read about this example project.',
  meta: { title: 'About this starter' },
};

test('ignores empty input and loads the engine only once for submitted terms', async () => {
  const data = vi.fn().mockResolvedValue(match);
  const engine = { search: vi.fn().mockResolvedValue({ results: [{ data }] }) };
  const load = vi.fn().mockResolvedValue(engine);
  const update = vi.fn();
  const controller = createSearch(load, update);

  await controller.search('   ');
  expect(update).toHaveBeenLastCalledWith({ status: 'empty' });
  expect(load).not.toHaveBeenCalled();

  await controller.search('  project ');
  expect(update).toHaveBeenNthCalledWith(2, { status: 'loading' });
  expect(update).toHaveBeenLastCalledWith({
    status: 'results',
    matches: [match],
    count: 1,
  });
  expect(engine.search).toHaveBeenCalledWith('project');

  await controller.search('project');
  await controller.search('website');
  expect(load).toHaveBeenCalledTimes(1);
  expect(engine.search).toHaveBeenCalledTimes(2);
});

test('announces no matches and fetches data only for the first fifteen results', async () => {
  const data = vi.fn().mockResolvedValue(match);
  const engine = {
    search: vi
      .fn()
      .mockResolvedValueOnce({ results: [] })
      .mockResolvedValueOnce({
        results: Array.from({ length: 20 }, () => ({ data })),
      }),
  };
  const update = vi.fn();
  const controller = createSearch(async () => engine, update);
  await controller.search('nowhere');
  expect(update).toHaveBeenLastCalledWith({
    status: 'results',
    matches: [],
    count: 0,
  });

  await controller.search('site');
  expect(data).toHaveBeenCalledTimes(15);
  expect(update).toHaveBeenLastCalledWith({
    status: 'results',
    matches: Array(15).fill(match),
    count: 20,
  });
});

test('reports an unavailable bundle or broken chunk and enables retry', async () => {
  const engine = {
    search: vi
      .fn()
      .mockRejectedValueOnce(new Error('Missing fragment'))
      .mockResolvedValue({ results: [] }),
  };
  const load = vi
    .fn()
    .mockRejectedValueOnce(new Error('Missing bundle'))
    .mockResolvedValue(engine);
  const update = vi.fn();
  const controller = createSearch(load, update);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    await controller.search('example');
    expect(update).toHaveBeenLastCalledWith({ status: 'error' });
  }
  await controller.search('example');
  expect(load).toHaveBeenCalledTimes(2);
  expect(update).toHaveBeenLastCalledWith({
    status: 'results',
    matches: [],
    count: 0,
  });
});

test('a cleared query stays empty when a pending result finishes', async () => {
  const { promise, resolve } =
    Promise.withResolvers<Awaited<ReturnType<SearchEngine['search']>>>();
  const engine = { search: vi.fn().mockReturnValue(promise) };
  const update = vi.fn();
  const controller = createSearch(async () => engine, update);
  const pending = controller.search('example');
  controller.reset();
  resolve({ results: [{ data: async () => match }] });
  await pending;
  expect(update).toHaveBeenLastCalledWith({ status: 'empty' });
});

test('keeps base-path result URLs and rejects destinations outside the deployed site', () => {
  const origin = 'https://production.example';
  expect(resultHref('/starter/about/#team', origin, '/starter/')).toBe(
    '/starter/about/#team',
  );
  expect(resultHref('/about/', origin, '/starter/')).toBeUndefined();
  expect(
    resultHref('https://outside.example/starter/about/', origin, '/starter/'),
  ).toBeUndefined();
  expect(resultHref('javascript:alert(1)', origin, '/')).toBeUndefined();
  expect(
    resultHref(`${origin}//outside.example/path`, origin, '/'),
  ).toBeUndefined();
});

test('finds failed Pagefind fetches without mistaking unrelated failures for search errors', () => {
  const bundle = 'https://production.example/starter/pagefind/';
  const entries = [
    {
      name: `${bundle}pagefind.js`,
      responseStatus: 200,
      contentType: 'text/javascript',
    },
    { name: `${bundle}wasm.en.pagefind`, responseStatus: 304, contentType: '' },
    {
      name: 'https://production.example/missing.png',
      responseStatus: 404,
      contentType: 'text/html',
    },
  ];
  expect(hasFailedIndexRequest(entries, bundle)).toBe(false);
  for (const responseStatus of [0, 404, 500]) {
    expect(
      hasFailedIndexRequest(
        [
          ...entries,
          {
            name: `${bundle}index/word.pf_index`,
            responseStatus,
            contentType: '',
          },
        ],
        bundle,
      ),
    ).toBe(true);
  }
  expect(
    hasFailedIndexRequest(
      [
        {
          name: `${bundle}index/word.pf_index`,
          responseStatus: 200,
          contentType: 'text/html',
        },
      ],
      bundle,
    ),
  ).toBe(true);
});

test('reports an error when the engine stalls while loading an index asset', async () => {
  vi.useFakeTimers();
  try {
    const update = vi.fn();
    const controller = createSearch(
      async () => ({
        search: () => new Promise(() => {}),
      }),
      update,
    );
    const pending = controller.search('example');
    await vi.advanceTimersByTimeAsync(8_000);
    await pending;
    expect(update).toHaveBeenLastCalledWith({ status: 'error' });
  } finally {
    vi.useRealTimers();
  }
});
