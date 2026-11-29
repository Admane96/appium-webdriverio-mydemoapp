# My Demo App – Mobile Test Automation (Appium + WebdriverIO)

[![Mobile Tests (Android)](../../actions/workflows/mobile-tests.yml/badge.svg)](../../actions/workflows/mobile-tests.yml)

End-to-end tests of **My Demo App**, the Sauce Labs Android shopping application, with
**Appium 3**, **WebdriverIO** and **TypeScript**, run on an Android emulator in GitHub Actions.

> Portfolio project by **Amine Admane** – QA / Test Automation.
> Live test report (Allure): [amineadmane.fr/appium-webdriverio-mydemoapp](http://amineadmane.fr/appium-webdriverio-mydemoapp/)

---

## What this project demonstrates

| Skill | Where to look |
|---|---|
| **Native Android automation** | Appium 3 + UiAutomator2 driver, resource-id and accessibility-id selectors, `UiScrollable` |
| **Screen Object Model** | [`test/screens/`](test/screens) – one class per screen, shared header bar |
| **Test isolation on mobile** | Every test starts from a freshly relaunched app (cart, login and sort reset) |
| **Data-driven tests** | One test per sort option, each with its own reading and comparison |
| **Business rules** | Cart totals, delivery fee on the order review, disabled "Add to cart" at quantity 0 |
| **Full user journey** | Guest → login required → shipping → payment → review → order complete |
| **White-box test design** | Selectors, texts and rules taken from the app source code |
| **Defects found** | 4 defects confirmed by tests, including an app crash revealed by a CI screen recording and a wrong cart quantity caught by a calculation test |
| **Characterization tests** | Known defects asserted as they are today, so the suite fails when they get fixed |
| **Evidence on failure** | Screenshot + screen recording (video) of every failed test, attached to the report |
| **Mobile CI** | [GitHub Actions](.github/workflows/mobile-tests.yml): KVM, Android 14 emulator (Pixel 6), Appium started by WebdriverIO |
| **Reporting** | Allure (with videos), JUnit XML, spec reporter in the logs |
| **Documentation** | [`docs/TEST_CASES_EXPLAINED.md`](docs/TEST_CASES_EXPLAINED.md) – every test explained, defects found |

## Test coverage

**24 tests** on 6 features, including 5 tests that confirm 4 defects of the app.

| Spec | Tests | Content |
|---|---|---|
| Catalog | 5 | Products with names and prices, 4 sort options (name and price, ascending and descending) |
| Product details | 4 | Name and price, quantity +/-, "Add to cart" disabled at 0, cart badge |
| Cart | 3 | Line and total, total of two different products and quantities, empty cart |
| Login and logout | 4 | Required username, required password, locked-out user, login then logout with confirmation |
| Checkout | 3 | Full order with total = products + $5.99 delivery, shipping form errors, payment form blocked when empty |
| Known defects | 5 | Truncated "country" error message, missing card number error message, 2 crashes when opening some products, 10 T-shirts added instead of 1 |

## Project structure

```
test/
├── helpers/app.ts        # Selectors (byId, scrollToText...), clean app start, price parsing
├── screens/              # Screen objects: Catalog, Product, HeaderBar, Cart, Login, Checkout screens
└── specs/                # Test specs (*.e2e.ts)
apps/                     # The APK goes here (downloaded automatically in CI)
wdio.conf.ts              # WebdriverIO + Appium configuration, video on failure
```

## Run it locally

Requirements: Node.js 20+, Java 17, Android SDK with an emulator (Android Studio), the app APK.

```bash
npm ci
npm run driver:check                   # the Appium UiAutomator2 driver comes with npm ci
# Download the latest APK from https://github.com/saucelabs/my-demo-app-android/releases
# and save it as apps/mda.apk, then start an Android emulator.
npm test                               # all tests (Appium is started automatically)
npm run test:smoke                     # tests tagged @smoke only
npm run allure:generate && npm run allure:open
```

## CI pipeline

```
push / pull request / weekday schedule
        │
        ▼
Install: Node, Java, npm packages, Appium driver, latest APK
        │
        ▼
Android 14 emulator (Pixel 6, KVM) → WebdriverIO starts Appium → 24 tests
        │
        ▼
Allure report (screenshots + videos of failures) → GitHub Pages
```

## Design decisions

- **Why read the app source code?** The app is open source. Taking resource ids and messages from its layouts makes selectors exact from the first run, and reading the validation code revealed two defects that black-box testing would have taken longer to find.
- **Why relaunch the app before every test?** On mobile, state survives between tests (cart, login, sort order). Closing and relaunching the app resets it, so every test is independent and its failures reproducible.
- **Why record the screen?** A mobile failure is often a timing or rendering problem; a short video shows what happened much better than a stack trace.
- **Why keep tests for known defects?** They document the defect where developers look, keep the suite green, and fail as soon as the defect is fixed, which is the signal to replace them with a normal test.
