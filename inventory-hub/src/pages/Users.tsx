import { useEffect, useState } from 'react';
import { UserGear } from '@phosphor-icons/react';
import { authStorage, type AppUser, type UserRole, userAPI } from '@/services/api';
import { toast } from 'sonner';

const roles: UserRole[] = ['ADMIN', 'MANAGER', 'STAFF'];

export default function Users() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const currentUsername = authStorage.getUsername();

  const fetchUsers = async () => {
    try {
      const data = await userAPI.getAll();
      setUsers(data);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (user: AppUser, nextRole: UserRole) => {
    if (user.role === nextRole) {
      return;
    }
    setUpdatingId(user.id);
    try {
      await userAPI.updateRole(user.id, nextRole);
      setUsers((prev) =>
        prev.map((item) => (item.id === user.id ? { ...item, role: nextRole } : item)),
      );
      toast.success(`Role updated for ${user.username}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <UserGear size={24} weight="bold" className="text-primary" />
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">Admin can view users and update roles.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-muted-foreground font-mono text-sm animate-pulse-glow text-center py-12">LOADING...</div>
      ) : users.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground font-mono text-sm">No users found</div>
      ) : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Username</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Email</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Current Role</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Created</th>
                <th className="text-left px-4 py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Change Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isCurrentUser = currentUsername === user.username;
                const isUpdating = updatingId === user.id;
                return (
                  <tr key={user.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {user.username}
                      {isCurrentUser && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.email || '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{user.role}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={user.role}
                        disabled={isUpdating}
                        onChange={(e) => handleRoleChange(user, e.target.value as UserRole)}
                        className="h-9 border border-border bg-background px-3 text-sm text-foreground outline-none"
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
