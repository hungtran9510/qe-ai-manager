import { qe, test } from '@hungtran/autox-playwright';
import moment from 'moment';
import momentBiz from 'moment-business-days';

test.describe('DataUtil RANDOMIZERS and DATES Suite', { tag: ['@BE'] }, () => {
  const strConst = 'BCDFGHJKLMNPQRSTVWXYZbcdfghjklmnpqrstvwxyz';
  const str09 = '0123456789';
  const strNon = '/*-+~!@$%^&*()_+-=[]:;.,/{}:?';

  test('get CASH tests - single param generates N-digit dollar amount', async () => {
    try {
      await qe.data.get('[CASH#]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const cashWithoutRange = (await qe.data.get('[CASH#5]'))!;
    const parsedCash = parseFloat(cashWithoutRange);
    await qe.log.result(
      parsedCash >= 10000 && parsedCash <= 99999,
      `Cash Value: ${parsedCash} should be between 10000 and 99999 inclusive`
    );
  });

  test('get CASH tests - range params generate dollar amount between bounds', async () => {
    const testCash = (await qe.data.get('[CASH#1#9]'))!;
    const parsedTestCash = parseFloat(testCash);
    await qe.log.result(
      testCash.length === 4,
      'Parsed cash has correct chars (1 dollar, 1 decimal point, 2 cents)'
    );
    await qe.log.result(testCash === parsedTestCash.toFixed(2), 'After parsing cash ensure same value occurs');
    await qe.log.result(
      parsedTestCash >= 1 && parsedTestCash <= 9.99,
      'Cash Value should be between 1 and 9.99 inclusive'
    );

    const testCashLarger = (await qe.data.get('[CASH#1000#10000]'))!;
    const parsedTestCashLarger = parseFloat(testCashLarger);
    await qe.log.result(
      testCashLarger.length === 7 || testCashLarger.length === 8,
      'Parsed cash has correct amount of chars'
    );
    await qe.log.result(
      parsedTestCashLarger >= 1000 && parsedTestCashLarger <= 10000.99,
      'Cash Value should be between 1000 and 10000.99 inclusive'
    );

    const testCashSameBounds = (await qe.data.get('[CASH#11#11]'))!;
    const parsedTestCashSameBounds = parseFloat(testCashSameBounds);
    await qe.log.result(testCashSameBounds.length === 5, 'Parsed cash has correct chars for same bounds');
    await qe.log.result(
      parsedTestCashSameBounds >= 11 && parsedTestCashSameBounds <= 11.99,
      'Cash Value should be between 11 and 11.99 inclusive'
    );
  });

  test('get NUM tests - single param generates N-digit integer', async () => {
    try {
      await qe.data.get('[NUM#]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const numWithoutRanges = (await qe.data.get('[NUM#4]'))!;
    const parsedNum = parseInt(numWithoutRanges, 10);
    await qe.log.result(numWithoutRanges.length === 4, 'Parsed num has correct amount of chars');
    await qe.log.result(!isNaN(parsedNum), 'Parsed num is a number');
    await qe.log.result(
      parsedNum >= 1000 && parsedNum <= 9999,
      `Num Value ${parsedNum} should be between 1000 and 9999 inclusive`
    );
  });

  test('get NUM tests - range params generate integer between bounds', async () => {
    const testNum = (await qe.data.get('[NUM#10#99]'))!;
    const parsedTestNum = parseInt(testNum, 10);
    await qe.log.result(testNum.length === 2, 'Parsed num has correct amount of chars');
    await qe.log.result(!isNaN(parsedTestNum), 'Parsed num is a number');
    await qe.log.result(parsedTestNum >= 10 && parsedTestNum <= 99, 'Num Value should be between 10 and 99');

    const testNumLarger = (await qe.data.get('[NUM#10000#100000]'))!;
    const parsedTestNumLarger = parseInt(testNumLarger, 10);
    await qe.log.result(
      testNumLarger.length === 5 || testNumLarger.length === 6,
      'Parsed num has correct amount of chars'
    );
    await qe.log.result(parsedTestNumLarger >= 10000 && parsedTestNumLarger <= 100000, 'Num Value in range');

    const testNumSameBounds = (await qe.data.get('[NUM#50#50]'))!;
    const parsedTestNumSameBounds = parseInt(testNumSameBounds, 10);
    await qe.log.result(parsedTestNumSameBounds === 50, 'Same bounds should return exact value');
  });

  test('get STR tests - generates random alphanumeric+special string', async () => {
    try {
      await qe.data.get('[STR#10#20]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const testRandom = (await qe.data.get('[STR#10]'))!;
    await qe.log.result(testRandom.length === 10, 'Get value returns correct length string');
    let correctChars = true;
    for (const checkChar of testRandom) {
      if (!(strConst + str09 + strNon).includes(checkChar)) {
        correctChars = false;
      }
    }
    await qe.log.result(correctChars, 'Char in random string is in specified set');
  });

  test('get ALPHA tests - generates alphabetic-only string', async () => {
    try {
      await qe.data.get('[ALPHA#10#20]');
    } catch (err: any) {
      await qe.log.result(
        err.toString().includes('Expected parameters not supplied for'),
        'Invalid variable should error'
      );
    }

    const testAlpha = (await qe.data.get('[ALPHA#20]'))!;
    await qe.log.result(testAlpha.length === 20, 'Get value returns correct length string');
    let correctChars = true;
    for (const checkChar of testAlpha) {
      if (!strConst.includes(checkChar)) {
        correctChars = false;
      }
    }
    await qe.log.result(correctChars, 'Char in alpha string is in specified set of alphabetical letters');
  });

  test('get NULL, BLANK, SKIP tests - action keywords return null', async () => {
    const testNull = await qe.data.get('[NULL]');
    const testBlank = await qe.data.get('[BLANK]');
    const testSkip = await qe.data.get('[SKIP]');
    await qe.log.result(testNull === null, `Get value NULL returns null [${testNull}]`);
    await qe.log.result(testBlank === null, `Get value BLANK returns null [${testBlank}]`);
    await qe.log.result(testSkip === null, `Get value SKIP returns null [${testSkip}]`);
  });

  test('get DATE tests - current date and increments', async () => {
    const testDateNoIncrement = await qe.data.get('[DATE]');
    const checkNoIncrement = new Date(Date.now());
    const formattedCheckNoIncrement = moment(checkNoIncrement).format('DD/MM/YYYY');
    await qe.log.result(
      testDateNoIncrement === formattedCheckNoIncrement,
      'Date with no increment returns current date'
    );

    const testDateIncrementNoTypeFlag = await qe.data.get('[DATE#10]');
    const checkDate = new Date(Date.now());
    checkDate.setDate(checkDate.getDate() + 10);
    const formattedCheckDate = moment(checkDate).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementNoTypeFlag === formattedCheckDate,
      'Date with only increment returns correct result'
    );
  });

  test('get DATE tests - type flags (D, M, Y) for different increments', async () => {
    const testDateIncrementWithDateFlag = await qe.data.get('[DATE#D#20]');
    const checkDateD = new Date(Date.now());
    checkDateD.setDate(checkDateD.getDate() + 20);
    const formattedCheckDateD = moment(checkDateD).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithDateFlag === formattedCheckDateD,
      'Date with D flag and increment returns correct result'
    );

    const testDateIncrementWithMonthFlag = await qe.data.get('[DATE#M#5]');
    const checkMonth = new Date(Date.now());
    checkMonth.setMonth(checkMonth.getMonth() + 5);
    const formattedCheckMonth = moment(checkMonth).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithMonthFlag === formattedCheckMonth,
      'Date with M flag and increment returns correct result'
    );

    const testDateIncrementWithYearFlag = await qe.data.get('[DATE#Y#8]');
    const checkYear = new Date(Date.now());
    checkYear.setFullYear(checkYear.getFullYear() + 8);
    const formattedCheckYear = moment(checkYear).format('DD/MM/YYYY');
    await qe.log.result(
      testDateIncrementWithYearFlag === formattedCheckYear,
      'Date with Y flag and increment returns correct result'
    );
  });

  test('get DATE tests - custom format patterns', async () => {
    const testFormatting = await qe.data.get('[DATE#Y#8#YYYY/DD/MM]');
    const checkYear = new Date(Date.now());
    checkYear.setFullYear(checkYear.getFullYear() + 8);
    const formattedCheckFormatting = moment(checkYear).format('YYYY/DD/MM');
    await qe.log.result(
      testFormatting === formattedCheckFormatting,
      'Date with custom format returns correct result'
    );
  });

  test('get BIZDATE tests - business day calculations', async () => {
    const testBizDateNoIncrement = await qe.data.get('[BIZDATE]');
    const checkNoIncrementBiz = new Date(Date.now());
    const formattedCheckNoIncrementBiz = moment(checkNoIncrementBiz).format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateNoIncrement === formattedCheckNoIncrementBiz,
      'BizDate with no increment returns current date'
    );

    const testBizDateIncrementNoTypeFlag = await qe.data.get('[BIZDATE#10]');
    const checkBizDate = momentBiz(new Date(Date.now())).businessAdd(10);
    const formattedCheckBizDate = checkBizDate.format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateIncrementNoTypeFlag === formattedCheckBizDate,
      'BizDate with increment skips weekends correctly'
    );

    const testBizDateIncrementWithMonthFlag = await qe.data.get('[BIZDATE#M#5]');
    const checkMonthBiz = new Date(Date.now());
    checkMonthBiz.setMonth(checkMonthBiz.getMonth() + 5);
    const correctedCheckMonth = !momentBiz(checkMonthBiz).isBusinessDay()
      ? momentBiz(checkMonthBiz).nextBusinessDay()
      : momentBiz(checkMonthBiz);
    const formattedCheckMonthBiz = momentBiz(correctedCheckMonth).format('DD/MM/YYYY');
    await qe.log.result(
      testBizDateIncrementWithMonthFlag === formattedCheckMonthBiz,
      'BizDate with M flag adjusts to next business day if needed'
    );
  });

  test('get NAME tests - generates random Australian names', async () => {
    const name: any = await qe.data.getName();
    await qe.log.result(
      typeof name.first === 'string' &&
      typeof name.last === 'string' &&
      name.first.length > 0 &&
      name.last.length > 0 &&
      /^[a-zA-Z\s'-]+$/.test(name.first) &&
      /^[a-zA-Z\s'-]+$/.test(name.last),
      `getName() returns valid name object: ${name.first} ${name.last}`
    );

    const nextName: any = await qe.data.getName();
    await qe.log.result(
      name.first !== nextName.first || name.last !== nextName.last,
      `getName() generates different names each call: ${name.first} ${name.last} vs ${nextName.first} ${nextName.last}`
    );
  });

  test('get Phone tests - Australian landline format', async () => {
    const phoneNull = await qe.data.getPhone();
    const phoneTrue = await qe.data.getPhone(true);
    const phoneFalse = await qe.data.getPhone(false);
    await qe.log.result(
      !phoneNull.includes(' ') && phoneTrue.includes(' ') && !phoneFalse.includes(' '),
      `getPhone(spaces) controls formatting: no-param[${phoneNull}] false[${phoneFalse}] true[${phoneTrue}]`
    );
    await qe.log.result(
      phoneNull !== phoneFalse && phoneNull !== phoneTrue,
      'getPhone() generates different numbers each call'
    );
  });

  test('get International Phone tests - +61 format', async () => {
    const phoneIntNull = await qe.data.getInternationalPhone();
    const phoneIntTrue = await qe.data.getInternationalPhone(true);
    const phoneIntFalse = await qe.data.getInternationalPhone(false);
    await qe.log.result(
      phoneIntNull.startsWith('+61') && phoneIntFalse.startsWith('+61') && phoneIntTrue.startsWith('+61'),
      'getInternationalPhone() starts with +61'
    );
    await qe.log.result(
      !phoneIntNull.includes(' ') && phoneIntTrue.includes(' ') && !phoneIntFalse.includes(' '),
      `getInternationalPhone(spaces) controls formatting: no-param[${phoneIntNull}] true[${phoneIntTrue}]`
    );
  });

  test('get Mobile tests - Australian mobile format starting with 04', async () => {
    const mobileNull = await qe.data.getMobile();
    const mobileTrue = await qe.data.getMobile(true);
    const mobileFalse = await qe.data.getMobile(false);
    await qe.log.result(
      mobileNull.startsWith('04') && mobileFalse.startsWith('04') && mobileTrue.startsWith('04'),
      'getMobile() generates numbers starting with 04'
    );
    await qe.log.result(
      !mobileNull.includes(' ') && mobileTrue.includes(' ') && !mobileFalse.includes(' '),
      `getMobile(spaces) controls formatting: no-param[${mobileNull}] true[${mobileTrue}]`
    );
    await qe.log.result(
      mobileNull !== mobileFalse && mobileNull !== mobileTrue,
      'getMobile() generates different numbers each call'
    );
  });

  test('get Email tests - generates email from name params', async () => {
    const name = await qe.data.getName();
    const emailParams = await qe.data.getEmail('Roger', 'Dodger');
    const emailGetName = await qe.data.getEmail(name);
    await qe.log.result(
      emailParams.includes('@') && emailParams.toLowerCase().includes('roger'),
      `getEmail(first, last) generates valid email: ${emailParams}`
    );
    await qe.log.result(
      emailGetName.includes('@') && emailGetName.toLowerCase().includes(name.first.toLowerCase()),
      `getEmail(nameObj) generates valid email: ${emailGetName}`
    );
    const email1 = (await qe.data.getEmail(name)).split('@')[1];
    const email2 = (await qe.data.getEmail(name)).split('@')[1];
    await qe.log.result(email1 !== email2, `getEmail() randomises domain each call: ${email1} vs ${email2}`);
  });

  test('isDataType unit testing - validates supported data type keywords', async () => {
    const dataTypes = ['ALPHA', 'BLANK', 'BIZDATE', 'CASH', 'CLEAR', 'DATE', 'NULL', 'NUM', 'SKIP', 'STR'];
    for (const dataType of dataTypes) {
      await qe.log.result(await qe.data.isDataType(dataType), `DataType "${dataType}" should return true`);
    }
    for (let numberInput = 0; numberInput < 5; numberInput++) {
      await qe.log.result(
        !(await qe.data.isDataType(numberInput.toString())),
        `Number input "${numberInput}" should return false`
      );
    }
  });
});
