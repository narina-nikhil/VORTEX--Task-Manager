import React from 'react';
import { Users, Wifi } from 'lucide-react';

interface ActiveUser {
  userId: string;
  name: string;
}

interface PresenceIndicatorProps {
  activeUsers: ActiveUser[];
  currentUserId?: string;
}

export default function PresenceIndicator({ activeUsers, currentUserId }: PresenceIndicatorProps) {
  return (
    <div id="presence_panel" className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
            <Users className="w-4 h-4" />
          </div>
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
          </span>
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-900 flex items-center">
            <span>Real-time Sync Active</span>
            <span className="ml-1.5 px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-600 text-[9px] rounded font-semibold">
              Live
            </span>
          </h4>
          <p className="text-[10px] text-slate-500 font-medium">Instant updates over WebSockets</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-500 mr-1 hidden sm:inline">Active Sessions:</span>
        {activeUsers.length === 0 ? (
          <span className="text-[10px] text-slate-400 italic font-medium">No other users online</span>
        ) : (
          <div className="flex -space-x-1.5 overflow-hidden">
            {activeUsers.map((user) => {
              const initials = user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .substring(0, 2);
              
              const isSelf = user.userId === currentUserId;

              return (
                <div
                  key={user.userId}
                  title={`${user.name} ${isSelf ? '(You)' : ''}`}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold border cursor-help transition-transform hover:-translate-y-0.5 ${
                    isSelf
                      ? 'bg-indigo-600 border-white text-white shadow-xs'
                      : 'bg-indigo-50 border-indigo-100 text-indigo-700'
                  }`}
                >
                  {initials}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
