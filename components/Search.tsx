
import React, { useState } from 'react';
import { Search as SearchIcon, TrendingUp, Hash } from 'lucide-react';

export const Search: React.FC = () => {
  const [query, setQuery] = useState('');

  const trendingHashtags = ['TrickShot', 'DanceOff', '30DayFitness', 'SpeedPainting', 'StreetFood'];
  const categories = ['Sports', 'Music', 'Art', 'Dance', 'Fitness', 'Cooking', 'Tech'];

  return (
    <div className="max-w-2xl mx-auto pt-4 md:pt-24 px-4 pb-24">
      {/* Search Input */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <SearchIcon className="text-gray-400" size={20} />
        </div>
        <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search challenges, people, or tags..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue focus:ring-1 focus:ring-neon-blue transition-all"
        />
      </div>

      {/* Content */}
      {!query ? (
          <div className="space-y-8">
            {/* Trending Tags */}
            <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="text-neon-pink" size={20} />
                    Trending Now
                </h3>
                <div className="flex flex-wrap gap-3">
                    {trendingHashtags.map(tag => (
                        <div key={tag} className="flex items-center gap-1 bg-white/5 border border-white/10 px-4 py-2 rounded-lg cursor-pointer hover:bg-white/10 hover:border-neon-pink/50 transition-colors">
                            <Hash size={14} className="text-gray-400" />
                            <span className="text-sm font-medium">{tag}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Categories */}
            <div>
                <h3 className="text-lg font-bold text-white mb-4">Browse Categories</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {categories.map(cat => (
                        <div key={cat} className="h-24 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:border-neon-blue transition-colors group">
                            <span className="font-bold text-gray-300 group-hover:text-white">{cat}</span>
                        </div>
                    ))}
                </div>
            </div>
          </div>
      ) : (
          <div className="text-center py-12 text-gray-500">
              <p>Searching for "{query}"...</p>
              {/* Mock results could go here */}
          </div>
      )}
    </div>
  );
};
