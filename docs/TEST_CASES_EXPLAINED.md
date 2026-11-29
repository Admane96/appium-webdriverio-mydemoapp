# Test Cases Explained

This document describes every automated test of this project: **what** it checks, **how** it works,
and **why** it matters.

**In numbers:** 24 tests on an Android 14 emulator, including 5 tests that confirm 4 defects found in the app.

---

## 1. How the tests are built

**Appium and WebdriverIO.** WebdriverIO drives the app through Appium 3 and its UiAutomator2 driver, the
standard way to automate native Android apps. The WebdriverIO Appium service starts and stops the Appium server
by itself, so a test run is a single command.

**Selectors from the source code.** My Demo App is open source. Resource ids (`cartBt`, `totalPriceTV`...),
accessibility labels ("Ascending order by price") and messages ("Username is required") were taken from its
layouts and strings. Elements are found by resource id or accessibility id, never by fragile XPath, and
`UiScrollable` scrolls to elements that are below the visible screen.

**Screen Object Model.** Each screen is a class in `test/screens/` (catalog, product, cart, login, shipping,
payment, review) plus a `HeaderBar` for the menu, sort and cart badge shown on every screen. The cart screen reads
its rows into plain objects (title, unit price, quantity) so tests assert on data.

**One fresh app per test.** Before every test the app is closed and relaunched. The app keeps the cart, the
login state and the sort order in memory, so they never leak from one test to the next.

**Evidence on failure.** The screen is recorded during every test. When a test fails, a screenshot and the video
are attached to the Allure report; when it passes, the video is dropped.

---

## 2. Catalog (`catalog.e2e.ts`)

**TC-M01 – The catalog shows products with names and prices** – *@smoke*
Checks the "Products" title, that products are displayed, that each has a price, and that every price is positive.

**TC-M02 to TC-M05 – Sorting** – *data-driven, 4 tests*
One test per sort option: name ascending, name descending, price ascending, price descending. Each opens the sort
menu through the option's accessibility label, reads the visible names or prices and checks they are in the right
order. *Why it matters:* sorting bugs are common and visible to every customer; one data table drives the four tests.

## 3. Product details (`product.e2e.ts`)

**TC-M06 – Name, price and default quantity** – *@smoke* – "Sauce Labs Backpack", $29.99, quantity 1.

**TC-M07 – Quantity + and -** – goes to 3, then back to 2.

**TC-M08 – "Add to cart" is disabled at quantity 0** – a business rule taken from the app code: a customer cannot add
zero items.

**TC-M09 – The cart badge shows the quantity added** – *@smoke* – no badge before, "2" after adding 2 items.

## 4. Cart (`cart.e2e.ts`)

**TC-M10 – Line and total** – *@smoke* – 3 backpacks: the cart shows the right product, unit price and quantity, and a
total of 3 × $29.99.

**TC-M11 – Total of two different products and quantities** – adds 1 × the 1st product and 2 × the 3rd product of the
catalog, reading their names and prices on the product pages. The cart must show both products and a total equal to
price 1 + 2 × price 2. Products with known defects are avoided on purpose (DEFECT-3 and DEFECT-4).

**TC-M12 – Empty cart** – removing the last product shows "No Items", the "Go Shopping" button, and the cart badge
disappears.

## 5. Login and logout (`login.e2e.ts`)

**TC-M13 – Username required** – "Username is required".

**TC-M14 – Password required** – "Enter Password".

**TC-M15 – Locked-out user** – `alice@example.com` gets "Sorry this user has been locked out." and stays on the login
screen.

**TC-M16 – Login, then logout with confirmation** – *@smoke* – logs in as `bod@example.com`, logs out from the menu,
confirms the native Android dialog, and checks that the login screen is back and that the menu offers "Log In"
again instead of "Log Out". The dialog button is found by its Android id (`android:id/button1`), not by its text,
whose case depends on the Android theme.

## 6. Checkout (`checkout.e2e.ts`)

**TC-M17 – Full order as a guest** – *@smoke*
Adds 2 backpacks, goes to checkout and is redirected to the login screen (an account is required). After login the
app goes straight on to the shipping form. The test fills the shipping address and the payment card, then checks
on the review screen the delivery name and address, and that the total equals the products plus the $5.99
"DHL Standard Delivery" fee ($65.97). It places the order and checks "Checkout Complete".
*Why it matters:* the money path of the app, with its business rules, in one journey.

**TC-M18 – Shipping form errors** – submitting the empty form shows the message of each mandatory field: full name,
address, city, zip and country.

**TC-M19 – Empty payment form** – submitting the empty payment form does not open the review screen, and the name,
expiration date and security code fields show "Value looks invalid.".

## 7. Defects found (`known-defects.e2e.ts`)

DEFECT-1 and DEFECT-2 were found by reading the validation code of the app (white-box review). DEFECT-3 was revealed
by the screen recording of a failing CI run, and DEFECT-4 by a wrong total in a calculation test; both were then
explained by the code. All four are confirmed by tests.

**DEFECT-1 – Truncated "country" error message.**
*Steps:* log in, start a checkout, submit the empty shipping form.
*Actual:* the country field shows "Please provide your" – the sentence stops before the field name.
*Expected:* "Please provide your country.", like the other fields.
*Cause:* the message is hard-coded incomplete in the layout and never replaced by the code.
*Impact:* low, but visible and unprofessional; the user can guess the field from its position.

**DEFECT-2 – No error message for an empty card number.**
*Steps:* reach the payment form, submit it empty.
*Actual:* name, expiration date and security code show "Value looks invalid."; the card number shows nothing.
*Expected:* the same message under the card number.
*Cause:* in the validation code, the empty card number makes the field **label** visible instead of the field
**error message** (`cardNumberTV` instead of `cardNumberErrorTV`) – a one-word copy-paste mistake.
*Impact:* medium for usability: the order is blocked, but the user is not told which field is wrong.

**DEFECT-3 – The app crashes when opening the 2nd product, or any product from the 7th on.**
*Steps:* open the catalog, tap the image of the 2nd product (DEFECT-3a), or of "Sauce Labs Bike Light", the 7th
product in the default order (DEFECT-3b).
*Actual:* Android shows "My Demo App keeps stopping" and the app closes.
*Expected:* the product page opens.
*Cause:* opening a product reads a value from a 6-item array, indexed by the product position in the list.
Its 2nd item is `null` (crash on position 2) and positions 7 and more are outside the array (crash on every
product from the 7th on). The code marks the `null` as "intentionally introduced bug for demos".
*Impact:* critical – most of the catalog cannot be opened.
*How it was found:* TC-M11 kept failing because "the product page did not open". The screenshot of the failure
showed the Android home screen, and the screen recording showed the crash dialog right after the tap. The test was
not wrong: the app was.

**DEFECT-4 – Adding "Sauce Labs Bolt T-Shirt" to the cart always adds 10 items.**
*Steps:* sort the catalog by price (ascending), open the 3rd product ("Sauce Labs Bolt T-Shirt", $15.99), add 1 item.
*Actual:* the cart badge shows 10, the cart line has a quantity of 10 and a total of $159.90.
*Expected:* 1 item, $15.99.
*Cause:* the add-to-cart code replaces the chosen quantity by 10 for this product (marked as intentional).
*Impact:* critical – the customer is overcharged. In TC-M11, 2 T-shirts were requested and the order total was
$167.89 instead of $39.97: $127.92 too much.
*How it was found:* first spotted while reading the code, then caught for real by the calculation test TC-M11,
whose expected total did not match. A dedicated characterization test now confirms it.

**Why characterization tests?** These tests assert the defect as it is today. The suite stays green while the
defect is known and documented, and the test fails the day the defect is fixed – the signal to replace it with a
normal test of the correct behaviour.

**Observation (not tested).** The login code accepts any non-empty password for any username except the locked-out
one. This is intentional for a demo app, but would be a critical security defect in a real product.

---

## 8. Problems met and how they were solved

**Only the product image reacts to a tap.** The first tests tapped the product name and nothing happened. The app
code showed that the tap listener is set on the image only. The test now scrolls to the name, then taps the image
of the same card (XPath from the name to its sibling image).

**WebdriverIO 10 strict mode.** A selector written for one element matched the 4 product names on screen and was
refused. Lists are now always addressed explicitly (`firstById`, `allById`), which also makes the intent clearer.

**A message that exists in the code but is never shown.** The logout test expected "You are Successfully logged
out.". The string exists in the app, but its display is commented out in the code. The test now checks the real
outcome (login screen, "Log In" back in the menu). *Lesson:* read the code that runs, not only the resources.

**App too busy after clearing its data.** Clearing all app data before each test made the app rebuild its database
at start-up; on the CI emulator Appium could not read the screen for 10 seconds and the whole spec was skipped.
Relaunching the app (without clearing data) resets the in-memory state just as well, with a patient 60-second wait
for the first screen.

**A test that failed because the app crashed.** TC-M11 opened a second product, "Sauce Labs Bike Light", and the
product page never appeared. A first fix (moving the product card away from the screen edge before tapping it) did
not help. The screenshot attached to the failure showed the Android home screen; the screen recording showed
"My Demo App keeps stopping" right after the tap. The app code then explained the crash (DEFECT-3).
*Lesson:* when a test keeps failing, look at the evidence (screenshot, video) before changing the test again.
The test now uses products that can be opened, and two new tests confirm the crash.

**A total that did not add up.** After the crash fix, TC-M11 failed with an expected total of $39.97 and an actual
total of $167.89. The difference is exactly 8 × $15.99: the app had added 10 T-shirts instead of 2 (DEFECT-4).
*Lesson:* asserting on calculated values, not only on the presence of elements, is what catches costly defects.

**A crash dialog that can block the next test.** After a crash, Android keeps a "keeps stopping" dialog on top of
everything. Every test now closes it, if present, before relaunching the app.

**A driver installed twice.** Installing the Appium driver locally added it to `package.json`; the CI step that
installed it again failed. The step now only checks the installed drivers.

## 9. CI/CD

GitHub Actions enables hardware acceleration (KVM), installs Node.js, Java and the Appium UiAutomator2 driver,
downloads the latest APK of the app from its official releases, starts an Android 14 emulator (Pixel 6 profile,
animations disabled for stable tests) and runs the 21 tests. The Allure report, with screenshots and videos of
failures, is published on GitHub Pages. The pipeline runs on every push and every weekday morning.
