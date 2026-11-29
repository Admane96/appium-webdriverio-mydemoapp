import header from '../screens/HeaderBar.js';
import login, { USERS } from '../screens/LoginScreen.js';
import catalog from '../screens/CatalogScreen.js';
import { byText, restartCleanApp } from '../helpers/app.js';

/** Positive button of a native Android dialog ("LOGOUT", "OK"): same id whatever its displayed case. */
const dialogConfirmButton = () => $('id:android:id/button1');

describe('Login and logout', () => {
  beforeEach(async () => {
    await restartCleanApp();
    await header.openMenuItem('Log In');
    await login.waitForLoaded();
  });

  it('TC-M13 the username is required', async () => {
    await login.login('', USERS.standard.password);

    await expect(login.usernameError).toHaveText('Username is required');
  });

  it('TC-M14 the password is required', async () => {
    await login.login(USERS.standard.username, '');

    await expect(login.passwordError).toHaveText('Enter Password');
  });

  it('TC-M15 a locked-out user cannot log in', async () => {
    await login.login(USERS.lockedOut.username, USERS.lockedOut.password);

    await expect(login.passwordError).toHaveText('Sorry this user has been locked out.');
    await expect(login.title).toBeDisplayed();
  });

  it('TC-M16 a user logs in, then logs out after confirmation @smoke', async () => {
    await login.login(USERS.standard.username, USERS.standard.password);
    await catalog.waitForLoaded();

    await header.openMenuItem('Log Out');
    await byText('Are you sure you want to logout').waitForDisplayed();
    await dialogConfirmButton().click();

    // Back on the login screen, logged out: the menu offers "Log In" again.
    // (The app source contains a "You are Successfully logged out." message, but its display is disabled
    // in the code, so the test checks the real result instead of that message.)
    await login.waitForLoaded();
    await header.openMenu();
    await expect(byText('Log In')).toBeDisplayed();
    await expect(byText('Log Out')).not.toBeDisplayed();
  });
});
