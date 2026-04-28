import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { workshopService } from '../services/workshopService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Radio, Users, MessageSquare, Send, Mic, MicOff,
  Video, VideoOff, PhoneOff, Maximize, ArrowLeft, Clock, BookOpen
} from 'lucide-react';

const LiveSessionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, user: 'Instructor', text: 'Welcome everyone! We will start shortly.', time: new Date(Date.now() - 60000) },
    { id: 2, user: 'System',     text: 'Session is now live. Enjoy the workshop!', time: new Date() },
  ]);
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    workshopService.getById(id)
      .then(res => {
        const w = res.data;
        if (!w.isUserRegistered) { navigate(`/workshops/${id}`); return; }
        setWorkshop(w);
      })
      .catch(() => navigate('/workshops'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // Timer
  useEffect(() => {
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatElapsed = (s) => {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessages(prev => [...prev, {
      id: Date.now(), user: user?.fullName || 'You', text: message.trim(), time: new Date(),
    }]);
    setMessage('');
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link to={`/workshops/${id}`} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all">
            <ArrowLeft size={20}/>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="badge-live"><Radio size={10}/> Live</span>
              <span className="text-slate-400 font-mono text-sm">{formatElapsed(elapsed)}</span>
            </div>
            <h1 className="text-lg font-black text-white">{workshop?.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Users size={16}/> {workshop?.registeredCount} participants
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video/Main area */}
        <div className="lg:col-span-2 space-y-4">
          {/* Video placeholder */}
          <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl overflow-hidden aspect-video flex flex-col items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-900/40 to-slate-900"/>
            <div className="relative text-center">
              <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-hard">
                <Radio size={36} className="text-white animate-pulse"/>
              </div>
              <p className="text-white font-black text-xl mb-1">Live Session in Progress</p>
              <p className="text-slate-400 font-medium">{workshop?.instructor} is presenting</p>
              {workshop?.meetingLink && (
                <a href={workshop.meetingLink} target="_blank" rel="noopener noreferrer"
                  className="btn-accent mt-4 inline-flex items-center gap-2">
                  <Maximize size={16}/> Join on Platform
                </a>
              )}
            </div>
            {/* Elapsed badge */}
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Clock size={14} className="text-green-400"/>
              <span className="text-white font-mono font-bold text-sm">{formatElapsed(elapsed)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 bg-slate-900 border-2 border-slate-700 rounded-2xl p-4">
            <button onClick={() => setMicOn(!micOn)}
              className={`p-3 rounded-xl border-2 transition-all ${micOn ? 'bg-primary-600 border-primary-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-500'}`}>
              {micOn ? <Mic size={20}/> : <MicOff size={20}/>}
            </button>
            <button onClick={() => setCamOn(!camOn)}
              className={`p-3 rounded-xl border-2 transition-all ${camOn ? 'bg-primary-600 border-primary-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-500'}`}>
              {camOn ? <Video size={20}/> : <VideoOff size={20}/>}
            </button>
            <button onClick={() => navigate(`/workshops/${id}`)}
              className="p-3 rounded-xl border-2 bg-red-600 border-red-500 text-white hover:bg-red-500 transition-all">
              <PhoneOff size={20}/>
            </button>
          </div>

          {/* Session info */}
          <div className="card">
            <h3 className="font-bold text-white mb-2 flex items-center gap-2"><BookOpen size={16}/> Session Info</h3>
            <p className="text-slate-400 text-sm">{workshop?.description}</p>
            <div className="flex gap-4 mt-3 text-sm">
              <span className="text-slate-400">Duration: <strong className="text-white">{workshop?.duration} min</strong></span>
              <span className="text-slate-400">Instructor: <strong className="text-white">{workshop?.instructor}</strong></span>
            </div>
          </div>
        </div>

        {/* Chat */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl flex flex-col h-[600px]">
          <div className="px-5 py-4 border-b-2 border-slate-700">
            <h3 className="font-black text-white flex items-center gap-2">
              <MessageSquare size={18} className="text-primary-400"/> Live Chat
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
            {messages.map(msg => (
              <div key={msg.id} className={`${msg.user === 'System' ? 'text-center' : ''}`}>
                {msg.user === 'System' ? (
                  <span className="text-xs text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{msg.text}</span>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 bg-primary-700 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                        {msg.user.charAt(0)}
                      </div>
                      <span className="text-primary-400 font-bold text-xs">{msg.user}</span>
                      <span className="text-slate-600 text-xs">{msg.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-300 text-sm ml-8 leading-relaxed">{msg.text}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="p-4 border-t-2 border-slate-700">
            <form onSubmit={sendMessage} className="flex gap-2">
              <input type="text" className="input-field flex-1 py-2.5 text-sm"
                placeholder="Type a message..." value={message} onChange={e => setMessage(e.target.value)} />
              <button type="submit" className="btn-primary p-2.5 aspect-square flex items-center justify-center">
                <Send size={16}/>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveSessionPage;
