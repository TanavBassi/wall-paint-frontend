import { Link, useLocation } from 'react-router';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthForm } from './AuthForm';

export default function LoginPage() {
  const { state } = useLocation();
  return (
    <AuthLayout title="Welcome Back" text="Login to continue to your account">
      <AuthForm kind="user" />
      <p className="text-muted mt-8 text-center text-sm">
        Don’t have an account?{' '}
        <Link
          to="/register"
          state={state}
          className="text-brand-700 font-semibold"
        >
          Sign Up
        </Link>
      </p>
    </AuthLayout>
  );
}
