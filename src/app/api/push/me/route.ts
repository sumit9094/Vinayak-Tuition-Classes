import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSession } from '@/lib/auth';
import PushSubscription from '@/models/PushSubscription';

export async function GET() {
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

    await connectDB();
    const count = await PushSubscription.countDocuments({ userId, userType });

    return NextResponse.json({
      saved: count > 0,
      count,
    });
  } catch (error: any) {
    console.error('GET /api/push/me error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
