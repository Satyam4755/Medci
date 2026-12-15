'use client';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { GlobalLoadingProvider } from '@/context/GlobalLoadingContext';

export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <GlobalLoadingProvider>
        <AuthProvider>
          {children}
          <ToastContainer position="top-right" autoClose={3000} theme="dark" />
        </AuthProvider>
      </GlobalLoadingProvider>
    </ThemeProvider>
  );
}
