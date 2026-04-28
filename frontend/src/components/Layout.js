import React from 'react';
import Navbar from './Navbar';
import { Zap } from 'lucide-react';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t-2 border-slate-800 bg-slate-900 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-black text-white">Workshop<span className="text-gradient">Hub</span></span>
          </div>
          <p className="text-slate-500 text-sm font-medium">
            © {new Date().getFullYear()} WorkshopHub. Built for learning, built to last.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
