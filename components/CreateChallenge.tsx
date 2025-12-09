
import React, { useState, useRef } from 'react';
import { generateTagsForChallenge, suggestChallengeIdeas, polishDescription } from '../services/geminiService';
import { Sparkles, Upload, Loader2, Camera, Wand2, Swords, Image as ImageIcon, Users, Globe, Clock } from 'lucide-react';
import { User, Challenge } from '../types';

interface CreateChallengeProps {
  currentUser: User;
  onClose: () => void;
  onSubmit: (challengeData: Partial<Challenge>) => void;
}

export const CreateChallenge: React.FC<CreateChallengeProps> = ({ currentUser, onClose, onSubmit }) => {
  const [mode, setMode] = useState<'select' | 'post' | 'challenge'>('select');
  
  // Common State
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Challenge Specific State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sports');
  const [duration, setDuration] = useState<number>(7);
  const [visibility, setVisibility] = useState<'public' | 'friends'>('public');
  const [isPolishing, setIsPolishing] = useState(false);
  const [suggestedIdeas, setSuggestedIdeas] = useState<string[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGeminiAnalysis = async () => {
    if (!description && !imagePreview && !title) return;
    
    setIsAnalyzing(true);
    const generatedTags = await generateTagsForChallenge(title || "Post", description, imagePreview || undefined);
    setTags(generatedTags);
    setIsAnalyzing(false);
  };

  const handleGetIdeas = async () => {
      setLoadingIdeas(true);
      const ideas = await suggestChallengeIdeas(category);
      setSuggestedIdeas(ideas);
      setLoadingIdeas(false);
  }

  const handlePolishDescription = async () => {
      if (!description) return;
      setIsPolishing(true);
      const polished = await polishDescription(description);
      setDescription(polished);
      setIsPolishing(false);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) {
        alert("Please upload media!");
        return;
    }

    if (mode === 'challenge' && !title) {
        alert("Please provide a title for the challenge!");
        return;
    }

    const baseData = {
        description,
        mediaUrl: imagePreview,
        tags: tags.length > 0 ? tags : ['General'],
        creator: currentUser,
        likes: 0,
        comments: []
    };

    if (mode === 'challenge') {
        const challengeData: Partial<Challenge> = {
            ...baseData,
            type: 'challenge',
            title,
            category,
            difficulty: 'Medium',
            participantsCount: 0,
            submissions: [],
            durationDays: duration,
            visibility: visibility
        };
        onSubmit(challengeData);
    } else {
        const postData: Partial<Challenge> = {
            ...baseData,
            type: 'regular',
            title: 'New Post', // Default title for internal use
            category: 'General'
        };
        onSubmit(postData);
    }
  };

  // 1. Mode Selection Screen
  if (mode === 'select') {
      return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-dark-surface w-full max-w-lg rounded-2xl border border-white/10 p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><Camera size={24}/></button>
                <h2 className="text-2xl font-black italic text-white text-center mb-8">CREATE CONTENT</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button 
                        onClick={() => setMode('challenge')}
                        className="group bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-neon-blue hover:shadow-[0_0_20px_rgba(0,243,255,0.2)] transition-all"
                    >
                        <div className="p-4 bg-neon-blue/10 rounded-full group-hover:scale-110 transition-transform">
                            <Swords className="text-neon-blue" size={32} />
                        </div>
                        <div className="text-center">
                            <h3 className="font-bold text-white text-lg">New Challenge</h3>
                            <p className="text-xs text-gray-400 mt-1">Start a competition. Invite others to duel.</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => setMode('post')}
                        className="group bg-dark-card border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-white hover:bg-white/5 transition-all"
                    >
                        <div className="p-4 bg-white/10 rounded-full group-hover:scale-110 transition-transform">
                            <ImageIcon className="text-white" size={32} />
                        </div>
                        <div className="text-center">
                            <h3 className="font-bold text-white text-lg">Regular Post</h3>
                            <p className="text-xs text-gray-400 mt-1">Share a moment, skill, or update.</p>
                        </div>
                    </button>
                </div>
                <button onClick={onClose} className="mt-6 w-full py-3 text-gray-500 hover:text-white text-sm">Cancel</button>
            </div>
        </div>
      );
  }

  // 2. Creation Form (Shared wrapper)
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-dark-surface w-full max-w-lg rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-dark-card to-dark-surface">
            <h2 className="text-xl font-bold italic tracking-tight text-white flex items-center gap-2">
                {mode === 'challenge' ? <Swords className="text-neon-pink" /> : <ImageIcon className="text-neon-blue" />}
                {mode === 'challenge' ? 'CREATE CHALLENGE' : 'NEW POST'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">Close</button>
        </div>

        {/* Scrollable Form */}
        <div className="overflow-y-auto p-6 space-y-6 custom-scrollbar">
            
            {/* Image Upload Area */}
            <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative w-full h-48 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all
                ${imagePreview ? 'border-neon-blue' : 'border-gray-600 hover:border-gray-400 bg-white/5'}`}
            >
                {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                ) : (
                    <div className="text-center text-gray-400">
                        <Upload className="mx-auto mb-2" />
                        <span className="text-sm">Upload Cover Image or Video Thumbnail</span>
                    </div>
                )}
                <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </div>

            {/* Challenge Specific Fields */}
            {mode === 'challenge' && (
                <>
                    {/* AI Idea Generator */}
                    <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-xs font-bold text-neon-green uppercase">Category</label>
                            <button 
                                onClick={handleGetIdeas}
                                disabled={loadingIdeas}
                                className="text-xs text-neon-blue flex items-center gap-1 hover:underline disabled:opacity-50"
                            >
                                {loadingIdeas ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                                Need Ideas?
                            </button>
                        </div>
                        <select 
                            value={category} 
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-dark-bg border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-neon-blue focus:outline-none mb-3"
                        >
                            <option>Sports</option>
                            <option>Music</option>
                            <option>Art</option>
                            <option>Dance</option>
                            <option>Comedy</option>
                            <option>Fitness</option>
                            <option>Lifestyle</option>
                        </select>
                        
                        {suggestedIdeas.length > 0 && (
                            <div className="flex flex-wrap gap-2 animate-fadeIn">
                                {suggestedIdeas.map(idea => (
                                    <button 
                                        key={idea} 
                                        type="button"
                                        onClick={() => setTitle(idea)}
                                        className="text-xs bg-neon-blue/10 text-neon-blue px-2 py-1 rounded-full border border-neon-blue/30 hover:bg-neon-blue/20"
                                    >
                                        {idea}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Title Input */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
                        <input 
                            type="text" 
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Crossbar Challenge from 40y"
                            className="w-full bg-dark-bg border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-pink focus:outline-none transition-colors"
                        />
                    </div>
                </>
            )}

            {/* Description (Common) */}
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase">
                        {mode === 'challenge' ? 'Challenge Rules' : 'Caption'}
                    </label>
                    {mode === 'challenge' && (
                        <button 
                            onClick={handlePolishDescription}
                            disabled={isPolishing || !description}
                            className="text-xs text-neon-pink flex items-center gap-1 hover:text-white disabled:opacity-30"
                        >
                            {isPolishing ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12} />}
                            Magic Polish
                        </button>
                    )}
                </div>
                <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={mode === 'challenge' ? "Explain the rules... (e.g. Must hit the crossbar)" : "Write a caption..."}
                    className="w-full bg-dark-bg border border-white/10 rounded-lg px-4 py-3 text-white focus:border-neon-pink focus:outline-none transition-colors h-24 resize-none"
                />
            </div>

            {/* Challenge Settings: Duration & Visibility */}
            {mode === 'challenge' && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1">
                            <Clock size={12} /> Duration (Days)
                        </label>
                        <input 
                            type="number" 
                            min="1" 
                            max="30"
                            value={duration}
                            onChange={(e) => setDuration(parseInt(e.target.value))}
                            className="w-full bg-dark-bg border border-white/10 rounded-lg px-4 py-2 text-white focus:border-neon-blue focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Visibility</label>
                        <div className="flex bg-dark-bg rounded-lg p-1 border border-white/10">
                            <button 
                                onClick={() => setVisibility('public')}
                                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-bold transition-colors ${visibility === 'public' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                            >
                                <Globe size={12} /> Public
                            </button>
                            <button 
                                onClick={() => setVisibility('friends')}
                                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-bold transition-colors ${visibility === 'friends' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                            >
                                <Users size={12} /> Friends
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* AI Tagger (Common) */}
            <div>
                 <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase">Tags</label>
                    <button 
                        type="button"
                        onClick={handleGeminiAnalysis}
                        disabled={isAnalyzing}
                        className="text-xs flex items-center gap-1 text-neon-purple hover:text-white transition-colors"
                    >
                        {isAnalyzing ? <Loader2 size={12} className="animate-spin"/> : <Sparkles size={12} />}
                        Auto-Tag with Gemini
                    </button>
                 </div>
                 
                 <div className="flex flex-wrap gap-2 min-h-[30px]">
                    {tags.length === 0 && !isAnalyzing && <span className="text-xs text-gray-600 italic">No tags generated yet...</span>}
                    {tags.map((tag, i) => (
                        <span key={i} className="text-xs bg-neon-purple/20 text-neon-purple px-2 py-1 rounded border border-neon-purple/30">
                            #{tag}
                        </span>
                    ))}
                 </div>
            </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-dark-card">
            <button 
                onClick={handleSubmit}
                className={`w-full text-black font-black uppercase py-4 rounded-xl hover:text-white transition-all shadow-lg flex items-center justify-center gap-2
                    ${mode === 'challenge' ? 'bg-neon-blue hover:bg-blue-600 hover:shadow-neon-blue/50' : 'bg-white hover:bg-gray-200'}
                `}
            >
                {mode === 'challenge' ? 'Launch Challenge' : 'Post Now'}
            </button>
        </div>
      </div>
    </div>
  );
};
