import { byId, fill, parsePrice, scrollToId } from '../helpers/app.js';

export interface ShippingAddress {
  fullName: string;
  address1: string;
  city: string;
  zip: string;
  country: string;
}

export interface PaymentCard {
  name: string;
  number: string;
  expiration: string;
  securityCode: string;
}

export const ADDRESS: ShippingAddress = {
  fullName: 'Lina Benali',
  address1: '12 Test Street',
  city: 'Toulouse',
  zip: '31000',
  country: 'France',
};

export const CARD: PaymentCard = {
  name: 'Lina Benali',
  number: '4242424242424242',
  expiration: '1230',
  securityCode: '123',
};

/** Shipping address form ("Enter a shipping address"). */
class ShippingScreen {
  get toPaymentButton() {
    return byId('paymentBtn');
  }

  async waitForLoaded(): Promise<void> {
    await byId('enterShippingAddressTV').waitForDisplayed();
  }

  error(field: 'fullName' | 'address1' | 'city' | 'zip' | 'country') {
    return byId(`${field}ErrorTV`);
  }

  async fill(address: ShippingAddress): Promise<void> {
    await fill('fullNameET', address.fullName);
    await fill('address1ET', address.address1);
    await fill('cityET', address.city);
    await fill('zipET', address.zip);
    await fill('countryET', address.country);
  }

  async submit(): Promise<void> {
    await (await scrollToId('paymentBtn')).click();
  }
}

/** Payment form ("Enter a payment method"). */
class PaymentScreen {
  async waitForLoaded(): Promise<void> {
    await byId('enterPaymentMethodTV').waitForDisplayed();
  }

  get title() {
    return byId('enterPaymentMethodTV');
  }

  error(field: 'name' | 'cardNumber' | 'expirationDate' | 'securityCode') {
    return byId(`${field}ErrorTV`);
  }

  async fill(card: PaymentCard): Promise<void> {
    await fill('nameET', card.name);
    await fill('cardNumberET', card.number);
    await fill('expirationDateET', card.expiration);
    await fill('securityCodeET', card.securityCode);
  }

  async submit(): Promise<void> {
    await (await scrollToId('paymentBtn')).click();
  }
}

/** Order review ("Review your order") and confirmation. */
class ReviewScreen {
  async waitForLoaded(): Promise<void> {
    await byId('placeOrderRV').waitForDisplayed();
  }

  get deliveryName() {
    return byId('fullNameTV');
  }

  get deliveryAddress() {
    return byId('addressTV');
  }

  async totalValue(): Promise<number> {
    return parsePrice(await (await scrollToId('totalAmountTV')).getText());
  }

  async placeOrder(): Promise<void> {
    await (await scrollToId('paymentBtn')).click();
  }

  get completeTitle() {
    return byId('completeTV');
  }

  get continueShoppingButton() {
    return byId('shoopingBt'); // (sic) resource id spelled this way in the app
  }
}

export const shippingScreen = new ShippingScreen();
export const paymentScreen = new PaymentScreen();
export const reviewScreen = new ReviewScreen();
