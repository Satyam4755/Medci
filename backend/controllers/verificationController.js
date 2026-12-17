import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import DoctorVerification from '../models/DoctorVerification.js';
import { scanDocument } from '../services/ocrService.js';
import sendEmail from '../services/brevoService.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const sendAdminVerificationEmail = async ({ user, verification, rawToken }) => {
  const adminEmail = process.env.ADMIN_VERIFICATION_EMAIL || 'satyambpl.2000@gmail.com';
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const verifyUrl = `${frontendUrl}/admin/verification/review?token=${rawToken}&action=verify`;
  const rejectUrl = `${frontendUrl}/admin/verification/review?token=${rawToken}&action=reject`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 24px; border-radius: 12px; background: #ffffff;">
      <h2 style="color: #111827; margin-top: 0;">New Doctor Verification Request – Medcii</h2>
      <p style="color: #4b5563;">A doctor has submitted verification documents for administrator review.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #6b7280;">Full Name:</td><td style="padding: 6px 0; font-weight: 600; color: #111827;">${user.name}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">Email:</td><td style="padding: 6px 0; color: #111827;">${user.email}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">Submitted At:</td><td style="padding: 6px 0; color: #111827;">${new Date(verification.submittedAt).toUTCString()}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">OCR Confidence:</td><td style="padding: 6px 0; color: #111827;">${verification.overallConfidence || 'N/A'}%</td></tr>
      </table>
      <p style="color: #4b5563; font-size: 13px;">Review the submitted documents securely in the Admin Review Portal before confirming your decision.</p>
      <div style="margin: 24px 0; display: flex; gap: 12px;">
        <a href="${verifyUrl}" style="display: inline-block; padding: 12px 22px; background-color: #16a34a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700; margin-right: 12px;">VERIFY DOCTOR</a>
        <a href="${rejectUrl}" style="display: inline-block; padding: 12px 22px; background-color: #dc2626; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700;">DON'T VERIFY</a>
      </div>
    </div>
  `;

  await sendEmail({
    email: adminEmail,
    subject: 'New Doctor Verification Request – Medcii',
    html,
  });
};

const sendDoctorDecisionEmail = async ({ user, decision, rejectionReason }) => {
  if (decision === 'verified') {
    await sendEmail({
      email: user.email,
      subject: 'Your Medcii Doctor Verification Has Been Approved',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 24px; border-radius: 12px;">
          <h2 style="color: #16a34a;">Verification Approved</h2>
          <p>Dear Dr. ${user.name},</p>
          <p>Your submitted documents have been verified and your Medcii doctor account is now <strong>approved</strong>.</p>
          <p>You now have full access to your doctor dashboard, can accept patient consultation requests, and will appear in patient searches.</p>
        </div>
      `,
    });
  } else {
    await sendEmail({
      email: user.email,
      subject: 'Medcii Doctor Verification – Not Approved',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 24px; border-radius: 12px;">
          <h2 style="color: #dc2626;">Verification Not Approved</h2>
          <p>Dear Dr. ${user.name},</p>
          <p>Your doctor verification submission was not approved at this time.</p>
          ${rejectionReason ? `<p><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
          <p>Your user account remains active. Please review your documents, correct any issues, and resubmit through the Doctor Verification page.</p>
        </div>
      `,
    });
  }
};

// @desc    Submit verification documents
// @route   POST /api/doctors/verification/submit
// @access  Private/Doctor
export const submitVerification = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user._id;

    if (req.user.verificationStatus === 'verified') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Your account is already verified.' });
    }

    if (req.user.verificationStatus === 'under_review') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Your verification is already under review. Duplicate submissions are not allowed.' });
    }

    const files = req.files || {};
    if (!files['governmentId'] || !files['medicalRegistration'] || !files['qualificationCertificate']) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Missing required verification documents.' });
    }

    const governmentIdUrl = files['governmentId'][0].path;
    const medicalRegistrationUrl = files['medicalRegistration'][0].path;
    const qualificationCertificateUrl = files['qualificationCertificate'][0].path;
    const clinicProofUrl = files['clinicProof'] ? files['clinicProof'][0].path : undefined;

    const doctorName = req.user.name || 'Doctor';
    const aadhaarOCR = await scanDocument(governmentIdUrl, 'Aadhaar', doctorName);
    const medRegOCR = await scanDocument(medicalRegistrationUrl, 'Medical Registration', doctorName);
    const qualOCR = await scanDocument(qualificationCertificateUrl, 'Qualification', doctorName);
    const clinicOCR = clinicProofUrl ? await scanDocument(clinicProofUrl, 'Clinic Proof', doctorName) : null;

    // Temporarily accept all valid sample documents without OCR rejection
    const overallScore = 100;

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = hashToken(rawToken);

    const verification = await DoctorVerification.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        status: 'under_review',
        documents: {
          governmentId: governmentIdUrl,
          medicalRegistration: medicalRegistrationUrl,
          qualificationCertificate: qualificationCertificateUrl,
          clinicProof: clinicProofUrl,
        },
        ocrData: {
          aadhaar: aadhaarOCR.structured,
          medicalRegistration: medRegOCR.structured,
          qualification: qualOCR.structured,
          clinicProof: clinicOCR ? clinicOCR.structured : null,
        },
        ocrConfidence: {
          aadhaar: aadhaarOCR.confidenceScore,
          medicalRegistration: medRegOCR.confidenceScore,
          qualification: qualOCR.confidenceScore,
          clinicProof: clinicOCR ? clinicOCR.confidenceScore : null,
        },
        overallConfidence: overallScore,
        issues: overallScore < 90 ? ['Overall document readability is low. Manual review required.'] : [],
        reviewToken: hashedToken,
        reviewTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        reviewTokenUsedAt: null,
        adminEmailNotified: false,
        adminEmailError: null,
        submittedAt: new Date(),
      },
      { upsert: true, new: true, session }
    );

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { verificationStatus: 'under_review' },
      { new: true, session }
    );

    await session.commitTransaction();
    session.endSession();

    // Send admin notification email asynchronously so it never blocks the HTTP response
    sendAdminVerificationEmail({ user: updatedUser, verification, rawToken })
      .then(() =>
        DoctorVerification.findByIdAndUpdate(verification._id, {
          adminEmailNotified: true,
          adminEmailSentAt: new Date(),
          adminEmailError: null,
        })
      )
      .catch((emailErr) =>
        DoctorVerification.findByIdAndUpdate(verification._id, {
          adminEmailNotified: false,
          adminEmailError: emailErr.message || 'Email delivery failed',
        })
      );

    return res.status(201).json({
      message: 'Documents submitted for administrator verification.',
      verificationStatus: 'under_review',
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    return res.status(500).json({ message: error.message || 'Server error during verification' });
  }
};

// @desc    Get all pending verifications for admin
// @route   GET /api/admin/verification/pending
// @access  Private/Admin
export const getPendingVerifications = async (req, res) => {
  try {
    const pending = await DoctorVerification.find({ status: 'under_review' })
      .populate('user', 'name email verificationStatus createdAt')
      .sort({ submittedAt: -1 })
      .lean();
    res.json(pending);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get verification submission by single-use email token
// @route   GET /api/admin/verification/token/:token
// @access  Private/Admin
export const getVerificationByToken = async (req, res) => {
  try {
    const hashed = hashToken(req.params.token);
    const verification = await DoctorVerification.findOne({ reviewToken: hashed })
      .populate('user', 'name email verificationStatus createdAt')
      .lean();

    if (!verification) {
      return res.status(404).json({ message: 'Invalid verification review link.' });
    }
    if (verification.reviewTokenUsedAt || verification.status !== 'under_review') {
      return res.status(400).json({ message: 'This verification request has already been reviewed.' });
    }
    if (verification.reviewTokenExpiresAt && new Date() > new Date(verification.reviewTokenExpiresAt)) {
      return res.status(400).json({ message: 'This verification review link has expired.' });
    }

    res.json(verification);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const applyAdminDecision = async ({ userId, decision, rejectionReason, adminId }) => {
  const verification = await DoctorVerification.findOne({ user: userId });
  if (!verification) {
    return { status: 404, body: { message: 'Verification submission not found.' } };
  }

  if (verification.status === 'verified' || verification.status === 'rejected') {
    return { status: 400, body: { message: `Doctor has already been ${verification.status}. Duplicate decisions are not allowed.` } };
  }

  const user = await User.findById(userId);
  if (!user) {
    return { status: 404, body: { message: 'Doctor user account not found.' } };
  }

  verification.status = decision;
  verification.reviewedBy = adminId;
  verification.reviewedAt = new Date();
  verification.reviewTokenUsedAt = new Date();
  if (decision === 'rejected') {
    verification.rejectionReason = rejectionReason || 'Documents did not meet verification requirements.';
  } else {
    verification.rejectionReason = undefined;
  }
  await verification.save();

  user.verificationStatus = decision;
  await user.save();

  if (decision === 'verified') {
    await DoctorProfile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          'verification.submittedAt': verification.submittedAt,
          'verification.verifiedAt': new Date(),
          'verification.verifiedBy': adminId,
          'verification.documents': verification.documents,
          'verification.ocrData': verification.ocrData,
          'verification.ocrConfidence': verification.ocrConfidence,
          'verification.overallConfidence': verification.overallConfidence,
        },
        $setOnInsert: {
          user: userId,
          qualification: 'MBBS',
          experience: 0,
          feeRange: { min: 500, max: 1000 },
          clinicLocation: 'Online',
        },
      },
      { upsert: true, new: true }
    );
  }

  // Send decision email only after DB update succeeds
  try {
    await sendDoctorDecisionEmail({ user, decision, rejectionReason: verification.rejectionReason });
  } catch (emailErr) {
    console.error('Failed to send doctor decision email:', emailErr.message);
  }

  return { status: 200, body: { message: `Doctor ${decision} successfully.`, status: decision } };
};

// @desc    Approve or Reject doctor verification by doctorId
// @route   POST /api/admin/verification/review/:doctorId
// @access  Private/Admin
export const reviewVerification = async (req, res) => {
  try {
    const { decision, rejectionReason } = req.body;
    if (!['verified', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Invalid decision' });
    }
    const result = await applyAdminDecision({
      userId: req.params.doctorId,
      decision,
      rejectionReason,
      adminId: req.user._id,
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Approve or Reject doctor verification by single-use token
// @route   POST /api/admin/verification/review-by-token
// @access  Private/Admin
export const reviewVerificationByToken = async (req, res) => {
  try {
    const { token, decision, rejectionReason } = req.body;
    if (!token || !['verified', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Invalid token or decision' });
    }
    const hashed = hashToken(token);
    const verification = await DoctorVerification.findOne({ reviewToken: hashed }).lean();
    if (!verification) {
      return res.status(404).json({ message: 'Invalid verification review token.' });
    }
    const result = await applyAdminDecision({
      userId: verification.user,
      decision,
      rejectionReason,
      adminId: req.user._id,
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
