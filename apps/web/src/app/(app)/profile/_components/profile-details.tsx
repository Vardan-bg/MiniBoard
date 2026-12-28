import type { User } from '@/lib/mock/type';

export default async function ProfileDetails({ userPromise }: { userPromise: Promise<User> }) {
  const user = await userPromise;

  return (
    <section
      aria-labelledby="profile-details-heading"
      className="max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <h2 id="profile-details-heading" className="text-lg font-semibold text-foreground">
        Account details
      </h2>

      <dl className="mt-6 space-y-5">
        <div>
          <dt className="text-sm font-medium text-muted-foreground">Display name</dt>
          <dd className="mt-1 text-foreground">{user.displayName}</dd>
        </div>

        <div>
          <dt className="text-sm font-medium text-muted-foreground">Email</dt>
          <dd className="mt-1 break-words text-foreground">{user.email}</dd>
        </div>
      </dl>
    </section>
  );
}
