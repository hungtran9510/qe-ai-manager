import { qe, test } from '@hungtran/autox-playwright';

test.describe.skip('OpenSearch Util', { tag: ['@BE'] }, () => {
  test('should retrieve logs using a saved search template', async () => {
    const response = await qe.openSearch.getLogs(
      'strategy_and_innovation:pilot_onboarding_api_v1',
      'strategyinnovation_nonprod*',
      {
        pilotName: 'example'
      }
    );

    await qe.log.result(
      ((response as any).responses[0] as any).status === 200,
      `OpenSearch response status should be 200, got ${(response as any).responses[0].status}`
    );
  });
});
