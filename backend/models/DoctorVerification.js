import mongoose from 'mongoose';

const doctorVerificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['under_review', 'verified', 'rejected'],
    default: 'under_review',
  },
  documents: {
    governmentId: { type: String, required: true },
    medicalRegistration: { type: String, required: true },
    qualificationCertificate: { type: String, required: true },
    clinicProof: { type: String },
  },
  ocrData: {
    aadhaar: { type: mongoose.Schema.Types.Mixed },
    medicalRegistration: { type: mongoose.Schema.Types.Mixed },
    qualification: { type: mongoose.Schema.Types.Mixed },
    clinicProof: { type: mongoose.Schema.Types.Mixed },
  },
  ocrConfidence: {
    aadhaar: { type: Number },
    medicalRegistration: { type: Number },
    qualification: { type: Number },
    clinicProof: { type: Number },
  },
  overallConfidence: { type: Number },
  issues: [{ type: String }],
  reviewToken: { type: String },
  reviewTokenExpiresAt: { type: Date },
  reviewTokenUsedAt: { type: Date },
  adminEmailNotified: { type: Boolean, default: false },
  adminEmailSentAt: { type: Date },
  adminEmailError: { type: String },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: { type: Date },
  rejectionReason: { type: String },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const DoctorVerification = mongoose.model('DoctorVerification', doctorVerificationSchema);
export default DoctorVerification;
