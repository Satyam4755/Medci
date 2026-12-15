import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'Medci — Smart Healthcare & Consultations',
  description: 'Connect with verified doctors, book consultations, and manage prescriptions.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-black text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
