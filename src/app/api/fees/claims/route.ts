import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import PaymentClaim from '@/models/PaymentClaim';
import Student from '@/models/Student';

// Prevent Webpack tree-shaking of Mongoose models required for .populate()
const _registeredModels = [Student, PaymentClaim];
void _registeredModels;

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');

    const filter: any = {};
    if (session.role === 'admin') {
      if (studentId) filter.studentId = studentId;
    } else if (session.type === 'student' && session.studentId) {
      filter.studentId = session.studentId;
    } else {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (status) filter.status = status;

    const claims = await PaymentClaim.find(filter)
      .populate('studentId', 'name standard branch phone')
      .sort({ claimedAt: -1 })
      .lean();

    return NextResponse.json({ success: true, claims });
  } catch (error: any) {
    console.error('[GET Payment Claims API Error]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
