import { byId, parsePrice } from '../helpers/app.js';

class ProductScreen {
  get title() {
    return byId('productTV');
  }

  get price() {
    return byId('priceTV');
  }

  get quantity() {
    return byId('noTV');
  }

  get plusButton() {
    return byId('plusIV');
  }

  get minusButton() {
    return byId('minusIV');
  }

  get addToCartButton() {
    return byId('cartBt');
  }

  async priceValue(): Promise<number> {
    return parsePrice(await this.price.getText());
  }

  async quantityValue(): Promise<number> {
    return Number(await this.quantity.getText());
  }

  async setQuantity(target: number): Promise<void> {
    let current = await this.quantityValue();
    while (current < target) {
      await this.plusButton.click();
      current += 1;
    }
    while (current > target) {
      await this.minusButton.click();
      current -= 1;
    }
    await expect(this.quantity).toHaveText(String(target));
  }

  async addToCart(quantity = 1): Promise<void> {
    await this.setQuantity(quantity);
    await this.addToCartButton.click();
  }
}

export default new ProductScreen();
