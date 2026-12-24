import { Link, useLocation } from 'react-router';
import { AuthLayout } from '../layouts/AuthLayout';
import { useSettings } from '../queries';
import { AuthForm } from './AuthForm';

export default function RegisterPage() {
  const { state } = useLocation();
  const { data: settings } = useSettings();
  return (
    <AuthLayout
      title="Create Your Account"
      text="Save your rooms and come back to them any time"
    >
      {settings?.registrationOpen === false ? (
        <p className="bg-brand-100 rounded-control p-4">
          New registrations are closed at the moment.
        </p>
      ) : (
        <AuthForm kind="register" />
      )}
      <p className="text-muted mt-8 text-center text-sm">
        Already have an account?{' '}
        <Link
          to="/login"
          state={state}
          className="text-brand-700 font-semibold"
        >
          Log In
        </Link>
      </p>
    </AuthLayout>
  );
}
