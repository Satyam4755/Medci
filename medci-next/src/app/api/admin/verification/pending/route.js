import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DoctorProfile from '@/models/DoctorProfile';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
    }

    await connectDB();
    const pending = await DoctorProfile.find({ isVerified: false })
      .populate('user', 'name email phone createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(pending);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
