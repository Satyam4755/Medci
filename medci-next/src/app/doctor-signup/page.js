"use client";
import React, { useState, useContext, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/context/AuthContext';
import { useGlobalLoading } from '@/context/GlobalLoadingContext';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import LocationPicker from '@/components/LocationPicker';
import { theme } from '@/utils/theme';

const DoctorSignupPage = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const { registerDoctor, sendOtp, verifyOtp } = useContext(AuthContext);
  const { startLoading, stopLoading } = useGlobalLoading();
  const router = useRouter();
  const inputRefs = useRef([]);

  useEffect(() => {
    let interval;
    if (timer > 0 && step === 2) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer, step]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting || !email) return;

    setIsSubmitting(true);
    try {
      await sendOtp(email);
      toast.success('Verification code sent to your email');
      setStep(2);
      setTimer(60); // 60 seconds cooldown for resend
    } catch (error) {
      toast.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await verifyOtp(email, otpString);
      toast.success('Email verified successfully');
      setStep(3);
    } catch (error) {
      toast.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (!location) {
        throw new Error('Please select your location to continue.');
      }
      const data = await registerDoctor(name, email, password, location); 
      toast.success('Doctor account created. Pending verification.');
      router.push('/doctor');
    } catch (error) {
      toast.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 relative overflow-hidden">
      {/* Medci Logo Header */}
      <div className="absolute top-6 left-6 md:top-10 md:left-12">
        <Link href="/">
          <motion.div 
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }}
            className="text-3xl font-bold text-foreground tracking-tight cursor-pointer"
          >
            Medci
          </motion.div>
        </Link>
      </div>

      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card p-8 rounded-2xl border border-border shadow-xl z-10"
      >
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <h2 className="text-3xl font-bold mb-2 text-center text-foreground">Doctor Registration</h2>
              <p className="text-center text-muted-foreground mb-6">First, let's verify your email address</p>
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-muted-foreground mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Enter your email"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !email}
                  className={`w-full ${theme.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-3 rounded-lg transition mt-4 flex items-center justify-center`}
                >
                  {isSubmitting ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2"
                    />
                  ) : null}
                  {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <h2 className="text-3xl font-bold mb-2 text-center text-foreground">Verify Email</h2>
              <p className="text-center text-muted-foreground mb-6">
                Enter the 6-digit code sent to <br/><span className="font-semibold text-foreground">{email}</span>
              </p>
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="flex justify-center gap-2">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      disabled={isSubmitting}
                      className="w-12 h-14 text-center text-xl font-bold bg-background border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-[var(--color-theme-primary)] disabled:opacity-50"
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || otp.join('').length !== 6}
                  className={`w-full ${theme.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-3 rounded-lg transition flex items-center justify-center`}
                >
                  {isSubmitting ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2"
                    />
                  ) : null}
                  {isSubmitting ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
              <div className="mt-6 text-center">
                <p className="text-muted-foreground text-sm mb-2">
                  Didn't receive the code?
                </p>
                <button
                  onClick={() => handleSendOtp()}
                  disabled={timer > 0 || isSubmitting}
                  className="text-foreground font-medium hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                >
                  {timer > 0 ? `Resend Code in ${timer}s` : 'Resend Code'}
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <h2 className="text-3xl font-bold mb-2 text-center text-foreground">Complete Profile</h2>
              <p className="text-center text-muted-foreground mb-6">Your email is verified. Let's finish setting up.</p>
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-muted-foreground mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Create a password"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground mb-1">Set Your Clinic Location</label>
                  <LocationPicker location={location} onLocationChange={setLocation} />
                </div>

                {/* Placeholders for Verification Documents */}
                <div className="p-4 bg-muted/50 rounded-xl border border-dashed border-border mt-4">
                  <h4 className="font-semibold text-foreground mb-2 text-sm">Professional Verification (Required later)</h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    You will need to upload your Government ID, Medical Degree, and Council Registration after creating your account to get verified.
                  </p>
                  <div className="flex flex-col gap-2 opacity-50">
                    <div className="text-xs bg-background p-2 rounded flex justify-between border border-border">
                      <span>Medical Degree (MBBS/MD)</span>
                      <span>[Upload Pending]</span>
                    </div>
                    <div className="text-xs bg-background p-2 rounded flex justify-between border border-border">
                      <span>Council Registration</span>
                      <span>[Upload Pending]</span>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full ${theme.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-3 rounded-lg transition mt-4 flex items-center justify-center`}
                >
                  {isSubmitting ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2"
                    />
                  ) : null}
                  {isSubmitting ? 'Creating Account...' : 'Complete Sign Up'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {step === 1 && (
          <p className="mt-6 text-center text-muted-foreground">
            Already have an account? <Link href="/login" className="text-foreground font-medium hover:underline">Log in</Link>
          </p>
        )}
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition flex items-center justify-center gap-2">
            <span>←</span> Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default DoctorSignupPage;
