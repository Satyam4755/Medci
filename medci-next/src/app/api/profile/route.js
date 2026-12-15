import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import PatientProfile from '@/models/PatientProfile';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const profile = await PatientProfile.findOne({ user: user._id }).lean();
    return NextResponse.json({ ...user, profile: profile || {} });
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
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { name: body.name || user.name, phone: body.phone || user.phone },
      { new: true }
    ).select('-password').lean();
    return NextResponse.json(updatedUser);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
