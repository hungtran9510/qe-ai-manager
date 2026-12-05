import { qe, test } from '@hungtran/autox-playwright';

// will work in linux, just have to sort out secrets
if (process.platform !== 'linux') {
  test.describe('PostgresQL Test Suite', { tag: ['@BE'] }, () => {
    test.beforeAll(async () => {
      await qe.log.label('nabAppID', 'autox-postgresDB');
    });

    test('Postgres DB - Retrieving from table', async () => {
      test.setTimeout(30000);
      const output = await qe.db
        .getPostgres()
        .returnQueryResult(
          undefined,
          "SELECT COUNT(*) FROM test_execution te WHERE te.framework = 'autox-playwright'",
          true
        );

      process.stdout.write(`Columns are: ${await output!.fields.map((field) => field.name)}\n`);
      output!.rows.forEach((val) => process.stdout.write(JSON.stringify(val) + '\n'));
    });
  });
}
