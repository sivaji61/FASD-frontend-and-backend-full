import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import WorkshopCard from '../components/WorkshopCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookMarked, BookOpen, ArrowRight } from 'lucide-react';

const MyWorkshopsPage = () => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    workshopService.getMyWorkshops()
      .then(res => setWorkshops(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'all',       label: 'All',       filter: () => true },
    { key: 'upcoming',  label: 'Upcoming',  filter: w => w.status === 'UPCOMING' },
    { key: 'live',      label: 'Live Now',  filter: w => w.status === 'LIVE' },
    { key: 'completed', label: 'Completed', filter: w => w.status === 'COMPLETED' },
  ];

  const filtered = workshops.filter(tabs.find(t => t.key === tab)?.filter || (() => true));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="section-title flex items-center gap-3">
          <BookMarked size={36} className="text-primary-400"/> My Workshops
        </h1>
        <p className="section-subtitle">Your enrolled and completed training sessions</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(t => {
          const count = workshops.filter(t.filter).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all border-2 ${
                tab === t.key
                  ? 'bg-primary-600 text-white border-primary-500 shadow-hard'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'
              }`}
            >
              {t.label} <span className="ml-1 opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingSpinner text="Loading your workshops..." />
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={48} className="mx-auto text-slate-600 mb-4"/>
          <h3 className="text-xl font-bold text-white mb-2">
            {tab === 'all' ? "You haven't registered for any workshops" : `No ${tab} workshops`}
          </h3>
          <p className="text-slate-400 mb-6 font-medium">Browse available workshops and register to get started</p>
          <Link to="/workshops" className="btn-primary inline-flex items-center gap-2">
            Explore Workshops <ArrowRight size={16}/>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(w => <WorkshopCard key={w.id} workshop={w}/>)}
        </div>
      )}
    </div>
  );
};

export default MyWorkshopsPage;
