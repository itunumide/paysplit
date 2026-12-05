import { Link } from "react-router-dom";
import type { Profile } from "@/api/endpoints/dashboard";
import {
  ProfileCard,
  AccountDetailsCard,
  WalletsList,
  SupportCard,
  PersonalDetailsForm,
  IncomeForm,
  NotificationsCard,
  SecurityCard,
} from "@/features/profile/components";

interface ProfileSettingsContentProps {
  profile: Profile;
  showBreadcrumb?: boolean;
  onRefresh?: () => void;
}

export function ProfileSettingsContent({
  profile,
  showBreadcrumb = true,
  onRefresh,
}: ProfileSettingsContentProps) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-7">
      {showBreadcrumb && (
        <>
          <h1 className="text-[22px] font-semibold text-slate-900">Profile &amp; Setting</h1>
          <p className="mb-5 mt-1 text-xs text-slate-500">
            <Link to="/dashboard" className="text-[#2fa3f7]">
              Dashboard
            </Link>{" "}
            / Profile &amp; Setting
          </p>
        </>
      )}

      <div className="grid gap-5 rounded-3xl border border-slate-200 bg-slate-50/60 p-4 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-5">
          <ProfileCard profile={profile} />
          <div className="space-y-5 rounded-2xl bg-slate-100/70 p-3">
            <AccountDetailsCard profile={profile} />
            <WalletsList profile={profile} />
            <SupportCard />
          </div>
        </aside>
        <div className="space-y-5 rounded-2xl bg-slate-100/70 p-4">
          <PersonalDetailsForm profile={profile} />
          <IncomeForm profile={profile} />
          <NotificationsCard profile={profile} />
          <SecurityCard profile={profile} />
        </div>
      </div>
    </div>
  );
}