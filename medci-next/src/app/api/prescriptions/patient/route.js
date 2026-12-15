import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Prescription from '@/models/Prescription';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ message: 'Not authorized' }, { status: 401 });

    await connectDB();
    const prescriptions = await Prescription.find({ patient: user._id })
      .populate('doctor', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(prescriptions);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
