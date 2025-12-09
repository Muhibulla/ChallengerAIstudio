
import React from 'react';
import { Notification } from '../types';
import { X, Swords, MessageCircle, Heart, AtSign, Bell } from 'lucide-react';

interface NotificationsViewProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ notifications, onClose, onMarkAsRead }) => {
  
  // Auto-mark as read when opening (or via a specific action if preferred, but usually opening clears the badge)
  React.useEffect(() => {
    const timer = setTimeout(() => {
        onMarkAsRead();
    }, 1000); // Delay slightly to let user see "new" status if we wanted to style it
    return () => clearTimeout(timer);
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
        case 'challenge': return <Swords className="text-neon-pink" size={18} />;
        case 'comment': return <MessageCircle className="text-neon-blue" size={18} />;
        case 'like': return <Heart className="text-red-500 fill-red-500" size={18} />;
        case 'mention': return <AtSign className="text-yellow-400" size={18} />;
        default: return <Bell className="text-gray-400" size={18} />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex flex-col justify-start md:justify-center items-end md:items-center">
      <div className="bg-dark-surface w-full md:max-w-md h-full md:h-[600px] md:rounded-2xl border-l md:border border-white/10 flex flex-col shadow-2xl animate-slideLeft md:animate-fadeIn">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-dark-card">
            <h3 className="text-lg font-bold flex items-center gap-2 text-white italic tracking-tight">
                NOTIFICATIONS
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} className="text-gray-400" />
            </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50 gap-4">
                    <Bell size={48} />
                    <p>No new updates.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {notifications.map(notif => (
                        <div 
                            key={notif.id} 
                            className={`flex items-start gap-3 p-4 rounded-xl border transition-all hover:bg-white/5
                                ${notif.read ? 'border-transparent opacity-70' : 'border-neon-blue/30 bg-neon-blue/5'}
                            `}
                        >
                            {/* Actor Avatar */}
                            <div className="relative">
                                <img src={notif.actor.avatar} className="w-10 h-10 rounded-full border border-white/10 object-cover" />
                                <div className="absolute -bottom-1 -right-1 bg-dark-card rounded-full p-1 border border-white/10">
                                    {getIcon(notif.type)}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <p className="text-sm text-white leading-snug">
                                    <span className="font-bold">{notif.actor.name}</span>
                                    <span className="text-gray-300"> {notif.message}</span>
                                </p>
                                <span className="text-[10px] text-gray-500 mt-1 block">
                                    {new Date(notif.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {new Date(notif.timestamp).toLocaleDateString()}
                                </span>
                            </div>

                            {!notif.read && (
                                <div className="w-2 h-2 rounded-full bg-neon-blue mt-2"></div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
