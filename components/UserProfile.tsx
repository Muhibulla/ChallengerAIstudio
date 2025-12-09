
import React, { useRef, useState } from 'react';
import { User } from '../types';
import { X, Camera, Trophy, Swords, TrendingUp, Shield, Flame, Clock, Copy, Edit2, Check, Share2, ChevronLeft, ChevronRight, Lock } from 'lucide-react';

interface UserProfileProps {
  user: User;
  streak: {
      days: number;
      hours: number;
      minutes: number;
  };
  onClose: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

// Mock History Data
const MOCK_HISTORY = [
    { id: 'h1', challengeTitle: 'Urban Parkour: Rooftop Run', result: 'WIN', opponentName: 'Jordan B.', opponentAvatar: 'https://picsum.photos/id/1005/100/100', date: '2d ago', score: '92-85' },
    { id: 'h2', challengeTitle: 'Blindfold 3-Pointer', result: 'LOSS', opponentName: 'Kobe Fan', opponentAvatar: 'https://picsum.photos/id/338/100/100', date: '5d ago', score: '12-15' },
    { id: 'h3', challengeTitle: 'Latte Art Swan', result: 'WIN', opponentName: 'Sarah Arts', opponentAvatar: 'https://picsum.photos/id/65/100/100', date: '1w ago', score: '88-82' },
    { id: 'h4', challengeTitle: 'Speed Coding: React Hook', result: 'WIN', opponentName: 'DevDave', opponentAvatar: 'https://picsum.photos/id/3/100/100', date: '2w ago', score: '100-90' },
    { id: 'h5', challengeTitle: 'Guitar Solo: Eruption', result: 'LOSS', opponentName: 'GuitarGuy', opponentAvatar: 'https://picsum.photos/id/342/100/100', date: '3w ago', score: '91-98' },
];

export const UserProfile: React.FC<UserProfileProps> = ({ user, streak, onClose, onUpdateUser }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(user.name);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<'profile' | 'history' | 'rank'>('profile');

  // Helper for Rank Logic
  const getRankDetails = (rep: number) => {
      const tiers = [
          { name: 'NOVICE', min: 0, color: 'text-gray-400', border: 'border-gray-400', bg: 'bg-gray-400' },
          { name: 'CHALLENGER', min: 1000, color: 'text-neon-blue', border: 'border-neon-blue', bg: 'bg-neon-blue' },
          { name: 'ELITE', min: 2500, color: 'text-neon-purple', border: 'border-neon-purple', bg: 'bg-neon-purple' },
          { name: 'LEGEND', min: 5000, color: 'text-yellow-400', border: 'border-yellow-400', bg: 'bg-yellow-400' }
      ];

      // Find current rank
      let currentIndex = 0;
      for (let i = tiers.length - 1; i >= 0; i--) {
          if (rep >= tiers[i].min) {
              currentIndex = i;
              break;
          }
      }

      const current = tiers[currentIndex];
      const next = tiers[currentIndex + 1];
      
      let progress = 100;
      if (next) {
          const range = next.min - current.min;
          const value = rep - current.min;
          progress = Math.floor((value / range) * 100);
      }

      return { current, next, progress, tiers, currentIndex };
  };

  const stats = user.stats || { wins: 0, challenges: 0, reputation: 0 };
  const rankData = getRankDetails(stats.reputation);
  const losses = stats.challenges - stats.wins;
  const winLossRatio = losses === 0 ? stats.wins : (stats.wins / losses).toFixed(1);
  const winRate = stats.challenges === 0 ? 0 : Math.round((stats.wins / stats.challenges) * 100);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopyUUID = () => {
      const uuid = user.uuid || '111-111-1111';
      navigator.clipboard.writeText(uuid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveName = () => {
      if (tempName.trim()) {
          onUpdateUser({ ...user, name: tempName });
          setIsEditingName(false);
      }
  };

  const handleShare = () => {
      if (navigator.share) {
          navigator.share({
              title: `Check out ${user.name}'s Profile`,
              text: `I'm on Challenger with a reputation of ${stats.reputation}. Challenge me!`,
              url: window.location.href
          }).catch(console.error);
      } else {
          alert("Sharing would be triggered here.");
      }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-dark-surface w-full max-w-md rounded-[32px] border border-white/10 overflow-hidden shadow-2xl relative animate-fadeIn max-h-[90vh] flex flex-col">
        
        {/* Navigation & Actions */}
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-20 pointer-events-none">
            <div className="pointer-events-auto">
                {view !== 'profile' ? (
                    <button 
                        onClick={() => setView('profile')}
                        className="p-2 bg-black/40 hover:bg-white/10 rounded-full text-white backdrop-blur-sm transition-colors flex items-center gap-1 pr-4 border border-white/10"
                    >
                        <ChevronLeft size={20} />
                        <span className="text-xs font-bold uppercase">Back</span>
                    </button>
                ) : (
                    <button 
                        onClick={handleShare}
                        className="p-2 bg-black/20 hover:bg-white/10 rounded-full text-white transition-colors"
                        title="Share Profile"
                    >
                        <Share2 size={20} />
                    </button>
                )}
            </div>
            
            <button 
                onClick={onClose}
                className="p-2 bg-black/20 hover:bg-white/10 rounded-full text-white pointer-events-auto transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        {/* Main Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-dark-bg">
            {view === 'profile' ? (
                <>
                    {/* Profile Header / Banner */}
                    <div className="h-32 bg-gradient-to-r from-neon-blue/20 via-neon-purple/20 to-neon-pink/20 relative">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
                    </div>

                    {/* Avatar & Basic Info */}
                    <div className="px-6 -mt-16 relative text-center">
                        <div className="relative inline-block group">
                            <div className={`w-32 h-32 rounded-full border-4 ${rankData.current.border} bg-dark-bg p-1 overflow-hidden relative shadow-lg`}>
                                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                >
                                    <Camera className="text-white" />
                                </div>
                            </div>
                            <div className={`absolute bottom-2 right-0 w-8 h-8 bg-dark-card rounded-full border border-white/20 flex items-center justify-center shadow-lg transform translate-x-1 translate-y-1`}>
                                <Trophy size={14} className={rankData.current.color} />
                            </div>
                            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                        </div>
                        
                        {/* Editable Name */}
                        <div className="mt-4 flex items-center justify-center gap-2">
                            {isEditingName ? (
                                <div className="flex items-center gap-2 bg-white/5 rounded-full px-2 py-1 border border-neon-blue/50">
                                    <input 
                                        type="text" 
                                        value={tempName}
                                        onChange={(e) => setTempName(e.target.value)}
                                        className="bg-transparent text-white font-bold text-center w-40 outline-none"
                                        autoFocus
                                    />
                                    <button onClick={handleSaveName} className="p-1 hover:text-green-400 text-white"><Check size={16} /></button>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-2xl font-black italic text-white">{user.name}</h2>
                                    <button onClick={() => setIsEditingName(true)} className="text-gray-500 hover:text-white transition-colors">
                                        <Edit2 size={14} />
                                    </button>
                                </>
                            )}
                        </div>

                        <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">{user.bio || "No bio yet."}</p>
                        
                        {/* UUID Section */}
                        <div className="flex items-center justify-center gap-2 mt-3 mb-2">
                            <div 
                                onClick={handleCopyUUID}
                                className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 cursor-pointer hover:border-white/20 transition-all group"
                            >
                                <span className="text-[10px] text-gray-500 font-mono tracking-widest">UID</span>
                                <span className="text-xs font-mono text-neon-blue font-bold tracking-wider">{user.uuid || '111-111-1111'}</span>
                                <Copy size={12} className="text-gray-500 group-hover:text-white transition-colors" />
                            </div>
                            {copied && <span className="text-[10px] text-green-400 animate-fadeIn">Copied!</span>}
                        </div>

                        <div className={`mt-1 inline-block px-3 py-1 rounded-full border ${rankData.current.border} ${rankData.current.color} bg-white/5 text-xs font-bold tracking-widest uppercase`}>
                            {rankData.current.name}
                        </div>
                    </div>

                    {/* Daily Streak Section */}
                    <div className="mx-6 mt-6 p-4 bg-gradient-to-r from-dark-card to-white/5 rounded-2xl border border-white/5 relative overflow-hidden group">
                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-500/20 rounded-full animate-pulse border border-orange-500/30">
                                    <Flame size={20} className="text-orange-500 fill-orange-500" />
                                </div>
                                <div>
                                    <span className="block text-xs text-gray-400 uppercase font-bold tracking-wide">Daily Streak</span>
                                    <span className="text-xl font-black text-white">{streak.days} Days</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center gap-1 text-gray-400 justify-end">
                                    <Clock size={12} />
                                    <span className="text-[10px] uppercase">Resets In</span>
                                </div>
                                <span className="text-sm font-mono text-neon-blue font-bold">
                                    {String(streak.hours).padStart(2, '0')}:{String(streak.minutes).padStart(2, '0')}
                                </span>
                            </div>
                        </div>
                        {/* Progress Bar Background */}
                        <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full">
                            <div className="h-full bg-orange-500 w-[75%] shadow-[0_0_10px_rgba(249,115,22,0.5)]"></div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="p-6 grid grid-cols-2 gap-4 pb-12">
                        
                        {/* Rank Stat - Connected to Rank View */}
                        <div 
                            onClick={() => setView('rank')}
                            className="bg-white/5 p-4 rounded-2xl border border-white/5 flex flex-col items-center cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-brand-green/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <span className="text-gray-400 text-xs font-bold uppercase mb-1 group-hover:text-white transition-colors">Current Rank</span>
                            <div className="flex items-center gap-2">
                                <Shield className={rankData.current.color} size={20} />
                                <span className="text-xl font-bold text-white">{stats.reputation}</span>
                            </div>
                            <span className="text-[10px] text-gray-500">{rankData.current.name}</span>
                             <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                <ChevronRight size={14} className={rankData.current.color} />
                            </div>
                        </div>

                        {/* Challenges Completed */}
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                            <span className="text-gray-400 text-xs font-bold uppercase mb-1">Completed</span>
                            <div className="flex items-center gap-2">
                                <Swords className="text-neon-green" size={20} />
                                <span className="text-xl font-bold text-white">{stats.challenges}</span>
                            </div>
                            <span className="text-[10px] text-gray-500">Total Duels</span>
                        </div>

                        {/* Win / Loss Ratio */}
                        <div 
                            onClick={() => setView('history')}
                            className="bg-white/5 p-4 rounded-2xl border border-white/5 flex flex-col items-center cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-neon-pink/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <span className="text-gray-400 text-xs font-bold uppercase mb-1 group-hover:text-white transition-colors">Wins / Losses</span>
                            <div className="flex items-center gap-2">
                                <TrendingUp className="text-neon-pink" size={20} />
                                <span className="text-xl font-bold text-white">{winLossRatio}</span>
                            </div>
                            <span className="text-[10px] text-gray-500 group-hover:text-gray-300">{stats.wins}W - {losses}L</span>
                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                <ChevronRight size={14} className="text-neon-pink" />
                            </div>
                        </div>

                        {/* Win Rate Percentage */}
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                            <span className="text-gray-400 text-xs font-bold uppercase mb-1">Win Rate</span>
                            <div className="flex items-center gap-2">
                                <Trophy className="text-yellow-400" size={20} />
                                <span className="text-xl font-bold text-white">{winRate}%</span>
                            </div>
                            <span className="text-[10px] text-gray-500">Success Rate</span>
                        </div>

                    </div>
                </>
            ) : view === 'history' ? (
                // HISTORY VIEW
                <div className="p-6 pt-20 animate-slideLeft">
                    <div className="flex items-end justify-between mb-6 border-b border-white/10 pb-4">
                        <div>
                            <h2 className="text-2xl font-black italic text-white flex items-center gap-2">
                                <Trophy className="text-brand-yellow" /> MATCH HISTORY
                            </h2>
                            <p className="text-gray-400 text-xs mt-1">Last {MOCK_HISTORY.length} matches</p>
                        </div>
                        <div className="text-right">
                            <span className="block text-2xl font-black text-brand-green">{stats.wins}</span>
                            <span className="text-[10px] font-bold uppercase text-gray-500">Total Wins</span>
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        {MOCK_HISTORY.map((match) => (
                            <div key={match.id} className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
                                <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg border-2 ${match.result === 'WIN' ? 'border-brand-green bg-brand-green/10 text-brand-green' : 'border-brand-coral bg-brand-coral/10 text-brand-coral'}`}>
                                    <span className="text-xs font-black">{match.result}</span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-bold text-sm truncate">{match.challengeTitle}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <img src={match.opponentAvatar} className="w-4 h-4 rounded-full border border-white/10" alt="Opponent" />
                                        <span className="text-xs text-gray-400">vs <span className="text-white">{match.opponentName}</span></span>
                                        <span className="text-xs text-gray-500">• {match.date}</span>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <span className="block text-sm font-mono font-bold text-white tracking-wider">{match.score}</span>
                                    <span className="text-[10px] text-gray-500 uppercase">Score</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                // RANK JOURNEY VIEW (HIERARCHY FOCUSED)
                <div className="p-6 pt-20 animate-slideLeft">
                    <div className="flex items-end justify-between mb-8 border-b border-white/10 pb-4">
                        <div>
                            <h2 className="text-2xl font-black italic text-white flex items-center gap-2">
                                <Shield className={rankData.current.color} /> RANK JOURNEY
                            </h2>
                            <p className="text-gray-400 text-xs mt-1">Reputation: <span className="text-white font-bold">{stats.reputation}</span></p>
                        </div>
                    </div>

                    {/* Current Progress Header */}
                    <div className="bg-gradient-to-r from-dark-card to-white/5 border border-white/10 rounded-2xl p-6 mb-10 relative overflow-hidden shadow-lg">
                        <div className={`absolute top-0 left-0 w-1 h-full ${rankData.current.bg}`}></div>
                        <div className="flex justify-between items-end mb-2">
                            <span className={`font-black italic text-xl ${rankData.current.color} uppercase`}>{rankData.current.name}</span>
                            {rankData.next && <span className="text-xs text-gray-500 font-bold uppercase">Next: {rankData.next.name}</span>}
                        </div>
                        
                        <div className="h-4 bg-black/50 rounded-full overflow-hidden border border-white/5 mb-2 relative">
                            <div 
                                className={`absolute inset-y-0 left-0 ${rankData.current.bg} transition-all duration-1000 shadow-[0_0_10px_currentColor]`} 
                                style={{ width: `${rankData.progress}%` }}
                            ></div>
                        </div>
                        
                        <div className="flex justify-between text-[10px] font-bold text-gray-500">
                            <span>{rankData.current.min} pts</span>
                            {rankData.next ? (
                                <span>{rankData.next.min} pts</span>
                            ) : (
                                <span>MAX RANK</span>
                            )}
                        </div>
                    </div>

                    {/* Vertical Tier Timeline */}
                    <div className="relative pl-2 pb-10">
                        {/* Connecting Line */}
                        <div className="absolute left-[1.35rem] top-6 bottom-10 w-0.5 bg-white/10 -z-10"></div>

                        <div className="space-y-6">
                            {rankData.tiers.map((tier, idx) => {
                                const isUnlocked = stats.reputation >= tier.min;
                                const isCurrent = idx === rankData.currentIndex;
                                const isLocked = !isUnlocked;
                                
                                return (
                                    <div 
                                        key={tier.name}
                                        className={`relative flex items-center gap-4 transition-all duration-300
                                            ${isCurrent ? 'scale-105' : isLocked ? 'opacity-50 grayscale' : 'opacity-80'}
                                        `}
                                    >
                                        {/* Tier Icon Node */}
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 bg-dark-bg z-10 shadow-xl
                                            ${isCurrent ? `${tier.border} ${tier.color} shadow-${tier.color.split('-')[1] || tier.color.split('-')[2]}/20` : 
                                              isUnlocked ? 'border-white/20 text-white' : 'border-white/5 text-gray-600 bg-black'}
                                        `}>
                                            {isLocked ? <Lock size={16} /> : <Trophy size={18} fill={isCurrent ? "currentColor" : "none"} />}
                                        </div>
                                        
                                        {/* Tier Card */}
                                        <div className={`flex-1 p-4 rounded-xl border flex items-center justify-between
                                            ${isCurrent 
                                                ? `bg-gradient-to-r from-${tier.color.split('-')[1] || tier.color.split('-')[2]}-900/20 to-transparent ${tier.border}` 
                                                : 'bg-dark-card border-white/5'}
                                        `}>
                                            <div>
                                                <h4 className={`font-black italic text-sm uppercase ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{tier.name}</h4>
                                                <p className="text-[10px] text-gray-500 font-mono font-bold">{tier.min} RP Required</p>
                                            </div>

                                            {isCurrent && (
                                                <div className="px-2 py-1 bg-white text-black text-[10px] font-black rounded uppercase tracking-wider">
                                                    Current
                                                </div>
                                            )}
                                            {isUnlocked && !isCurrent && idx < rankData.currentIndex && (
                                                <div className="text-green-500">
                                                    <Check size={16} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};
