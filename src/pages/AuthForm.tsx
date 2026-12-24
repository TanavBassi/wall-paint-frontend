import { Lock, Mail, User } from 'lucide-react';
import type { SyntheticEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useToken } from '../api/token';
import { Button } from '../components/Button';
import { Checkbox, Field, PasswordField } from '../components/Field';
import { useMe, useSignIn } from '../queries';

/** The form for user login, admin login and sign-up. */
export function AuthForm({ kind }: { kind: 'user' | 'admin' | 'register' }) {
  const signIn = useSignIn();
  const token = useToken();
  const { data: me } = useMe();
  const { state } = useLocation() as { state: { from?: string } | null };
  const home = kind === 'admin' ? '/admin' : '/app';

  // Logged in, now or earlier: go to the page the user asked for.
  if (token && me && (kind !== 'admin' || me.role === 'admin'))
    return <Navigate to={state?.from ?? home} replace />;

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '');
    const login = { email: text('email').trim(), password: text('password') };
    const remember = form.has('remember');
    signIn.mutate(
      kind === 'register'
        ? { kind, data: { ...login, name: text('name').trim() }, remember }
        : { kind, data: login, remember },
    );
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {kind === 'admin' && token && me && (
        <p className="bg-brand-100 rounded-control p-3 text-sm">
          You are logged in as {me.email}, which is not an administrator. Log in
          with an admin account to continue.
        </p>
      )}
      {state?.from && !token && (
        <p className="text-muted text-sm">Please log in to continue.</p>
      )}
      {kind === 'register' && (
        <Field
          label="Your name"
          hideLabel
          icon={User}
          name="name"
          placeholder="Your name"
          autoComplete="name"
          maxLength={80}
          required
        />
      )}
      <Field
        label="Email address"
        hideLabel
        icon={Mail}
        name="email"
        type="email"
        placeholder="Email address"
        autoComplete="email"
        required
      />
      <PasswordField
        label="Password"
        hideLabel
        icon={Lock}
        name="password"
        placeholder="Password"
        autoComplete={kind === 'register' ? 'new-password' : 'current-password'}
        minLength={kind === 'register' ? 8 : undefined}
        maxLength={kind === 'register' ? 72 : 200}
        hint={kind === 'register' ? 'At least 8 characters.' : undefined}
        required
      />
      <Checkbox name="remember" label="Remember me" className="text-sm" />
      {signIn.isError && (
        <p role="alert" className="text-danger text-sm font-medium">
          {signIn.error.message}
        </p>
      )}
      <Button type="submit" className="w-full" loading={signIn.isPending}>
        {kind === 'register' ? 'Sign Up' : 'Log In'}
      </Button>
    </form>
  );
}
