import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import EmailOTP from '@/models/EmailOTP';
import sendEmail from '@/services/brevoService';

export async function POST(request) {
  try {
    await connectDB();
    const { email } = await request.json();

    const userExists = await User.findOne({ email }).lean();
    if (userExists) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 });
    }

    const existingOtp = await EmailOTP.findOne({ email }).lean();
    if (existingOtp) {
      const timeDiff = Date.now() - new Date(existingOtp.updatedAt || existingOtp.createdAt).getTime();
      if (timeDiff < 60000) {
        return NextResponse.json({ message: 'Please wait 60 seconds before requesting another OTP.' }, { status: 429 });
      }
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const salt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(otp, salt);

    if (existingOtp) {
      await EmailOTP.deleteMany({ email });
    }

    await EmailOTP.create({
      email,
      otp: hashedOtp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h2 style="color: #333; text-align: center;">Welcome to Medcii</h2>
        <p style="color: #555; text-align: center;">Your verification code is:</p>
        <h1 style="font-size: 40px; letter-spacing: 5px; color: #2563eb; text-align: center; margin: 20px 0;">${otp}</h1>
        <p style="color: #555; text-align: center;">This code will expire in 5 minutes.</p>
      </div>
    `;

    try {
      await sendEmail({ email, subject: 'Medcii Registration - Verification Code', html });
    } catch (emailErr) {
      await EmailOTP.deleteMany({ email });
      throw emailErr;
    }

    return NextResponse.json({ message: 'OTP sent successfully' });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
