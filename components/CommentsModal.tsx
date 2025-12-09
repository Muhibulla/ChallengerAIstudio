import React, { useState } from 'react';
import { X, Send, MessageCircle, Heart, CornerDownRight, Reply } from 'lucide-react';
import { Comment, User } from '../types';

interface CommentsModalProps {
  comments: Comment[];
  currentUser: User;
  onClose: () => void;
  onAddComment: (text: string, replyToId?: string) => void;
  onLikeComment: (commentId: string) => void;
}

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
  onLike: (id: string) => void;
  onReply: (comment: Comment) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, isReply = false, onLike, onReply }) => (
  <div className={`flex gap-3 ${isReply ? 'ml-8 md:ml-10 mt-2 relative' : 'mt-4'}`}>
      {isReply && (
          <div className="absolute -left-4 top-0 w-3 h-3 border-l border-b border-white/20 rounded-bl-lg"></div>
      )}
      <img 
          src={comment.userAvatar || "https://via.placeholder.com/40"} 
          alt={comment.userName} 
          className={`${isReply ? 'w-6 h-6' : 'w-8 h-8'} rounded-full border border-white/10 flex-shrink-0 object-cover`}
      />
      <div className="flex-1">
          <div className="flex items-end gap-2 mb-1">
              <span className="text-xs font-bold text-gray-300">{comment.userName}</span>
              <span className="text-[10px] text-gray-500">
                  {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
          </div>
          
          <p className="text-sm text-white mb-2 leading-relaxed">{comment.text}</p>
          
          {/* Actions */}
          <div className="flex items-center gap-4 text-xs text-gray-500 font-bold">
              <button 
                  onClick={() => onLike(comment.id)}
                  className={`flex items-center gap-1 transition-colors ${comment.likedByMe ? 'text-brand-coral' : 'hover:text-brand-coral'}`}
              >
                  <Heart size={12} className={comment.likedByMe ? 'fill-brand-coral' : ''} />
                  {comment.likes > 0 && <span>{comment.likes}</span>}
                  {comment.likes === 0 && <span>Like</span>}
              </button>
              
              <button 
                  onClick={() => onReply(comment)}
                  className="flex items-center gap-1 hover:text-white transition-colors"
              >
                  <span className="mt-0.5">Reply</span>
              </button>
          </div>

          {/* Recursive Replies */}
          {comment.replies && comment.replies.length > 0 && (
              <div className="mt-2">
                  {comment.replies.map(reply => (
                      <CommentItem 
                        key={reply.id} 
                        comment={reply} 
                        isReply={true} 
                        onLike={onLike}
                        onReply={onReply}
                      />
                  ))}
              </div>
          )}
      </div>
  </div>
);

export const CommentsModal: React.FC<CommentsModalProps> = ({ comments, currentUser, onClose, onAddComment, onLikeComment }) => {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    onAddComment(newComment, replyingTo?.id);
    setNewComment('');
    setReplyingTo(null);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex flex-col justify-end md:justify-center">
      <div className="bg-dark-surface w-full md:max-w-md md:mx-auto h-[80vh] md:h-[600px] md:rounded-2xl border-t md:border border-white/10 flex flex-col shadow-2xl animate-slideUp">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-dark-card/50 rounded-t-2xl">
            <h3 className="text-lg font-bold flex items-center gap-2 text-white">
                <MessageCircle size={20} className="text-neon-blue" />
                Comments <span className="text-gray-500 text-sm">({comments.reduce((acc, curr) => acc + 1 + (curr.replies?.length || 0), 0)})</span>
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} className="text-gray-400" />
            </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                    <MessageCircle size={48} className="mb-2" />
                    <p>No comments yet. Be the first!</p>
                </div>
            ) : (
                <div className="pb-4">
                    {comments.map(comment => (
                        <CommentItem 
                            key={comment.id} 
                            comment={comment} 
                            onLike={onLikeComment}
                            onReply={setReplyingTo}
                        />
                    ))}
                </div>
            )}
        </div>

        {/* Input Area */}
        <div className="bg-dark-card border-t border-white/10 rounded-b-2xl">
            {/* Reply Context Banner */}
            {replyingTo && (
                <div className="flex items-center justify-between px-4 py-2 bg-white/5 text-xs text-gray-300 border-b border-white/5">
                    <div className="flex items-center gap-2">
                        <CornerDownRight size={14} className="text-neon-blue" />
                        <span>Replying to <span className="font-bold text-white">@{replyingTo.userName}</span></span>
                    </div>
                    <button onClick={() => setReplyingTo(null)} className="hover:text-white">
                        <X size={14} />
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="p-4">
                <div className="flex items-center gap-2">
                    <img src={currentUser.avatar} className="w-8 h-8 rounded-full border border-white/10 object-cover" />
                    <div className="flex-1 relative">
                        <input 
                            type="text" 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder={replyingTo ? "Write a reply..." : "Add a comment..."}
                            className="w-full bg-dark-bg border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-neon-blue transition-colors"
                            autoFocus={!!replyingTo}
                        />
                        <button 
                            type="submit"
                            disabled={!newComment.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-neon-blue text-black rounded-full hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            </form>
        </div>

      </div>
    </div>
  );
};