import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import DoctorProfile from '@/models/DoctorProfile';
import Appointment from '@/models/Appointment';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
    }

    await connectDB();
    const [totalUsers, totalDoctors, pendingVerifications, totalAppointments] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      DoctorProfile.countDocuments({ isVerified: true }),
      DoctorProfile.countDocuments({ isVerified: false }),
      Appointment.countDocuments({}),
    ]);

    return NextResponse.json({ totalUsers, totalDoctors, pendingVerifications, totalAppointments });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
