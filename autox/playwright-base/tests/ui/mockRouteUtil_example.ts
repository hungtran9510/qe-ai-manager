import { qe, Route, test } from '@hungtran/autox-playwright';

test.describe('Mock Route Utility examples', { tag: ['@FE'] }, async () => {
  let callbackTriggered: boolean;

  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-mockRouteUtil');
    callbackTriggered = false;
  });

  test('should mock a single route with delay, and callback', async ({ page }) => {
    const startTime = Date.now();
    const delayMs = 500;
    await qe.mockRoute.route({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      },
      delayMs,
      routeCallback: (route: Route) => {
        callbackTriggered = true;
        route.fulfill({
          status: 200,
          body: 'mocked'
        });
      }
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    const endTime = Date.now();
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
    await qe.log.result(
      endTime - startTime >= delayMs,
      `Elapsed time should be >= ${delayMs}ms, got ${endTime - startTime}ms`
    );
    await qe.log.result(callbackTriggered === true, 'Route callback should have been triggered');
  });

  test('should mock multiple routes using routes() method', async ({ page }) => {
    await qe.mockRoute.routes([
      {
        options: {
          endpoint: 'https://mock.api/1',
          status: 200,
          body: 'mocked1'
        }
      },
      {
        options: {
          endpoint: 'https://mock.api/2',
          status: 404,
          body: 'not found'
        }
      }
    ]);
    const response1 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/1');
      return res.text();
    });
    const response2 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/2');
      return res.text();
    });
    await qe.log.result(response1 === 'mocked1', `Route /1 should return "mocked1", got "${response1}"`);
    await qe.log.result(response2 === 'not found', `Route /2 should return "not found", got "${response2}"`);
  });

  test('should NOT delay, or trigger callback when not specified', async ({ page }) => {
    const startTime = Date.now();
    await qe.mockRoute.route({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      }
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    const endTime = Date.now();
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
    await qe.log.result(
      endTime - startTime < 500,
      `Elapsed time should be < 500ms, got ${endTime - startTime}ms`
    );
    await qe.log.result(callbackTriggered === false, 'Route callback should not have been triggered');
  });

  test('should mock route using routeWithConditions() method when shouldMockFn return true', async ({ page }) => {
    await qe.mockRoute.routeWithCondition({
      options: {
        endpoint: 'https://mock.api/test',
        status: 200,
        body: 'mocked'
      },
      shouldMockFn: () => true
    });
    const response = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/test');
      return {
        status: res.status,
        body: await res.text()
      };
    });
    await qe.log.result(
      response.status === 200 && response.body === 'mocked',
      `Conditional mock response should be {status: 200, body: "mocked"}, got {status: ${response.status}, body: "${response.body}"}`
    );
  });

  test('should not mock route using routeWithConditions() method when shouldMockFn return false', async ({
    page
  }) => {
    await qe.mockRoute.routeWithCondition({
      options: {
        endpoint: '**/teams',
        status: 403,
        body: 'Forbidden'
      },
      shouldMockFn: () => false
    });
    const response = await page.goto(`${qe.envProps.get('miniappStoreURL')}/teams`);
    await qe.log.result(
      response?.status() !== 403,
      `Response status should not be 403 when mock is disabled, got ${response?.status()}`
    );
  });

  test('should mock multiple routes using routesWithConditions() method when shouldMockFn returns true', async ({
    page
  }) => {
    await qe.mockRoute.routesWithConditions([
      {
        options: {
          endpoint: 'https://mock.api/1',
          status: 200,
          body: 'mocked1'
        },
        shouldMockFn: () => true
      },
      {
        options: {
          endpoint: 'https://mock.api/2',
          status: 404,
          body: 'not found'
        },
        shouldMockFn: () => true
      }
    ]);
    const response1 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/1');
      return res.text();
    });
    const response2 = await page.evaluate(async () => {
      const res = await fetch('https://mock.api/2');
      return res.text();
    });
    await qe.log.result(response1 === 'mocked1', `Conditional route /1 should return "mocked1", got "${response1}"`);
    await qe.log.result(
      response2 === 'not found',
      `Conditional route /2 should return "not found", got "${response2}"`
    );
  });

  test('should reset routes and allow real requests after reset', async ({ page }) => {
    await qe.mockRoute.route({
      options: {
        endpoint: '**/teams',
        status: 200,
        body: JSON.stringify({
          id: 1
        })
      }
    });
    await qe.mockRoute.resetRoutes();
    const response = await page.goto(`${qe.envProps.get('miniappStoreURL')}/teams`);
    await qe.log.result(
      response?.status() !== 200,
      `After reset, response status should not be mocked 200, got ${response?.status()}`
    );
  });
});
