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

  it('TC-M11 the total adds up two different products and quantities', async () => {
    // Products picked by position in the default order: the 1st and 3rd products open safely.
    // Avoided on purpose: position 2 and 7+ crash the app (DEFECT-3), and "Sauce Labs Bolt T-Shirt"
    // is added 10 times whatever the quantity (DEFECT-4). See known-defects.e2e.ts.
    await catalog.openProductAt(0);
    const first = { title: await product.title.getText(), price: await product.priceValue() };
    await product.addToCart(1);

    await header.openMenuItem('Catalog');
    await catalog.waitForLoaded();
    await catalog.openProductAt(2);
    const second = { title: await product.title.getText(), price: await product.priceValue() };
    await product.addToCart(2);

    await header.openCart();
    await cart.waitForLoaded();
    const lines = await cart.lines();
    expect(lines).toHaveLength(2);
    expect(lines.map((l) => l.title).sort()).toEqual([first.title, second.title].sort());
    expect(await cart.totalValue()).toBe(round2(first.price + 2 * second.price));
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
