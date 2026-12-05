import { qe, test } from '@hungtran/autox-playwright';

test.describe('Diagnostics Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-diagnosticsUtil');
  });

  test('Getting the browser metrics and browser performance metrics', async ({ page }) => {
    const url = 'https://nabrwd-sit4-nabrwd.ewcs.extnp.hungtran.com.au/';
    const { exec } = await import('child_process');
    await new Promise((resolve) => {
      exec(`curl -I "${url}"`, (error: any, stdout: string) => {
        console.log('Curl response:', stdout);
        if (error) console.log('Curl error:', error.message);
        resolve(stdout);
      });
    });

    await qe.screen.screenshot();
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 0
    });
    await qe.wait.forDisplayed('#quick-login');
    await qe.log.result(await page.locator('#quick-login').isVisible(), 'Quick login element should be visible');
    await qe.screen.screenshot();
    const paintMetrics = await qe.diagnostics.getBrowserPerformanceMetrics();
    console.log('::: Paint Metrics :::', JSON.stringify(paintMetrics, null, 2));
    await qe.diagnostics.getMetrics();
  });

  test('lighthouse with Playwright', async ({ page }) => {
    try {
      await qe.diagnostics.performLighthouseAudit(
        'https://github.aus.thenational.com/pages/HungTran-X/elevate/main/?path=/docs/components-component-tracker--documentation',
        {
          performance: 10,
          accessibility: 10,
          'best-practices': 10,
          seo: 10
        },
        9224
      );
    } finally {
      await page.close();
    }
  });
});
