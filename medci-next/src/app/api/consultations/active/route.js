import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ConsultationRequest from '@/models/ConsultationRequest';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const active = await ConsultationRequest.find({
      patient: user._id,
      status: { $in: ['pending', 'accepted'] },
    })
      .populate('doctor', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(active);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
