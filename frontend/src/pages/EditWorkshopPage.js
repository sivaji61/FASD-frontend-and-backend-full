import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import { WorkshopForm } from './CreateWorkshopPage';
import LoadingSpinner from '../components/LoadingSpinner';
import { Edit2, ArrowLeft } from 'lucide-react';

const EditWorkshopPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    workshopService.getById(id)
      .then(res => setWorkshop(res.data))
      .catch(() => setError('Failed to load workshop'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (form) => {
    setSaving(true); setError(''); setSuccess('');
    try {
      const payload = { ...form, duration: parseInt(form.duration), capacity: parseInt(form.capacity) };
      await workshopService.update(id, payload);
      setSuccess('Workshop updated!');
      setTimeout(() => navigate(`/workshops/${id}`), 1200);
    } catch (err) {
      const msg = err.response?.data;
      if (msg?.data && typeof msg.data === 'object') {
        setError(Object.values(msg.data).join(', '));
      } else {
        setError(msg?.message || 'Update failed');
      }
    } finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const initial = workshop ? {
    title: workshop.title || '',
    description: workshop.description || '',
    instructor: workshop.instructor || '',
    date: workshop.date || '',
    time: workshop.time || '',
    duration: workshop.duration || 60,
    capacity: workshop.capacity || 30,
    thumbnailUrl: workshop.thumbnailUrl || '',
    meetingLink: workshop.meetingLink || '',
    status: workshop.status || 'UPCOMING',
  } : {};

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link to={`/workshops/${id}`} className="inline-flex items-center gap-2 text-slate-400 hover:text-white font-semibold mb-4 transition-colors">
          <ArrowLeft size={18}/> Back to Workshop
        </Link>
        <h1 className="section-title flex items-center gap-3"><Edit2 size={32} className="text-primary-400"/> Edit Workshop</h1>
        <p className="section-subtitle">Update workshop details</p>
      </div>
      <WorkshopForm
        initial={initial}
        onSubmit={handleSubmit}
        loading={saving}
        error={error}
        success={success}
        submitLabel="Save Changes"
      />
    </div>
  );
};

export default EditWorkshopPage;
