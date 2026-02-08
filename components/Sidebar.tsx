import React from 'react';
import { ChatSession } from '../types';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onNewChat: () => void;
  history: ChatSession[];
  onHistorySelect: (sessionId: string) => void;
  onDeleteHistory: (sessionId: string) => void;
  onUpgrade: () => void;
  onSettings: () => void;
  onHelp: () => void;
  onActivity: () => void;
  onLogout: () => void;
  userEmail?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  toggleSidebar, 
  onNewChat, 
  history,
  onHistorySelect,
  onDeleteHistory,
  onUpgrade,
  onSettings,
  onHelp,
  onActivity,
  onLogout,
  userEmail
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={toggleSidebar}
      />

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 w-[280px] bg-[#1e1f20] md:bg-[#131314]
        transform transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] z-50 flex flex-col
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
        md:translate-x-0 md:static md:shadow-none
        border-r border-[#444746]/0 md:border-[#444746]/30
      `}>
        <div className="flex flex-col h-full py-4 px-3">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6 px-2">
            <button 
                onClick={toggleSidebar} 
                className="p-2 -ml-2 rounded-full hover:bg-[#2c2c2c] text-[#e3e3e3] md:hidden transition-colors"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            {/* Mobile Title */}
            <span className="md:hidden font-medium text-[#e3e3e3]">Nova</span>
          </div>

          {/* New Chat Button (Prominent) */}
          <div className="mb-6">
              <button 
                onClick={() => { onNewChat(); if (window.innerWidth < 768) toggleSidebar(); }}
                className="flex items-center space-x-3 bg-[#1e1f20] hover:bg-[#2c2c2c] text-[#e3e3e3] rounded-full px-4 py-3 w-fit md:w-full transition-all duration-200 border border-transparent hover:border-[#444746]/50 shadow-sm hover:shadow-md group"
              >
                <div className="bg-[#2c2c2c] group-hover:bg-[#3c3c3c] p-1 rounded-full transition-colors">
                    <svg className="w-5 h-5 text-[#c4c7c5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </div>
                <span className="text-sm font-medium tracking-wide">New chat</span>
              </button>
          </div>

          {/* Real History Section */}
          <div className="flex-1 overflow-y-auto px-2 -mx-2">
            <h3 className="text-xs font-medium text-[#e3e3e3] mb-3 px-3">Recent Activity</h3>
            {history.length === 0 ? (
                 <div className="px-3 text-sm text-[#5e5e5e] italic">No history yet.</div>
            ) : (
                <div className="space-y-1">
                {history.map((session) => (
                    <div key={session.id} className="group relative flex items-center">
                        <button 
                            onClick={() => { onHistorySelect(session.id); if (window.innerWidth < 768) toggleSidebar(); }}
                            className="w-full text-left px-3 py-2 text-sm text-[#c4c7c5] hover:text-[#e3e3e3] hover:bg-[#2c2c2c] rounded-full truncate transition-all flex items-center pr-8"
                        >
                        <svg className="w-4 h-4 mr-3 opacity-0 group-hover:opacity-100 transition-opacity absolute left-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                        <span className="truncate group-hover:translate-x-5 transition-transform duration-200">{session.title}</span>
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onDeleteHistory(session.id); }}
                            className="absolute right-2 opacity-0 group-hover:opacity-100 text-[#5e5e5e] hover:text-red-400 p-1 rounded transition-all"
                            title="Delete chat"
                        >
                             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                ))}
                </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="mt-auto pt-4 space-y-2">
             <button onClick={onUpgrade} className="flex items-center space-x-3 px-3 py-2 w-full hover:bg-[#2c2c2c] rounded-xl text-[#e3e3e3] transition-colors group">
               <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold bg-gradient-to-br from-[#4285f4] to-[#d96570] group-hover:animate-pulse">
                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L15.09 9.26L22 12L15.09 14.74L12 22L8.91 14.74L2 12L8.91 9.26L12 2Z" fill="currentColor"/>
                 </svg>
               </div>
               <div className="flex flex-col items-start">
                   <span className="text-sm font-medium">Nova Advanced</span>
                   <span className="text-[10px] text-[#c4c7c5]">Upgrade</span>
               </div>
             </button>
             
             <div className="flex items-center justify-between px-3 py-2 text-xs text-[#c4c7c5]">
                 <button onClick={onSettings} className="hover:text-white transition-colors flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-900/50 text-blue-300 flex items-center justify-center border border-blue-500/30">
                        {userEmail ? userEmail[0].toUpperCase() : 'U'}
                    </div>
                    <span className="truncate max-w-[100px]">{userEmail || 'Settings'}</span>
                 </button>
                 <button onClick={onLogout} className="hover:text-white text-[#8e918f] hover:bg-[#2c2c2c] px-2 py-1 rounded">
                     Log out
                 </button>
             </div>
             
             <div className="flex gap-3 px-4 pb-2 text-[10px] text-[#5e5e5e] font-medium">
                <button onClick={onHelp} className="hover:underline cursor-pointer hover:text-[#e3e3e3] transition-colors">Help</button>
                <span>•</span>
                <button onClick={onActivity} className="hover:underline cursor-pointer hover:text-[#e3e3e3] transition-colors">Activity</button>
             </div>
          </div>
        </div>
      </div>
    </>
  );
};