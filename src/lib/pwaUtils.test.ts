import assert from 'node:assert/strict';
import test from 'node:test';
import { detectInstallPlatform } from './pwaUtils.ts';

test('detectInstallPlatform identifies iPhone Safari', () => {
  const res = detectInstallPlatform(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
  );
  assert.equal(res.tab, 'ios');
  assert.equal(res.isIosNonSafari, false);
});

test('detectInstallPlatform identifies iPadOS with desktop UA and touch points', () => {
  const res = detectInstallPlatform(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    5,
  );
  assert.equal(res.tab, 'ios');
  assert.equal(res.isIosNonSafari, false);
});

test('detectInstallPlatform flags iOS non-Safari browsers (Chrome iOS)', () => {
  const res = detectInstallPlatform(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0.0.0 Mobile/15E148 Safari/604.1',
  );
  assert.equal(res.tab, 'ios');
  assert.equal(res.isIosNonSafari, true);
});

test('detectInstallPlatform identifies Android devices', () => {
  const res = detectInstallPlatform(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Mobile Safari/537.36',
  );
  assert.equal(res.tab, 'android');
});

test('detectInstallPlatform identifies Desktop Chromium vs Mac Safari', () => {
  const chromeRes = detectInstallPlatform(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
  );
  assert.equal(chromeRes.tab, 'desktop');
  assert.equal(chromeRes.isMacSafari, false);

  const safariRes = detectInstallPlatform(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    0,
  );
  assert.equal(safariRes.tab, 'desktop');
  assert.equal(safariRes.isMacSafari, true);
});
