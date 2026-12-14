import crypto from 'node:crypto';
import webPush from 'web-push';
import PushSubscription from '@/models/PushSubscription';
import { connectDB } from './mongodb';

const DEFAULT_VAPID_PUBLIC_KEY = 'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';
const DEFAULT_VAPID_PRIVATE_KEY = 'uAaqDiduSpvnFa-sZxfFkBmtUIb3oTycsjLj0NZEaOE';
const DEFAULT_VAPID_SUBJECT = 'mailto:vinayaktuitionclasses76@gmail.com';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || DEFAULT_VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || DEFAULT_VAPID_SUBJECT;

webPush.setVapidDetails(
  VAPID_SUBJECT,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

interface PushPayload {
  title: string;
  body: string;
  url: string;
}

export interface PushSendResult {
  total: number;
  sent: number;
  failed: number;
  skippedMismatched: number;
  statuses: Record<string, number>;
}

export async function sendPushToUser(
  userId: string,
  userType: 'student' | 'staff',
  payload: PushPayload
): Promise<PushSendResult> {
  const summary: PushSendResult = {
    total: 0,
    sent: 0,
    failed: 0,
    skippedMismatched: 0,
    statuses: {},
  };

  try {
    await connectDB();
    const targetUserId = String(userId);

    const subscriptions = await PushSubscription.find({ userId: targetUserId, userType });
    summary.total = subscriptions.length;

    if (subscriptions.length === 0) {
      const [totalInDb, roleCountInDb] = await Promise.all([
        PushSubscription.countDocuments({}),
        PushSubscription.countDocuments({ userType }),
      ]);
      console.log(
        `[Push Notification] No subscriptions found for user ${targetUserId} (${userType}). DB counts: total=${totalInDb}, userType(${userType})=${roleCountInDb}`
      );
      return summary;
    }

    const currentKeyHash = crypto.createHash('sha256').update(VAPID_PUBLIC_KEY).digest('hex');

    console.log(`[Push Notification] Found ${subscriptions.length} subscription(s) for user ${targetUserId} (${userType})`, {
      vapidConfigured: Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY && VAPID_SUBJECT),
    });

    const jsonPayload = JSON.stringify(payload);

    const sendPromises = subscriptions.map(async (sub) => {
      if (sub.applicationServerKeyHash && sub.applicationServerKeyHash !== currentKeyHash) {
        summary.skippedMismatched += 1;
        console.log(`[Push Notification] Deleting subscription with mismatched VAPID key hash: ${sub.endpoint}`);
        await PushSubscription.deleteOne({ _id: sub._id });
        return;
      }

      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth
        }
      };

      try {
        console.log(`[Push Notification] Attempting to send to endpoint: ${sub.endpoint}`);
        const result = await webPush.sendNotification(pushSubscription, jsonPayload, {
          TTL: 259200, // 3 days
          urgency: 'high',
          topic: 'vtc-alert',
          contentEncoding: 'aes128gcm',
          headers: {
            'Urgency': 'high',
            'Topic': 'vtc-alert'
          }
        });
        const code = String(result.statusCode || 201);
        summary.sent += 1;
        summary.statuses[code] = (summary.statuses[code] || 0) + 1;
        console.log(`[Push Notification] Success! Deployed to endpoint: ${sub.endpoint}. Status: ${result.statusCode}`);
      } catch (err: any) {
        const status = Number(err?.statusCode) || 500;
        const code = String(status);
        summary.failed += 1;
        summary.statuses[code] = (summary.statuses[code] || 0) + 1;
        console.error(`[Push Notification] Error sending to ${sub.endpoint}:`, {
          statusCode: err?.statusCode,
          body: err?.body,
          message: err?.message || err,
        });
        if (status === 410 || status === 404) {
          console.log(`[Push Notification] Deleting expired/invalid subscription: ${sub.endpoint}`);
          await PushSubscription.deleteOne({ _id: sub._id });
        }
      }
    });

    await Promise.all(sendPromises);
    return summary;
  } catch (error) {
    console.error('sendPushToUser general error:', error);
    return summary;
  }
}
