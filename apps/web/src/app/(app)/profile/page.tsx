import { Suspense } from 'react';

import { getCurrentUser } from '@/lib/mock/repository';
import ProfileDetails from './_components/profile-details';
import ProfileDetailsSkeleton from './_components/profile-details-skeleton';

export default function ProfilePage() {
  const userPromise = getCurrentUser();

  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Profile</h1>
        <p className="mt-2 text-muted-foreground">
          Your account details. Editing will be available later.
        </p>
      </header>

      <Suspense fallback={<ProfileDetailsSkeleton />}>
        <ProfileDetails userPromise={userPromise} />
      </Suspense>
    </>
  );
}
