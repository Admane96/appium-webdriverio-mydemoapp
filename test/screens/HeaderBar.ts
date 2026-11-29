import { byId, byText } from '../helpers/app.js';

/** Top bar shown on every screen: menu, sort, cart badge. */
class HeaderBar {
  get cartBadge() {
    return byId('cartTV');
  }

  async openCart(): Promise<void> {
    await byId('cartRL').click();
  }

  async openMenu(): Promise<void> {
    await byId('menuIV').click();
    await byId('menuRV').waitForDisplayed();
  }

  async openMenuItem(label: 'Catalog' | 'Log In' | 'Log Out' | 'Reset App State' | 'About'): Promise<void> {
    await this.openMenu();
    await byText(label).click();
  }

  async cartCount(): Promise<number> {
    if (!(await this.cartBadge.isDisplayed())) return 0;
    return Number(await this.cartBadge.getText());
  }
}

export default new HeaderBar();
