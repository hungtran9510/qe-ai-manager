import { qe, request, test } from '@hungtran/autox-playwright';

let apiContext: any;
let token = '';

async function initDAFToken() {
  if (token !== '') return token;
  if (qe.envProps.get('DAF.clientID') === undefined || qe.envProps.get('DAF.URL') === undefined) {
    throw new Error('DAF.URL environment property is undefined or empty');
  }
  if (qe.envProps.get('DAF.clientID') === undefined) throw new Error('envProps value is undefined');
  const response = await apiContext.post(qe.envProps.get('DAF.URL'), {
    headers: {
      'Content-Type': 'application/json',
      'Retry-After': '60'
    },
    data: {
      client_id: qe.envProps.get('DAF.clientID'),
      client_secret: qe.envProps.get('DAF.clientSecret'),
      grant_type: qe.envProps.get('DAF.grantType'),
      scope: qe.envProps.get('DAF.scope')
    }
  });
  await qe.log.result(response.status() === 200, `Token request should return 200, got ${response.status()}`);
  const responseData = await response.json();
  token = responseData.access_token;
  return token;
}

async function getHeaders() {
  await initDAFToken();
  const headers: any = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'x-hungtran-accesstoken': token
  };
  return headers;
}

async function createTeam() {
  const teamData = {
    name: `QE_Team_${Date.now()}`,
    status: 'NEW',
    groups: ['QE1']
  };
  const response = await apiContext.post(`${qe.envProps.get('miniappStoreURL')}/teams`, {
    headers: await getHeaders(),
    data: teamData
  });
  await qe.log.result(response.status() === 201, `Team creation should return 201, got ${response.status()}`);
  const responseData = await response.json();
  return responseData.teamId;
}

async function getTeam(teamId: string) {
  const response = await apiContext.get(`${qe.envProps.get('miniappStoreURL')}/teams/${teamId}`, {
    headers: await getHeaders()
  });
  await qe.log.result(response.status() === 200, `Get team should return 200, got ${response.status()}`);
  return response;
}

test.describe('Generic Playwright API Tests', { tag: ['@BE'] }, () => {
  test.beforeAll(async () => {
    apiContext = await request.newContext({
      proxy: {
        server: 'per-context'
      }
    });
  });

  test('should create and retrieve team using Playwright', async () => {
    await initDAFToken();
    const teamId = await createTeam();
    const response = await getTeam(teamId);
    const responseData = await response.json();
    await qe.log.result(Object.hasOwn(responseData, 'teamId'), 'Response should have teamId property');
    await qe.log.result(responseData.teamId === teamId, `teamId should be ${teamId}, got ${responseData.teamId}`);
  });
});
