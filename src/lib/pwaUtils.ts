export type InstallPlatform = 'ios' | 'android' | 'desktop';

export interface PlatformDetectionDetails {
  tab: InstallPlatform;
  isIosNonSafari: boolean;
  isMacSafari: boolean;
}

export function detectInstallPlatform(
  userAgent: string,
  maxTouchPoints = 0,
): PlatformDetectionDetails {
  const ua = userAgent || '';
  const isIPhoneOrIPod = /iPhone|iPod/i.test(ua);
  const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  const isIos = isIPhoneOrIPod || isIPad;

  if (isIos) {
    const isIosOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|Instagram|FBAN|FBAV/i.test(ua);
    return {
      tab: 'ios',
      isIosNonSafari: isIosOtherBrowser,
      isMacSafari: false,
    };
  }

  if (/Android/i.test(ua)) {
    return {
      tab: 'android',
      isIosNonSafari: false,
      isMacSafari: false,
    };
  }

  const isMacSafari =
    /Macintosh/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/Chrome|Chromium|Edg|OPR|Firefox|FxiOS/i.test(ua);

  return {
    tab: 'desktop',
    isIosNonSafari: false,
    isMacSafari,
  };
}
