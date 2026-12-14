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
    if (!userId) {
      return NextResponse.json({ error: 'Invalid session structure' }, { status: 401 });
    }

    const body = await req.json();
    const { endpoint } = body || {};

    if (typeof endpoint !== 'string' || !endpoint) {
      return NextResponse.json({ error: 'Endpoint is required' }, { status: 400 });
    }

    await connectDB();

    await PushSubscription.deleteOne({ endpoint, userId, userType });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error: any) {
    console.error('Push unsubscribe error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
