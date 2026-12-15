import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ConsultationRequest from '@/models/ConsultationRequest';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const requests = await ConsultationRequest.find({ status: 'pending' })
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json(requests);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
