import { allById, byId, parsePrice, scrollToText } from '../helpers/app.js';

export type SortOption = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

/** Accessibility labels (content-desc) of the sort options, from the app strings. */
const SORT_LABELS: Record<SortOption, string> = {
  'name-asc': 'Ascending order by name',
  'name-desc': 'Descending order by name',
  'price-asc': 'Ascending order by price',
  'price-desc': 'Descending order by price',
};

class CatalogScreen {
  get title() {
    return byId('productTV');
  }

  get productTitles() {
    return allById('titleTV');
  }

  get productPrices() {
    return allById('priceTV');
  }

  get sortButton() {
    return byId('sortIV');
  }

  async waitForLoaded(): Promise<void> {
    await this.title.waitForDisplayed();
    await byId('titleTV').waitForDisplayed();
  }

  /** Names of the products currently visible on screen. */
  async visibleTitles(): Promise<string[]> {
    return this.productTitles.map((el) => el.getText());
  }

  /** Prices of the products currently visible on screen. */
  async visiblePrices(): Promise<number[]> {
    const texts = await this.productPrices.map((el) => el.getText());
    return texts.map(parsePrice);
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortButton.click();
    await $(`~${SORT_LABELS[option]}`).click();
    await this.waitForLoaded();
  }

  async openProduct(name: string): Promise<void> {
    await (await scrollToText(name)).click();
    await byId('cartBt').waitForDisplayed();
  }
}

export default new CatalogScreen();
