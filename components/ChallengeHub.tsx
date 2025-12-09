
import React, { useState } from 'react';
import { Leaderboard } from './Leaderboard';
import { User, Challenge } from '../types';
import { Trophy, Star, Activity, Flame, Zap, Calendar, ArrowRight, Users, Heart, TrendingUp } from 'lucide-react';

interface ChallengeHubProps {
    users: User[];
    challenges: Challenge[];
}

export const ChallengeHub: React.FC<ChallengeHubProps> = ({ users, challenges }) => {
    const [tab, setTab] = useState<'discover' | 'rankings'>('discover');

    // Logic for sorting lists
    const topByEngagement = [...challenges]
        .filter(c => c.type === 'challenge')
        .sort((a, b) => ((b.participantsCount || 0) + (b.likes || 0)) - ((a.participantsCount || 0) + (a.likes || 0)))
        .slice(0, 3);

    // Mock logic for "Trending" (mix of recent + likes)
    const trending = [...challenges]
        .filter(c => c.type === 'challenge')
        .sort((a, b) => (b.likes || 0) - (a.likes || 0))
        .slice(0, 3);

    return (
        <div className="max-w-3xl mx-auto pt-4 md:pt-24 px-4 pb-24">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-black italic text-white flex items-center gap-2">
                    <Trophy className="text-yellow-400" />
                    CHALLENGE HUB
                </h1>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-white/5 rounded-xl mb-6 border border-white/10">
                <button 
                    onClick={() => setTab('discover')}
                    className={`flex-1 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${tab === 'discover' ? 'bg-neon-pink text-white shadow-lg shadow-neon-pink/20' : 'text-gray-400 hover:text-white'}`}
                >
                    <Zap size={16} /> Discover
                </button>
                <button 
                    onClick={() => setTab('rankings')}
                    className={`flex-1 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${tab === 'rankings' ? 'bg-neon-blue text-black shadow-lg shadow-neon-blue/20' : 'text-gray-400 hover:text-white'}`}
                >
                    <Activity size={16} /> Rankings
                </button>
            </div>

            {tab === 'rankings' && <Leaderboard users={users} />}
            
            {tab === 'discover' && (
                <div className="space-y-8 animate-fadeIn">
                    
                    {/* 1. Live Upcoming Major Events */}
                    <section>
                        <h3 className="text-lg font-black italic text-white mb-4 flex items-center gap-2">
                            <Calendar className="text-neon-green" /> LIVE EVENTS
                        </h3>
                        <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-black rounded-2xl p-6 border border-neon-blue/30 relative overflow-hidden group cursor-pointer hover:border-neon-blue transition-all shadow-[0_0_30px_rgba(0,243,255,0.15)]">
                            <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 animate-pulse">
                                <div className="w-1.5 h-1.5 bg-white rounded-full"></div> LIVE
                            </div>
                            
                            <div className="relative z-10">
                                <span className="text-neon-blue text-xs font-bold tracking-widest uppercase mb-2 block">Global Tournament</span>
                                <h2 className="text-3xl font-black italic text-white mb-2 leading-none">SUMMER X-GAMES</h2>
                                <p className="text-gray-300 text-sm mb-6 max-w-sm">
                                    The biggest virtual sports event of the year. Compete in 5 categories. $10k Prize Pool.
                                </p>
                                
                                <div className="flex gap-4 mb-6">
                                    <div className="text-center">
                                        <div className="text-2xl font-black text-white bg-white/10 rounded-lg w-12 h-12 flex items-center justify-center border border-white/20">02</div>
                                        <span className="text-[10px] text-gray-400 uppercase mt-1">Days</span>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-black text-white bg-white/10 rounded-lg w-12 h-12 flex items-center justify-center border border-white/20">14</div>
                                        <span className="text-[10px] text-gray-400 uppercase mt-1">Hrs</span>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-black text-white bg-white/10 rounded-lg w-12 h-12 flex items-center justify-center border border-white/20">35</div>
                                        <span className="text-[10px] text-gray-400 uppercase mt-1">Mins</span>
                                    </div>
                                </div>

                                <button className="bg-white text-black px-6 py-2.5 rounded-full font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2">
                                    Register Now <ArrowRight size={16} />
                                </button>
                            </div>
                            
                            {/* Abstract Background Decoration */}
                            <div className="absolute -right-10 -bottom-20 w-64 h-64 bg-neon-blue/20 rounded-full blur-3xl"></div>
                            <Activity className="absolute right-[-20px] bottom-[-20px] text-white/5 w-64 h-64 rotate-12" />
                        </div>
                    </section>

                    {/* 2. Top Challenges by Engagement */}
                    <section>
                        <h3 className="text-lg font-black italic text-white mb-4 flex items-center gap-2">
                            <Flame className="text-orange-500 fill-orange-500" /> TOP HYPE
                        </h3>
                        <div className="grid gap-4">
                            {topByEngagement.map((challenge, idx) => (
                                <div key={challenge.id} className="flex items-center gap-4 bg-dark-card border border-white/5 p-3 rounded-xl hover:border-orange-500/50 transition-colors group cursor-pointer">
                                    <span className="text-2xl font-black text-white/20 w-8 text-center">{idx + 1}</span>
                                    <div className="h-16 w-16 rounded-lg overflow-hidden flex-shrink-0 relative">
                                        <img src={challenge.mediaUrl} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-white truncate group-hover:text-orange-400 transition-colors">{challenge.title}</h4>
                                        <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                            <span className="flex items-center gap-1"><Users size={12} /> {challenge.participantsCount} active</span>
                                            <span className="flex items-center gap-1"><Heart size={12} /> {challenge.likes} likes</span>
                                        </div>
                                    </div>
                                    <button className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-black transition-colors">
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* 3. Trending Now */}
                    <section>
                        <h3 className="text-lg font-black italic text-white mb-4 flex items-center gap-2">
                            <TrendingUp className="text-neon-pink" /> TRENDING
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            {trending.map(challenge => (
                                <div key={challenge.id} className="bg-dark-card border border-white/5 rounded-xl p-4 hover:border-neon-pink/50 transition-all cursor-pointer group">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="bg-neon-pink/10 text-neon-pink text-[10px] font-bold px-2 py-0.5 rounded border border-neon-pink/20">
                                            {challenge.category}
                                        </div>
                                        <div className="bg-white/5 p-1 rounded-full">
                                            <TrendingUp size={12} className="text-green-400" />
                                        </div>
                                    </div>
                                    <h4 className="font-bold text-white text-sm leading-tight mb-2 line-clamp-2 group-hover:text-neon-pink transition-colors">
                                        {challenge.title}
                                    </h4>
                                    <p className="text-xs text-gray-500 line-clamp-1">
                                        by {challenge.creator.name}
                                    </p>
                                </div>
                            ))}
                            {/* Mock "More" Card */}
                            <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-gray-500 hover:text-white hover:border-white/30 cursor-pointer transition-colors">
                                <span className="text-xs font-bold uppercase">View All</span>
                                <ArrowRight size={16} className="mt-1" />
                            </div>
                        </div>
                    </section>

                </div>
            )}
        </div>
    );
};
