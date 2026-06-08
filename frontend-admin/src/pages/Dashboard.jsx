import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../socket.js';
import RoomCard from '../components/RoomCard.jsx';

export default function Dashboard() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState({});
  const [events, setEvents] = useState([]);
  const [msgCount, setMsgCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const eventsEndRef = useRef(null);

  const addEvent = (type, text) => {
    const ev = { id: Date.now() + Math.random(), type, text, time: new Date().toLocaleTimeString() };
    setEvents(p => [ev, ...p].slice(0, 100));
  };

  useEffect(() => {
    socket.connect();
    socket.emit('admin-join');

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('admin-state', (state) => {
      setRooms(state.rooms || {});
      addEvent('info', 'Connected to server — received current state');
    });

    socket.on('admin-room-created', ({ roomId }) => {
      setRooms(p => ({ ...p, [roomId]: { roomId, members: [], messages: [], createdAt: Date.now() } }));
      addEvent('room', `Room created: ${roomId}`);
    });

    socket.on('admin-room-deleted', ({ roomId }) => {
      setRooms(p => { const n = { ...p }; delete n[roomId]; return n; });
      addEvent('room', `Room deleted: ${roomId}`);
    });

    socket.on('admin-user-joined', ({ roomId, user }) => {
      setRooms(p => {
        const r = p[roomId] || { roomId, members: [], messages: [], createdAt: Date.now() };
        const members = [...(r.members || []).filter(m => m.socketId !== user.socketId), user];
        return { ...p, [roomId]: { ...r, members } };
      });
      addEvent('join', `${user.name} joined ${roomId}`);
    });

    socket.on('admin-user-left', ({ roomId, socketId, name }) => {
      setRooms(p => {
        const r = p[roomId];
        if (!r) return p;
        return { ...p, [roomId]: { ...r, members: r.members.filter(m => m.socketId !== socketId) } };
      });
      addEvent('leave', `${name} left ${roomId}`);
    });

    socket.on('admin-new-message', ({ roomId, message }) => {
      setRooms(p => {
        const r = p[roomId];
        if (!r) return p;
        const messages = [...(r.messages || []), message].slice(-50);
        return { ...p, [roomId]: { ...r, messages } };
      });
      setMsgCount(c => c + 1);
      if (message.type !== 'system') addEvent('msg', `[${roomId}] ${message.name}: ${message.text || (message.image ? '[Image]' : message.audio ? '[Voice]' : '')}`);
    });

    socket.on('admin-typing', ({ roomId, name, isTyping }) => {
      if (isTyping) addEvent('typing', `${name} is typing in ${roomId}...`);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('admin-state');
      socket.off('admin-room-created');
      socket.off('admin-room-deleted');
      socket.off('admin-user-joined');
      socket.off('admin-user-left');
      socket.off('admin-new-message');
      socket.off('admin-typing');
      socket.disconnect();
    };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_authed');
    socket.disconnect();
    navigate('/login');
  };

  const totalUsers = Object.values(rooms).reduce((s, r) => s + (r.members?.length || 0), 0);
  const roomList = Object.values(rooms);

  const eventColor = (type) => ({
    join: 'text-admin-success', leave: 'text-admin-danger', msg: 'text-admin-accent-light',
    typing: 'text-admin-warning', room: 'text-purple-400', info: 'text-admin-muted',
  }[type] || 'text-admin-muted');

  const eventIcon = (type) => ({
    join: '→', leave: '←', msg: '💬', typing: '✏️', room: '🏠', info: 'ℹ️',
  }[type] || '•');

  return (
    <div className="min-h-screen bg-admin-bg flex flex-col">
      {/* Top bar */}
      <header className="bg-admin-card border-b border-admin-border px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">👮</span>
          <div>
            <h1 className="font-bold text-white text-lg leading-tight">Love Chat Admin</h1>
            <p className="text-admin-muted text-xs">Live Monitoring Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-admin-success' : 'bg-admin-danger'} animate-pulse`}/>
            <span className="text-xs text-admin-muted">{connected ? 'Live' : 'Disconnected'}</span>
          </div>
          <button onClick={handleLogout} className="px-4 py-1.5 bg-admin-bg border border-admin-border hover:border-admin-danger text-admin-muted hover:text-admin-danger rounded-lg text-sm transition-colors">
            Logout
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="px-6 py-4 grid grid-cols-3 gap-4 shrink-0">
        {[
          { label: 'Active Rooms', value: roomList.length, color: 'text-admin-accent-light', icon: '🏠' },
          { label: 'Online Users', value: totalUsers, color: 'text-admin-success', icon: '👥' },
          { label: 'Messages Today', value: msgCount, color: 'text-admin-warning', icon: '💬' },
        ].map(s => (
          <div key={s.label} className="bg-admin-card border border-admin-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1">
              <span>{s.icon}</span>
              <span className="text-admin-muted text-xs font-medium uppercase tracking-wider">{s.label}</span>
            </div>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 px-6 pb-6 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* Rooms */}
        <div className="lg:col-span-2 flex flex-col gap-4 min-h-0">
          <h2 className="text-white font-semibold text-sm uppercase tracking-wider">Active Rooms</h2>
          {roomList.length === 0 ? (
            <div className="bg-admin-card border border-admin-border rounded-xl p-8 text-center text-admin-muted">
              No active rooms
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto">
              {roomList.map(room => (
                <RoomCard key={room.roomId} room={room} onClick={() => navigate(`/room/${room.roomId}`)} />
              ))}
            </div>
          )}
        </div>

        {/* Event feed */}
        <div className="flex flex-col min-h-0 bg-admin-card border border-admin-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-admin-border shrink-0">
            <h2 className="text-white font-semibold text-sm">Live Event Feed</h2>
            <p className="text-admin-muted text-xs">{events.length} events</p>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono">
            {events.length === 0 && <p className="text-admin-muted text-xs text-center mt-4">Waiting for events...</p>}
            {events.map(ev => (
              <div key={ev.id} className="flex gap-2 items-start text-xs">
                <span className="text-admin-muted shrink-0">{ev.time}</span>
                <span className="shrink-0">{eventIcon(ev.type)}</span>
                <span className={`${eventColor(ev.type)} break-all`}>{ev.text}</span>
              </div>
            ))}
            <div ref={eventsEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
