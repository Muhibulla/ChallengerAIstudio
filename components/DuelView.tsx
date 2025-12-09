
import React, { useState, useRef, useEffect } from 'react';
import { Challenge, Submission, AIJudgeResult, User } from '../types';
import { judgeDuel } from '../services/geminiService';
import { X, Trophy, Swords, Sparkles, Loader2, Share2, Upload, Camera, ThumbsUp, Activity, ChevronLeft, ChevronRight } from 'lucide-react';

interface DuelViewProps {
  challenge: Challenge;
  currentUser: User;
  onBack: () => void;
  onSubmitResponse: (challengeId: string, desc: string, img: string) => void;
}

export const DuelView: React.FC<DuelViewProps> = ({ challenge, currentUser, onBack, onSubmitResponse }) => {
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(challenge.submissions?.length > 0 ? challenge.submissions![0].id : null);
  const [judgeResult, setJudgeResult] = useState<AIJudgeResult | null>(null);
  const [isJudging, setIsJudging] = useState(false);
  const [showResponseForm, setShowResponseForm] = useState(false);
  
  // Voting State
  const [votes, setVotes] = useState({ left: 12, right: 8 }); // Mock initial votes
  const [userVoted, setUserVoted] = useState<'left' | 'right' | null>(null);
  
  // Response form state
  const [responseDesc, setResponseDesc] = useState('');
  const [responseImage, setResponseImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const submissions = challenge.submissions || [];
  const selectedSubmission = submissions.find(s => s.id === selectedSubmissionId);
  const currentIndex = submissions.findIndex(s => s.id === selectedSubmissionId);

  // Auto-select first if none selected but submissions exist
  useEffect(() => {
      if (!selectedSubmissionId && submissions.length > 0) {
          setSelectedSubmissionId(submissions[0].id);
      }
  }, [submissions, selectedSubmissionId]);

  // Reset voting when switching contenders
  useEffect(() => {
    setVotes({ left: Math.floor(Math.random() * 50) + 10, right: Math.floor(Math.random() * 50) + 10 });
    setUserVoted(null);
    setJudgeResult(null);
  }, [selectedSubmissionId]);

  const handleVote = (side: 'left' | 'right') => {
      if (userVoted) return;
      setUserVoted(side);
      setVotes(prev => ({
          ...prev,
          [side]: prev[side] + 1
      }));
  };

  const handleNextContender = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (submissions.length === 0) return;
      const nextIndex = (currentIndex + 1) % submissions.length;
      setSelectedSubmissionId(submissions[nextIndex].id);
  };

  const handlePrevContender = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (submissions.length === 0) return;
      const prevIndex = (currentIndex - 1 + submissions.length) % submissions.length;
      setSelectedSubmissionId(submissions[prevIndex].id);
  };

  const totalVotes = votes.left + votes.right;
  const leftPercent = totalVotes === 0 ? 50 : Math.round((votes.left / totalVotes) * 100);
  const rightPercent = 100 - leftPercent;

  const handleJudge = async () => {
    if (!selectedSubmission) return;
    setIsJudging(true);
    setJudgeResult(null);

    const result = await judgeDuel(
        challenge.title,
        challenge.description,
        selectedSubmission.description,
        challenge.creator.name,
        selectedSubmission.user.name
    );

    setJudgeResult({
        winnerId: result.winner === challenge.creator.name ? challenge.creator.id : selectedSubmission.user.id,
        commentary: result.commentary,
        scoreA: result.scoreA,
        scoreB: result.scoreB,
        reasoning: "Analysis complete."
    });

    setIsJudging(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setResponseImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitResponse = () => {
      if (!responseDesc) return;
      const finalImage = responseImage || `https://picsum.photos/seed/${Math.random()}/400/600`;
      onSubmitResponse(challenge.id, responseDesc, finalImage);
      setShowResponseForm(false);
      setResponseDesc('');
      setResponseImage(null);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Challenge: ${challenge.title}`,
          text: `Check out this challenge on Challenger: ${challenge.description}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
    }
  };

  return (
    <div className="fixed inset-0 bg-dark-bg z-[60] overflow-y-auto animate-fadeIn">
      {/* Header */}
      <div className="sticky top-0 z-40 flex justify-between items-center p-4 bg-dark-bg/90 backdrop-blur border-b border-white/5">
        <button onClick={onBack} className="p-2 bg-white/5 rounded-full hover:bg-white/20 flex items-center gap-2 px-4 transition-colors group">
            <X size={18} className="group-hover:scale-110 transition-transform" />
            <span className="text-sm font-bold uppercase">Back</span>
        </button>
        
        <div className="flex flex-col items-center">
            <span className="font-black text-brand-coral uppercase tracking-widest text-lg italic">
                THE ARENA
            </span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Community Verdict</span>
        </div>

        <button onClick={handleShare} className="p-2 bg-brand-coral/10 rounded-full hover:bg-brand-coral/20 text-brand-coral border border-brand-coral/30 transition-colors">
            <Share2 size={18} />
        </button>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-8 pb-32">
        
        {/* SCORE BAR (Appears after voting) */}
        {userVoted && (
            <div className="mb-6 flex items-center gap-4 animate-slideUp">
                <span className="text-2xl font-black text-brand-coral italic">{leftPercent}%</span>
                <div className="flex-1 h-4 bg-dark-card rounded-full overflow-hidden border border-white/10 relative">
                    <div className="absolute inset-y-0 left-0 bg-brand-coral transition-all duration-1000 ease-out" style={{ width: `${leftPercent}%` }}></div>
                    <div className="absolute inset-y-0 right-0 bg-brand-yellow transition-all duration-1000 ease-out" style={{ width: `${rightPercent}%` }}></div>
                    {/* Center Marker */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/50 z-10"></div>
                </div>
                <span className="text-2xl font-black text-brand-yellow italic">{rightPercent}%</span>
            </div>
        )}

        {/* Main Duel Stage */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-8 mb-10">
            
            {/* ------------------- LEFT CORNER (CHALLENGER / CREATOR) ------------------- */}
            <div className={`flex-1 relative flex flex-col group`}>
                <div className={`relative rounded-2xl overflow-hidden border-2 transition-all duration-500 h-[400px] md:h-[500px]
                    ${leftPercent > 50 && userVoted ? 'border-brand-coral shadow-neon-coral scale-[1.02]' : 'border-white/10'}
                `}>
                    {/* Badges */}
                    <div className="absolute top-4 left-4 z-20 flex gap-2">
                        <div className="bg-black/60 backdrop-blur px-3 py-1 rounded text-xs font-bold text-brand-coral border border-brand-coral/30">
                            CHALLENGER
                        </div>
                        {judgeResult?.winnerId === challenge.creator.id && (
                            <div className="bg-brand-coral text-black px-3 py-1 rounded font-bold flex items-center gap-1 animate-bounce shadow-lg text-xs">
                                <Trophy size={12} /> AI PICK
                            </div>
                        )}
                    </div>

                    <img src={challenge.mediaUrl} className="w-full h-full object-cover" alt="Challenger" />
                    
                    {/* Overlay Info */}
                    <div className="absolute bottom-0 w-full bg-gradient-to-t from-black via-black/80 to-transparent p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <img src={challenge.creator.avatar} className="w-12 h-12 rounded-full border-2 border-brand-coral" />
                            <div>
                                <p className="font-black text-xl leading-none text-white italic uppercase">{challenge.creator.name}</p>
                                <p className="text-xs text-brand-coral font-bold mt-1">The Challenger</p>
                            </div>
                        </div>
                    </div>

                    {/* VOTE OVERLAY (Hidden if voted) */}
                    {!userVoted && selectedSubmission && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            <button 
                                onClick={() => handleVote('left')}
                                className="bg-brand-coral text-white px-8 py-4 rounded-full font-black text-xl uppercase tracking-widest hover:scale-110 transition-transform shadow-neon-coral border-4 border-black"
                            >
                                Vote Challenger
                            </button>
                        </div>
                    )}
                </div>
                
                {/* Mobile Vote Button (Outside image for better UX) */}
                {!userVoted && selectedSubmission && (
                    <button 
                        onClick={() => handleVote('left')}
                        className="md:hidden mt-2 bg-brand-coral/10 border border-brand-coral text-brand-coral font-bold py-3 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                        <ThumbsUp size={18} /> Vote Challenger
                    </button>
                )}
            </div>

            {/* ------------------- VS BADGE ------------------- */}
            <div className="flex flex-col items-center justify-center -my-6 md:my-0 z-20 relative pointer-events-none">
                <div className="bg-dark-bg text-white p-2 rounded-full border-4 border-white/10 shadow-2xl relative">
                    <div className="bg-gradient-to-br from-brand-coral to-brand-yellow text-transparent bg-clip-text font-black text-4xl italic px-2">
                        VS
                    </div>
                </div>
            </div>

            {/* ------------------- RIGHT CORNER (CHALLENGEE / CONTENDER) ------------------- */}
            <div className={`flex-1 relative flex flex-col group`}>
                 {selectedSubmission ? (
                    <>
                        <div className={`relative rounded-2xl overflow-hidden border-2 transition-all duration-500 h-[400px] md:h-[500px]
                            ${rightPercent > 50 && userVoted ? 'border-brand-yellow shadow-neon-yellow scale-[1.02]' : 'border-white/10'}
                        `}>
                            {/* Navigation Arrows */}
                            {submissions.length > 1 && (
                                <>
                                    <button 
                                        onClick={handlePrevContender}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button 
                                        onClick={handleNextContender}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <ChevronRight size={24} />
                                    </button>
                                </>
                            )}

                            <div className="absolute top-4 left-4 z-20 flex gap-2">
                                <div className="bg-black/60 backdrop-blur px-3 py-1 rounded text-xs font-bold text-brand-yellow border border-brand-yellow/30">
                                    CHALLENGEE
                                </div>
                                {submissions.length > 1 && (
                                    <div className="bg-black/60 backdrop-blur px-3 py-1 rounded text-xs font-bold text-white/80 border border-white/10">
                                        #{currentIndex + 1}
                                    </div>
                                )}
                                {judgeResult?.winnerId === selectedSubmission.user.id && (
                                    <div className="bg-brand-yellow text-black px-3 py-1 rounded font-bold flex items-center gap-1 animate-bounce shadow-lg text-xs">
                                        <Trophy size={12} /> AI PICK
                                    </div>
                                )}
                            </div>

                            <img src={selectedSubmission.mediaUrl} className="w-full h-full object-cover" alt="Submission" />
                            
                            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black via-black/80 to-transparent p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <img src={selectedSubmission.user.avatar} className="w-12 h-12 rounded-full border-2 border-brand-yellow" />
                                    <div>
                                        <p className="font-black text-xl leading-none text-white italic uppercase">{selectedSubmission.user.name}</p>
                                        <p className="text-xs text-brand-yellow font-bold mt-1">The Challengee</p>
                                    </div>
                                </div>
                                <p className="text-gray-300 text-sm line-clamp-2">{selectedSubmission.description}</p>
                            </div>

                            {/* VOTE OVERLAY */}
                            {!userVoted && (
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                    <button 
                                        onClick={() => handleVote('right')}
                                        className="bg-brand-yellow text-black px-8 py-4 rounded-full font-black text-xl uppercase tracking-widest hover:scale-110 transition-transform shadow-neon-yellow border-4 border-black"
                                    >
                                        Vote Challengee
                                    </button>
                                </div>
                            )}
                        </div>

                        {!userVoted && (
                            <button 
                                onClick={() => handleVote('right')}
                                className="md:hidden mt-2 bg-brand-yellow/10 border border-brand-yellow text-brand-yellow font-bold py-3 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2"
                            >
                                <ThumbsUp size={18} /> Vote Challengee
                            </button>
                        )}
                    </>
                 ) : (
                    <div className="h-[400px] md:h-[500px] bg-dark-card flex flex-col items-center justify-center p-8 text-center text-gray-500 border-2 border-dashed border-white/5 rounded-2xl group hover:border-brand-coral/50 transition-colors cursor-pointer" onClick={() => setShowResponseForm(true)}>
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Swords size={40} className="opacity-50 group-hover:text-brand-coral group-hover:opacity-100" />
                        </div>
                        <p className="text-2xl font-black italic text-gray-300 mb-2 uppercase">Arena Empty</p>
                        <p className="text-sm mb-8 max-w-xs mx-auto">This challenge is waiting for a hero. Step up and claim the glory.</p>
                        <button 
                            className="px-8 py-4 bg-brand-coral text-white font-black uppercase tracking-widest rounded-full hover:bg-white hover:text-black transition-all shadow-neon-coral flex items-center gap-2"
                        >
                            <Camera size={20} /> Accept Challenge
                        </button>
                    </div>
                 )}
            </div>
        </div>

        {/* ------------------- AI JUDGE SECTION ------------------- */}
        {selectedSubmission && (
            <div className="mb-12 border-t border-white/10 pt-8">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-black italic text-white flex items-center gap-2">
                        <Activity className="text-brand-green" /> AI ANALYST
                    </h3>
                    {userVoted && !judgeResult && !isJudging && (
                        <span className="text-xs text-gray-500 uppercase font-bold animate-pulse">Waiting for AI...</span>
                    )}
                </div>

                {!judgeResult ? (
                    <button 
                        onClick={handleJudge}
                        disabled={isJudging}
                        className="w-full py-6 bg-gradient-to-r from-dark-card to-white/5 rounded-2xl border border-white/10 flex flex-col items-center justify-center gap-2 hover:border-brand-green/50 transition-all group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-brand-green/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                        
                        {isJudging ? (
                            <>
                                <Loader2 className="animate-spin text-brand-green mb-2" size={32} />
                                <span className="text-white font-bold tracking-widest uppercase">Analyzing Technique...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="text-brand-green group-hover:scale-125 transition-transform" size={32} />
                                <span className="text-white font-black text-lg tracking-widest uppercase relative z-10">Generate AI Verdict</span>
                                <span className="text-xs text-gray-500 uppercase tracking-wide">Detailed Scoring & Commentary</span>
                            </>
                        )}
                    </button>
                ) : (
                    <div className="bg-dark-card border border-white/10 rounded-2xl overflow-hidden animate-fadeIn">
                        <div className="bg-white/5 p-4 border-b border-white/5 flex items-center gap-3">
                            <div className="bg-brand-green/20 p-2 rounded-lg">
                                <Sparkles className="text-brand-green" size={20} />
                            </div>
                            <span className="font-bold text-white uppercase tracking-wider">AI Judge Analysis</span>
                        </div>
                        
                        <div className="p-6">
                            <p className="text-xl font-medium text-white italic mb-6 leading-relaxed">"{judgeResult.commentary}"</p>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-center">
                                    <span className="block text-xs text-gray-500 font-bold uppercase mb-1">Challenger Score</span>
                                    <span className="text-4xl font-black text-brand-coral">{judgeResult.scoreA}</span>
                                </div>
                                <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-center">
                                    <span className="block text-xs text-gray-500 font-bold uppercase mb-1">Challengee Score</span>
                                    <span className="text-4xl font-black text-brand-yellow">{judgeResult.scoreB}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* ------------------- CONTENDERS LIST ------------------- */}
        <div className="mb-8">
            <h3 className="text-xl font-black italic mb-6 flex items-center gap-2 text-white">
                ALL CONTENDERS <span className="text-sm font-normal text-gray-500 not-italic ml-2">({submissions.length})</span>
            </h3>
            
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                <button 
                    onClick={() => setShowResponseForm(true)}
                    className="aspect-square bg-brand-coral/10 rounded-xl border-2 border-dashed border-brand-coral/30 flex flex-col items-center justify-center hover:bg-brand-coral/20 hover:border-brand-coral transition-colors group"
                >
                    <PlusIcon />
                    <span className="text-[10px] mt-2 font-bold uppercase text-brand-coral">Join In</span>
                </button>
                {submissions.map((sub, idx) => (
                    <div 
                        key={sub.id} 
                        onClick={() => {
                            setSelectedSubmissionId(sub.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`aspect-square relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all 
                            ${selectedSubmissionId === sub.id ? 'border-brand-yellow shadow-neon-yellow ring-2 ring-brand-yellow/20' : 'border-transparent opacity-60 hover:opacity-100'}
                        `}
                    >
                        <img src={sub.mediaUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
                        {selectedSubmissionId === sub.id && (
                            <div className="absolute top-1 right-1 bg-brand-yellow text-black text-[8px] font-bold px-1.5 py-0.5 rounded">
                                VIEWING
                            </div>
                        )}
                        <div className="absolute bottom-2 left-2 right-2">
                            <span className="text-[10px] font-bold text-white truncate block">{sub.user.name}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Response Modal */}
      {showResponseForm && (
        <div className="fixed inset-0 bg-black/95 z-[70] flex items-center justify-center p-4 backdrop-blur-xl">
            <div className="bg-dark-surface w-full max-w-lg rounded-2xl border border-white/10 p-6 shadow-2xl animate-slideUp">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-black italic text-white uppercase flex items-center gap-2">
                        <Swords className="text-brand-coral" /> Accept Challenge
                    </h3>
                    <button onClick={() => setShowResponseForm(false)} className="text-gray-500 hover:text-white"><X /></button>
                </div>

                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full h-48 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all mb-6
                    ${responseImage ? 'border-brand-coral' : 'border-gray-600 hover:border-gray-400 bg-white/5'}`}
                >
                    {responseImage ? (
                        <img src={responseImage} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                    ) : (
                        <div className="text-center text-gray-400">
                            <Upload className="mx-auto mb-2" size={32} />
                            <span className="text-sm font-bold uppercase">Upload Proof (Video/Photo)</span>
                        </div>
                    )}
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>

                <div className="mb-6">
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Your Caption</label>
                    <textarea 
                        value={responseDesc}
                        onChange={(e) => setResponseDesc(e.target.value)}
                        placeholder="I crushed this challenge because..."
                        className="w-full bg-dark-bg p-4 rounded-xl text-white h-24 focus:outline-none focus:border-brand-coral border border-white/10 resize-none"
                    />
                </div>

                <button 
                    onClick={handleSubmitResponse}
                    disabled={!responseImage || !responseDesc}
                    className="w-full py-4 rounded-xl bg-brand-coral text-white font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all shadow-neon-coral disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    Enter Arena <Swords size={18} />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

const PlusIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-coral">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
)
