import { NextResponse } from 'next/server';
import webPush from 'web-push';
import { connectDB } from '@/lib/mongodb';
import PushSubscription from '@/models/PushSubscription';
import { getSession } from '@/lib/auth';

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

const lastTestCallByUser = new Map<string, number>();

export async function POST() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const userType = session.type === 'student' ? 'student' : 'staff';
    const userId = session.type === 'student' ? session.studentId : session.userId;
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateKey = `${userType}:${userId}`;
    const now = Date.now();
    const lastCall = lastTestCallByUser.get(rateKey) || 0;
    if (now - lastCall < 10_000) {
      return NextResponse.json(
        { error: 'Please wait a few seconds before sending another test notification.' },
        { status: 429 }
      );
    }
    lastTestCallByUser.set(rateKey, now);

    await connectDB();
    const subscriptions = await PushSubscription.find({ userId, userType });

    if (subscriptions.length === 0) {
      return NextResponse.json({ subscriptions: 0, sent: 0, failed: 0, statuses: {} });
    }

    const payload = JSON.stringify({
      title: 'Vinayak Tuition Classes',
      body: 'Test notification ✅',
      url: '/',
    });

    let sent = 0;
    let failed = 0;
    const statuses: Record<string, number> = {};

    await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          const res = await webPush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.keys.p256dh,
                auth: sub.keys.auth,
              },
            },
            payload,
            {
              TTL: 259200,
              urgency: 'high',
              contentEncoding: 'aes128gcm',
            }
          );
          const code = String(res.statusCode || 201);
          sent += 1;
          statuses[code] = (statuses[code] || 0) + 1;
        } catch (err: any) {
          failed += 1;
          const status = Number(err?.statusCode) || 500;
          const code = String(status);
          statuses[code] = (statuses[code] || 0) + 1;
          console.error('[Push Test] Error sending to endpoint:', {
            statusCode: err?.statusCode,
            body: err?.body,
            message: err?.message,
          });
          if (status === 410 || status === 404) {
            await PushSubscription.deleteOne({ _id: sub._id });
          }
        }
      })
    );

    return NextResponse.json({
      subscriptions: subscriptions.length,
      sent,
      failed,
      statuses,
    });
  } catch (err: any) {
    console.error('POST /api/push/test error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    await connectDB();
    const subscriptions = await PushSubscription.find({});
    
    if (subscriptions.length === 0) {
      return NextResponse.json({ message: 'No subscriptions found in DB' });
    }

    const payload = JSON.stringify({
      title: '🔔 Vinayak Tuition Trial Test Notification',
      body: 'Testing background push notification! Please check your mobile notification bar.',
      url: '/student/dashboard'
    });

    const results = await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          const pushSubscription = {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth
            }
          };
          const res = await webPush.sendNotification(pushSubscription, payload, {
            TTL: 86400,
            urgency: 'high',
            contentEncoding: 'aes128gcm'
          });
          return { endpoint: sub.endpoint, status: res.statusCode };
        } catch (err: any) {
          if (err.statusCode === 410 || err.statusCode === 404) {
            await PushSubscription.deleteOne({ _id: sub._id });
          }
          return { endpoint: sub.endpoint, error: err.message || String(err) };
        }
      })
    );

    return NextResponse.json({ success: true, count: subscriptions.length, results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
