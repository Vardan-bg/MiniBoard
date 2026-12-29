import Link from 'next/link';

import { RegisterForm } from './_components/register-form';

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Register</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Create an account to start managing your tasks.
      </p>

      <RegisterForm />

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Login
        </Link>
      </p>
    </>
  );
}
