import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { workshopService } from '../services/workshopService';
import {
  LayoutDashboard, BookOpen, Users, TrendingUp,
  Radio, CheckCircle2, Clock, PlusCircle, ArrowRight, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import WorkshopCard from '../components/WorkshopCard';
import { useWorkshops } from '../context/WorkshopContext';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${color}`}>
      {icon}
    </div>
    <p className="text-slate-400 text-sm font-semibold uppercase tracking-wide">{label}</p>
    <p className="text-4xl font-black text-white mt-1">{value ?? '—'}</p>
    {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const { workshops, loading, fetchWorkshops, deleteWorkshop } = useWorkshops();
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    fetchWorkshops();
    userService.getDashboardStats()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setStatsLoading(false));
  }, [fetchWorkshops]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workshop?')) return;
    await deleteWorkshop(id);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title flex items-center gap-3"><LayoutDashboard size={32} /> Admin Dashboard</h1>
          <p className="section-subtitle">Manage workshops, users, and view analytics</p>
        </div>
        <Link to="/workshops/create" className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} /> New Workshop
        </Link>
      </div>

      {/* Stats */}
      {statsLoading ? <LoadingSpinner size="sm" text="" /> : stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon={<BookOpen size={22} className="text-white" />} label="Total" value={stats.totalWorkshops} color="bg-primary-600" />
          <StatCard icon={<Clock size={22} className="text-white" />} label="Upcoming" value={stats.upcomingWorkshops} color="bg-blue-600" />
          <StatCard icon={<Radio size={22} className="text-white" />} label="Live" value={stats.liveWorkshops} color="bg-green-600" />
          <StatCard icon={<CheckCircle2 size={22} className="text-white" />} label="Completed" value={stats.completedWorkshops} color="bg-slate-600" />
          <StatCard icon={<Users size={22} className="text-white" />} label="Users" value={stats.totalUsers} color="bg-accent-500" />
          <StatCard icon={<TrendingUp size={22} className="text-white" />} label="Registrations" value={stats.totalRegistrations} color="bg-purple-600" />
        </div>
      )}

      {/* Workshops */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-white flex items-center gap-2"><Activity size={20} /> All Workshops</h2>
          <Link to="/workshops" className="text-primary-400 hover:text-primary-300 font-semibold flex items-center gap-1">
            Browse <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? <LoadingSpinner /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workshops.map(w => <WorkshopCard key={w.id} workshop={w} onDelete={handleDelete} />)}
          </div>
        )}
      </div>
    </div>
  );
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [myWorkshops, setMyWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workshopService.getMyWorkshops()
      .then(res => setMyWorkshops(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const upcoming = myWorkshops.filter(w => w.status === 'UPCOMING' || w.status === 'LIVE');
  const completed = myWorkshops.filter(w => w.status === 'COMPLETED');

  return (
    <div className="space-y-8">
      {/* Hero greeting */}
      <div className="bg-gradient-card border-2 border-primary-800/50 rounded-2xl p-8">
        <h1 className="text-3xl font-black text-white mb-1">
          Welcome back, <span className="text-gradient">{user?.fullName?.split(' ')[0]}</span>! 👋
        </h1>
        <p className="text-slate-400 font-medium mb-6">Ready to learn something new today?</p>
        <div className="flex gap-4 flex-wrap">
          <div className="bg-white/10 rounded-xl px-5 py-3 text-center">
            <p className="text-3xl font-black text-white">{myWorkshops.length}</p>
            <p className="text-slate-400 text-sm font-medium">Enrolled</p>
          </div>
          <div className="bg-white/10 rounded-xl px-5 py-3 text-center">
            <p className="text-3xl font-black text-green-400">{upcoming.length}</p>
            <p className="text-slate-400 text-sm font-medium">Upcoming</p>
          </div>
          <div className="bg-white/10 rounded-xl px-5 py-3 text-center">
            <p className="text-3xl font-black text-accent-400">{completed.length}</p>
            <p className="text-slate-400 text-sm font-medium">Completed</p>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Link to="/workshops" className="btn-primary flex items-center gap-2">
            <BookOpen size={18} /> Browse Workshops
          </Link>
          <Link to="/my-workshops" className="btn-secondary flex items-center gap-2">
            My Workshops <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-primary-400" /> Your Upcoming Sessions
        </h2>
        {loading ? <LoadingSpinner size="sm" /> : upcoming.length === 0 ? (
          <div className="card text-center py-10">
            <BookOpen size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-medium mb-4">No upcoming workshops</p>
            <Link to="/workshops" className="btn-primary inline-flex items-center gap-2">
              Explore Workshops <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map(w => <WorkshopCard key={w.id} workshop={w} compact />)}
          </div>
        )}
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const { isAdmin } = useAuth();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {isAdmin() ? <AdminDashboard /> : <UserDashboard />}
    </div>
  );
};

export default DashboardPage;
