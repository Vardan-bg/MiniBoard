import Link from 'next/link';

import { MOCK_LOGIN_EMAIL, MOCK_LOGIN_PASSWORD } from '@/lib/mock/credentials';
import { LoginForm } from './_components/login-form';

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Login</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sign in to manage your tasks.</p>

      <p className="mt-4 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
        Demo credentials: <span className="font-medium text-foreground">{MOCK_LOGIN_EMAIL}</span> /{' '}
        <span className="font-medium text-foreground">{MOCK_LOGIN_PASSWORD}</span>
      </p>

      <LoginForm />

      <p className="mt-6 text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Register
        </Link>
      </p>
    </>
  );
}
