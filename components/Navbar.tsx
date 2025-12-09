
import React from 'react';
import { Home, Search, Trophy, Settings, Plus } from 'lucide-react';
import { ViewState } from '../types';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  return (
    <nav className={`
        fixed z-50 transition-all duration-300
        /* Mobile: Full width bottom bar */
        bottom-0 left-0 w-full bg-dark-card/95 backdrop-blur-xl border-t border-white/5 pb-safe
        /* Desktop: Floating Pill centered at bottom */
        md:w-auto md:bottom-8 md:left-1/2 md:-translate-x-1/2 
        md:bg-black/60 md:backdrop-blur-2xl md:border md:border-white/10 md:rounded-full md:px-8 md:py-3 md:shadow-glass
    `}>
      <div className="grid grid-cols-5 items-end h-16 md:flex md:items-center md:gap-8 md:h-auto">
        
        {/* 0. Feed */}
        <div className="flex justify-center pb-3 md:pb-0">
            <button 
                onClick={() => setView('feed')}
                className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'feed' ? 'text-brand-coral' : 'text-gray-500 hover:text-brand-beige'}`}
            >
                <Home size={24} className={currentView === 'feed' ? 'drop-shadow-[0_0_8px_rgba(242,82,96,0.5)]' : ''} />
                <span className="text-[10px] font-bold uppercase tracking-wide md:hidden">Feed</span>
            </button>
        </div>

        {/* 1. Search */}
        <div className="flex justify-center pb-3 md:pb-0">
            <button 
                onClick={() => setView('search')}
                className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'search' ? 'text-brand-coral' : 'text-gray-500 hover:text-brand-beige'}`}
            >
                <Search size={24} className={currentView === 'search' ? 'drop-shadow-[0_0_8px_rgba(242,82,96,0.5)]' : ''} />
                <span className="text-[10px] font-bold uppercase tracking-wide md:hidden">Search</span>
            </button>
        </div>

        {/* Create Button (Center) */}
        <div className="flex justify-center items-center pb-2 md:pb-0">
            <button 
                onClick={() => setView('create')}
                className="transition-transform hover:scale-110 md:hover:-translate-y-1"
            >
                <div className="bg-gradient-to-tr from-brand-coral to-brand-yellow p-3 md:p-4 rounded-full shadow-neon-coral hover:shadow-[0_0_30px_rgba(242,82,96,0.8)] transition-all">
                    <Plus size={24} strokeWidth={3} className="text-dark-bg" />
                </div>
            </button>
        </div>

        {/* 2. Challenge Hub */}
        <div className="flex justify-center pb-3 md:pb-0">
            <button 
                onClick={() => setView('hub')}
                className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'hub' ? 'text-brand-coral' : 'text-gray-500 hover:text-brand-beige'}`}
            >
                <Trophy size={24} className={currentView === 'hub' ? 'drop-shadow-[0_0_8px_rgba(242,82,96,0.5)]' : ''} />
                <span className="text-[10px] font-bold uppercase tracking-wide md:hidden">Hub</span>
            </button>
        </div>

        {/* 3. Settings */}
        <div className="flex justify-center pb-3 md:pb-0">
            <button 
                onClick={() => setView('settings')}
                className={`flex flex-col items-center gap-1 transition-colors ${currentView === 'settings' ? 'text-brand-coral' : 'text-gray-500 hover:text-brand-beige'}`}
            >
                <Settings size={24} className={currentView === 'settings' ? 'drop-shadow-[0_0_8px_rgba(242,82,96,0.5)]' : ''} />
                <span className="text-[10px] font-bold uppercase tracking-wide md:hidden">Sets</span>
            </button>
        </div>
      </div>
    </nav>
  );
};
