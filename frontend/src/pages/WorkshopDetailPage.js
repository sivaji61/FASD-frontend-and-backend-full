import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import { useAuth } from '../context/AuthContext';
import TrainingMaterials from '../components/TrainingMaterials';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import SuccessAlert from '../components/SuccessAlert';
import {
  Calendar, Clock, Users, BookOpen, Edit2, Trash2,
  UserCheck, UserMinus, PlayCircle, ArrowLeft, MapPin, Info
} from 'lucide-react';

const statusConfig = {
  UPCOMING:  { label: 'Upcoming',    cls: 'badge-upcoming' },
  LIVE:      { label: '🔴 Live Now', cls: 'badge-live' },
  COMPLETED: { label: 'Completed',   cls: 'badge-completed' },
  CANCELLED: { label: 'Cancelled',   cls: 'badge-cancelled' },
};

const WorkshopDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    workshopService.getById(id)
      .then(res => setWorkshop(res.data))
      .catch(() => setError('Workshop not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRegister = async () => {
    if (!user) { navigate('/login'); return; }
    setActionLoading(true); setError(''); setSuccess('');
    try {
      const res = await workshopService.register(id);
      setWorkshop(res.data);
      setSuccess('Successfully registered! 🎉');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setActionLoading(false); }
  };

  const handleUnregister = async () => {
    if (!window.confirm('Cancel your registration?')) return;
    setActionLoading(true); setError(''); setSuccess('');
    try {
      const res = await workshopService.unregister(id);
      setWorkshop(res.data);
      setSuccess('Registration cancelled');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unregister');
    } finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this workshop?')) return;
    try {
      await workshopService.delete(id);
      navigate('/workshops');
    } catch (err) {
      setError('Delete failed');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const formatTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':');
    const dt = new Date(); dt.setHours(+h, +m);
    return dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!workshop && !loading) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h2 className="text-2xl font-black text-white mb-4">Workshop Not Found</h2>
      <Link to="/workshops" className="btn-primary inline-flex items-center gap-2"><ArrowLeft size={16}/> Back</Link>
    </div>
  );

  const status = statusConfig[workshop.status] || statusConfig.UPCOMING;
  const spotsLeft = workshop.capacity - workshop.registeredCount;
  const isFull = spotsLeft <= 0;
  const canAccess = workshop.isUserRegistered && workshop.status === 'COMPLETED';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link to="/workshops" className="inline-flex items-center gap-2 text-slate-400 hover:text-white font-semibold mb-6 transition-colors">
        <ArrowLeft size={18}/> Back to Workshops
      </Link>

      <ErrorAlert message={error} onDismiss={() => setError('')} />
      <SuccessAlert message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className={status.cls}>{status.label}</span>
              {workshop.isUserRegistered && (
                <span className="badge bg-primary-500/20 text-primary-300 border border-primary-500/40">
                  <UserCheck size={12}/> Enrolled
                </span>
              )}
            </div>
            <h1 className="text-3xl font-black text-white mb-2">{workshop.title}</h1>
            <p className="text-accent-400 font-bold text-lg">👨‍🏫 {workshop.instructor}</p>
          </div>

          <div className="card">
            <h2 className="text-lg font-black text-white mb-3 flex items-center gap-2"><Info size={18}/> About this Workshop</h2>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">{workshop.description}</p>
          </div>

          {/* Training Materials */}
          <div className="card">
            <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2"><BookOpen size={18}/> Training Materials</h2>
            <TrainingMaterials
              workshopId={id}
              materials={workshop.materials || []}
              isAdmin={isAdmin()}
              canAccess={canAccess || isAdmin()}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Details card */}
          <div className="card space-y-4">
            <h3 className="font-black text-white text-lg">Workshop Details</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Calendar size={18} className="text-primary-400 mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase">Date</p>
                  <p className="text-white font-semibold">{formatDate(workshop.date)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={18} className="text-primary-400 mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase">Time</p>
                  <p className="text-white font-semibold">{formatTime(workshop.time)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpen size={18} className="text-primary-400 mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase">Duration</p>
                  <p className="text-white font-semibold">{workshop.duration} minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users size={18} className="text-primary-400 mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase">Capacity</p>
                  <p className={`font-semibold ${isFull ? 'text-red-400' : 'text-white'}`}>
                    {workshop.registeredCount}/{workshop.capacity} {isFull ? '(Full)' : `(${spotsLeft} left)`}
                  </p>
                </div>
              </div>
              {workshop.meetingLink && (
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-primary-400 mt-0.5 flex-shrink-0"/>
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase">Meeting</p>
                    <a href={workshop.meetingLink} target="_blank" rel="noopener noreferrer"
                      className="text-primary-400 hover:text-primary-300 font-semibold text-sm break-all">
                      Join Link ↗
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Progress bar */}
            <div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-primary-500'}`}
                  style={{ width: `${Math.min((workshop.registeredCount / workshop.capacity) * 100, 100)}%` }} />
              </div>
              <p className="text-slate-500 text-xs mt-1 text-right">
                {Math.round((workshop.registeredCount / workshop.capacity) * 100)}% full
              </p>
            </div>

            {/* Action buttons */}
            {user && !isAdmin() && (
              <div className="space-y-2">
                {workshop.status === 'LIVE' && workshop.isUserRegistered && (
                  <button onClick={() => navigate(`/workshops/${id}/live`)}
                    className="btn-accent w-full flex items-center justify-center gap-2">
                    <PlayCircle size={18}/> Join Live Session
                  </button>
                )}
                {(workshop.status === 'UPCOMING' || workshop.status === 'LIVE') && (
                  workshop.isUserRegistered ? (
                    <button onClick={handleUnregister} disabled={actionLoading}
                      className="btn-danger w-full flex items-center justify-center gap-2">
                      <UserMinus size={18}/>
                      {actionLoading ? 'Processing...' : 'Cancel Registration'}
                    </button>
                  ) : (
                    <button onClick={handleRegister} disabled={actionLoading || isFull}
                      className="btn-primary w-full flex items-center justify-center gap-2">
                      <UserCheck size={18}/>
                      {actionLoading ? 'Processing...' : isFull ? 'Workshop Full' : 'Register Now'}
                    </button>
                  )
                )}
              </div>
            )}

            {!user && (
              <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2">
                Sign in to Register
              </Link>
            )}
          </div>

          {/* Admin controls */}
          {isAdmin() && (
            <div className="card space-y-2">
              <p className="text-slate-400 text-xs font-bold uppercase mb-3">Admin Controls</p>
              <Link to={`/workshops/${id}/edit`} className="btn-primary w-full flex items-center justify-center gap-2">
                <Edit2 size={16}/> Edit Workshop
              </Link>
              <button onClick={handleDelete} className="btn-danger w-full flex items-center justify-center gap-2">
                <Trash2 size={16}/> Delete Workshop
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkshopDetailPage;
