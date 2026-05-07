'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import api from '@/lib/api';
import { User } from '@/types';
import { Search, UserCheck, UserX, Trash2, GraduationCap, Building2, Shield } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const toggleStatus = async (id: string) => {
    await api.put(`/admin/users/${id}/status`);
    fetchUsers();
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user and all their data?')) return;
    await api.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const roleIcons: Record<string, React.ReactNode> = {
    student: <GraduationCap className="w-4 h-4 text-primary-400" />,
    company: <Building2 className="w-4 h-4 text-accent-400" />,
    admin: <Shield className="w-4 h-4 text-amber-400" />,
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-white mb-2">User Management</h1>
        <p className="text-surface-200">Manage all platform users.</p>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4" />} onKeyDown={(e) => e.key === 'Enter' && fetchUsers()} />
          </div>
          <div className="flex gap-2">
            {['', 'student', 'company', 'admin'].map((r) => (
              <Button key={r} variant={roleFilter === r ? 'primary' : 'ghost'} size="sm" onClick={() => setRoleFilter(r)}>
                {r || 'All'}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? <p className="text-surface-200">Loading...</p> : (
        <div className="space-y-3">
          {users.map((u) => {
            const name = u.role === 'student'
              ? `${u.studentProfile?.firstName || ''} ${u.studentProfile?.lastName || ''}`
              : u.role === 'company' ? u.companyProfile?.companyName : 'Admin';
            return (
              <Card key={u._id} className="flex flex-col md:flex-row md:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center flex-shrink-0">
                  {roleIcons[u.role]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white">{name?.trim() || u.email}</p>
                  <p className="text-sm text-surface-200">{u.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={u.role === 'student' ? 'primary' : u.role === 'company' ? 'info' : 'warning'} size="md">
                    {u.role}
                  </Badge>
                  <Badge variant={u.isActive ? 'success' : 'danger'} size="md">
                    {u.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button size="sm" variant={u.isActive ? 'outline' : 'primary'} onClick={() => toggleStatus(u._id)}>
                    {u.isActive ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => deleteUser(u._id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
