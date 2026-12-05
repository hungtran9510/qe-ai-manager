import { qe, test } from '@hungtran/autox-playwright';
import { test as applitoolsTest } from '@applitools/eyes-playwright/fixture';
import { getExampleLibrary, IExampleLibrary } from '../../support';

let demo: IExampleLibrary;

test.describe('UI Utility examples', { tag: ['@FE'] }, async () => {
  test.beforeEach(async ({ page }) => {
    qe.data.initObjProps('uiUtil');
    (global as any).currentPage = page;
    if (!process.env.APPLITOOLS_BRANCH_NAME) {
      const branchName = await qe.support.getGitBranchName();
      process.env.APPLITOOLS_BRANCH_NAME = branchName;
    }
    await qe.log.label('nabAppID', 'autox-uiUtil');
  });

  applitoolsTest('get started link', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/', {
      timeout: 10000
    });
    const pageTitle = await page.title();
    await qe.log.result(
      /Nab UI - React/.test(pageTitle),
      `Page title should match "Nab UI - React", got "${pageTitle}"`
    );

    await test.step('confirm we are on the right screen', async (step) => {
      step.skip(qe.process.BROWSER === 'webkit', 'The feature is not available in Webkit');
      await qe.visual.check('Home', qe.projectProps.applitools.matchLevel);
    });

    await page
      .getByRole('link', {
        name: 'Getting started'
      })
      .click();
    await page.waitForLoadState('domcontentloaded', {
      timeout: 5000
    });

    const heading = page.getByRole('heading', {
      name: 'Getting started'
    });
    await qe.log.result(await heading.isVisible(), 'Getting started heading should be visible');
    await qe.visual.checkRegion('Getting Started Section', '.Page__Container-eUbTcM');
  });

  test('Test getText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/AudioPlayer', {
      waitUntil: 'domcontentloaded'
    });
    const text = await qe.ui.getText(qe.objProps.get('overview')!);
    await qe.log.result(text !== null, `Expected text should return [${text}]`);
  });

  test('Test click function', async ({ page }) => {
    await page.goto(
      'https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/buttongroupitem',
      {
        waitUntil: 'domcontentloaded'
      }
    );
    await qe.ui.click(qe.objProps.get('button_group_option_3')!, {
      force: true
    });
  });

  test.skip('Test check/uncheck function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.check(qe.objProps.get('checkbox_field')!);
    await qe.ui.unCheck(qe.objProps.get('checkbox_field')!);
  });

  test('Test fill/cleartext function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/forminput', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.fill(qe.objProps.get('text_input_field')!, 'my text');
    await qe.ui.clearText(qe.objProps.get('text_input_field')!);
  });

  test('Test clickByText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/button', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.clickByText('Equal value 1');
  });

  test('Test selectDropDownMenuOfLabelByText function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/dropdown', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.selectDropDownMenuOfLabelByText('List of options(Optional)', 'Option 1');
  });

  test.skip('Test checkElementByLabel and unCheckElementByLabel function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.checkElementByLabel('Check the box');
    await qe.ui.unCheckElementByLabel('Check the box');

    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/checkbox', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.checkElementByLabelInGroup('Select some options(Optional)', 'Option 1');
    await qe.ui.unCheckElementByLabelInGroup('Select some options(Optional)', 'Option 1');
  });

  test('Test selectDropDownMenuOfLabelById function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/dropdown', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.selectDropDownMenuOfLabelById('List of options(Optional)', 1);
  });

  test('Test fillByLabel/clearTextByLabel function', async ({ page }) => {
    await page.goto('https://github.aus.thenational.com/pages/HungTran-X/nui-react-docs/master/components/forminput', {
      waitUntil: 'domcontentloaded'
    });
    await qe.ui.fillByLabel('First name(Optional)', 'My name');
    await qe.ui.clearTextByLabel('First name(Optional)');
  });
});
