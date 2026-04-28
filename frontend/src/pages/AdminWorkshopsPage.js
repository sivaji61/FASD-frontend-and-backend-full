import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import {
  BookOpen, Trash2, Edit2, PlusCircle, Search, Calendar, Clock, Users,
  PlayCircle, CheckCircle2, XCircle, Eye
} from 'lucide-react';

const statusConfig = {
  UPCOMING: { label: 'Upcoming', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  LIVE: { label: 'Live', color: 'text-green-400', bg: 'bg-green-500/20' },
  COMPLETED: { label: 'Completed', color: 'text-slate-400', bg: 'bg-slate-500/20' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-400', bg: 'bg-red-500/20' },
};

const AdminWorkshopsPage = () => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workshopsRes, statsRes] = await Promise.all([
          workshopService.getAllWorkshopsForAdmin(),
          workshopService.getWorkshopStats()
        ]);
        setWorkshops(workshopsRes.data || []);
        setStats(statsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
        setStatsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workshop? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await workshopService.delete(id);
      setWorkshops(prev => prev.filter(w => w.id !== id));
    } catch (err) {
      setError('Failed to delete workshop');
    } finally { setDeleting(null); }
  };

  const filtered = workshops.filter(w =>
    w.title?.toLowerCase().includes(search.toLowerCase()) ||
    w.instructor?.toLowerCase().includes(search.toLowerCase()) ||
    w.status?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
  const formatTime = (t) => t ? new Date(`1970-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) : '—';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title flex items-center gap-3"><BookOpen size={36} className="text-primary-400"/> Workshop Management</h1>
          <p className="section-subtitle">Manage all workshops — {workshops.length} total</p>
        </div>
        <Link to="/workshops/create" className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} /> Add Workshop
        </Link>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Stats */}
      {statsLoading ? <LoadingSpinner size="sm" text="" /> : stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="stat-card">
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wide">Total Workshops</p>
            <p className="text-3xl font-black text-white mt-1">{stats.totalWorkshops}</p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wide">Total Registrations</p>
            <p className="text-3xl font-black text-white mt-1">{stats.totalRegistrations}</p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wide">Avg. Registration Rate</p>
            <p className="text-3xl font-black text-white mt-1">{stats.averageRegistrationRate}%</p>
          </div>
          <div className="stat-card">
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wide">Live Workshops</p>
            <p className="text-3xl font-black text-white mt-1">{stats.liveWorkshops}</p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input type="text" className="input-field pl-12" placeholder="Search by title, instructor, or status..."
          value={search} onChange={e => setSearch(e.target.value)} id="workshop-search" />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading workshops..." />
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={40} className="mx-auto text-slate-600 mb-3"/>
          <p className="text-slate-400 font-medium">{search ? 'No workshops match your search' : 'No workshops found'}</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-700 bg-slate-800/50">
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">Workshop</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden md:table-cell">Instructor</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden lg:table-cell">Date & Time</th>
                  <th className="text-left px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider hidden lg:table-cell">Capacity</th>
                  <th className="text-right px-6 py-4 text-slate-400 text-xs font-bold uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(w => {
                  const status = statusConfig[w.status] || statusConfig.UPCOMING;
                  return (
                    <tr key={w.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-700 rounded-lg flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                            <BookOpen size={16} />
                          </div>
                          <div>
                            <p className="font-bold text-white line-clamp-1">{w.title}</p>
                            <p className="text-slate-400 text-sm md:hidden">{w.instructor}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-slate-300">{w.instructor}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color} border border-current/20`}>
                          {w.status === 'LIVE' && <PlayCircle size={10} />}
                          {w.status === 'COMPLETED' && <CheckCircle2 size={10} />}
                          {w.status === 'CANCELLED' && <XCircle size={10} />}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-slate-300">
                            <Calendar size={14} className="text-slate-500"/>
                            <span className="text-sm">{formatDate(w.date)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Clock size={14} className="text-slate-500"/>
                            <span className="text-sm">{formatTime(w.time)} ({w.duration}min)</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Users size={14} className="text-slate-500"/>
                          <span className="text-sm">{w.registeredCount || 0} / {w.capacity}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/workshops/${w.id}`} className="btn-icon text-slate-400 hover:text-slate-300" title="View">
                            <Eye size={16} />
                          </Link>
                          <Link to={`/workshops/${w.id}/edit`} className="btn-icon text-blue-400 hover:text-blue-300" title="Edit">
                            <Edit2 size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(w.id)}
                            disabled={deleting === w.id}
                            className="btn-icon text-red-400 hover:text-red-300 disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === w.id ? (
                              <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWorkshopsPage;