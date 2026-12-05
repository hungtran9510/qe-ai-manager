import { qe, test } from '@hungtran/autox-playwright';

let token = '';

async function initToken() {
  if (token !== '') return token;

  const payload = {
    client_id: qe.envProps.get('DAF.clientID'),
    client_secret: qe.envProps.get('DAF.clientSecret'),
    grant_type: qe.envProps.get('DAF.grantType'),
    scope: qe.envProps.get('DAF.scope')
  };

  const response = await qe.api.returnPost({
    uri: qe.envProps.get('DAF.URL')!,
    headers: {
      'Content-Type': 'application/json'
    },
    requestBody: payload
  });

  const status = response.status();
  const data = await response.json();
  await qe.log.result(status === 200, `Token request should return 200, got ${status}`);
  token = data.access_token;
  return token;
}

async function createTeam() {
  await initToken();
  const teamData = {
    name: `QE_Team_${Date.now()}`,
    status: 'NEW',
    groups: ['QE1']
  };

  const uri = qe.envProps.get('miniappStoreURL') + '/teams';
  const response = await qe.api.returnPost({
    uri: uri,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-hungtran-accesstoken': token
    },
    requestBody: teamData
  });

  const status = response.status();
  const data = await response.json();
  await qe.log.result(status === 201, `Team creation should return 201, got ${status}`);
  return data.teamId;
}

async function getTeam(teamId: string) {
  const response = await qe.api.returnGet(
    `${qe.envProps.get('miniappStoreURL')}/teams/${teamId}`,
    {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-hungtran-accesstoken': token
    }
  );
  const data = await response.json();
  await qe.log.result(response.status() === 200, `Get team should return 200, got ${response.status()}`);
  return { status: response.status(), data };
}

test.describe('QELibrary API Tests', { tag: ['@BE'] }, () => {
  test('should create and retrieve team using QELibrary', async () => {
    const teamId = await createTeam();
    const response = await getTeam(teamId);
    const responseArray: Map<string, string> = new Map(Object.entries(response.data));
    await qe.log.result(responseArray.has('teamId'), `Field[teamId] should be found in response [${response}]`);
    const fieldValue = responseArray.get('teamId');
    await qe.log.result(
      fieldValue !== undefined,
      `Value [${fieldValue}] for response field [teamId] should been retrieved`
    );
  });
});
