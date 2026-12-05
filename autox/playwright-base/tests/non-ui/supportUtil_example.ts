import { qe, test } from '@hungtran/autox-playwright';

test.describe('Support Utility examples', { tag: ['@BE'] }, () => {
  test.beforeEach(async () => {
    await qe.log.label('nabAppID', 'autox-support');
  });

  test('Verify the Support utils', async () => {
    await qe.log.result((await qe.support.toBool('testing')) === false, 'toBool("testing") should be false');
    await qe.log.result((await qe.support.toBool('true')) === true, 'toBool("true") should be true');
    await qe.log.result((await qe.support.toBool(1)) === true, 'toBool(1) should be true');

    if ((await qe.support.getOS()) === 'Linux') {
      await qe.log.result((await qe.support.isLinux()) === true, 'isLinux() should be true on Linux');
      await qe.log.result((await qe.support.isMac()) === false, 'isMac() should be false on Linux');
    } else if ((await qe.support.getOS()) === 'Windows') {
      await qe.log.result((await qe.support.isWin()) === true, 'isWin() should be true on Windows');
      await qe.log.result((await qe.support.isLinux()) === false, 'isLinux() should be false on Windows');
    } else if ((await qe.support.getOS()) === 'Mac') {
      await qe.log.result((await qe.support.isMac()) === true, 'isMac() should be true on Mac');
      await qe.log.result((await qe.support.isWin()) === false, 'isWin() should be false on Mac');
    }

    await qe.log.result((await qe.support.isNumber('abc')) === false, 'isNumber("abc") should be false');
    await qe.log.result((await qe.support.isNumber(123)) === true, 'isNumber(123) should be true');
    await qe.log.result((await qe.support.isNull(null)) === true, 'isNull(null) should be true');
    await qe.log.result((await qe.support.isNull('test')) === false, 'isNull("test") should be false');

    const str20 = await qe.support.randomString(20);
    await qe.log.result(str20.length === 20, `randomString(20) length should be 20, got ${str20.length}`);
    const str0 = await qe.support.randomString(0);
    await qe.log.result(str0.length === 0, `randomString(0) length should be 0, got ${str0.length}`);

    const password = 'strongpassword';
    const sampleText = 'Hello, World!';
    const encrypted = await qe.support.encryptString(sampleText, password);
    await qe.log.result(encrypted !== undefined, 'Encrypted string should be defined');
    await qe.log.result(typeof encrypted === 'string', `Encrypted should be a string, got ${typeof encrypted}`);
    await qe.log.result(encrypted.length > 0, 'Encrypted string should not be empty');
    await qe.log.result(!encrypted.includes(sampleText), 'Encrypted string should not contain the original text');
    await qe.log.result(encrypted.includes(':'), 'Encrypted string should use authenticated format with HMAC');

    const hmacPart = encrypted.split(':')[0];
    await qe.log.result(hmacPart.length === 64, `HMAC should be 64 hex chars (SHA256), got ${hmacPart.length}`);

    const decrypted = await qe.support.decryptString(encrypted, password);
    await qe.log.result(decrypted.success === true, 'Decryption should succeed');
    await qe.log.result(
      decrypted.data === sampleText,
      `Decrypted data should be "${sampleText}", got "${decrypted.data}"`
    );

    const invalidDecrypt = await qe.support.decryptString('InvalidEncryptedText', password);
    await qe.log.result(invalidDecrypt.success === false, 'Decryption of invalid text should fail');

    const failCheck = await qe.support.decryptString(encrypted, 'wrongpassword');
    await qe.log.result(failCheck.success === false, 'Decryption with wrong password should fail');

    const splitResult = await qe.support.splitMulti('hello-world/Playwright Test', ['-', '/', ' ']);
    await qe.log.result(
      JSON.stringify(splitResult) === JSON.stringify(['hello', 'world', 'Playwright', 'Test']),
      `splitMulti should return ["hello", "world", "Playwright", "Test"], got ${JSON.stringify(splitResult)}`
    );

    const noDelimResult = await qe.support.splitMulti('NoDelimitersHere', ['-']);
    await qe.log.result(
      JSON.stringify(noDelimResult) === JSON.stringify(['NoDelimitersHere']),
      `splitMulti with no match should return ["NoDelimitersHere"], got ${JSON.stringify(noDelimResult)}`
    );

    const emptyDelimResult = await qe.support.splitMulti('Hello, World!', []);
    await qe.log.result(
      JSON.stringify(emptyDelimResult) === JSON.stringify(['Hello, World!']),
      `splitMulti with empty delimiters should return original, got ${JSON.stringify(emptyDelimResult)}`
    );
  });

  test('Where am I running...', async () => {
    if (qe.support.isJenkins()) {
      await qe.log.result(process.env.WORKSPACE !== undefined, 'Workspace should exist in env vars');
    } else if (qe.support.isHarness()) {
      await qe.log.result(process.env.WORKSPACE !== undefined, 'Workspace should exist in env vars');
    } else {
      await qe.log.result(process.env.WORKSPACE === undefined, 'Workspace should not exist in local vars');
    }
  });
});
