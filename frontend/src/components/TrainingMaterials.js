import React, { useState } from 'react';
import { workshopService } from '../services/workshopService';
import { PlusCircle, Trash2, Link as LinkIcon, FileText, Video, ExternalLink } from 'lucide-react';
import ErrorAlert from './ErrorAlert';
import SuccessAlert from './SuccessAlert';

const materialTypeIcons = {
  PDF: <FileText size={16} className="text-red-400" />,
  VIDEO: <Video size={16} className="text-blue-400" />,
  LINK: <LinkIcon size={16} className="text-green-400" />,
  SLIDE: <FileText size={16} className="text-yellow-400" />,
};

const TrainingMaterials = ({ workshopId, materials: initialMaterials, isAdmin, canAccess }) => {
  const [materials, setMaterials] = useState(initialMaterials || []);
  const [form, setForm] = useState({ title: '', description: '', url: '', type: 'PDF' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title || !form.url) { setError('Title and URL are required'); return; }
    setLoading(true); setError('');
    try {
      const res = await workshopService.addMaterial(workshopId, form);
      setMaterials(prev => [...prev, res.data]);
      setForm({ title: '', description: '', url: '', type: 'PDF' });
      setShowForm(false);
      setSuccess('Material added!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add material');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this material?')) return;
    try {
      await workshopService.deleteMaterial(id);
      setMaterials(prev => prev.filter(m => m.id !== id));
    } catch { setError('Failed to delete material'); }
  };

  if (!canAccess && !isAdmin && materials.length === 0) {
    return (
      <div className="card text-center py-10">
        <FileText size={40} className="mx-auto text-slate-600 mb-3" />
        <p className="text-slate-400 font-medium">Materials unlock after workshop completion</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} onDismiss={() => setError('')} />
      <SuccessAlert message={success} onDismiss={() => setSuccess('')} />
      {materials.length === 0 ? (
        <div className="card text-center py-8">
          <FileText size={36} className="mx-auto text-slate-600 mb-2" />
          <p className="text-slate-400 font-medium">No materials added yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {materials.map((mat) => (
            <div key={mat.id} className="flex items-center gap-4 bg-slate-800 border-2 border-slate-700 rounded-xl p-4 hover:border-primary-500/40 transition-all">
              <div className="flex-shrink-0">{materialTypeIcons[mat.type]}</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white truncate">{mat.title}</p>
                {mat.description && <p className="text-slate-400 text-sm mt-0.5 truncate">{mat.description}</p>}
                <span className="text-xs text-slate-500 uppercase font-bold">{mat.type}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a href={mat.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary-400 hover:text-primary-300 font-semibold text-sm">
                  Open <ExternalLink size={14} />
                </a>
                {isAdmin && (
                  <button onClick={() => handleDelete(mat.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {isAdmin && (
        !showForm ? (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 text-primary-400 hover:text-primary-300 font-semibold">
            <PlusCircle size={18} /> Add Material
          </button>
        ) : (
          <form onSubmit={handleAdd} className="card space-y-4">
            <h4 className="font-bold text-white">Add Training Material</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Title *</label>
                <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Material title" />
              </div>
              <div>
                <label className="label">Type *</label>
                <select className="input-field" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  {['PDF','VIDEO','LINK','SLIDE'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">URL *</label>
              <input className="input-field" value={form.url} onChange={e => setForm({...form, url: e.target.value})} placeholder="https://..." type="url" />
            </div>
            <div>
              <label className="label">Description</label>
              <input className="input-field" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Optional" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary py-2">{loading ? 'Adding...' : 'Add Material'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary py-2">Cancel</button>
            </div>
          </form>
        )
      )}
    </div>
  );
};

export default TrainingMaterials;
