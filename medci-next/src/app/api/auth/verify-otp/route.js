import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import EmailOTP from '@/models/EmailOTP';

export async function POST(request) {
  try {
    await connectDB();
    const { email, otp } = await request.json();

    const record = await EmailOTP.findOne({ email });
    if (!record) {
      return NextResponse.json({ message: 'OTP not found or expired' }, { status: 400 });
    }

    if (new Date() > new Date(record.expiresAt)) {
      await EmailOTP.deleteMany({ email });
      return NextResponse.json({ message: 'OTP expired' }, { status: 400 });
    }

    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch) {
      return NextResponse.json({ message: 'Invalid OTP' }, { status: 400 });
    }

    await EmailOTP.deleteMany({ email });
    return NextResponse.json({ message: 'OTP verified successfully', verified: true });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
