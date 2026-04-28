import React, { useEffect, useState } from 'react';
import { useWorkshops } from '../context/WorkshopContext';
import { useAuth } from '../context/AuthContext';
import WorkshopCard from '../components/WorkshopCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, Filter, BookOpen, RefreshCw } from 'lucide-react';

const STATUSES = ['ALL', 'UPCOMING', 'LIVE', 'COMPLETED', 'CANCELLED'];

const WorkshopsPage = () => {
  const { workshops, loading, error, fetchWorkshops, deleteWorkshop } = useWorkshops();
  useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (status !== 'ALL') params.status = status;
    fetchWorkshops(params);
  }, [debouncedSearch, status, fetchWorkshops]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workshop permanently?')) return;
    await deleteWorkshop(id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title flex items-center gap-3">
          <BookOpen size={36} className="text-primary-400" /> Workshops
        </h1>
        <p className="section-subtitle">Discover and register for upcoming training sessions</p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, instructor, or description..."
            className="input-field pl-12"
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="workshop-search"
          />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            className="input-field pl-9 pr-10 min-w-[160px]"
            value={status}
            onChange={e => setStatus(e.target.value)}
            id="workshop-filter"
          >
            {STATUSES.map(s => (
              <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.charAt(0) + s.slice(1).toLowerCase()}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => { setSearch(''); setStatus('ALL'); }}
          className="btn-secondary flex items-center gap-2 whitespace-nowrap"
        >
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner text="Loading workshops..." />
      ) : error ? (
        <div className="card text-center py-12">
          <p className="text-red-400 font-bold text-lg">{error}</p>
          <button onClick={() => fetchWorkshops()} className="btn-primary mt-4 inline-flex">Retry</button>
        </div>
      ) : workshops.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No workshops found</h3>
          <p className="text-slate-400 font-medium">
            {search || status !== 'ALL' ? 'Try adjusting your search or filters' : 'No workshops have been created yet'}
          </p>
        </div>
      ) : (
        <>
          <p className="text-slate-400 font-medium mb-4">{workshops.length} workshop{workshops.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workshops.map(w => (
              <WorkshopCard key={w.id} workshop={w} onDelete={handleDelete} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default WorkshopsPage;
