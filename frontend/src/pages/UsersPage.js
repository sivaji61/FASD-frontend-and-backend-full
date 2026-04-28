import React, { useEffect, useState } from 'react';
import { userService } from '../services/userService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { Users, Trash2, Mail, Calendar, Shield, User, Search } from 'lucide-react';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    userService.getAllUsers()
      .then(res => setUsers(res.data || []))
      .catch(err => setError(err.response?.data?.message || 'Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      setError('Failed to delete user');
    } finally { setDeleting(null); }
  };

  const filtered = users.filter(u =>
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-3"><Users size={36} className="text-primary-400"/> Users</h1>
          <p className="section-subtitle">Manage registered users — {users.length} total</p>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Search */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input type="text" className="input-field pl-12" placeholder="Search by name or email..."
          value={search} onChange={e => setSearch(e.target.value)} id="user-search" />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading users..." />
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <Users size={40} className="mx-auto text-slate-600 mb-3"/>
          <p className="text-slate-400 font-medium">{search ? 'No users match your search' : 'No users found'}</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-700 bg-slate-800/50">
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden md:table-cell">Email</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden lg:table-cell">Workshops</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden lg:table-cell">Joined</th>
                  <th className="text-right px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-700 rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                          {u.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white">{u.fullName}</p>
                          <p className="text-slate-400 text-sm md:hidden">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Mail size={14} className="text-slate-500"/>
                        <span className="text-sm">{u.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${u.role === 'ROLE_ADMIN' ? 'bg-accent-500/20 text-accent-400 border-accent-500/40' : 'bg-primary-500/20 text-primary-400 border-primary-500/40'}`}>
                        {u.role === 'ROLE_ADMIN' ? <><Shield size={10}/> Admin</> : <><User size={10}/> User</>}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <span className="text-white font-bold">{u.enrolledWorkshopsCount}</span>
                      <span className="text-slate-400 text-sm"> enrolled</span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Calendar size={13}/>
                        {formatDate(u.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'ROLE_ADMIN' && (
                        <button
                          onClick={() => handleDelete(u.id)}
                          disabled={deleting === u.id}
                          className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                          title="Delete user"
                        >
                          {deleting === u.id
                            ? <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin"/>
                            : <Trash2 size={16}/>
                          }
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;
