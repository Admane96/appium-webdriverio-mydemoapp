import catalog from '../screens/CatalogScreen.js';
import product from '../screens/ProductScreen.js';
import header from '../screens/HeaderBar.js';
import cart from '../screens/CartScreen.js';
import login, { USERS } from '../screens/LoginScreen.js';
import { ADDRESS, CARD, paymentScreen, reviewScreen, shippingScreen } from '../screens/CheckoutScreens.js';
import { restartCleanApp } from '../helpers/app.js';

const DELIVERY_FEE = 5.99; // "DHL Standard Delivery", added on the review screen
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Adds the backpack to the cart and goes to checkout; a guest is sent to the login screen first. */
async function startCheckoutAsGuest(quantity = 1): Promise<void> {
  await catalog.openProduct('Sauce Labs Backpack');
  await product.addToCart(quantity);
  await header.openCart();
  await cart.waitForLoaded();
  await cart.proceedToCheckout();
}

describe('Checkout', () => {
  beforeEach(async () => {
    await restartCleanApp();
  });

  it('TC-M17 a guest is asked to log in, then completes a full order @smoke', async () => {
    await startCheckoutAsGuest(2);

    // Checkout requires an account: the login screen opens, then goes straight on to the shipping form.
    await login.waitForLoaded();
    await login.login(USERS.standard.username, USERS.standard.password);

    await shippingScreen.waitForLoaded();
    await shippingScreen.fill(ADDRESS);
    await shippingScreen.submit();

    await paymentScreen.waitForLoaded();
    await paymentScreen.fill(CARD);
    await paymentScreen.submit();

    await reviewScreen.waitForLoaded();
    await expect(reviewScreen.deliveryName).toHaveText(ADDRESS.fullName);
    await expect(reviewScreen.deliveryAddress).toHaveText(expect.stringContaining(ADDRESS.address1));
    // Business rule: total = products + delivery fee.
    expect(await reviewScreen.totalValue()).toBe(round2(2 * 29.99 + DELIVERY_FEE));

    await reviewScreen.placeOrder();
    await expect(reviewScreen.completeTitle).toHaveText('Checkout Complete');
    await expect(reviewScreen.continueShoppingButton).toBeDisplayed();
  });

  it('TC-M18 the shipping form lists every missing mandatory field', async () => {
    await startCheckoutAsGuest();
    await login.login(USERS.standard.username, USERS.standard.password);
    await shippingScreen.waitForLoaded();

    await shippingScreen.submit();

    await expect(shippingScreen.error('fullName')).toHaveText('Please provide your full name.');
    await expect(shippingScreen.error('address1')).toHaveText('Please provide your address.');
    await expect(shippingScreen.error('city')).toHaveText('Please provide your city.');
    await expect(shippingScreen.error('zip')).toHaveText('Please provide your zip');
    await expect(shippingScreen.error('country')).toBeDisplayed();
  });

  it('TC-M19 the payment form cannot be submitted empty', async () => {
    await startCheckoutAsGuest();
    await login.login(USERS.standard.username, USERS.standard.password);
    await shippingScreen.waitForLoaded();
    await shippingScreen.fill(ADDRESS);
    await shippingScreen.submit();
    await paymentScreen.waitForLoaded();

    await paymentScreen.submit();

    // The order review must not open, and the filled-in mandatory fields report their error.
    await expect(paymentScreen.title).toBeDisplayed();
    await expect(paymentScreen.error('name')).toHaveText('Value looks invalid.');
    await expect(paymentScreen.error('expirationDate')).toHaveText('Value looks invalid.');
    await expect(paymentScreen.error('securityCode')).toHaveText('Value looks invalid.');
  });
});
