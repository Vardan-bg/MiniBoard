'use client';

import { useActionState } from 'react';

import { initialRegisterState } from '@/lib/forms/state';
import { registerAction } from '@/lib/mock/actions';

const fieldClass =
  'min-h-10 rounded-lg border border-border bg-surface px-3 py-2 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm';
const groupClass = 'flex flex-col gap-1 text-sm font-medium text-foreground';

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialRegisterState);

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
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values.email}
          aria-invalid={state.fieldErrors.email ? true : undefined}
          aria-describedby={state.fieldErrors.email ? 'register-email-error' : undefined}
          className={fieldClass}
        />
        {state.fieldErrors.email ? (
          <p id="register-email-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className={groupClass}>
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={state.fieldErrors.password ? true : undefined}
          aria-describedby={
            state.fieldErrors.password ? 'register-password-error' : 'register-password-hint'
          }
          className={fieldClass}
        />
        {state.fieldErrors.password ? (
          <p id="register-password-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.password}
          </p>
        ) : (
          <p id="register-password-hint" className="text-sm font-normal text-muted-foreground">
            At least 8 characters.
          </p>
        )}
      </div>

      <div className={groupClass}>
        <label htmlFor="register-confirm-password">Confirm password</label>
        <input
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={state.fieldErrors.confirmPassword ? true : undefined}
          aria-describedby={
            state.fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
          }
          className={fieldClass}
        />
        {state.fieldErrors.confirmPassword ? (
          <p id="register-confirm-password-error" className="text-sm font-normal text-danger">
            {state.fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
