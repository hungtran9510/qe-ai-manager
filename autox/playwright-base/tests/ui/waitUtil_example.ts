import { qe, test } from '@hungtran/autox-playwright';

test.describe('Wait Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async ({ page }) => {
    await qe.log.label('nabAppID', 'autox-waitUtil');
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/');
  });

  test('Verify a locator is clickable', async ({ page }) => {
    const isButtonClickable = await qe.wait.forClickable(page.locator('.MenuLink__StyledLink-'));
    await qe.log.result(isButtonClickable === true, 'Button should be clickable');
  });

  test('Verify locators are displayed', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');
    const areLocatorsDisplayed = await qe.wait.forDisplayed([
      '.Logo__Wrapper-bzwKYh',
      '.Sidebar__Menus-flsOIy',
      '.Table__TableStyled-inzbUQ'
    ]);
    await qe.log.result(areLocatorsDisplayed === true, 'All locators should be displayed');
  });

  test('Verify external link opens in new window', async ({ page }) => {
    await qe.wait.forPageLoad();
    const editDocumentLink = page.getByRole('link', {
      name: 'Edit this document'
    });
    await qe.wait.forClickable(editDocumentLink);
    await editDocumentLink.click();
    const isAnotherPageLoaded = await qe.wait.forAnotherPageLoad();
    await qe.log.result(isAnotherPageLoaded === true, 'Another page should have loaded');
  });
});
