import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DoctorProfile from '@/models/DoctorProfile';

export async function GET() {
  try {
    await connectDB();
    const doctors = await DoctorProfile.find({ isVerified: true })
      .populate('user', 'name email phone')
      .sort({ isAvailable: -1, rating: -1 })
      .limit(30)
      .lean();

    return NextResponse.json(doctors);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
