import { allById, byId, firstById, parsePrice } from '../helpers/app.js';

export interface CartLine {
  title: string;
  unitPrice: number;
  quantity: number;
}

class CartScreen {
  get title() {
    return byId('productTV');
  }

  get itemsCount() {
    return byId('itemsTV');
  }

  get totalPrice() {
    return byId('totalPriceTV');
  }

  get checkoutButton() {
    return byId('cartBt');
  }

  get emptyCartTitle() {
    return byId('noItemTitleTV');
  }

  get goShoppingButton() {
    return byId('shoppingBt');
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.title).toHaveText('My Cart');
  }

  /** Reads the visible cart rows into plain objects, so tests assert on data, not on screen elements. */
  async lines(): Promise<CartLine[]> {
    const titles = await allById('titleTV').map((el) => el.getText());
    const prices = await allById('priceTV').map((el) => el.getText());
    const quantities = await allById('noTV').map((el) => el.getText());
    return titles.map((title, i) => ({
      title,
      unitPrice: parsePrice(prices[i]),
      quantity: Number(quantities[i]),
    }));
  }

  async totalValue(): Promise<number> {
    return parsePrice(await this.totalPrice.getText());
  }

  async removeFirstItem(): Promise<void> {
    await firstById('removeBt').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}

export default new CartScreen();
