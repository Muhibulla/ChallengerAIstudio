
import React from 'react';
import { User } from '../types';
import { Trophy, Medal, TrendingUp, Shield } from 'lucide-react';

interface LeaderboardProps {
  users: User[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ users }) => {
  // Sort users by reputation score
  const sortedUsers = [...users].sort((a, b) => (b.stats?.reputation || 0) - (a.stats?.reputation || 0));

  return (
    <div className="max-w-3xl mx-auto pt-4 md:pt-24 px-4 pb-24">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-neon-green/10 rounded-full border border-neon-green/30">
            <Trophy className="text-neon-green" size={32} />
        </div>
        <div>
            <h2 className="text-3xl font-black italic tracking-tighter text-white">GLOBAL RANKINGS</h2>
            <p className="text-gray-400 text-sm">Top performers this season</p>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4 mb-8 items-end">
        {/* Second Place */}
        {sortedUsers[1] && (
            <div className="bg-dark-card border border-white/5 rounded-2xl p-4 flex flex-col items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-300"></div>
                <img src={sortedUsers[1].avatar} className="w-16 h-16 rounded-full border-4 border-gray-300 mb-2" />
                <span className="text-xl font-bold text-gray-300">#2</span>
                <span className="text-sm font-bold truncate w-full text-center">{sortedUsers[1].name}</span>
                <span className="text-xs text-neon-green font-mono">{sortedUsers[1].stats?.reputation} Rep</span>
            </div>
        )}
        
        {/* First Place */}
        {sortedUsers[0] && (
            <div className="bg-gradient-to-b from-yellow-500/20 to-dark-card border border-yellow-500/50 rounded-2xl p-6 flex flex-col items-center relative transform -translate-y-4 shadow-[0_0_30px_rgba(234,179,8,0.2)]">
                <div className="absolute top-0 right-0 p-2">
                    <Trophy className="text-yellow-400 fill-yellow-400" size={24} />
                </div>
                <img src={sortedUsers[0].avatar} className="w-24 h-24 rounded-full border-4 border-yellow-400 mb-3" />
                <span className="text-3xl font-black text-yellow-400 italic">#1</span>
                <span className="text-lg font-bold truncate w-full text-center">{sortedUsers[0].name}</span>
                <span className="text-sm text-neon-green font-mono font-bold">{sortedUsers[0].stats?.reputation} Rep</span>
            </div>
        )}

        {/* Third Place */}
        {sortedUsers[2] && (
            <div className="bg-dark-card border border-white/5 rounded-2xl p-4 flex flex-col items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-orange-700"></div>
                <img src={sortedUsers[2].avatar} className="w-16 h-16 rounded-full border-4 border-orange-700 mb-2" />
                <span className="text-xl font-bold text-orange-700">#3</span>
                <span className="text-sm font-bold truncate w-full text-center">{sortedUsers[2].name}</span>
                <span className="text-xs text-neon-green font-mono">{sortedUsers[2].stats?.reputation} Rep</span>
            </div>
        )}
      </div>

      {/* List View for the rest */}
      <div className="bg-dark-card border border-white/5 rounded-2xl overflow-hidden">
        {sortedUsers.slice(3).map((user, index) => (
            <div key={user.id} className="flex items-center p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                <span className="w-8 text-center text-gray-500 font-bold font-mono text-lg">{index + 4}</span>
                <img src={user.avatar} className="w-10 h-10 rounded-full border border-white/10 mx-4" />
                <div className="flex-1">
                    <h4 className="font-bold text-white">{user.name}</h4>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Shield size={10} /> {user.stats?.challenges} Challenges</span>
                        <span className="flex items-center gap-1"><Medal size={10} /> {user.stats?.wins} Wins</span>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-neon-green font-bold font-mono text-lg">{user.stats?.reputation}</span>
                    <span className="text-[10px] uppercase text-gray-500">Reputation</span>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
