import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import socket from '../socket.js';
import UserCard from '../components/UserCard.jsx';
import VideoViewer from '../components/VideoViewer.jsx';

export default function RoomDetails() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [streams, setStreams] = useState({}); // socketId -> MediaStream
  const [pendingRequests, setPendingRequests] = useState({}); // socketId -> bool
  const [deniedUsers, setDeniedUsers] = useState(new Set());
  const peerRefs = useRef({}); // socketId -> RTCPeerConnection
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
      socket.emit('admin-join');
    }

    socket.on('admin-state', (state) => {
      const r = state.rooms?.[roomId];
      if (r) {
        setRoom(r);
        setMessages(r.messages || []);
      }
    });

    socket.on('admin-user-joined', ({ roomId: rid, user }) => {
      if (rid !== roomId) return;
      setRoom(p => {
        if (!p) return p;
        const members = [...(p.members || []).filter(m => m.socketId !== user.socketId), user];
        return { ...p, members };
      });
    });

    socket.on('admin-user-left', ({ roomId: rid, socketId }) => {
      if (rid !== roomId) return;
      setRoom(p => {
        if (!p) return p;
        return { ...p, members: p.members.filter(m => m.socketId !== socketId) };
      });
      // Close peer connection if stream was active
      if (peerRefs.current[socketId]) {
        peerRefs.current[socketId].close();
        delete peerRefs.current[socketId];
      }
      setStreams(p => { const n = { ...p }; delete n[socketId]; return n; });
    });

    socket.on('admin-new-message', ({ roomId: rid, message }) => {
      if (rid !== roomId) return;
      setMessages(p => [...p, message].slice(-100));
    });

    socket.on('admin-room-deleted', ({ roomId: rid }) => {
      if (rid !== roomId) return;
      navigate('/dashboard');
    });

    // WebRTC signaling — answer from user
    socket.on('webrtc-answer', async ({ socketId, answer }) => {
      const peer = peerRefs.current[socketId];
      if (!peer) return;
      try {
        await peer.setRemoteDescription(new RTCSessionDescription(answer));
      } catch (e) { console.error('setRemoteDescription error', e); }
    });

    socket.on('ice-candidate', ({ socketId, candidate }) => {
      const peer = peerRefs.current[socketId];
      if (!peer || !candidate) return;
      peer.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
    });

    socket.on('allow-admin-stream', ({ socketId }) => {
      setPendingRequests(p => { const n = { ...p }; delete n[socketId]; return n; });
      startReceivingStream(socketId);
    });

    socket.on('deny-admin-stream', ({ socketId, name }) => {
      setPendingRequests(p => { const n = { ...p }; delete n[socketId]; return n; });
      setDeniedUsers(p => new Set([...p, socketId]));
      alert(`${name} denied the stream request.`);
    });

    socket.emit('admin-join');

    return () => {
      socket.off('admin-state');
      socket.off('admin-user-joined');
      socket.off('admin-user-left');
      socket.off('admin-new-message');
      socket.off('admin-room-deleted');
      socket.off('webrtc-answer');
      socket.off('ice-candidate');
      socket.off('allow-admin-stream');
      socket.off('deny-admin-stream');
      // Close all peer connections
      Object.values(peerRefs.current).forEach(p => p.close());
    };
  }, [roomId, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startReceivingStream = async (socketId) => {
    const peer = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });
    peerRefs.current[socketId] = peer;

    peer.ontrack = (event) => {
      setStreams(p => ({ ...p, [socketId]: event.streams[0] }));
    };

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', { targetSocketId: socketId, candidate: event.candidate, isAdmin: true });
      }
    };

    peer.onconnectionstatechange = () => {
      if (['disconnected', 'failed', 'closed'].includes(peer.connectionState)) {
        setStreams(p => { const n = { ...p }; delete n[socketId]; return n; });
      }
    };

    const offer = await peer.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
    await peer.setLocalDescription(offer);
    socket.emit('webrtc-offer', { targetSocketId: socketId, offer, isAdmin: true });
  };

  const requestStream = (socketId) => {
    setPendingRequests(p => ({ ...p, [socketId]: true }));
    socket.emit('request-admin-stream', { targetSocketId: socketId, roomId });
  };

  const stopStream = (socketId) => {
    if (peerRefs.current[socketId]) {
      peerRefs.current[socketId].close();
      delete peerRefs.current[socketId];
    }
    setStreams(p => { const n = { ...p }; delete n[socketId]; return n; });
  };

  const handleKick = (socketId, name) => {
    if (window.confirm(`Kick ${name}?`)) {
      socket.emit('admin-kick-user', { socketId, roomId });
    }
  };

  const handleBlock = (socketId, name) => {
    if (window.confirm(`Block ${name}? They won't be able to rejoin.`)) {
      socket.emit('admin-block-user', { socketId, roomId });
    }
  };

  const handleEndRoom = () => {
    if (window.confirm(`End room ${roomId} for everyone?`)) {
      socket.emit('admin-end-room', { roomId });
      navigate('/dashboard');
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Clear all messages in this room?')) {
      socket.emit('admin-clear-chat', { roomId });
    }
  };

  if (!room) {
    return (
      <div className="min-h-screen bg-admin-bg flex items-center justify-center">
        <div className="text-admin-muted">Loading room data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-admin-bg flex flex-col">
      {/* Header */}
      <header className="bg-admin-card border-b border-admin-border px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 text-admin-muted hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div>
            <h1 className="font-bold text-white">Room: {roomId}</h1>
            <p className="text-admin-muted text-xs">{room.members?.length || 0} users online</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleClearChat} className="px-3 py-1.5 bg-admin-warning/10 hover:bg-admin-warning/20 text-admin-warning rounded-lg text-sm transition-colors border border-admin-warning/20">
            Clear Chat
          </button>
          <button onClick={handleEndRoom} className="px-3 py-1.5 bg-admin-danger/10 hover:bg-admin-danger/20 text-admin-danger rounded-lg text-sm transition-colors border border-admin-danger/20">
            End Room
          </button>
        </div>
      </header>

      <div className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-0 overflow-auto">
        {/* Users + Streams */}
        <div className="xl:col-span-1 space-y-4">
          <h2 className="text-white font-semibold text-sm uppercase tracking-wider">Users ({room.members?.length || 0})</h2>
          {(room.members || []).length === 0 && (
            <div className="bg-admin-card border border-admin-border rounded-xl p-6 text-center text-admin-muted text-sm">No users</div>
          )}
          {(room.members || []).map(user => (
            <div key={user.socketId}>
              <UserCard
                user={user}
                hasStream={!!streams[user.socketId]}
                isPending={!!pendingRequests[user.socketId]}
                isDenied={deniedUsers.has(user.socketId)}
                onRequestStream={() => requestStream(user.socketId)}
                onStopStream={() => stopStream(user.socketId)}
                onKick={() => handleKick(user.socketId, user.name)}
                onBlock={() => handleBlock(user.socketId, user.name)}
              />
              {streams[user.socketId] && (
                <div className="mt-2">
                  <VideoViewer stream={streams[user.socketId]} userName={user.name} onStop={() => stopStream(user.socketId)} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Chat */}
        <div className="xl:col-span-2 flex flex-col bg-admin-card border border-admin-border rounded-xl overflow-hidden min-h-[500px]">
          <div className="px-4 py-3 border-b border-admin-border shrink-0">
            <h2 className="text-white font-semibold text-sm">Live Chat — {messages.filter(m => m.type !== 'system').length} messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && <p className="text-admin-muted text-center text-sm mt-8">No messages yet</p>}
            {messages.map((msg, i) => {
              if (msg.type === 'system') {
                return <div key={i} className="text-center text-admin-muted text-xs italic py-1">{msg.text}</div>;
              }
              return (
                <div key={msg.id || i} className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-admin-accent-light text-xs font-semibold">{msg.name}</span>
                    {msg.isCreator && <span className="text-xs text-yellow-400">👑</span>}
                    <span className="text-admin-muted text-xs">{msg.timestamp ? format(msg.timestamp, 'HH:mm:ss') : ''}</span>
                  </div>
                  <div className="bg-admin-bg rounded-lg px-3 py-2 text-sm text-admin-text max-w-xl">
                    {msg.text && <p>{msg.text}</p>}
                    {msg.image && <img src={msg.image} alt="sent" className="max-w-xs rounded-lg mt-1 opacity-90"/>}
                    {msg.audio && <p className="text-admin-muted italic">🎤 Voice message</p>}
                    {msg.isSecret && <p className="text-admin-warning italic text-xs">🤫 Secret message</p>}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
