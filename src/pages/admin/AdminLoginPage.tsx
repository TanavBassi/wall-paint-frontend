import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { Glass } from '../../components/Glass';
import { Logo } from '../../components/Logo';
import { AuthForm } from '../AuthForm';

export default function AdminLoginPage() {
  return (
    <main className="from-brand-900 via-brand-800 to-brand-600 grid min-h-dvh place-items-center bg-linear-to-br p-4">
      <Glass className="w-full max-w-md bg-white/85 p-7 sm:p-10">
        <Logo />
        <h1 className="mt-8 flex items-center gap-2.5 text-3xl">
          Admin Login
          <ShieldCheck size={28} aria-hidden className="text-brand-700" />
        </h1>
        <p className="text-muted mt-2 mb-7">
          Manage colours, patterns, users and settings.
        </p>
        <AuthForm kind="admin" />
        <p className="text-muted mt-7 text-center text-sm">
          Not an administrator?{' '}
          <Link to="/login" className="text-brand-700 font-semibold">
            User login
          </Link>
        </p>
      </Glass>
    </main>
  );
}
