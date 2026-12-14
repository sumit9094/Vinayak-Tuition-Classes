import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import PushSubscription from '@/models/PushSubscription';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const userType: 'student' | 'staff' = session.type === 'student' ? 'student' : 'staff';
    const userId = userType === 'student' ? session.studentId : session.userId;
    const role = userType === 'student' ? 'student' : (session.role || 'teacher');

    if (!userId) {
      return NextResponse.json({ error: 'Invalid session structure' }, { status: 401 });
    }

    const body = await req.json();
    const sub = body?.subscription ?? body;
    const endpoint = sub?.endpoint;
    const keys = sub?.keys;
    const applicationServerKeyHash = body?.applicationServerKeyHash;

    if (
      typeof endpoint !== 'string' ||
      !endpoint ||
      typeof keys?.p256dh !== 'string' ||
      !keys.p256dh ||
      typeof keys?.auth !== 'string' ||
      !keys.auth
    ) {
      return NextResponse.json({ error: 'Invalid subscription object' }, { status: 400 });
    }

    const userAgent = (req.headers.get('user-agent') || '').slice(0, 200);
    const now = new Date();

    await connectDB();

    await PushSubscription.findOneAndUpdate(
      { endpoint },
      {
        $set: {
          userId,
          userType,
          role,
          keys: { p256dh: keys.p256dh, auth: keys.auth },
          ...(typeof applicationServerKeyHash === 'string' && applicationServerKeyHash
            ? { applicationServerKeyHash }
            : {}),
          userAgent,
          lastSeen: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error: any) {
    console.error('Push subscribe error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
