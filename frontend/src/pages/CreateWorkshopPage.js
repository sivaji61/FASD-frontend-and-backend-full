import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import ErrorAlert from '../components/ErrorAlert';
import SuccessAlert from '../components/SuccessAlert';
import { PlusCircle, ArrowLeft, Save } from 'lucide-react';

const WorkshopForm = ({ initial = {}, onSubmit, loading, error, success, title, submitLabel }) => {
  const [form, setForm] = useState({
    title: '', description: '', instructor: '', date: '', time: '',
    duration: 60, capacity: 30, thumbnailUrl: '', meetingLink: '', status: 'UPCOMING',
    ...initial,
  });

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="space-y-6">
      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      {/* Basic Info */}
      <div className="card space-y-5">
        <h2 className="text-lg font-black text-white border-b border-slate-700 pb-3">Basic Information</h2>

        <div>
          <label className="label">Title *</label>
          <input className="input-field" value={form.title} onChange={set('title')} placeholder="e.g., React Advanced Patterns" required maxLength={200} />
        </div>

        <div>
          <label className="label">Description *</label>
          <textarea className="input-field min-h-[120px] resize-y" value={form.description}
            onChange={set('description')} placeholder="Describe what participants will learn..." required rows={5} />
        </div>

        <div>
          <label className="label">Instructor Name *</label>
          <input className="input-field" value={form.instructor} onChange={set('instructor')} placeholder="e.g., Dr. Jane Smith" required />
        </div>
      </div>

      {/* Schedule */}
      <div className="card space-y-5">
        <h2 className="text-lg font-black text-white border-b border-slate-700 pb-3">Schedule</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="label">Date *</label>
            <input className="input-field" type="date" value={form.date} onChange={set('date')} required />
          </div>
          <div>
            <label className="label">Time *</label>
            <input className="input-field" type="time" value={form.time} onChange={set('time')} required />
          </div>
          <div>
            <label className="label">Duration (minutes) *</label>
            <input className="input-field" type="number" min="15" max="480" value={form.duration}
              onChange={set('duration')} required />
          </div>
          <div>
            <label className="label">Capacity *</label>
            <input className="input-field" type="number" min="1" max="1000" value={form.capacity}
              onChange={set('capacity')} required />
          </div>
        </div>
      </div>

      {/* Optional */}
      <div className="card space-y-5">
        <h2 className="text-lg font-black text-white border-b border-slate-700 pb-3">Additional Details</h2>
        <div>
          <label className="label">Thumbnail URL</label>
          <input className="input-field" type="url" value={form.thumbnailUrl} onChange={set('thumbnailUrl')}
            placeholder="https://..." />
        </div>
        <div>
          <label className="label">Meeting Link</label>
          <input className="input-field" type="url" value={form.meetingLink} onChange={set('meetingLink')}
            placeholder="https://meet.google.com/..." />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input-field" value={form.status} onChange={set('status')}>
            {['UPCOMING','LIVE','COMPLETED','CANCELLED'].map(s => (
              <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-4">
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? (
            <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
          ) : (
            <><Save size={18}/> {submitLabel}</>
          )}
        </button>
        <Link to="/workshops" className="btn-secondary flex items-center gap-2">
          <ArrowLeft size={16}/> Cancel
        </Link>
      </div>
    </form>
  );
};

const CreateWorkshopPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (form) => {
    setLoading(true); setError(''); setSuccess('');
    try {
      const payload = { ...form, duration: parseInt(form.duration), capacity: parseInt(form.capacity) };
      const res = await workshopService.create(payload);
      setSuccess('Workshop created successfully!');
      setTimeout(() => navigate(`/workshops/${res.data.id}`), 1200);
    } catch (err) {
      const msg = err.response?.data;
      if (msg?.data && typeof msg.data === 'object') {
        setError(Object.values(msg.data).join(', '));
      } else {
        setError(msg?.message || 'Failed to create workshop');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link to="/workshops" className="inline-flex items-center gap-2 text-slate-400 hover:text-white font-semibold mb-4 transition-colors">
          <ArrowLeft size={18}/> Back
        </Link>
        <h1 className="section-title flex items-center gap-3"><PlusCircle size={32} className="text-primary-400"/> Create Workshop</h1>
        <p className="section-subtitle">Schedule a new training session</p>
      </div>
      <WorkshopForm onSubmit={handleSubmit} loading={loading} error={error} success={success} submitLabel="Create Workshop" />
    </div>
  );
};

export { WorkshopForm };
export default CreateWorkshopPage;
