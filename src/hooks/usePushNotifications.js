import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../lib/auth/AuthContext';
import { supabase } from '../lib/supabase/client';

const isNative = Capacitor.isNativePlatform();

export function usePushNotifications() {
  const { user } = useAuth();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [PushNotifications, setPushNotifications] = useState(null);

  useEffect(() => {
    if (!isNative) return;

    (async () => {
      try {
        const mod = await import(/* @vite-ignore */ '@capacitor/push-notifications');
        setPushNotifications(mod.PushNotifications);
      } catch (e) {
        console.warn('Push notifications plugin not available:', e);
      }
    })();
  }, []);

  const saveFcmToken = useCallback(async (token) => {
    if (!user) return;
    try {
      await supabase
        .from('user_settings')
        .upsert({
          user_id: user.id,
          fcm_token: token,
          notifications_enabled: true,
        }, { onConflict: 'user_id' });
    } catch (error) {
      console.error('Error saving FCM token:', error);
    }
  }, [user]);

  const requestPermission = useCallback(async () => {
    if (!PushNotifications || !isNative) return;

    try {
      const result = await PushNotifications.requestPermissions();
      if (result.receive === 'granted') {
        setPermissionGranted(true);
        await PushNotifications.register();
      }
    } catch (error) {
      console.error('Error requesting push permission:', error);
    }
  }, [PushNotifications]);

  useEffect(() => {
    if (!PushNotifications || !isNative || !user) return;

    PushNotifications.addListener('registration', (token) => {
      saveFcmToken(token.value);
    });

    PushNotifications.addListener('registrationError', (error) => {
      console.error('Push registration error:', error);
    });

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('Push received:', notification);
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      const data = action.notification.data;
      if (data?.type === 'new_course' && data?.lessonId) {
        window.location.href = `/lesson/${data.lessonId}`;
      }
    });

    requestPermission();

    return () => {
      PushNotifications.removeAllListeners();
    };
  }, [PushNotifications, user, requestPermission, saveFcmToken]);

  const toggleNotifications = useCallback(async (enabled) => {
    if (!user) return;
    setNotificationsEnabled(enabled);
    try {
      await supabase
        .from('user_settings')
        .update({ notifications_enabled: enabled })
        .eq('user_id', user.id);
    } catch (error) {
      console.error('Error toggling notifications:', error);
    }
  }, [user]);

  return {
    permissionGranted,
    notificationsEnabled,
    toggleNotifications,
    requestPermission,
  };
}
