import { IPlaywrightLibrary, Page } from '@hungtran/autox-playwright';

export interface IExampleUtil {
  navigate(page: Page, exampleString: string): Promise<boolean>;
}

export class ExampleUtil implements IExampleUtil {
  qe: IPlaywrightLibrary;

  private constructor(qe: IPlaywrightLibrary) {
    this.qe = qe;
  }

  private static instance: IExampleUtil;

  public static getInstance(qe: IPlaywrightLibrary): IExampleUtil {
    if (!ExampleUtil.instance) ExampleUtil.instance = new ExampleUtil(qe);
    return ExampleUtil.instance;
  }

  public async navigate(page: Page, exampleString: string): Promise<boolean> {
    await page.goto('https://example.com/components/accordion');
    const textContent = await page.textContent('.example-selector');
    return textContent === exampleString;
  }
}
