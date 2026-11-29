/**
 * Known defects of My Demo App, found by reading the app source code (white-box review)
 * and confirmed by these tests. See docs/TEST_CASES_EXPLAINED.md, section "Defects found".
 *
 * These are characterization tests: they assert the CURRENT faulty behaviour, so the suite stays green
 * while the defect is known. The day the defect is fixed, the test fails on purpose: it is then
 * replaced by a normal test of the correct behaviour.
 */
import catalog from '../screens/CatalogScreen.js';
import product from '../screens/ProductScreen.js';
import header from '../screens/HeaderBar.js';
import cart from '../screens/CartScreen.js';
import login, { USERS } from '../screens/LoginScreen.js';
import { ADDRESS, paymentScreen, shippingScreen } from '../screens/CheckoutScreens.js';
import { dismissCrashDialogIfAny, isAppInForeground, restartCleanApp } from '../helpers/app.js';

async function openShippingForm(): Promise<void> {
  await catalog.openProduct('Sauce Labs Backpack');
  await product.addToCart(1);
  await header.openCart();
  await cart.waitForLoaded();
  await cart.proceedToCheckout();
  await login.login(USERS.standard.username, USERS.standard.password);
  await shippingScreen.waitForLoaded();
}

describe('Known defects (characterization tests)', () => {
  beforeEach(async () => {
    await restartCleanApp();
    await openShippingForm();
  });

  it('DEFECT-1 the "country" error message is truncated to "Please provide your"', async () => {
    await shippingScreen.submit();

    // Expected: "Please provide your country." - Actual: the sentence stops before the field name.
    await expect(shippingScreen.error('country')).toHaveText('Please provide your');
  });

  it('DEFECT-2 an empty card number shows no error message, unlike the other payment fields', async () => {
    await shippingScreen.fill(ADDRESS);
    await shippingScreen.submit();
    await paymentScreen.waitForLoaded();

    await paymentScreen.submit();

    // The other mandatory fields display "Value looks invalid."...
    await expect(paymentScreen.error('name')).toBeDisplayed();
    // ...but the card number error stays hidden: the code shows the field LABEL instead of its error message.
    await expect(paymentScreen.error('cardNumber')).not.toBeDisplayed();
    // The order is still blocked, so the impact is on usability: the user does not know which field is wrong.
    await expect(paymentScreen.title).toBeDisplayed();
  });
});

/**
 * DEFECT-3 was confirmed by the screen recording of a CI run ("My Demo App keeps stopping"), then explained by
 * the app code: opening a product reads a 6-item array whose 2nd item is null.
 */
describe('Known defects - app crashes when opening some products', () => {
  beforeEach(async () => {
    await restartCleanApp();
  });

  afterEach(async () => {
    await dismissCrashDialogIfAny();
  });

  /** After the tap, the app must leave the foreground (crash) instead of showing the product page. */
  async function expectAppToCrash(): Promise<void> {
    await driver.waitUntil(async () => !(await isAppInForeground()), {
      timeout: 15000,
      interval: 1000,
      timeoutMsg: 'The app did not crash: DEFECT-3 may be fixed, replace this test with a normal one',
    });
  }

  it('DEFECT-3a tapping the 2nd product of the catalog crashes the app (null value)', async () => {
    await catalog.waitForLoaded();

    await catalog.tapProductAt(1);

    await expectAppToCrash();
  });

  it('DEFECT-3b tapping the 7th product of the catalog crashes the app (index out of bounds)', async () => {
    // In the default order (name ascending) the 7th product is "Sauce Labs Bike Light".
    await catalog.waitForLoaded();

    await catalog.tapProductByName('Sauce Labs Bike Light');

    await expectAppToCrash();
  });
});
