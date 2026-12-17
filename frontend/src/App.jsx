import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import React from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DoctorVerification from './pages/DoctorVerification';
import SignupPage from './pages/SignupPage';
import DoctorSignupPage from './pages/DoctorSignupPage';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Layout from './components/Layout';
import GlobalLoader from './components/GlobalLoader';
import PageTransition from './components/PageTransition';
import { useGlobalLoading } from './context/GlobalLoadingContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Patient Pages
import PatientHome from './pages/Patient/PatientHome';
import ExploreDoctors from './pages/Patient/ExploreDoctors';
import Notifications from './pages/Patient/Notifications';
import Prescriptions from './pages/Patient/Prescriptions';
import RaiseRequest from './pages/Patient/RaiseRequest';
import Appointments from './pages/Patient/Appointments';
import PatientProfileSettings from './pages/Patient/PatientProfileSettings';
import NearbyDoctors from './pages/Patient/NearbyDoctors';

// Doctor Pages
import DoctorHome from './pages/Doctor/DoctorHome';
import LiveRequests from './pages/Doctor/LiveRequests';
import DoctorProfileSettings from './pages/Doctor/DoctorProfileSettings';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';
import DoctorEarnings from './pages/Doctor/DoctorEarnings';
import DoctorAvailability from './pages/Doctor/DoctorAvailability';
import PotentialPatients from './pages/Doctor/PotentialPatients';

// Admin Pages
import AdminVerification from './pages/Admin/AdminVerification';
import AdminTokenReview from './pages/Admin/AdminTokenReview';
import AdminDoctorVerification from './pages/Admin/AdminDoctorVerification';
const AdminHome = () => <Layout><div className="text-foreground text-2xl">Admin Dashboard Coming Soon</div></Layout>;

function App() {
  const location = useLocation();
  const { isLoading, loadingMessage } = useGlobalLoading();

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300">
      <AnimatePresence>
        {isLoading && <GlobalLoader message={loadingMessage} />}
      </AnimatePresence>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PublicRoute><PageTransition><LandingPage /></PageTransition></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><PageTransition><LoginPage /></PageTransition></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><PageTransition><SignupPage /></PageTransition></PublicRoute>} />
          
          {/* Patient Routes */}
          <Route path="/patient" element={<ProtectedRoute allowedRoles={['Patient']}><Navigate to="/patient/home" replace /></ProtectedRoute>} />
          <Route path="/patient/home" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><PatientHome /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/explore" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><ExploreDoctors /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/request" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><RaiseRequest /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><Appointments /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/prescriptions" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><Prescriptions /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/notifications" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><Notifications /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><PatientProfileSettings /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/patient/map" element={<ProtectedRoute allowedRoles={['Patient']}><PageTransition><Layout><NearbyDoctors /></Layout></PageTransition></ProtectedRoute>} />

          {/* Doctor Routes */}
          <Route path="/doctor/register" element={<PublicRoute><PageTransition><DoctorSignupPage /></PageTransition></PublicRoute>} />
          <Route path="/doctor/verify" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><DoctorVerification /></PageTransition></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute allowedRoles={['Doctor']}><Navigate to="/doctor/home" replace /></ProtectedRoute>} />
          <Route path="/doctor/home" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><DoctorHome /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/requests" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><LiveRequests /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/availability" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><DoctorAvailability /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/earnings" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><DoctorEarnings /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><DoctorAppointments /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/profile" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><DoctorProfileSettings /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/doctor/map" element={<ProtectedRoute allowedRoles={['Doctor']}><PageTransition><Layout><PotentialPatients /></Layout></PageTransition></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/doctor-verification" element={<PageTransition><AdminDoctorVerification /></PageTransition>} />
          <Route path="/admin/verification/review" element={<ProtectedRoute allowedRoles={['Admin']}><PageTransition><Layout><AdminTokenReview /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/admin/verifications" element={<ProtectedRoute allowedRoles={['Admin']}><PageTransition><Layout><AdminVerification /></Layout></PageTransition></ProtectedRoute>} />
          <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['Admin']}><PageTransition><Layout><AdminHome /></Layout></PageTransition></ProtectedRoute>} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}

export default App;
