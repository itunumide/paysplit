import type { Profile } from "@/api/endpoints/dashboard";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface NotificationsCardProps {
  profile: Profile;
}

export function NotificationsCard({ profile }: NotificationsCardProps) {
  const notifications = profile.notificationPreferences || {
    email: true,
    push: true,
    sms: false,
    marketing: false,
    security: true,
    transactions: true,
    weeklyDigest: false,
  };

  return (
    <div className="space-y-5">
      <h3 className="font-semibold text-slate-900">Notification Preferences</h3>
      <p className="text-sm text-slate-500">Choose how you'd like to be notified</p>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">Email Notifications</Label>
            <p className="text-xs text-slate-500">Receive notifications via email</p>
          </div>
          <Switch checked={notifications.email} onCheckedChange={() => {}} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">Push Notifications</Label>
            <p className="text-xs text-slate-500">Receive notifications on your device</p>
          </div>
          <Switch checked={notifications.push} onCheckedChange={() => {}} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">SMS Notifications</Label>
            <p className="text-xs text-slate-500">Receive notifications via SMS</p>
          </div>
          <Switch checked={notifications.sms} onCheckedChange={() => {}} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium text-slate-900">Marketing Emails</Label>
            <p className="text-xs text-slate-500">Receive promotional offers and updates</p>
          </div>
          <Switch checked={notifications.marketing} onCheckedChange={() => {}} />
        </div>
        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium text-slate-900">Security Alerts</Label>
              <p className="text-xs text-slate-500">Important security notifications</p>
            </div>
            <Switch checked={notifications.security} onCheckedChange={() => {}} disabled />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium text-slate-900">Transaction Alerts</Label>
              <p className="text-xs text-slate-500">Notifications for all transactions</p>
            </div>
            <Switch checked={notifications.transactions} onCheckedChange={() => {}} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium text-slate-900">Weekly Digest</Label>
              <p className="text-xs text-slate-500">Weekly summary of your activity</p>
            </div>
            <Switch checked={notifications.weeklyDigest} onCheckedChange={() => {}} />
          </div>
        </div>
      </div>
    </div>
  );
}