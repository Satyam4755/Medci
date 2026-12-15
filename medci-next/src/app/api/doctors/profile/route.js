import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DoctorProfile from '@/models/DoctorProfile';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const profile = await DoctorProfile.findOne({ user: user._id }).populate('user', 'name email phone').lean();
    return NextResponse.json(profile || {});
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const body = await request.json();
    const updated = await DoctorProfile.findOneAndUpdate({ user: user._id }, body, { new: true, upsert: true }).lean();
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
