import { IPlaywrightLibrary, PlaywrightInstance, Page } from '@hungtran/autox-playwright';
import { IAnalyticsUtil, AnalyticsUtil } from './analyticsUtil';
import { IExampleUtil, ExampleUtil } from './exampleUtil';

export interface IExampleLibrary {
  analytics: IAnalyticsUtil;
  util: IExampleUtil;
}

export function getExampleLibrary(page: Page): IExampleLibrary {
  const qe: IPlaywrightLibrary = PlaywrightInstance.get();
  return {
    analytics: AnalyticsUtil.getInstance(qe, page),
    util: ExampleUtil.getInstance(qe)
  };
}
