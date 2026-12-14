import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectDB } from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import PushSubscription from '@/models/PushSubscription';
import User from '@/models/User';

const DEFAULT_VAPID_PUBLIC_KEY =
  'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();

    const [subs, staffUsers] = await Promise.all([
      PushSubscription.find({}).sort({ updatedAt: -1 }).lean(),
      User.find({}).select('_id role').lean(),
    ]);

    const staffRoleMap = new Map<string, string>();
    for (const u of staffUsers) {
      staffRoleMap.set(String(u._id), String(u.role || 'teacher'));
    }

    const publicKey =
      process.env.VAPID_PUBLIC_KEY ||
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
      DEFAULT_VAPID_PUBLIC_KEY;
    const currentKeyHash = crypto.createHash('sha256').update(publicKey).digest('hex');

    const byRole = { student: 0, teacher: 0, admin: 0, unknown: 0 };
    const distinctUserIds = new Set<string>();
    const keyHashStats = { matching: 0, mismatched: 0, missing: 0 };
    let newestCreatedAt: Date | null = null;
    let newestLastSeen: Date | null = null;

    for (const sub of subs as any[]) {
      const uid = String(sub.userId || '');
      if (uid) distinctUserIds.add(`${sub.userType}:${uid}`);

      if (sub.userType === 'student') {
        byRole.student += 1;
      } else if (sub.userType === 'staff') {
        const role = staffRoleMap.get(uid);
        if (role === 'admin') byRole.admin += 1;
        else if (role === 'teacher') byRole.teacher += 1;
        else byRole.unknown += 1;
      } else {
        byRole.unknown += 1;
      }

      if (!sub.applicationServerKeyHash) {
        keyHashStats.missing += 1;
      } else if (sub.applicationServerKeyHash === currentKeyHash) {
        keyHashStats.matching += 1;
      } else {
        keyHashStats.mismatched += 1;
      }

      if (sub.createdAt && (!newestCreatedAt || new Date(sub.createdAt) > newestCreatedAt)) {
        newestCreatedAt = new Date(sub.createdAt);
      }
      const seenDate = sub.lastSeen || sub.updatedAt;
      if (seenDate && (!newestLastSeen || new Date(seenDate) > newestLastSeen)) {
        newestLastSeen = new Date(seenDate);
      }
    }

    const subject = process.env.VAPID_SUBJECT || '';

    return NextResponse.json({
      totalSubscriptions: subs.length,
      byRole,
      distinctUsers: distinctUserIds.size,
      newestCreatedAt,
      newestLastSeen,
      keyHashStats,
      vapidConfigured: {
        hasNextPublicVapidKey: Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
        hasVapidPublicKey: Boolean(process.env.VAPID_PUBLIC_KEY),
        hasVapidPrivateKey: Boolean(process.env.VAPID_PRIVATE_KEY),
        hasVapidSubject: Boolean(subject),
        subjectValid: subject.startsWith('mailto:') || subject.startsWith('https://'),
      },
    });
  } catch (error: any) {
    console.error('GET /api/push/diagnose error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
