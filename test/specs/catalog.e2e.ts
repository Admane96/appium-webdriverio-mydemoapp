import catalog from '../screens/CatalogScreen.js';
import { restartCleanApp } from '../helpers/app.js';

/** Visible items must already be in order: compares each item with the next one. */
function isSorted<T>(values: T[], direction: 'asc' | 'desc'): boolean {
  return values.every((v, i) => i === 0 || (direction === 'asc' ? values[i - 1] <= v : values[i - 1] >= v));
}

describe('Catalog', () => {
  beforeEach(async () => {
    await restartCleanApp();
  });

  it('TC-M01 shows the product catalog with names and prices @smoke', async () => {
    await catalog.waitForLoaded();
    await expect(catalog.title).toHaveText('Products');

    const titles = await catalog.visibleTitles();
    const prices = await catalog.visiblePrices();
    expect(titles.length).toBeGreaterThanOrEqual(2);
    expect(prices).toHaveLength(titles.length);
    for (const price of prices) expect(price).toBeGreaterThan(0);
  });

  // Data-driven: one test per sort option, each with its own way to read and compare the list.
  const sortCases = [
    { option: 'name-asc', id: 'TC-M02', read: () => catalog.visibleTitles(), direction: 'asc' },
    { option: 'name-desc', id: 'TC-M03', read: () => catalog.visibleTitles(), direction: 'desc' },
    { option: 'price-asc', id: 'TC-M04', read: () => catalog.visiblePrices(), direction: 'asc' },
    { option: 'price-desc', id: 'TC-M05', read: () => catalog.visiblePrices(), direction: 'desc' },
  ] as const;

  for (const { option, id, read, direction } of sortCases) {
    it(`${id} sorts the catalog by ${option}`, async () => {
      await catalog.sortBy(option);
      const values: (string | number)[] = await read();

      expect(values.length).toBeGreaterThanOrEqual(2);
      expect(isSorted(values, direction)).toBe(true);
    });
  }
});
