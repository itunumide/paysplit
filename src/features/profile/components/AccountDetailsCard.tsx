import type { Profile } from "@/api/endpoints/dashboard";

interface AccountDetailsCardProps {
  profile: Profile;
}

export function AccountDetailsCard({ profile }: AccountDetailsCardProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-medium text-slate-900">Account Details</h3>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-500">Account ID</dt>
          <dd className="font-mono text-slate-900">{profile.id}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Status</dt>
          <dd className="font-medium text-slate-900 capitalize">{profile.status}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Role</dt>
          <dd className="font-medium text-slate-900 capitalize">{profile.role}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Member since</dt>
          <dd className="font-medium text-slate-900">
            {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}
          </dd>
        </div>
      </dl>
    </div>
  );
}