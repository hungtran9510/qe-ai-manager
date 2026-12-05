import { qe, test } from '@hungtran/autox-playwright';

test.describe('Browser Utility examples', { tag: ['@FE'] }, async () => {
  const validUrl = 'https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/';

  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-browserUtil');
  });

  test('goToUrl - Navigate to URL without options successfully', async ({ page }) => {
    await page.goto(validUrl, {});
    const currentUrl = page.url();
    await qe.log.result(currentUrl === validUrl, `URL should be "${validUrl}", got "${currentUrl}"`);
    await qe.log.result(
      /.*github\.aus\.thenational\.com.*/.test(currentUrl),
      `URL should contain "github.aus.thenational.com", got "${currentUrl}"`
    );
  });

  test('goToUrl - Navigate using custom waitUntil successfully', async ({ page }) => {
    const response = await page.goto(validUrl, {
      waitUntil: 'commit'
    });
    await qe.log.result(response?.status() === 200, `Response status should be 200, got ${response?.status()}`);
    await qe.log.result(!(await page.locator('a > img').isVisible()), 'Image should not be visible before load');
    await page.waitForLoadState('load');
    await page.locator('a > img').waitFor({
      state: 'visible',
      timeout: 15000
    });
    await qe.log.result(await page.locator('a > img').isVisible(), 'Image should be visible after load');
  });

  test('getBrowserType successfully', async ({ page }) => {
    const browserType = await qe.browser.getBrowserType();
    await qe.log.result(browserType === 'chromium', `Browser type should be "chromium", got "${browserType}"`);
  });

  test('executeScript successfully', async ({ page }) => {
    const scriptResult = await qe.browser.executeJavaScript(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return 'abc';
    });
    await qe.log.result(/abc/.test(scriptResult), `Script result should match "abc", got "${scriptResult}"`);
    await page.goto(validUrl);
    const titleResult = await qe.browser.executeJavaScript('document.title');
    await qe.log.result(
      /Nab/.test(titleResult as string),
      `Document title should contain "Nab", got "${titleResult}"`
    );
  });

  test('Verify browser title successfully', async ({ page }) => {
    await page.goto(validUrl);
    const title = await page.title();
    await qe.log.result(title === 'Nab UI - React', `Title should be "Nab UI - React", got "${title}"`);
    await qe.log.result(title !== 'Playwright', `Title should not be "Playwright", got "${title}"`);
    await qe.log.result(/.*Nab/.test(title), `Title should match pattern ".*Nab", got "${title}"`);
  });

  test('Add/get/clear cookies successfully', async ({ page }) => {
    const sampleCookies = {
      name: 'first',
      value: '1',
      url: validUrl
    };
    await test.step('set cookies', async () => {
      await qe.browser.addCookies([
        sampleCookies,
        {
          name: 'second',
          value: '2',
          url: 'http://localhost'
        }
      ]);
    });
    await test.step('verify set cookies', async () => {
      const actualCookies = await qe.browser.getCookies();
      await qe.log.result(actualCookies.length === 2, `Should have 2 cookies, got ${actualCookies.length}`);
      await qe.log.result(
        actualCookies[0].name === 'first',
        `First cookie name should be "first", got "${actualCookies[0].name}"`
      );
      const filteredCookies = await qe.browser.getCookies(validUrl);
      await qe.log.result(
        filteredCookies.length === 1,
        `Should have 1 cookie for validUrl, got ${filteredCookies.length}`
      );
    });
    await test.step('clean cookies and verify', async () => {
      await qe.browser.clearCookies({
        name: 'first'
      });
      const afterClear = await qe.browser.getCookies();
      await qe.log.result(
        afterClear.length === 1,
        `Should have 1 cookie after clearing "first", got ${afterClear.length}`
      );
      await qe.browser.clearCookies();
      const afterClearAll = await qe.browser.getCookies();
      await qe.log.result(
        afterClearAll.length === 0,
        `Should have 0 cookies after clearing all, got ${afterClearAll.length}`
      );
    });
  });
});
