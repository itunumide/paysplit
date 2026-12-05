import type { Profile } from "@/api/endpoints/dashboard";

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <div className="rounded-2xl bg-slate-100/70 p-4">
      <div className="flex items-center gap-3">
        <div className="h-16 w-16 rounded-full bg-brand/10 flex items-center justify-center">
          {profile.avatar ? (
            <img src={profile.avatar} alt="" className="h-full w-full rounded-full object-cover" />
          ) : (
            <span className="text-2xl font-semibold text-brand">
              {profile.name?.charAt(0).toUpperCase() || "U"}
            </span>
          )}
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">{profile.name || "User"}</h2>
          <p className="text-xs text-slate-500">{profile.email}</p>
          {profile.phone && <p className="text-xs text-slate-500">{profile.phone}</p>}
        </div>
      </div>
    </div>
  );
}