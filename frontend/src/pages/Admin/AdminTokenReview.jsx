import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';

const AdminTokenReview = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const token = searchParams.get('token');
  const initialAction = searchParams.get('action') === 'reject' ? 'rejected' : 'verified';

  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing verification token.');
      setLoading(false);
      return;
    }
    const fetchDetails = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5006'}/api/admin/verification/token/${token}`,
          { headers: { Authorization: `Bearer ${user?.token}` } }
        );
        setVerification(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load verification request.');
      } finally {
        setLoading(false);
      }
    };
    if (user?.token) fetchDetails();
  }, [token, user?.token]);

  const handleConfirm = async (decision) => {
    setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5006'}/api/admin/verification/review-by-token`,
        { token, decision, rejectionReason },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      toast.success(data.message);
      navigate('/admin/verifications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit decision');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading verification details...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  const docs = verification?.documents || {};

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Doctor Verification Review</h1>
      <div className="p-5 rounded-xl border bg-card space-y-2">
        <p><strong>Doctor:</strong> {verification.user?.name}</p>
        <p><strong>Email:</strong> {verification.user?.email}</p>
        <p><strong>Submitted:</strong> {new Date(verification.submittedAt).toLocaleString()}</p>
        <p><strong>OCR Confidence:</strong> {verification.overallConfidence || 'N/A'}%</p>
      </div>

      <div className="p-5 rounded-xl border bg-card space-y-3">
        <h2 className="font-semibold">Submitted Documents</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {docs.governmentId && <a href={docs.governmentId} target="_blank" rel="noreferrer" className="underline text-blue-500">View Aadhaar / Government ID</a>}
          {docs.medicalRegistration && <a href={docs.medicalRegistration} target="_blank" rel="noreferrer" className="underline text-blue-500">View Medical Registration</a>}
          {docs.qualificationCertificate && <a href={docs.qualificationCertificate} target="_blank" rel="noreferrer" className="underline text-blue-500">View Qualification Certificate</a>}
          {docs.clinicProof && <a href={docs.clinicProof} target="_blank" rel="noreferrer" className="underline text-blue-500">View Clinic Proof</a>}
        </div>
      </div>

      {initialAction === 'rejected' && (
        <div>
          <label className="block text-sm font-medium mb-1">Rejection Reason</label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Explain why the verification is not approved..."
            className="w-full p-3 rounded-lg border bg-background"
            rows={3}
          />
        </div>
      )}

      <div className="flex gap-4">
        <button
          disabled={submitting}
          onClick={() => handleConfirm('verified')}
          className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          Confirm VERIFY DOCTOR
        </button>
        <button
          disabled={submitting}
          onClick={() => handleConfirm('rejected')}
          className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50"
        >
          Confirm DON'T VERIFY
        </button>
      </div>
    </div>
  );
};

export default AdminTokenReview;
