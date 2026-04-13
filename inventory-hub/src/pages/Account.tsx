import { type FormEvent, useEffect, useState } from 'react';
import { Bell, EnvelopeSimple, Key, UserCircleGear } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { accountAPI, authStorage, type AccountResponse } from '@/services/api';
import { toast } from 'sonner';

type FormState = {
  username: string;
  email: string;
  currentPassword: string;
  newPassword: string;
  lowStockEmailNotificationsEnabled: boolean;
  outOfStockEmailNotificationsEnabled: boolean;
};

export default function Account() {
  const [account, setAccount] = useState<AccountResponse | null>(null);
  const [form, setForm] = useState<FormState>({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    lowStockEmailNotificationsEnabled: false,
    outOfStockEmailNotificationsEnabled: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadAccount = async () => {
      try {
        const data = await accountAPI.get();
        setAccount(data);
        setForm({
          username: data.username,
          email: data.email ?? '',
          currentPassword: '',
          newPassword: '',
          lowStockEmailNotificationsEnabled: data.lowStockEmailNotificationsEnabled,
          outOfStockEmailNotificationsEnabled: data.outOfStockEmailNotificationsEnabled,
        });
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Failed to load account');
      } finally {
        setLoading(false);
      }
    };

    loadAccount();
  }, []);

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.username.trim()) {
      toast.error('Username is required');
      return;
    }
    if (!form.email.trim()) {
      toast.error('Email is required');
      return;
    }
    if (form.newPassword && form.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (form.newPassword && !form.currentPassword) {
      toast.error('Current password is required to change password');
      return;
    }

    setSaving(true);
    try {
      const data = await accountAPI.update({
        username: form.username.trim(),
        email: form.email.trim(),
        currentPassword: form.currentPassword || undefined,
        newPassword: form.newPassword || undefined,
        lowStockEmailNotificationsEnabled: form.lowStockEmailNotificationsEnabled,
        outOfStockEmailNotificationsEnabled: form.outOfStockEmailNotificationsEnabled,
      });

      authStorage.setSession(data.token, data.username, data.role);
      setAccount(data);
      setForm((prev) => ({
        ...prev,
        username: data.username,
        email: data.email ?? '',
        currentPassword: '',
        newPassword: '',
        lowStockEmailNotificationsEnabled: data.lowStockEmailNotificationsEnabled,
        outOfStockEmailNotificationsEnabled: data.outOfStockEmailNotificationsEnabled,
      }));
      toast.success('Account settings updated');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to update account');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center font-mono text-sm text-muted-foreground">LOADING ACCOUNT...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <UserCircleGear size={28} weight="duotone" className="text-primary" />
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Account Settings</h1>
          <p className="text-sm text-muted-foreground">
            Update your username, email, password, and stock alert notifications.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <EnvelopeSimple size={20} className="text-primary" />
            <h2 className="text-lg font-semibold">Profile</h2>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={form.username}
                onChange={(e) => setField('username', e.target.value)}
                placeholder="Enter username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="Enter email address"
              />
            </div>

            <div className="rounded-2xl border border-border/70 bg-muted/25 p-4 text-sm text-muted-foreground">
              Signed in as <span className="font-medium text-foreground">{account?.username}</span>
              {account?.createdAt ? ` since ${new Date(account.createdAt).toLocaleDateString()}` : ''}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Key size={20} className="text-primary" />
            <h2 className="text-lg font-semibold">Security</h2>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={form.currentPassword}
                onChange={(e) => setField('currentPassword', e.target.value)}
                placeholder="Required only when changing password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={form.newPassword}
                onChange={(e) => setField('newPassword', e.target.value)}
                placeholder="Leave blank to keep current password"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
          <div className="mb-5 flex items-center gap-2">
            <Bell size={20} className="text-primary" />
            <h2 className="text-lg font-semibold">Email Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 p-4">
              <div>
                <div className="font-medium text-foreground">Low stock alerts</div>
                <p className="text-sm text-muted-foreground">
                  Get an email when quantity falls to or below the product minimum stock level.
                </p>
              </div>
              <Switch
                checked={form.lowStockEmailNotificationsEnabled}
                onCheckedChange={(checked) => setField('lowStockEmailNotificationsEnabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 p-4">
              <div>
                <div className="font-medium text-foreground">Out of stock alerts</div>
                <p className="text-sm text-muted-foreground">
                  Get an email as soon as a product quantity reaches zero.
                </p>
              </div>
              <Switch
                checked={form.outOfStockEmailNotificationsEnabled}
                onCheckedChange={(checked) => setField('outOfStockEmailNotificationsEnabled', checked)}
              />
            </div>
          </div>
        </section>

        <div className="lg:col-span-2 flex justify-end">
          <Button type="submit" disabled={saving} className="min-w-40">
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
