import React, { useEffect, useRef, useState } from 'react';

export default function VideoViewer({ stream, userName, onStop }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="bg-black rounded-xl overflow-hidden border border-admin-accent/30">
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className="w-full aspect-video object-cover"
        />
        <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-admin-danger animate-pulse"/>
          {userName} — LIVE
        </div>
      </div>
      <div className="flex items-center justify-between px-3 py-2 bg-admin-card">
        <span className="text-admin-muted text-xs">Live stream from {userName}</span>
        <div className="flex gap-2">
          <button
            onClick={() => setMuted(p => !p)}
            className={`px-3 py-1 text-xs rounded-lg border transition-colors ${muted ? 'bg-admin-warning/10 text-admin-warning border-admin-warning/20' : 'bg-admin-bg text-admin-muted border-admin-border hover:text-white'}`}
          >
            {muted ? '🔇 Unmute' : '🔊 Mute'}
          </button>
          <button onClick={onStop} className="px-3 py-1 text-xs bg-admin-danger/10 hover:bg-admin-danger/20 text-admin-danger border border-admin-danger/20 rounded-lg transition-colors">
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}
