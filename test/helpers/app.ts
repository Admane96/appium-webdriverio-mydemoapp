/** App-level helpers: selectors and a clean start for every test. */

export const APP_PACKAGE = 'com.saucelabs.mydemoapp.android';

/** Element by Android resource-id, e.g. byId('cartBt'). Resource ids come from the app layouts. */
export const byId = (name: string) => $(`id:${APP_PACKAGE}:id/${name}`);

/** All elements with this resource-id. */
export const allById = (name: string) => $$(`id:${APP_PACKAGE}:id/${name}`);

/**
 * First element of a list (product cards, cart rows). WebdriverIO 10 runs in strict mode: a single-element
 * selector that matches several elements is refused, so lists are always addressed explicitly.
 */
export const firstById = (name: string) => $$(`id:${APP_PACKAGE}:id/${name}`)[0];

/** Element by its visible text. */
export const byText = (text: string) => $(`android=new UiSelector().text("${text}")`);

/** Scrolls the first scrollable view until an element with this exact text is visible. */
export const scrollToText = (text: string) =>
  $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${text}"))`);

/** Scrolls until an element with this resource-id is visible. */
export const scrollToId = (name: string) =>
  $(
    `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("${APP_PACKAGE}:id/${name}"))`,
  );

/** "$ 29.99" -> 29.99 */
export const parsePrice = (text: string): number => {
  const value = Number(text.replace(/[^\d.]/g, ''));
  if (Number.isNaN(value)) throw new Error(`Cannot parse a price from "${text}"`);
  return value;
};

/**
 * Starts every test from a fresh app, so tests never depend on each other.
 *
 * The app keeps the cart, the login state and the sort order in memory: closing and relaunching it resets
 * them. (A first version cleared all app data instead; the app then rebuilt its whole database at start-up
 * and was too busy for Appium to read the screen on slow CI emulators.)
 */
export async function restartCleanApp(): Promise<void> {
  await dismissCrashDialogIfAny();
  await driver.terminateApp(APP_PACKAGE);
  await driver.activateApp(APP_PACKAGE);
  // Patient wait: a CI emulator can take a while to draw the first screen after a cold start.
  await driver.waitUntil(
    async () => {
      try {
        return await byId('productTV').isDisplayed();
      } catch {
        return false;
      }
    },
    { timeout: 60000, interval: 2000, timeoutMsg: 'The catalog did not appear within 60 s after relaunching the app' },
  );
}

/** Types into a field after clearing it, then hides the keyboard so it never covers the next element. */
export async function fill(name: string, value: string): Promise<void> {
  const field = await scrollToId(name);
  await field.clearValue();
  await field.setValue(value);
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
}

/**
 * After an app crash, Android shows a "<app> keeps stopping" dialog that stays on top of everything.
 * It is closed so it cannot block the next test.
 */
export async function dismissCrashDialogIfAny(): Promise<void> {
  const closeButton = $('id:android:id/aerr_close');
  if (await closeButton.isExisting().catch(() => false)) {
    await closeButton.click();
  }
}

/** True when the app is running in the foreground (Appium app state 4). */
export async function isAppInForeground(): Promise<boolean> {
  return (await driver.queryAppState(APP_PACKAGE)) === 4;
}
