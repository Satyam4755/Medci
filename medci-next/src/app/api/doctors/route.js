import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import DoctorProfile from '@/models/DoctorProfile';
import User from '@/models/User';
import { parsePagination } from '@/lib/auth';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 12, 50);

    const specialty = searchParams.get('specialty');
    const search = searchParams.get('search')?.trim();
    const verifiedOnly = searchParams.get('verified') !== 'false';

    const query = {};
    if (verifiedOnly) {
      query.isVerified = true;
    }
    if (specialty && specialty !== 'All') {
      query.specialty = { $regex: specialty, $options: 'i' };
    }

    if (search) {
      const matchingUsers = await User.find({
        role: 'doctor',
        name: { $regex: search, $options: 'i' },
      }).select('_id').lean();
      const userIds = matchingUsers.map((u) => u._id);

      query.$or = [
        { user: { $in: userIds } },
        { specialty: { $regex: search, $options: 'i' } },
        { clinicAddress: { $regex: search, $options: 'i' } },
      ];
    }

    const [doctors, total] = await Promise.all([
      DoctorProfile.find(query)
        .populate('user', 'name email phone')
        .select('-__v')
        .sort({ isAvailable: -1, rating: -1, createdAt: -1 })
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
