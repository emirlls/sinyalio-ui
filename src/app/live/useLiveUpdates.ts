import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import type { LiveNotification } from '@/features/notifications/types';
import { SINYALIO_API } from '@/shared/api/http';
import { onTokenRenewed, selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import { env } from '@/shared/config/env';
import { useLiveStore } from '@/shared/live/liveStore';
import { startLiveConnection } from '@/shared/live/liveSession';

const LIVE_URL = `${env.apiBaseUrl}${SINYALIO_API}/live`;
const NOTIFICATION = 'notification';

/** What a notification may have changed: the bell, the person's reports and the signals. */
const reloadAffected = (queryClient: QueryClient) => {
  for (const queryKey of [['notifications'], ['reports'], ['signals']]) {
    void queryClient.invalidateQueries({ queryKey });
  }
};

/**
 * Keeps the live stream open while signed in. The token goes in the Authorization header (fetch, not EventSource).
 * Each notification reloads what it may have changed and is passed to `onNotification`; while the stream is down
 * the badge polls instead.
 */
export function useLiveUpdates(onNotification?: (notification: LiveNotification) => void) {
  const queryClient = useQueryClient();
  const signedIn = useSessionStore(selectIsAuthenticated);
  const onNotificationRef = useRef(onNotification);

  useEffect(() => {
    onNotificationRef.current = onNotification;
  });

  useEffect(() => {
    if (!signedIn) return;

    const stop = startLiveConnection({
      url: LIVE_URL,
      getToken: () => tokenManager.getValidAccessToken(),
      refreshToken: (staleToken) => tokenManager.refresh(staleToken),
      onTokenRenewed,
      onEvent: (name, data) => {
        if (name !== NOTIFICATION) return;
        reloadAffected(queryClient);
        onNotificationRef.current?.(JSON.parse(data) as LiveNotification);
      },
      // On connect, what arrived in the gap; on a drop, so the badge's polling interval is evaluated again.
      onConnectedChange: (connected) => {
        useLiveStore.getState().setConnected(connected);
        void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      },
    });
    return () => {
      stop();
      useLiveStore.getState().setConnected(false);
    };
  }, [signedIn, queryClient]);
}
