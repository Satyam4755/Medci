import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Lock, LogOut, CheckCircle, XCircle, FileText, Download, ExternalLink } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5006';

const AdminDoctorVerification = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [pendingList, setPendingList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingPending, setLoadingPending] = useState(false);

  const [confirmAction, setConfirmAction] = useState(null); // 'verified' | 'rejected' | null
  const [rejectionReason, setRejectionReason] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);

  const fetchPending = async () => {
    setLoadingPending(true);
    try {
      const { data } = await axios.get(`${API_BASE}/api/admin/verification/pending`, {
        withCredentials: true,
      });
      setPendingList(data);
      setSelected((prev) => (prev && data.find((d) => d._id === prev._id)) || data[0] || null);
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthenticated(false);
      } else {
        toast.error('Failed to load pending verifications');
      }
    } finally {
      setLoadingPending(false);
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        await axios.get(`${API_BASE}/api/admin/verification/session`, { withCredentials: true });
        setAuthenticated(true);
        fetchPending();
      } catch {
        setAuthenticated(false);
      } finally {
        setCheckingSession(false);
      }
    };
    checkSession();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      await axios.post(
        `${API_BASE}/api/admin/verification/login`,
        { password },
        { withCredentials: true }
      );
      setPassword('');
      setAuthenticated(true);
      toast.success('Administrator authenticated');
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid password');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await axios.post(`${API_BASE}/api/admin/verification/logout`, {}, { withCredentials: true });
    setAuthenticated(false);
    setPendingList([]);
    setSelected(null);
  };

  const handleDecision = async () => {
    if (!selected || !confirmAction) return;
    if (confirmAction === 'rejected' && !rejectionReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }
    setSubmittingDecision(true);
    try {
      const { data } = await axios.post(
        `${API_BASE}/api/admin/verification/review/${selected.user._id}`,
        { decision: confirmAction, rejectionReason },
        { withCredentials: true }
      );
      toast.success(data.message);
      setConfirmAction(null);
      setRejectionReason('');
      setPendingList((prev) => {
        const remaining = prev.filter((item) => item._id !== selected._id);
        setSelected(remaining[0] || null);
        return remaining;
      });
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record decision');
    } finally {
      setSubmittingDecision(false);
    }
  };

  if (checkingSession) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Checking administrator session...</div>;
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold">Medcii Admin Portal</h1>
            <p className="text-sm text-muted-foreground">Enter administrator password to review doctor verifications</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Administrator Password"
              className="w-full px-4 py-2.5 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {loggingIn ? 'Verifying...' : 'LOGIN'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const docs = selected?.documents || {};
  const docList = [
    { label: 'Aadhaar Card', url: docs.governmentId },
    { label: 'Medical Registration Certificate', url: docs.medicalRegistration },
    { label: 'Qualification Certificate', url: docs.qualificationCertificate },
    ...(docs.clinicProof ? [{ label: 'Clinic / Hospital Proof', url: docs.clinicProof }] : []),
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Medcii — Doctor Verification Dashboard</h1>
          <p className="text-sm text-muted-foreground">{pendingList.length} pending verification(s)</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted text-sm">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {loadingPending ? (
        <div className="py-12 text-center text-muted-foreground">Loading pending submissions...</div>
      ) : pendingList.length === 0 ? (
        <div className="py-16 text-center border rounded-xl text-muted-foreground">No pending doctor verifications.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Pending Doctors</h2>
            {pendingList.map((item) => (
              <button
                key={item._id}
                onClick={() => { setSelected(item); setConfirmAction(null); }}
                className={`w-full text-left p-4 rounded-xl border transition ${
                  selected?._id === item._id ? 'border-primary bg-primary/5' : 'bg-card hover:bg-muted/50'
                }`}
              >
                <p className="font-semibold">{item.user?.name}</p>
                <p className="text-xs text-muted-foreground">{item.user?.email}</p>
                <p className="text-xs text-muted-foreground mt-1">Submitted: {new Date(item.submittedAt).toLocaleDateString()}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-2 rounded-xl border bg-card p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-b pb-4">
                <div><span className="text-muted-foreground">Full Name:</span> <strong>{selected.user?.name}</strong></div>
                <div><span className="text-muted-foreground">Email:</span> <strong>{selected.user?.email}</strong></div>
                <div><span className="text-muted-foreground">Status:</span> <span className="uppercase font-semibold text-amber-500">{selected.status}</span></div>
                <div><span className="text-muted-foreground">Submitted:</span> {new Date(selected.submittedAt).toLocaleString()}</div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">Uploaded Documents</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {docList.map((d) => (
                    <div key={d.label} className="p-4 rounded-lg border bg-background space-y-3">
                      <div className="flex items-center gap-2 font-medium text-sm">
                        <FileText className="w-4 h-4 text-primary" /> {d.label}
                      </div>
                      {d.url && !d.url.toLowerCase().endsWith('.pdf') && (
                        <img src={d.url} alt={d.label} className="w-full h-36 object-cover rounded border" />
                      )}
                      <div className="flex gap-2">
                        <a href={d.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs px-3 py-1.5 rounded border hover:bg-muted">
                          <ExternalLink className="w-3.5 h-3.5" /> Preview
                        </a>
                        <a href={d.url} download className="flex items-center gap-1 text-xs px-3 py-1.5 rounded border hover:bg-muted">
                          <Download className="w-3.5 h-3.5" /> Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {confirmAction === 'rejected' && (
                <div className="space-y-2 border-t pt-4">
                  <label className="block text-sm font-medium">Rejection Reason</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide clear instructions on what needs to be corrected..."
                    className="w-full p-3 rounded-lg border bg-background text-sm"
                    rows={3}
                  />
                </div>
              )}

              {confirmAction ? (
                <div className="flex items-center gap-3 border-t pt-4">
                  <button
                    disabled={submittingDecision}
                    onClick={handleDecision}
                    className={`px-5 py-2.5 rounded-lg text-white font-semibold ${
                      confirmAction === 'verified' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                    } disabled:opacity-50`}
                  >
                    {submittingDecision ? 'Processing...' : confirmAction === 'verified' ? 'CONFIRM APPROVAL' : 'CONFIRM REJECTION'}
                  </button>
                  <button onClick={() => setConfirmAction(null)} className="px-4 py-2.5 rounded-lg border text-sm">Cancel</button>
                </div>
              ) : (
                <div className="flex gap-4 border-t pt-4">
                  <button
                    onClick={() => setConfirmAction('verified')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4" /> APPROVE DOCTOR
                  </button>
                  <button
                    onClick={() => setConfirmAction('rejected')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700"
                  >
                    <XCircle className="w-4 h-4" /> REJECT DOCTOR
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDoctorVerification;
