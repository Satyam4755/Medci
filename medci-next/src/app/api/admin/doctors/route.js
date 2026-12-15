import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DoctorProfile from '@/models/DoctorProfile';
import { getAuthUser, parsePagination } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 12, 50);
    const status = searchParams.get('status') || 'pending';

    const query = status === 'verified' ? { isVerified: true } : status === 'pending' ? { isVerified: false } : {};

    const [doctors, total] = await Promise.all([
      DoctorProfile.find(query)
        .populate('user', 'name email phone createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      DoctorProfile.countDocuments(query),
    ]);

    return NextResponse.json({
      doctors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + doctors.length < total,
      },
    });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 });
    }

    await connectDB();
    const { doctorId, isVerified } = await request.json();

    const updated = await DoctorProfile.findByIdAndUpdate(
      doctorId,
      { isVerified: Boolean(isVerified) },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ message: 'Doctor not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
