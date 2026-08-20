export type PlatformOS = 'ios' | 'android' | 'macos' | 'windows' | 'linux' | 'other';
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface PlatformInfo {
  os: PlatformOS;
  deviceType: DeviceType;
  isTouch: boolean;
  isApple: boolean;
  isMobileDevice: boolean;
  metaKeySymbol: string; // '⌘' for macOS/iOS or 'Ctrl' for Windows/Linux
  userAgent: string;
}

export function detectPlatform(): PlatformInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      os: 'other',
      deviceType: 'desktop',
      isTouch: false,
      isApple: false,
      isMobileDevice: false,
      metaKeySymbol: 'Ctrl',
      userAgent: '',
    };
  }

  const ua = navigator.userAgent || '';
  const platform = (navigator as any).userAgentData?.platform || navigator.platform || '';

  const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  const isMacOS = /Macintosh|MacIntel|MacPPC|Mac68K/.test(ua) && !isIOS;
  const isWindows = /Win32|Win64|Windows|WinCE/.test(ua);
  const isLinux = /Linux/.test(ua) && !isAndroid;

  let os: PlatformOS = 'other';
  if (isIOS) os = 'ios';
  else if (isAndroid) os = 'android';
  else if (isMacOS) os = 'macos';
  else if (isWindows) os = 'windows';
  else if (isLinux) os = 'linux';

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isApple = isIOS || isMacOS;
  const isMobileDevice = isIOS || isAndroid;

  let deviceType: DeviceType = 'desktop';
  const width = window.innerWidth;
  if (width < 640 || (isMobileDevice && width < 768)) {
    deviceType = 'mobile';
  } else if (width < 1024 || isTouch) {
    deviceType = 'tablet';
  } else {
    deviceType = 'desktop';
  }

  return {
    os,
    deviceType,
    isTouch,
    isApple,
    isMobileDevice,
    metaKeySymbol: isApple ? '⌘' : 'Ctrl',
    userAgent: ua,
  };
}

/**
 * Safe Area Insets and Responsive Helper Hook
 */
import { useState, useEffect } from 'react';

export function useResponsive() {
  const [platform, setPlatform] = useState<PlatformInfo>(detectPlatform);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
      setPlatform(detectPlatform());
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const isMobile = windowSize.width < 768 || platform.isMobileDevice;
  const isTablet = windowSize.width >= 768 && windowSize.width < 1024;
  const isDesktop = windowSize.width >= 1024;

  return {
    ...platform,
    width: windowSize.width,
    height: windowSize.height,
    isMobile,
    isTablet,
    isDesktop,
  };
}
