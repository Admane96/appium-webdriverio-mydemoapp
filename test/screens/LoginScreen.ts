import { byId, fill } from '../helpers/app.js';

export const USERS = {
  standard: { username: 'bod@example.com', password: '10203040' },
  lockedOut: { username: 'alice@example.com', password: '10203040' },
} as const;

class LoginScreen {
  get title() {
    return byId('loginTV');
  }

  get usernameError() {
    return byId('nameErrorTV');
  }

  get passwordError() {
    return byId('passwordErrorTV');
  }

  async waitForLoaded(): Promise<void> {
    await this.title.waitForDisplayed();
  }

  async login(username: string, password: string): Promise<void> {
    if (username) await fill('nameET', username);
    if (password) await fill('passwordET', password);
    await byId('loginBtn').click();
  }
}

export default new LoginScreen();
