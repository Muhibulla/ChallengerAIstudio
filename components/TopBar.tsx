
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { Zap, Trophy, Bell, Activity } from 'lucide-react';

interface TopBarProps {
  user: User;
  unreadNotifications: number;
  onProfileClick: () => void;
  onNotificationClick: () => void;
  onLogoClick: () => void;
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  isVisible?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  user, 
  unreadNotifications, 
  onProfileClick, 
  onNotificationClick,
  onLogoClick,
  isVisible = true
}) => {
  const [xp, setXp] = useState(user.stats?.xp || 2450);
  const [isStatsExpanded, setIsStatsExpanded] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  
  // Simulate real-time XP gain
  useEffect(() => {
    const interval = setInterval(() => {
      const gain = Math.floor(Math.random() * 5) + 1; 
      setXp(prev => prev + gain);
    }, 15000); 
    return () => clearInterval(interval);
  }, []);

  // Auto-close after 3 seconds
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isStatsExpanded) {
        timer = setTimeout(() => {
            setIsStatsExpanded(false);
        }, 3000);
    }
    return () => clearTimeout(timer);
  }, [isStatsExpanded]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        if (statsRef.current && !statsRef.current.contains(event.target as Node)) {
            setIsStatsExpanded(false);
        }
    };

    if (isStatsExpanded) {
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isStatsExpanded]);

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-in-out ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      {/* Background with Theme Colors */}
      <div className="absolute inset-0 bg-dark-bg/95 backdrop-blur-xl border-b border-white/5 shadow-2xl"></div>
      
      <div className="relative z-10 flex flex-col px-4 py-3 max-w-4xl mx-auto">
        
        {/* Header Content */}
        <div className="relative flex justify-between items-center h-12">
          
          {/* Left: Avatar */}
          <div className="flex items-center gap-3 z-20">
              {/* Profile Avatar */}
              <div 
                onClick={onProfileClick}
                className="relative w-9 h-9 cursor-pointer group"
              >
                  <div className="absolute inset-0 bg-brand-coral blur-md opacity-20 group-hover:opacity-40 transition-opacity rounded-full"></div>
                  <img 
                      src={user.avatar} 
                      alt="User" 
                      className="w-full h-full rounded-full border border-white/10 group-hover:border-brand-coral transition-colors object-cover relative z-10" 
                  />
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-brand-green rounded-full border-2 border-dark-bg z-20"></div>
              </div>
          </div>

          {/* Center: Logo (Absolute Position) */}
          <div 
              onClick={onLogoClick}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col justify-center items-center z-10"
            >
              <div className="flex items-center gap-1">
                <h1 className="text-xl font-black italic tracking-tighter uppercase select-none overflow-visible">
                  <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-white via-brand-beige to-white group-hover:from-brand-coral group-hover:via-brand-yellow group-hover:to-brand-coral bg-[length:200%_auto] transition-all duration-500 group-hover:animate-text-shine px-0.5">
                    Challenger
                  </span>
                </h1>
                <div className="text-brand-yellow opacity-0 group-hover:opacity-100 group-hover:rotate-12 transition-all duration-300">
                  <Zap size={14} fill="currentColor" />
                </div>
              </div>
            </div>

          {/* Right: Unified Stats Component */}
          <div className="relative flex justify-end z-20">
             <div 
                ref={statsRef}
                onClick={() => setIsStatsExpanded(!isStatsExpanded)}
                className={`
                    h-10 bg-dark-card border border-white/10 backdrop-blur-md rounded-full shadow-lg cursor-pointer
                    flex items-center overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
                    ${isStatsExpanded ? 'w-[280px] pl-1 pr-4 border-brand-coral/30' : 'w-10 justify-center hover:border-white/30'}
                `}
             >
                {/* Collapsed State: Single Icon */}
                <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${isStatsExpanded ? 'opacity-0 scale-50 rotate-90' : 'opacity-100 scale-100 rotate-0'}`}>
                    <div className="relative">
                        <Activity size={20} className="text-gray-300" />
                        {unreadNotifications > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-brand-coral rounded-full border-2 border-dark-card shadow-[0_0_5px_rgba(242,82,96,0.8)]"></span>
                        )}
                    </div>
                </div>

                {/* Expanded State: 3 Components */}
                <div className={`flex items-center justify-between w-full h-full transition-all duration-500 ${isStatsExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20 pointer-events-none'}`}>
                    
                    {/* 1. XP */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/5 transition-colors">
                        <Zap size={14} className="text-brand-coral fill-brand-coral" />
                        <div className="flex flex-col leading-none">
                            <span className="text-[10px] text-gray-400 font-bold uppercase">XP</span>
                            <span className="text-xs font-black text-white">{xp.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-4 bg-white/10"></div>

                    {/* 2. Wins */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/5 transition-colors">
                        <Trophy size={14} className="text-brand-yellow fill-brand-yellow" />
                        <div className="flex flex-col leading-none">
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Wins</span>
                            <span className="text-xs font-black text-white">{user.stats?.wins || 0}</span>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-4 bg-white/10"></div>

                    {/* 3. Notifications */}
                    <div 
                        onClick={(e) => { e.stopPropagation(); onNotificationClick(); setIsStatsExpanded(false); }}
                        className="relative flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/10 transition-colors group/notif"
                    >
                        <Bell size={16} className={`transition-colors ${unreadNotifications > 0 ? 'text-white group-hover/notif:text-brand-coral' : 'text-gray-400'}`} />
                        {unreadNotifications > 0 && (
                            <span className="absolute top-1.5 right-2 w-2 h-2 bg-brand-coral rounded-full animate-pulse shadow-[0_0_8px_rgba(242,82,96,0.6)]"></span>
                        )}
                    </div>

                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};
