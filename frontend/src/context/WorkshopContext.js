import React, { createContext, useContext, useState, useCallback } from 'react';
import { workshopService } from '../services/workshopService';

const WorkshopContext = createContext(null);

export const useWorkshops = () => {
  const ctx = useContext(WorkshopContext);
  if (!ctx) throw new Error('useWorkshops must be used within WorkshopProvider');
  return ctx;
};

export const WorkshopProvider = ({ children }) => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWorkshops = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await workshopService.getAll(params);
      setWorkshops(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load workshops');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteWorkshop = async (id) => {
    await workshopService.delete(id);
    setWorkshops(prev => prev.filter(w => w.id !== id));
  };

  return (
    <WorkshopContext.Provider value={{ workshops, loading, error, fetchWorkshops, deleteWorkshop }}>
      {children}
    </WorkshopContext.Provider>
  );
};
