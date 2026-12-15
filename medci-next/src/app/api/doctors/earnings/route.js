import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Appointment from '@/models/Appointment';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const completed = await Appointment.find({ doctor: user._id, status: 'completed' }).lean();
    const totalEarnings = completed.reduce((sum, a) => sum + (a.fee || 500), 0);
    return NextResponse.json({ totalEarnings, completedCount: completed.length, transactions: completed });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
