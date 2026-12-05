import type { Profile } from "@/api/endpoints/dashboard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SecurityCardProps {
  profile: Profile;
}

export function SecurityCard({ profile }: SecurityCardProps) {
  const security = profile.securitySettings || {
    twoFactorEnabled: false,
    loginAlerts: true,
    sessionTimeout: 30,
  };

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-900">Security</h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">Two-Factor Authentication</Label>
            <p className="text-xs text-slate-500">Add an extra layer of security to your account</p>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={security.twoFactorEnabled} onCheckedChange={() => {}} />
            {security.twoFactorEnabled ? (
              <span className="text-xs text-green-600 font-medium">Enabled</span>
            ) : (
              <Button variant="outline" size="sm">Enable</Button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">Login Alerts</Label>
            <p className="text-xs text-slate-500">Get notified when someone logs into your account</p>
          </div>
          <Switch checked={security.loginAlerts} onCheckedChange={() => {}} />
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-4">
          <h4 className="font-medium text-slate-900">Active Sessions</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-white p-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
                  <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Current Session</p>
                  <p className="text-xs text-slate-500">Chrome on Windows • Active now</p>
                </div>
              </div>
              <span className="text-xs text-green-600 font-medium">Current</span>
            </div>
            {profile.sessions?.map((session) => (
              <div key={session.id} className="flex items-center justify-between rounded-xl bg-white p-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                    <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{session.device}</p>
                    <p className="text-xs text-slate-500">{session.location} • {session.lastActive}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                  Revoke
                </Button>
              </div>
            ))}
            {(!profile.sessions || profile.sessions.length === 0) && (
              <p className="text-sm text-slate-500 text-center py-4">No other active sessions</p>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium text-slate-900">Session Timeout</Label>
              <p className="text-xs text-slate-500">Auto-logout after inactivity (minutes)</p>
            </div>
            <select
              className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              defaultValue={security.sessionTimeout}
            >
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={60}>60</option>
              <option value={120}>120</option>
            </select>
          </div>
        </div>

        <div className="border-t border-red-100 pt-4">
          <h4 className="font-medium text-red-600">Danger Zone</h4>
          <p className="text-sm text-slate-500 mt-1">Irreversible actions</p>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
            <div>
              <p className="font-medium text-slate-900">Delete Account</p>
              <p className="text-xs text-slate-500">Permanently delete your account and all data</p>
            </div>
            <Button variant="destructive" size="sm">Delete Account</Button>
          </div>
        </div>
      </div>
    </div>
  );
}