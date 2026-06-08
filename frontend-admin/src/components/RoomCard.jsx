import React from 'react';
import { formatDistanceToNow } from 'date-fns';

export default function RoomCard({ room, onClick }) {
  const age = room.createdAt ? formatDistanceToNow(room.createdAt, { addSuffix: true }) : 'unknown';
  const msgCount = (room.messages || []).filter(m => m.type !== 'system').length;

  return (
    <div
      onClick={onClick}
      className="bg-admin-card border border-admin-border hover:border-admin-accent rounded-xl p-4 cursor-pointer transition-colors group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-admin-accent/20 flex items-center justify-center text-lg">🏠</div>
          <div>
            <p className="text-white font-semibold text-sm group-hover:text-admin-accent-light transition-colors">{room.roomId}</p>
            <p className="text-admin-muted text-xs">Created {age}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-admin-muted">
          <div className="text-center">
            <p className="text-admin-success font-bold text-lg">{room.members?.length || 0}</p>
            <p>users</p>
          </div>
          <div className="text-center">
            <p className="text-admin-accent-light font-bold text-lg">{msgCount}</p>
            <p>messages</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-admin-muted group-hover:text-white transition-colors"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>
    </div>
  );
}
