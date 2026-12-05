import type { Profile } from "@/api/endpoints/dashboard";

interface WalletsListProps {
  profile?: Profile;
}

export function WalletsList({ profile }: WalletsListProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-medium text-slate-900">Wallets</h3>
      <div className="space-y-2">
        {profile?.wallets?.map((wallet) => (
          <div key={wallet.id} className="flex items-center justify-between rounded-xl bg-white p-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-brand/10 flex items-center justify-center">
                <svg className="h-5 w-5 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-slate-900">{wallet.name}</p>
                <p className="text-xs text-slate-500">{wallet.currency} • {wallet.type}</p>
              </div>
            </div>
            <span className="font-semibold text-slate-900">
              {wallet.balance.toLocaleString()} {wallet.currency}
            </span>
          </div>
        ))}
        {(!profile?.wallets || profile.wallets.length === 0) && (
          <p className="text-sm text-slate-500 text-center py-4">No wallets found</p>
        )}
      </div>
    </div>
  );
}