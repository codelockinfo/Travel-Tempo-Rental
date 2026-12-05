export function isFlutterWebView() {
  if (typeof window === 'undefined') return false;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  return Boolean(
    window.flutter_inappwebview ||
      window.isNativeApp === true ||
      ua.includes('TempoWalaApp') ||
      (typeof document !== 'undefined' && document.body?.classList?.contains('in-app-webview'))
  );
}

export function isNativeAppBridge() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    isFlutterWebView() ||
      window.ReactNativeWebView ||
      window.Android ||
      window.NativeApp
  );
}

export async function shareContent({ title = 'TempoWala', text = '', url = '' } = {}) {
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const shareText = text || title;

  try {
    if (typeof window !== 'undefined' && window.flutter_inappwebview?.callHandler) {
      const res = await window.flutter_inappwebview.callHandler('nativeShare', {
        title,
        text: shareText,
        url: shareUrl,
      });
      if (res?.success) {
        return { shared: true, method: 'flutter' };
      }
    }
  } catch {
    // Fall back to Web Share API or clipboard
  }

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text: shareText, url: shareUrl });
      return { shared: true, method: 'web-share' };
    } catch {
      return { shared: false, cancelled: true };
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard && shareUrl) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      return { shared: true, method: 'clipboard' };
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return { shared: false };
}

export async function downloadNativeFile(payload) {
  if (typeof window === 'undefined') return { success: false };
  try {
    if (window.flutter_inappwebview?.callHandler) {
      return await window.flutter_inappwebview.callHandler('downloadFile', payload);
    }
    if (window.NativeApp?.downloadFile) {
      window.NativeApp.downloadFile(payload);
      return { success: true };
    }
    if (window.Android?.downloadFile) {
      window.Android.downloadFile(payload);
      return { success: true };
    }
  } catch (err) {
    return { success: false, message: err?.message || 'Download failed' };
  }
  return { success: false };
}

export function syncAuthTokenToNative(token) {
  if (typeof window === 'undefined' || !token) return;
  try {
    if (window.flutter_inappwebview?.callHandler) {
      window.flutter_inappwebview.callHandler('saveAuthToken', String(token));
    }
  } catch {
    // Ignore native bridge sync errors
  }
}

export function clearNativeAuthToken() {
  if (typeof window === 'undefined') return;
  try {
    if (window.flutter_inappwebview?.callHandler) {
      window.flutter_inappwebview.callHandler('clearAuthToken');
    }
  } catch {
    // Ignore native bridge clear errors
  }
}
