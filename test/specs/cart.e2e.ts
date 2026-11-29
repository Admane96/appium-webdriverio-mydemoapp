import catalog from '../screens/CatalogScreen.js';
import product from '../screens/ProductScreen.js';
import header from '../screens/HeaderBar.js';
import cart from '../screens/CartScreen.js';
import { byId, restartCleanApp } from '../helpers/app.js';

const round2 = (n: number) => Math.round(n * 100) / 100;

describe('Cart', () => {
  beforeEach(async () => {
    await restartCleanApp();
  });

  it('TC-M10 the cart shows the product, its quantity and the right total @smoke', async () => {
    await catalog.openProduct('Sauce Labs Backpack');
    await product.addToCart(3);
    await header.openCart();
    await cart.waitForLoaded();

    const [line] = await cart.lines();
    expect(line).toEqual({ title: 'Sauce Labs Backpack', unitPrice: 29.99, quantity: 3 });
    expect(await cart.totalValue()).toBe(round2(29.99 * 3));
  });

  it('TC-M11 the total adds up products of different prices', async () => {
    await catalog.openProduct('Sauce Labs Backpack');
    await product.addToCart(1);
    await driver.back();
    await catalog.waitForLoaded();
    await catalog.openProduct('Sauce Labs Bike Light');
    await product.addToCart(2);
    await header.openCart();
    await cart.waitForLoaded();

    const lines = await cart.lines();
    const expected = round2(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));
    expect(lines).toHaveLength(2);
    expect(expected).toBe(round2(29.99 + 2 * 9.99));
    expect(await cart.totalValue()).toBe(expected);
  });

  it('TC-M12 removing the last product shows the empty cart', async () => {
    await catalog.openProduct('Sauce Labs Backpack');
    await product.addToCart(1);
    await header.openCart();
    await cart.waitForLoaded();

    await cart.removeFirstItem();

    await expect(cart.emptyCartTitle).toHaveText('No Items');
    await expect(cart.goShoppingButton).toBeDisplayed();
    await expect(byId('cartTV')).not.toBeDisplayed();
  });
});
