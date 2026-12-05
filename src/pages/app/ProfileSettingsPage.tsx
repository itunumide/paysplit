import { useProfile } from "@/features/profile/hooks";
import { getErrorMessage } from "@/lib/errors";
import { ProfileSettingsContent } from "@/components/profile/ProfileSettingsContent";

export default function ProfileSettingsPage() {
  const { data: profile, isLoading, isError, error, refetch } = useProfile();

  return (
    <>
      {isLoading && (
        <div className="mx-auto max-w-6xl px-5 py-7">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-label="Loading profile" />
        </div>
      )}
      {isError && (
        <div className="mx-auto max-w-6xl px-5 py-7">
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {getErrorMessage(error)}
            <button className="underline" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        </div>
      )}
      {profile && <ProfileSettingsContent profile={profile} />}
    </>
  );
}