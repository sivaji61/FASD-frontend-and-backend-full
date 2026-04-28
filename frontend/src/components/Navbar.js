import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, LayoutDashboard, Users, PlusCircle,
  LogOut, Menu, X, BookMarked, Zap, ChevronDown, Settings
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinks = [
    { to: '/workshops', icon: <BookOpen size={18} />, label: 'Workshops' },
    ...(user ? [{ to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' }] : []),
    ...(user && !isAdmin() ? [{ to: '/my-workshops', icon: <BookMarked size={18} />, label: 'My Workshops' }] : []),
    ...(isAdmin() ? [
      { to: '/admin/workshops', icon: <Settings size={18} />, label: 'Manage Workshops' },
      { to: '/workshops/create', icon: <PlusCircle size={18} />, label: 'Create Workshop' },
      { to: '/users', icon: <Users size={18} />, label: 'Users' },
    ] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-glass border-b-2 border-primary-800/50 shadow-hard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow-hard group-hover:scale-110 transition-transform">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-xl font-black text-white tracking-tight">
              Workshop<span className="text-gradient">Hub</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={isActive(link.to) && link.to !== '/workshops' 
                  ? 'nav-link-active' 
                  : link.to === '/workshops' && (location.pathname === '/workshops' || location.pathname.match(/^\/workshops\/\d+$/))
                  ? 'nav-link-active'
                  : 'nav-link'}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 bg-slate-800 border-2 border-slate-600 rounded-xl px-4 py-2 hover:border-primary-500 transition-all"
                >
                  <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-xs font-black">
                    {user.fullName?.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-semibold text-sm text-white max-w-[120px] truncate">{user.fullName}</span>
                  <ChevronDown size={14} className={`text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-slate-900 border-2 border-slate-700 rounded-xl shadow-card-hover overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-700">
                      <p className="text-white font-bold truncate">{user.fullName}</p>
                      <p className="text-slate-400 text-sm truncate">{user.email}</p>
                      <span className={`text-xs font-bold uppercase mt-1 inline-block ${isAdmin() ? 'text-accent-400' : 'text-primary-400'}`}>
                        {isAdmin() ? '⚡ Admin' : '👤 User'}
                      </span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 text-red-400 hover:bg-red-500/10 font-semibold transition-colors"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary py-2 px-4 text-sm">Sign In</Link>
                <Link to="/signup" className="btn-primary py-2 px-4 text-sm">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-slate-900 border-t-2 border-slate-700 p-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={isActive(link.to) ? 'nav-link-active w-full' : 'nav-link w-full'}
              onClick={() => setMobileOpen(false)}
            >
              {link.icon} {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-700 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-2 py-2 text-slate-400 text-sm font-medium">Signed in as <strong className="text-white">{user.fullName}</strong></div>
                <button onClick={handleLogout} className="btn-danger w-full flex items-center justify-center gap-2">
                  <LogOut size={16} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-center" onClick={() => setMobileOpen(false)}>Sign In</Link>
                <Link to="/signup" className="btn-primary text-center" onClick={() => setMobileOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
