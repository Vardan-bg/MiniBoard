'use client';

import { useActionState } from 'react';

import { initialLoginState } from '@/lib/forms/state';
import { loginAction } from '@/lib/mock/actions';

const fieldClass =
  'min-h-10 rounded-lg border border-border bg-surface px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm';
const groupClass = 'flex flex-col gap-1 text-sm font-medium text-foreground';

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialLoginState);

  return (
    <form action={formAction} className="mt-6 space-y-4" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {state.error}
        </p>
      ) : null}

      <div className={groupClass}>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values.email}
          aria-invalid={state.fieldErrors.email ? true : undefined}
          aria-describedby={state.fieldErrors.email ? 'login-email-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.email ? (
          <p id="login-email-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className={groupClass}>
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.fieldErrors.password ? true : undefined}
          aria-describedby={state.fieldErrors.password ? 'login-password-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.password ? (
          <p id="login-password-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
