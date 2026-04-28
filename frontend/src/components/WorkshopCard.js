import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar, Clock, Users, BookOpen, Edit2, Trash2,
  UserCheck, PlayCircle, ArrowRight
} from 'lucide-react';

const statusConfig = {
  UPCOMING: { label: 'Upcoming', className: 'badge-upcoming' },
  LIVE:     { label: '🔴 Live Now', className: 'badge-live' },
  COMPLETED:{ label: 'Completed', className: 'badge-completed' },
  CANCELLED:{ label: 'Cancelled', className: 'badge-cancelled' },
};

const WorkshopCard = ({ workshop, onDelete, onRegister, onUnregister, compact = false }) => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const status = statusConfig[workshop.status] || statusConfig.UPCOMING;
  const spotsLeft = workshop.capacity - workshop.registeredCount;
  const isFull = spotsLeft <= 0;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const date = new Date();
    date.setHours(parseInt(h), parseInt(m));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  return (
    <div className="card group flex flex-col h-full animate-fade-in-up">
      {/* Status badge + header */}
      <div className="flex items-start justify-between mb-4">
        <span className={status.className}>{status.label}</span>
        {workshop.isUserRegistered && (
          <span className="badge bg-primary-500/20 text-primary-300 border border-primary-500/40">
            <UserCheck size={12} /> Enrolled
          </span>
        )}
      </div>

      {/* Title */}
      <h3
        className="text-lg font-bold text-white mb-2 cursor-pointer hover:text-primary-400 transition-colors line-clamp-2"
        onClick={() => navigate(`/workshops/${workshop.id}`)}
      >
        {workshop.title}
      </h3>

      {/* Instructor */}
      <p className="text-accent-400 font-semibold text-sm mb-3">
        👨‍🏫 {workshop.instructor}
      </p>

      {!compact && (
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">{workshop.description}</p>
      )}

      {/* Meta Info */}
      <div className="grid grid-cols-2 gap-2 mt-auto mb-4">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Calendar size={14} className="text-primary-400" />
          <span>{formatDate(workshop.date)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Clock size={14} className="text-primary-400" />
          <span>{formatTime(workshop.time)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <BookOpen size={14} className="text-primary-400" />
          <span>{workshop.duration} min</span>
        </div>
        <div className={`flex items-center gap-2 text-sm ${isFull ? 'text-red-400' : 'text-slate-400'}`}>
          <Users size={14} className={isFull ? 'text-red-400' : 'text-primary-400'} />
          <span>{isFull ? 'Full' : `${spotsLeft} spots left`}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{workshop.registeredCount}/{workshop.capacity} registered</span>
          <span>{Math.round((workshop.registeredCount / workshop.capacity) * 100)}%</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${isFull ? 'bg-red-500' : 'bg-primary-500'}`}
            style={{ width: `${Math.min((workshop.registeredCount / workshop.capacity) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => navigate(`/workshops/${workshop.id}`)}
          className="btn-primary flex-1 flex items-center justify-center gap-2 py-2 text-sm"
        >
          View Details <ArrowRight size={14} />
        </button>

        {isAdmin() && (
          <>
            <button
              onClick={() => navigate(`/workshops/${workshop.id}/edit`)}
              className="p-2 bg-slate-700 hover:bg-primary-600 border-2 border-slate-600 hover:border-primary-500 rounded-xl transition-all"
              title="Edit"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => onDelete && onDelete(workshop.id)}
              className="p-2 bg-slate-700 hover:bg-red-600 border-2 border-slate-600 hover:border-red-500 rounded-xl transition-all"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}

        {user && !isAdmin() && workshop.status === 'LIVE' && workshop.isUserRegistered && (
          <button
            onClick={() => navigate(`/workshops/${workshop.id}/live`)}
            className="btn-accent flex items-center gap-1 py-2 px-3 text-sm"
          >
            <PlayCircle size={14} /> Join
          </button>
        )}
      </div>
    </div>
  );
};

export default WorkshopCard;
