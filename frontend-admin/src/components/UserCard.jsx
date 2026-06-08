import React from 'react';

function DeviceBadge({ label, value }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.6rem] bg-admin-bg border border-admin-border text-admin-muted font-mono">
      {label}: {value}
    </span>
  );
}

export default function UserCard({ user, hasStream, isPending, isDenied, onRequestStream, onStopStream, onKick, onBlock }) {
  const di = user.deviceInfo;

  return (
    <div className="bg-admin-card border border-admin-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-admin-accent/20 flex items-center justify-center text-base">
            {user.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{user.name}</p>
            <p className="text-admin-muted text-xs font-mono">{user.socketId?.slice(0, 12)}...</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-admin-success animate-pulse"/>
          <span className="text-admin-success text-xs">Online</span>
        </div>
      </div>

      {di && (
        <div className="mb-3 flex flex-wrap gap-1">
          <DeviceBadge label="OS" value={di.platform} />
          <DeviceBadge label="Lang" value={di.language} />
          <DeviceBadge label="Screen" value={di.screen} />
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {hasStream ? (
          <button onClick={onStopStream} className="flex-1 py-1.5 text-xs bg-admin-danger/10 hover:bg-admin-danger/20 text-admin-danger border border-admin-danger/20 rounded-lg transition-colors">
            ⏹ Stop Stream
          </button>
        ) : isPending ? (
          <button disabled className="flex-1 py-1.5 text-xs bg-admin-warning/10 text-admin-warning border border-admin-warning/20 rounded-lg opacity-70 cursor-wait">
            ⏳ Waiting for permission...
          </button>
        ) : isDenied ? (
          <button disabled className="flex-1 py-1.5 text-xs bg-admin-danger/10 text-admin-danger border border-admin-danger/20 rounded-lg opacity-60 cursor-not-allowed">
            🚫 Access Denied
          </button>
        ) : (
          <button onClick={onRequestStream} className="flex-1 py-1.5 text-xs bg-admin-accent/10 hover:bg-admin-accent/20 text-admin-accent-light border border-admin-accent/20 rounded-lg transition-colors">
            📷 Request Stream
          </button>
        )}
        <button onClick={onKick} className="px-3 py-1.5 text-xs bg-admin-danger/10 hover:bg-admin-danger/20 text-admin-danger border border-admin-danger/20 rounded-lg transition-colors">
          Kick
        </button>
        <button onClick={onBlock} className="px-3 py-1.5 text-xs bg-admin-warning/10 hover:bg-admin-warning/20 text-admin-warning border border-admin-warning/20 rounded-lg transition-colors">
          Block
        </button>
      </div>
    </div>
  );
}
