import { qe, test } from '@hungtran/autox-playwright';

test.describe('Screenshot Utility examples', { tag: ['@UX'] }, async () => {
  test.beforeEach(async ({ page }) => {
    await qe.log.label('nabAppID', 'autox-screenshotUtil');
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/');
  });

  test('Verify user can take screenshots', async () => {
    const fullPage = await qe.screen.screenshot('fullPage');
    await qe.log.result(
      await qe.files.exists(fullPage),
      `The full page screenshot should exist in the path:${fullPage}`
    );
    const fullscreenSize = await qe.files.size(fullPage);

    const viewport = await qe.screen.screenshot('viewport', false);
    await qe.log.result(
      await qe.files.exists(viewport),
      `The viewport screenshot should exist in the path:${viewport}`
    );
    const viewportSize = await qe.files.size(viewport);

    const selector = await qe.screen.screenshotElement('.Table__TableStyled-inzbUQ', 'engagement table');
    await qe.log.result(
      await qe.files.exists(selector),
      `The selector screenshot should exist in the path:${selector}`
    );
    const selectorSize = await qe.files.size(selector);

    await qe.log.result(
      fullscreenSize >= viewportSize,
      `The Full Page screenshot should be bigger than the Viewport screenshot: ${fullscreenSize} >= ${viewportSize}`
    );
    await qe.log.result(
      viewportSize > selectorSize,
      `The Viewport screenshot should be bigger than the selector screenshot: ${viewportSize} >= ${selectorSize}`
    );
  });
});
