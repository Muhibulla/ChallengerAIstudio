
import React from 'react';
import { Challenge } from '../types';
import { MessageCircle, Users, ChevronRight, Swords, Heart, Share2, Flame, Clock } from 'lucide-react';

interface ChallengeCardProps {
  challenge: Challenge;
  onSelect: (challenge: Challenge) => void;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, onSelect, onLike, onComment }) => {
  const isChallenge = challenge.type === 'challenge';

  const handleLikeClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onLike(challenge.id);
  };

  const handleCommentClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onComment(challenge.id);
  };

  // ---------------------------------------------------------------------------
  // LAYOUT 1: REGULAR POST (Content Below Image)
  // ---------------------------------------------------------------------------
  if (!isChallenge) {
    return (
      <div className="w-full bg-dark-card rounded-3xl overflow-hidden mb-8 border border-white/5 shadow-lg group">
        
        {/* Header: User Info (Top Hierarchy for Social Posts) */}
        <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <img src={challenge.creator.avatar} alt={challenge.creator.name} className="w-10 h-10 rounded-full border border-white/10 object-cover" />
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-white leading-none">{challenge.creator.name}</span>
                    <span className="text-[10px] text-gray-500 mt-1">{new Date(challenge.timestamp).toLocaleDateString()}</span>
                </div>
            </div>
            <button className="text-gray-500 hover:text-white"><Share2 size={20} /></button>
        </div>

        {/* Media (Picture) */}
        <div className="w-full bg-black relative aspect-[4/5] overflow-hidden">
             <img 
                src={challenge.mediaUrl} 
                alt={challenge.title} 
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
             />
        </div>

        {/* Content Below Picture */}
        <div className="p-5">
            {/* Action Bar */}
            <div className="flex items-center gap-6 mb-4">
                <button 
                    onClick={handleLikeClick}
                    className={`flex items-center gap-2 transition-all ${challenge.likedByMe ? 'text-brand-coral scale-110 drop-shadow-[0_0_8px_rgba(242,82,96,0.6)]' : 'text-white hover:text-brand-coral'}`}
                >
                    <Heart size={24} className={challenge.likedByMe ? 'fill-brand-coral' : ''} />
                </button>
                <button 
                    onClick={handleCommentClick}
                    className="flex items-center gap-2 text-white hover:text-brand-yellow transition-colors"
                >
                    <MessageCircle size={24} />
                </button>
            </div>

            {/* Like Count */}
            <div className="text-sm font-bold text-white mb-2">{challenge.likes || 0} likes</div>

            {/* Description & Hashtags */}
            <div className="mb-2">
                <span className="font-bold text-white mr-2">{challenge.creator.name}</span>
                <span className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {challenge.description}
                </span>
            </div>
            
            {/* Hash Tags */}
            <div className="flex flex-wrap gap-1 mt-2">
                {challenge.tags.map(tag => (
                    <span key={tag} className="text-xs text-brand-blue hover:underline cursor-pointer">#{tag}</span>
                ))}
            </div>

            {/* Comment Link */}
            {challenge.comments && challenge.comments.length > 0 && (
                <button onClick={handleCommentClick} className="text-gray-500 text-xs mt-2 hover:text-gray-300">
                    View all {challenge.comments.length} comments
                </button>
            )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // LAYOUT 2: CHALLENGE POST (Poster Style / Hierarchy Focused)
  // ---------------------------------------------------------------------------
  return (
    <div 
        onClick={() => onSelect(challenge)}
        className="group relative w-full rounded-[32px] overflow-hidden bg-dark-card border border-white/5 hover:border-brand-coral/50 transition-all duration-300 mb-8 cursor-pointer h-[520px] shadow-2xl hover:shadow-neon-coral"
    >
      {/* Background Image */}
      <div className="absolute inset-0 bg-black">
          <img 
            src={challenge.mediaUrl} 
            alt={challenge.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
          />
          {/* Top Gradient for Badge Readability */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent" />
          {/* Bottom Gradient for Text Readability */}
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black via-black/90 to-transparent" />
      </div>

      {/* ----------------- TOP HIERARCHY: Context ----------------- */}
      <div className="absolute top-0 left-0 w-full p-5 flex justify-between items-start z-10">
        <div className="flex gap-2">
            <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border backdrop-blur-md shadow-lg
                ${challenge.difficulty === 'Easy' ? 'bg-brand-green/20 text-brand-green border-brand-green/30' : 
                  challenge.difficulty === 'Medium' ? 'bg-brand-yellow/20 text-brand-yellow border-brand-yellow/30' :
                  'bg-brand-coral/20 text-brand-coral border-brand-coral/30'}
            `}>
                {challenge.difficulty}
            </span>
            <span className="px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wide bg-white/10 text-white border border-white/10 backdrop-blur-md">
                {challenge.category}
            </span>
        </div>

        {/* Live/Active Indicator */}
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold text-gray-300">
            <Users size={14} className="text-brand-coral" />
            <span>{challenge.participantsCount}</span>
        </div>
      </div>

      {/* ----------------- MIDDLE/BOTTOM HIERARCHY: Content & Action ----------------- */}
      <div className="absolute bottom-0 left-0 w-full p-6 z-10 flex flex-col justify-end h-full">
        
        <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            {/* Title - Primary Visual Element */}
            <h3 className="text-4xl font-black italic tracking-tighter text-white mb-2 leading-[0.9] drop-shadow-lg group-hover:text-brand-coral transition-colors">
                {challenge.title}
            </h3>
            
            {/* Metadata Row */}
            <div className="flex items-center gap-3 mb-3 text-xs font-medium text-gray-400">
                <span className="flex items-center gap-1 text-brand-yellow"><Flame size={12} /> {challenge.likes} Hype</span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                    <img src={challenge.creator.avatar} className="w-4 h-4 rounded-full" />
                    <span className="text-gray-300">by {challenge.creator.name}</span>
                </div>
            </div>

            {/* Description - Secondary Text */}
            <p className="text-sm text-gray-400 line-clamp-2 mb-6 font-medium leading-relaxed group-hover:text-gray-300 transition-colors">
                {challenge.description}
            </p>

            {/* CTA Button - Primary Action */}
            <button className="w-full bg-white text-black py-4 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand-coral hover:text-white transition-all shadow-lg group-hover:shadow-neon-coral transform translate-y-2 opacity-90 group-hover:translate-y-0 group-hover:opacity-100">
                <Swords size={16} /> Accept Challenge
            </button>
        </div>
      </div>
    </div>
  );
};
