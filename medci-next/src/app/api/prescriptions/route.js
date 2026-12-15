import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Prescription from '@/models/Prescription';
import { getAuthUser, parsePagination } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Not authorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 10, 50);

    const query = user.role === 'doctor' ? { doctor: user._id } : { patient: user._id };

    const [prescriptions, total] = await Promise.all([
      Prescription.find(query)
        .populate('doctor', 'name email')
        .populate('patient', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Prescription.countDocuments(query),
    ]);

    return NextResponse.json({
      prescriptions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + prescriptions.length < total,
      },
    });
  } catch (error) {
    return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
  }
}
