import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface Admin {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AdminManagementProps {
  userEmail?: string;
}

const SUPER_ADMIN_EMAIL = 'admin@uniride.lk';

export const AdminManagement: React.FC<AdminManagementProps> = ({ userEmail }) => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(
    () => localStorage.getItem('adminEmail')
  );

  // Form states for creating admin
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // States for editing admin name
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [updatingName, setUpdatingName] = useState(false);

  useEffect(() => {
    const fetchUserAndAdmins = async () => {
      setLoading(true);
      let activeEmail = localStorage.getItem('adminEmail') || userEmail || null;

      if (!activeEmail && supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        activeEmail = session?.user?.email || null;
      }

      if (!activeEmail) {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            activeEmail = parsed?.email || null;
          } catch (e) {
            console.error(e);
          }
        }
      }

      setCurrentUserEmail(activeEmail);
      await fetchAdmins();
    };

    fetchUserAndAdmins();
  }, [userEmail]);

  const isSuperAdmin = Boolean(
    currentUserEmail && currentUserEmail.trim().toLowerCase() === SUPER_ADMIN_EMAIL
  );

  const fetchAdmins = async () => {
    try {
      if (!supabase) {
        throw new Error('Supabase is not configured.');
      }

      const { data, error } = await supabase
        .from('admins')
        .select('id, name, email, role')
        .order('id', { ascending: true });

      if (error) throw error;
      setAdmins(data || []);
    } catch (err: any) {
      console.error('Error fetching admins:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAdmin = async (id: number, adminEmail: string) => {
    if (!isSuperAdmin) {
      alert('Permission denied. Only admin@uniride.lk can delete admins.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete admin "${adminEmail}"?`)) return;

    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.from('admins').delete().eq('id', id);
      if (error) throw error;
      alert('Admin deleted successfully!');
      fetchAdmins();
    } catch (err: any) {
      alert('Error deleting admin: ' + err.message);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      alert('Permission denied. Only admin@uniride.lk can create admins.');
      return;
    }

    setSubmitting(true);
    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.from('admins').insert([{
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password.trim(),
        role: 'admin',
      }]);

      if (error) throw error;
      alert('New admin added successfully!');
      setName('');
      setEmail('');
      setPassword('');
      setShowAddModal(false);
      fetchAdmins();
    } catch (err: any) {
      alert('Error adding admin: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (admin: Admin) => {
    if (!isSuperAdmin) return;
    setEditingId(admin.id);
    setEditingName(admin.name);
  };

  const handleSaveName = async (id: number) => {
    if (!isSuperAdmin || !editingName.trim()) return;

    setUpdatingName(true);
    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase
        .from('admins')
        .update({ name: editingName.trim() })
        .eq('id', id);

      if (error) throw error;
      alert('Admin name updated successfully!');
      setEditingId(null);
      fetchAdmins();
    } catch (err: any) {
      alert('Error updating name: ' + err.message);
    } finally {
      setUpdatingName(false);
    }
  };

  if (loading) {
    return (
      <section id="settings" className="admin-panel mt-8">
        <p className="py-6 text-center text-sm text-slate-500">Loading admins...</p>
      </section>
    );
  }

  return (
    <section id="settings" className="admin-panel mt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Access control</span>
          <h2 className="mt-1 text-lg font-extrabold text-[#0F1D40]">Admin List</h2>
          <p className="mt-1 text-xs text-slate-500">
            {isSuperAdmin
              ? 'Manage existing admins, edit details, and remove access.'
              : 'View system administrators list.'}
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-solar transition hover:brightness-105"
          >
            + Create Admin
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="rounded-l-xl px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              {isSuperAdmin && <th className="rounded-r-xl px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {admins.map((admin) => (
              <tr key={admin.id} className="transition hover:bg-blue-50/40">
                <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-500">{admin.id}</td>
                <td className="px-4 py-3.5 font-bold text-[#0F1D40]">
                  {isSuperAdmin && editingId === admin.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  ) : (
                    admin.name
                  )}
                </td>
                <td className="px-4 py-3.5 text-slate-600">{admin.email}</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/70">
                    {admin.role}
                  </span>
                </td>

                {isSuperAdmin && (
                  <td className="space-x-2 px-4 py-3.5 text-right">
                    {editingId === admin.id ? (
                      <>
                        <button
                          onClick={() => handleSaveName(admin.id)}
                          disabled={updatingName}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {updatingName ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleStartEdit(admin)}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAdmin(admin.id, admin.email)}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {admins.length === 0 && (
              <tr>
                <td colSpan={isSuperAdmin ? 5 : 4} className="py-6 text-center text-sm text-slate-500">
                  No admins found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Admin Modal */}
      {showAddModal && isSuperAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#091229]/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl">
            <span className="eyebrow">Access control</span>
            <h3 className="mt-1.5 text-xl font-extrabold text-[#0F1D40]">Create New Admin</h3>
            <p className="mt-1 text-xs text-slate-500">Grant portal access to a new administrator.</p>
            <form onSubmit={handleAddAdmin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  placeholder="admin@uniride.lk"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  placeholder="••••••••"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-solar hover:brightness-105 disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminManagement;
