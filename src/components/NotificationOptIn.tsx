'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePushSubscription } from '@/hooks/usePushSubscription';

export default function NotificationOptIn() {
  const { user } = useAuth();
  const { sync } = usePushSubscription();

  useEffect(() => {
    if (user?._id) {
      sync();
    }
  }, [user?._id, sync]);

  return null;
}
