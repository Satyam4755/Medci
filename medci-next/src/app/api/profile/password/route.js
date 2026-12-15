import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function PUT(request) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const { currentPassword, newPassword } = await request.json();
    const user = await User.findById(authUser._id);
    if (!user || !(await user.matchPassword(currentPassword))) {
      return NextResponse.json({ message: 'Current password is incorrect' }, { status: 400 });
    }
    user.password = newPassword;
    await user.save();
    return NextResponse.json({ message: 'Password updated successfully' });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
