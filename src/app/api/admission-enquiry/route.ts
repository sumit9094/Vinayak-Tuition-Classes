import { NextResponse, after } from 'next/server';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import AdmissionEnquiry from '@/models/AdmissionEnquiry';

export const maxDuration = 10;
export const dynamic = 'force-dynamic';

// POST: Public submission of a new admission inquiry
export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, parentContact, standard, medium, message } = body;

    if (!name || !parentContact || !standard || !medium) {
      return NextResponse.json(
        { error: 'Please provide all required fields' },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    const enquiry = await AdmissionEnquiry.create({
      name: trimmedName,
      parentContact: parentContact.trim(),
      standard,
      medium,
      message: (message || '').trim(),
    });

    // Notify all admin users via push notification in background after response
    after(async () => {
      try {
        const [{ default: User }, { sendPushToUser }] = await Promise.all([
          import('@/models/User'),
          import('@/lib/sendPushNotification'),
        ]);
        const admins = await User.find({ role: 'admin' }).select('_id');
        const results = await Promise.allSettled(
          admins.map((admin) =>
            sendPushToUser(admin._id.toString(), 'staff', {
              title: 'New Admission Enquiry',
              body: `${trimmedName} submitted an admission enquiry.`,
              url: '/admin/dashboard?tab=admissions',
            })
          )
        );
        results.forEach((r) => {
          if (r.status === 'rejected') {
            console.error('[Admission Enquiry] Background push rejected:', r.reason);
          }
        });
      } catch (pushErr) {
        console.error('Background push notification error:', pushErr);
      }
    });

    return NextResponse.json(
      { message: 'Inquiry submitted successfully', enquiry },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/admission-enquiry Error:', error);
    return NextResponse.json(
      { error: 'Failed to submit admission form' },
      { status: 500 }
    );
  }
}

// GET: Fetch list of all inquiries (Protected - Admin only)
export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const enquiries = await AdmissionEnquiry.find().sort({ createdAt: -1 });

    return NextResponse.json({ enquiries });
  } catch (error: any) {
    console.error('GET /api/admission-enquiry Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inquiries' },
      { status: 500 }
    );
  }
}
