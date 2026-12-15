import mongoose from 'mongoose';

const emailOTPSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  attempts: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

const EmailOTP = mongoose.models.EmailOTP || mongoose.model('EmailOTP', emailOTPSchema);
export default EmailOTP;
