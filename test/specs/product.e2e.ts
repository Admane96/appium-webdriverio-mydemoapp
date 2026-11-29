import catalog from '../screens/CatalogScreen.js';
import product from '../screens/ProductScreen.js';
import header from '../screens/HeaderBar.js';
import { restartCleanApp } from '../helpers/app.js';

const BACKPACK = { name: 'Sauce Labs Backpack', price: 29.99 };

describe('Product details', () => {
  beforeEach(async () => {
    await restartCleanApp();
    await catalog.openProduct(BACKPACK.name);
  });

  it('TC-M06 shows the name and price of the selected product @smoke', async () => {
    await expect(product.title).toHaveText(BACKPACK.name);
    expect(await product.priceValue()).toBe(BACKPACK.price);
    expect(await product.quantityValue()).toBe(1);
  });

  it('TC-M07 the quantity can be increased and decreased', async () => {
    await product.setQuantity(3);
    await product.minusButton.click();

    expect(await product.quantityValue()).toBe(2);
  });

  it('TC-M08 "Add to cart" is disabled when the quantity is 0', async () => {
    await product.setQuantity(0);

    await expect(product.addToCartButton).toBeDisabled();
  });

  it('TC-M09 adding 2 items updates the cart badge to 2 @smoke', async () => {
    expect(await header.cartCount()).toBe(0);

    await product.addToCart(2);

    await expect(header.cartBadge).toHaveText('2');
  });
});
