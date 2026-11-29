import { APP_PACKAGE, allById, byId, firstById, parsePrice, scrollToText } from '../helpers/app.js';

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
    await firstById('titleTV').waitForDisplayed();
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

  /**
   * Taps the image of the product at this position in the visible grid (0 = first).
   * WARNING (DEFECT-3): the app crashes for the 2nd product (index 1) and from the 7th product (index 6) on.
   */
  async tapProductAt(index: number): Promise<void> {
    await firstById('productIV').waitForDisplayed();
    await allById('productIV')[index].click();
  }

  async openProductAt(index: number): Promise<void> {
    await this.tapProductAt(index);
    await byId('cartBt').waitForDisplayed();
  }

  /**
   * Opens a product page. In this app only the product IMAGE reacts to a tap (not its name),
   * so the test scrolls to the name, then taps the image of the same card.
   */
  async openProduct(name: string): Promise<void> {
    await this.tapProductByName(name);
    await byId('cartBt').waitForDisplayed();
  }

  /** Scrolls to a product by its name and taps its image, without expecting the product page. */
  async tapProductByName(name: string): Promise<void> {
    await (await scrollToText(name)).waitForDisplayed();
    const imageSelector = `//*[@resource-id="${APP_PACKAGE}:id/titleTV" and @text="${name}"]/../*[@resource-id="${APP_PACKAGE}:id/productIV"]`;
    await this.bringIntoComfortZone(imageSelector);
    await $(imageSelector).click();
  }

  /**
   * Scrolling stops as soon as the product NAME is visible, so its card can sit at the very edge of the screen,
   * under the header or behind the Android navigation bar, where a tap misses the image.
   * This moves the card towards the middle of the screen before tapping it.
   */
  private async bringIntoComfortZone(selector: string): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    for (let attempt = 0; attempt < 3; attempt++) {
      const image = $(selector);
      const visible = await image.isDisplayed().catch(() => false);
      if (visible) {
        const { y } = await image.getLocation();
        const size = await image.getSize();
        const top = y;
        const bottom = y + size.height;
        if (top > height * 0.15 && bottom < height * 0.85) return;
        // Too low (or hidden): scroll content up; too high (under the header): scroll content down.
        const direction = bottom >= height * 0.85 ? 'down' : 'up';
        await driver.execute('mobile: scrollGesture', {
          left: width * 0.1, top: height * 0.25, width: width * 0.8, height: height * 0.5,
          direction, percent: 0.4,
        });
      } else {
        await driver.execute('mobile: scrollGesture', {
          left: width * 0.1, top: height * 0.25, width: width * 0.8, height: height * 0.5,
          direction: 'down', percent: 0.3,
        });
      }
    }
  }
}

export default new CatalogScreen();
