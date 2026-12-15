import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import DoctorProfile from '@/models/DoctorProfile';
import { generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password, phone, specialty, experience, consultationFee, clinicAddress } = await request.json();

    const userExists = await User.findOne({ email }).lean();
    if (userExists) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'doctor',
    });

    await DoctorProfile.create({
      user: user._id,
      specialty: specialty || 'General Physician',
      experience: Number(experience) || 0,
      consultationFee: Number(consultationFee) || 500,
      clinicAddress: clinicAddress || '',
    });

    return NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
