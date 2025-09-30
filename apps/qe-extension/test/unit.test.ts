import { expect } from 'chai';
import nock from 'nock';
import { ConfluenceClient } from '../src/confluenceClient';
import { ConfluenceSettings } from '../src/config';
import { ConfigurationError } from '../src/errors';

describe('ConfluenceClient', () => {
  const settings: ConfluenceSettings = {
    baseUrl: 'https://example.atlassian.net/wiki',
    pat: 'test-token',
    user: 'user@example.com',
    spaceKeys: ['SPACE'],
    defaultParentId: '12345',
    resultLimit: 3
  };

  afterEach(() => {
    nock.cleanAll();
  });

  it('creates a Confluence page from Markdown', async () => {
    const scope = nock('https://example.atlassian.net')
      .post('/wiki/rest/api/content', (body: any) => {
        expect(body.title).to.equal('My Page');
        expect(body.ancestors[0].id).to.equal('12345');
        expect(body.space.key).to.equal('SPACE');
        expect(body.body.storage.representation).to.equal('storage');
        expect(body.body.storage.value).to.contain('<p>Hello</p>');
        return true;
      })
      .reply(200, {
        id: '4567',
        title: 'My Page',
        _links: {
          base: 'https://example.atlassian.net/wiki',
          webui: '/spaces/SPACE/pages/4567/My+Page'
        }
      });

    const client = new ConfluenceClient(settings);
    const result = await client.createPageFromMarkdown({
      title: 'My Page',
      markdown: 'Hello',
      parentId: '12345',
      spaceKey: 'SPACE'
    });

    expect(result.id).to.equal('4567');
    scope.done();
  });

  it('throws a configuration error when base URL is missing', async () => {
    const invalidSettings: ConfluenceSettings = {
      ...settings,
      baseUrl: '',
      pat: 'token'
    };
    const client = new ConfluenceClient(invalidSettings);
    try {
      await client.createPage({
        title: 'Invalid',
        body: '<p>Test</p>',
        representation: 'storage'
      });
      expect.fail('Expected configuration error');
    } catch (error) {
      expect(error).to.be.instanceOf(ConfigurationError);
    }
  });
});
