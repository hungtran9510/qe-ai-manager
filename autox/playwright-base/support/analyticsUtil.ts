import { IPlaywrightLibrary, Page } from '@hungtran/autox-playwright';

/**
 * Analytics Helper for capturing and validating digitalData events
 * Compliant with HungTran Test Data Security Standards
 */
export interface IAnalyticsEvent {
  eventType: string;
  data: {
    [key: string]: any;
  };
}

export interface IAnalyticsUtil {
  setupEventCapture(): Promise<void>;
  getCapturedEvents(): Promise<IAnalyticsEvent[]>;
  waitForEvent(eventType: string, timeout?: number): Promise<IAnalyticsEvent | null>;
  getDigitalDataObject(): Promise<any>;
  verifyEventExists(eventType: string): Promise<boolean>;
  findEventByType(events: IAnalyticsEvent[], eventType: string): IAnalyticsEvent | undefined;
  logEvents(events: IAnalyticsEvent[]): Promise<void>;
}

export class AnalyticsUtil implements IAnalyticsUtil {
  private page: Page;
  private qe: IPlaywrightLibrary;

  constructor(qe: IPlaywrightLibrary, page: Page) {
    this.page = page;
    this.qe = qe;
  }

  private static instance: IAnalyticsUtil;

  public static getInstance(qe: IPlaywrightLibrary, page: Page): IAnalyticsUtil {
    if (!AnalyticsUtil.instance) AnalyticsUtil.instance = new AnalyticsUtil(qe, page);
    return AnalyticsUtil.instance;
  }

  /**
   * Setup event capture before page loads
   * Intercepts digitalData.event.push() calls
   */
  async setupEventCapture(): Promise<void> {
    await this.page.addInitScript(() => {
      (window as any).capturedAnalyticsEvents = [];
      Object.defineProperty(window, 'digitalData', {
        value: {
          page: {},
          event: {
            push: function (...args: any[]) {
              (window as any).capturedAnalyticsEvents.push(...args);
              return Array.prototype.push.apply(this, args);
            }
          },
          components: []
        },
        writable: true,
        configurable: true
      });
    });
  }

  /**
   * Get all captured analytics events
   * @returns Array of captured analytics events
   */
  async getCapturedEvents(): Promise<IAnalyticsEvent[]> {
    return await this.page.evaluate(() => {
      return (window as any).capturedAnalyticsEvents || [];
    });
  }

  /**
   * Wait for specific event type with timeout
   * @param eventType - The event type to wait for
   * @param timeout - Maximum wait time in milliseconds
   * @returns The matched event or null if timeout
   */
  async waitForEvent(eventType: string, timeout: number = 5000): Promise<IAnalyticsEvent | null> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      const events = await this.getCapturedEvents();
      const event = events.find((e: IAnalyticsEvent) => e.eventType === eventType);
      if (event) {
        return event;
      }
      await this.page.waitForTimeout(100);
    }
    return null;
  }

  /**
   * Get digitalData object structure for validation
   * @returns digitalData object from window
   */
  async getDigitalDataObject(): Promise<any> {
    return await this.page.evaluate(() => {
      return (window as any).digitalData;
    });
  }

  /**
   * Verify if an event type was fired
   * @param eventType - The event type to check
   * @returns True if event exists
   */
  async verifyEventExists(eventType: string): Promise<boolean> {
    const events = await this.getCapturedEvents();
    return events.some((e: IAnalyticsEvent) => e.eventType === eventType);
  }

  /**
   * Find event by type in events array
   * @param events - Array of analytics events
   * @param eventType - Event type to find
   * @returns Matched event or undefined
   */
  findEventByType(events: IAnalyticsEvent[], eventType: string): IAnalyticsEvent | undefined {
    return events.find((e) => e.eventType === eventType);
  }

  /**
   * Log events for debugging (masks any PII)
   * Compliant with SecNFR - No PII in logs
   * @param events - Events to log
   */
  async logEvents(events: IAnalyticsEvent[]): Promise<void> {
    const sanitizedEvents = events.map((event) => ({
      eventType: event.eventType,
      timestamp: new Date().toISOString(),
      dataKeys: Object.keys(event.data)
    }));
    await this.qe.log.debug(`Captured ${events.length} analytics events`);
    await this.qe.log.debug(JSON.stringify(sanitizedEvents, null, 2));
  }
}
