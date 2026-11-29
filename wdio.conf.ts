import path from 'node:path';
import AllureReporter from '@wdio/allure-reporter';

const APP_PACKAGE = 'com.saucelabs.mydemoapp.android';
const APK_PATH = process.env.APK_PATH ?? path.resolve('./apps/mda.apk');

export const config: WebdriverIO.Config = {
  runner: 'local',
  tsConfigPath: './tsconfig.json',
  specs: ['./test/specs/**/*.e2e.ts'],
  // One Android emulator = one session at a time.
  maxInstances: 1,

  // Appium is started and stopped automatically by the WebdriverIO Appium service.
  port: 4723,
  services: [['appium', { command: 'appium', args: { relaxedSecurity: true } }]],

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.DEVICE_NAME ?? 'Android Emulator',
      'appium:app': APK_PATH,
      'appium:appPackage': APP_PACKAGE,
      'appium:appWaitActivity': 'com.saucelabs.mydemoapp.android.view.activities.*',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      'appium:uiautomator2ServerInstallTimeout': 120000,
      'appium:adbExecTimeout': 120000,
    },
  ],

  logLevel: 'warn',
  bail: 0,
  // Mobile screens can be slow on CI emulators: generous but explicit timeouts.
  waitforTimeout: 20000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 2,
  specFileRetries: 1,

  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 180000 },

  reporters: [
    'spec',
    ['junit', { outputDir: './reports/junit', outputFileFormat: (opts) => `results-${opts.cid}.xml` }],
    [
      'allure',
      {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: true,
        disableWebdriverScreenshotsReporting: false,
      },
    ],
  ],

  // Every test records the screen; the video is attached to the report only when the test fails.
  beforeTest: async () => {
    await driver.startRecordingScreen({ timeLimit: 180 }).catch(() => undefined);
  },

  afterTest: async (_test, _context, { passed }) => {
    const video = await driver.stopRecordingScreen().catch(() => '');
    if (!passed) {
      await driver.takeScreenshot();
      if (video) {
        AllureReporter.addAttachment('Screen recording', Buffer.from(video, 'base64'), 'video/mp4');
      }
    }
  },
};
