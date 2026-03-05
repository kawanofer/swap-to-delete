import { useCallback, useEffect, useRef, useState } from 'react';

import { AppState, Linking, Platform } from 'react-native';

// MANAGE_MEDIA is required on Android 11+ (API 30+) to delete photos without
// a per-item system confirmation dialog.
const NEEDS_MANAGE_MEDIA =
  Platform.OS === 'android' && (Platform.Version as number) >= 30;
const PACKAGE_NAME = 'com.anonymous.deletemediaapp';

export function useManageMediaPermission() {
  const [hasManageMedia, setHasManageMedia] = useState(!NEEDS_MANAGE_MEDIA);
  const wentToSettingsRef = useRef(false);

  useEffect(() => {
    if (!NEEDS_MANAGE_MEDIA) return;
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active' && wentToSettingsRef.current) {
        wentToSettingsRef.current = false;
        setHasManageMedia(true);
      }
    });
    return () => sub.remove();
  }, []);

  const requestManageMedia = useCallback(async () => {
    wentToSettingsRef.current = true;
    try {
      await Linking.sendIntent('android.settings.REQUEST_MANAGE_MEDIA', [
        { key: 'android.provider.extra.PACKAGE_NAME', value: PACKAGE_NAME },
      ]);
    } catch {
      await Linking.openSettings();
    }
  }, []);

  return { hasManageMedia, requestManageMedia };
}
