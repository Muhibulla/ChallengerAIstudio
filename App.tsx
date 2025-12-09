
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChallengeCard } from './components/ChallengeCard';
import { CreateChallenge } from './components/CreateChallenge';
import { DuelView } from './components/DuelView';
import { ChallengeHub } from './components/ChallengeHub';
import { Search } from './components/Search';
import { Settings } from './components/Settings';
import { CommentsModal } from './components/CommentsModal';
import { UserProfile } from './components/UserProfile';
import { NotificationsView } from './components/NotificationsView';
import { TopBar } from './components/TopBar'; // Import TopBar
import { Challenge, User, ViewState, Submission, Comment, Notification } from './types';
import { Loader2, Plus } from 'lucide-react';

// Mock Data
const MOCK_USER_INITIAL: User = {
  id: 'u1',
  uuid: '111-111-1111',
  name: 'Alex "The Ace"',
  avatar: 'https://picsum.photos/id/64/100/100',
  bio: 'Chasing adrenaline and crushing challenges.',
  stats: { wins: 12, challenges: 20, reputation: 1250, xp: 3450, streak: 5 }
};

const OTHER_USERS: User[] = [
    { id: 'u2', uuid: '222-222-2222', name: 'Jordan B.', avatar: 'https://picsum.photos/id/1005/100/100', stats: { wins: 40, challenges: 52, reputation: 3420 } },
    { id: 'u3', uuid: '333-333-3333', name: 'Kobe Fan', avatar: 'https://picsum.photos/id/338/100/100', stats: { wins: 5, challenges: 10, reputation: 600 } },
    { id: 'u4', uuid: '444-444-4444', name: 'Sarah Arts', avatar: 'https://picsum.photos/id/65/100/100', stats: { wins: 22, challenges: 25, reputation: 1890 } },
    { id: 'u5', uuid: '555-555-5555', name: 'GuitarGuy', avatar: 'https://picsum.photos/id/342/100/100', stats: { wins: 50, challenges: 60, reputation: 4100 } },
    { id: 'u6', uuid: '666-666-6666', name: 'DanceQueen', avatar: 'https://picsum.photos/id/449/100/100', stats: { wins: 18, challenges: 30, reputation: 1540 } },
    MOCK_USER_INITIAL
];

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'c_multi',
    type: 'challenge',
    title: 'Urban Parkour: Rooftop Run',
    description: 'Get from Building A to Building B in under 60 seconds. Style points for flips. Safety first!',
    category: 'Sports',
    creator: MOCK_USER_INITIAL, // Alex (A)
    mediaUrl: 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?q=80&w=2000&auto=format&fit=crop', // Epic roof jump
    tags: ['Parkour', 'Freerunning', 'Adrenaline'],
    difficulty: 'Pro',
    status: 'Active',
    participantsCount: 42,
    timestamp: Date.now(),
    likes: 892,
    likedByMe: false,
    comments: [],
    submissions: [
        {
            id: 's_m1',
            challengeId: 'c_multi',
            user: OTHER_USERS[0], // Jordan
            description: 'That jump at the end was scary! Cleared the gap though.',
            mediaUrl: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?q=80&w=1200&auto=format&fit=crop', // Silhouette sunset
            votes: 120,
            timestamp: Date.now() - 100000
        },
        {
            id: 's_m2',
            challengeId: 'c_multi',
            user: OTHER_USERS[1], // Kobe Fan
            description: 'Smooth flow > speed. Check the landing.',
            mediaUrl: 'https://images.unsplash.com/photo-1520352823747-27f269b7a3c9?q=80&w=1200&auto=format&fit=crop', // Backflip
            votes: 85,
            timestamp: Date.now() - 200000
        },
        {
            id: 's_m3',
            challengeId: 'c_multi',
            user: OTHER_USERS[4], // GuitarGuy
            description: 'Did a kong vault over the vent. Almost slipped!',
            mediaUrl: 'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?q=80&w=1200&auto=format&fit=crop', // Climbing/Hanging
            votes: 200,
            timestamp: Date.now() - 300000
        },
        {
            id: 's_m4',
            challengeId: 'c_multi',
            user: OTHER_USERS[5], // DanceQueen
            description: 'Incorporated some dance moves into the landing.',
            mediaUrl: 'https://images.unsplash.com/photo-1500468776754-563866c1e430?q=80&w=1200&auto=format&fit=crop', // High jump
            votes: 310,
            timestamp: Date.now() - 400000
        }
    ]
  },
  {
    id: 'c1',
    type: 'challenge',
    title: 'Blindfold 3-Pointer',
    description: 'Score a 3-pointer while blindfolded. Ball must not touch rim. Video needs to show the blindfold clearly.',
    category: 'Sports',
    creator: OTHER_USERS[0],
    mediaUrl: 'https://picsum.photos/id/158/800/800', // Court
    tags: ['Basketball', 'TrickShot', 'Skill'],
    difficulty: 'Hard',
    status: 'Active',
    participantsCount: 12,
    timestamp: Date.now(),
    likes: 34,
    comments: [
        { id: 'cm1', userId: 'u2', userName: 'Jordan B.', userAvatar: OTHER_USERS[0].avatar, text: 'This is impossible!', timestamp: Date.now() - 50000, likes: 5, likedByMe: false, replies: [] },
        { id: 'cm2', userId: 'u6', userName: 'DanceQueen', userAvatar: OTHER_USERS[4].avatar, text: 'Watching this on repeat.', timestamp: Date.now() - 20000, likes: 2, likedByMe: true, replies: [] }
    ],
    submissions: [
        {
            id: 's1',
            challengeId: 'c1',
            user: OTHER_USERS[1],
            description: 'Took me 50 tries but I got it! Swish.',
            mediaUrl: 'https://picsum.photos/id/453/800/800',
            votes: 15,
            timestamp: Date.now() - 100000
        }
    ]
  },
  {
    id: 'p1',
    type: 'regular',
    title: 'Morning Yoga Flow',
    description: 'Starting the day with some peace and stretching. Who else is up early?',
    category: 'Fitness',
    creator: OTHER_USERS[2],
    mediaUrl: 'https://picsum.photos/id/338/800/800',
    tags: ['Yoga', 'MorningRoutine'],
    likes: 124,
    likedByMe: true,
    comments: [],
    timestamp: Date.now() - 200000,
  },
  {
    id: 'c2',
    type: 'challenge',
    title: 'Neon Portrait Painting',
    description: 'Paint a portrait using only neon colors. Must be done in under 30 minutes.',
    category: 'Art',
    creator: OTHER_USERS[2],
    mediaUrl: 'https://picsum.photos/id/454/800/800',
    tags: ['Art', 'SpeedPaint', 'Neon'],
    difficulty: 'Medium',
    status: 'Active',
    participantsCount: 5,
    timestamp: Date.now() - 500000,
    likes: 45,
    comments: [],
    submissions: []
  },
  {
    id: 'p2',
    type: 'regular',
    title: 'New Guitar Riff',
    description: 'Just wrote this, thinking of turning it into a full song. Thoughts?',
    category: 'Music',
    creator: OTHER_USERS[3],
    mediaUrl: 'https://picsum.photos/id/342/800/800',
    tags: ['Guitar', 'OriginalMusic'],
    likes: 89,
    comments: [
        { id: 'cm3', userId: 'u1', userName: 'Alex', userAvatar: MOCK_USER_INITIAL.avatar, text: 'Sounds epic man.', timestamp: Date.now(), likes: 10, likedByMe: false, replies: [] }
    ],
    timestamp: Date.now() - 800000,
  },
  {
    id: 'c3',
    type: 'challenge',
    title: 'Acoustic Cover: Bohemian Rhapsody',
    description: 'Sing the operatic section of Bohemian Rhapsody with just a guitar.',
    category: 'Music',
    creator: OTHER_USERS[3],
    mediaUrl: 'https://picsum.photos/id/145/800/800',
    tags: ['Music', 'Vocals', 'ClassicRock'],
    difficulty: 'Pro',
    status: 'Active',
    participantsCount: 45,
    likes: 210,
    comments: [],
    timestamp: Date.now() - 1000000,
    submissions: []
  },
  {
    id: 'c4',
    type: 'challenge',
    title: 'No-Hit Elden Ring Boss',
    description: 'Defeat Malenia without taking a single hit. Must show full health bar in video.',
    category: 'Gaming',
    creator: OTHER_USERS[1],
    mediaUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop',
    tags: ['Gaming', 'EldenRing', 'NoHit'],
    difficulty: 'Pro',
    status: 'Active',
    participantsCount: 89,
    timestamp: Date.now() - 1200000,
    likes: 450,
    comments: [],
    submissions: []
  }
];

const INITIAL_NOTIFICATIONS: Notification[] = [
    {
        id: 'n1',
        type: 'challenge',
        actor: OTHER_USERS[0],
        message: 'challenged you to "Blindfold 3-Pointer"',
        targetId: 'c1',
        timestamp: Date.now() - 100000,
        read: false
    },
    {
        id: 'n2',
        type: 'mention',
        actor: OTHER_USERS[2],
        message: 'mentioned you in a comment: "@Alex you gotta try this!"',
        targetId: 'p1',
        timestamp: Date.now() - 500000,
        read: false
    },
    {
        id: 'n3',
        type: 'like',
        actor: OTHER_USERS[4],
        message: 'liked your post "Weekend Vibes"',
        timestamp: Date.now() - 800000,
        read: true
    },
    {
        id: 'n4',
        type: 'comment',
        actor: OTHER_USERS[1],
        message: 'commented on your challenge: "Are you serious??"',
        targetId: 'c3',
        timestamp: Date.now() - 900000,
        read: true
    }
];

function App() {
  const [view, setView] = useState<ViewState>('feed');
  const [selectedCategory, setSelectedCategory] = useState('trending');
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USER_INITIAL);
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Streak State
  const [streakDays, setStreakDays] = useState(12);
  const [hoursLeft, setHoursLeft] = useState(4);
  const [minutesLeft, setMinutesLeft] = useState(23);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogoClick = () => {
    if (view === 'feed') {
        setIsRefreshing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Simulate refresh delay
        setTimeout(() => {
            setIsRefreshing(false);
            setSelectedCategory('trending');
        }, 800);
    } else {
        setView('feed');
        setSelectedCategory('trending');
    }
  };

  const handleCategorySelect = (category: string) => {
      setSelectedCategory(category);
      setView('feed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateChallenge = (data: Partial<Challenge>) => {
    const newChallenge: Challenge = {
      ...data as Challenge,
      id: `c${Date.now()}`,
      // Ensure the type is preserved from the child component, default to challenge if missing
      type: data.type || 'challenge', 
      timestamp: Date.now(),
      likes: 0,
      comments: []
    };
    setChallenges([newChallenge, ...challenges]);
    setView('feed');
    setSelectedCategory('trending'); // Reset to trending to see the new post
  };

  const handleSubmitResponse = (challengeId: string, desc: string, img: string) => {
      const newSubmission: Submission = {
          id: `s${Date.now()}`,
          challengeId,
          user: currentUser,
          description: desc,
          mediaUrl: img,
          votes: 0,
          timestamp: Date.now()
      };

      setChallenges(prev => prev.map(c => {
          if (c.id === challengeId) {
              return {
                  ...c,
                  participantsCount: (c.participantsCount || 0) + 1,
                  submissions: c.submissions ? [newSubmission, ...c.submissions] : [newSubmission]
              };
          }
          return c;
      }));
      
      if (selectedChallenge && selectedChallenge.id === challengeId) {
          setSelectedChallenge(prev => prev ? ({
               ...prev,
               participantsCount: (prev.participantsCount || 0) + 1,
               submissions: prev.submissions ? [newSubmission, ...prev.submissions] : [newSubmission]
          }) : null);
      }
  };

  const handleLike = (id: string) => {
    setChallenges(prev => prev.map(c => {
      if (c.id === id) {
        const isLiked = !!c.likedByMe;
        return {
          ...c,
          likedByMe: !isLiked,
          likes: (c.likes || 0) + (isLiked ? -1 : 1)
        };
      }
      return c;
    }));
  };

  const handleAddComment = (text: string, replyToId?: string) => {
      if (!activeCommentPostId) return;

      const newComment: Comment = {
          id: `cm${Date.now()}`,
          userId: currentUser.id,
          userName: currentUser.name,
          userAvatar: currentUser.avatar,
          text: text,
          timestamp: Date.now(),
          likes: 0,
          likedByMe: false,
          replies: []
      };

      setChallenges(prev => prev.map(c => {
          if (c.id === activeCommentPostId) {
              if (replyToId && c.comments) {
                  // Add reply to specific comment
                  return {
                      ...c,
                      comments: c.comments.map(comment => {
                          if (comment.id === replyToId) {
                              return {
                                  ...comment,
                                  replies: comment.replies ? [...comment.replies, newComment] : [newComment]
                              };
                          }
                          return comment;
                      })
                  };
              }
              // Add top-level comment
              return {
                  ...c,
                  comments: c.comments ? [newComment, ...c.comments] : [newComment]
              };
          }
          return c;
      }));
  };

  const handleLikeComment = (commentId: string) => {
      if (!activeCommentPostId) return;

      setChallenges(prev => prev.map(c => {
          if (c.id === activeCommentPostId && c.comments) {
              const updateCommentLike = (comment: Comment): Comment => {
                  if (comment.id === commentId) {
                      return {
                          ...comment,
                          likedByMe: !comment.likedByMe,
                          likes: comment.likes + (comment.likedByMe ? -1 : 1)
                      };
                  }
                  if (comment.replies) {
                      return {
                          ...comment,
                          replies: comment.replies.map(updateCommentLike)
                      };
                  }
                  return comment;
              };

              return {
                  ...c,
                  comments: c.comments.map(updateCommentLike)
              };
          }
          return c;
      }));
  };

  const handleMarkNotificationsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const activePostForComments = challenges.find(c => c.id === activeCommentPostId);

  // Filter Logic
  const filteredChallenges = challenges.filter(c => {
      if (selectedCategory === 'trending') return true;
      if (selectedCategory === 'creative') return ['Art', 'Music', 'Dance'].includes(c.category);
      // Case insensitive match
      return c.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="min-h-screen pb-20 md:pb-0 bg-dark-bg text-white font-sans">
      
      {/* New Top Bar */}
      <TopBar 
        user={currentUser}
        unreadNotifications={unreadCount}
        onProfileClick={() => setShowProfileModal(true)}
        onNotificationClick={() => setShowNotifications(true)}
        onLogoClick={handleLogoClick}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
        isVisible={view !== 'duel'}
      />

      {/* Main Content Area (Reduced padding since TopBar is smaller) */}
      <main className="pt-20 px-4 max-w-4xl mx-auto">
        {view === 'feed' && (
            <div className="max-w-2xl mx-auto animate-fadeIn">
                {isRefreshing ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
                        <Loader2 className="animate-spin text-neon-blue" size={40} />
                        <p className="text-sm font-bold tracking-widest text-neon-blue">REFRESHING FEED...</p>
                    </div>
                ) : (
                    <>
                        {/* Stories / Active Users Rail (New Feed Slide Bar) */}
                        <div className="mb-8 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                            {/* Create Story Button */}
                            <div className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0">
                                <div className="w-12 h-12 rounded-full border-2 border-white/10 bg-white/5 flex items-center justify-center relative group-hover:border-neon-blue transition-colors">
                                    <img src={currentUser.avatar} className="w-full h-full rounded-full opacity-50 object-cover" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="bg-neon-blue rounded-full p-1 shadow-lg">
                                            <Plus size={16} className="text-black" />
                                        </div>
                                    </div>
                                </div>
                                <span className="text-[10px] text-gray-400 group-hover:text-neon-blue transition-colors">Your Story</span>
                            </div>

                            {/* Other Users */}
                            {OTHER_USERS.map((u, i) => (
                                <div key={u.id} className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0">
                                    <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-brand-coral to-brand-yellow hover:scale-105 transition-transform">
                                        <div className="w-full h-full rounded-full border-2 border-dark-bg overflow-hidden">
                                            <img src={u.avatar} className="w-full h-full object-cover" />
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-gray-300 font-medium truncate w-16 text-center">{u.name.split(' ')[0]}</span>
                                </div>
                            ))}
                        </div>

                        {/* Empty State */}
                        {filteredChallenges.length === 0 && (
                            <div className="text-center py-20 opacity-50">
                                <p className="text-lg font-bold">No posts in this category yet.</p>
                                <p className="text-sm">Be the first to post!</p>
                            </div>
                        )}

                        {filteredChallenges.map(c => (
                            <ChallengeCard 
                                key={c.id} 
                                challenge={c} 
                                onSelect={(c) => {
                                    setSelectedChallenge(c);
                                    setView('duel');
                                }} 
                                onLike={handleLike}
                                onComment={(id) => setActiveCommentPostId(id)}
                            />
                        ))}
                    </>
                )}
            </div>
        )}

        {view === 'search' && <Search />}

        {view === 'hub' && (
            <ChallengeHub 
                users={[currentUser, ...OTHER_USERS.filter(u => u.id !== currentUser.id)]} 
                challenges={challenges}
            />
        )}

        {view === 'settings' && <Settings />}

        {view === 'duel' && selectedChallenge && (
            <DuelView 
                challenge={selectedChallenge}
                currentUser={currentUser}
                onBack={() => setView('feed')}
                onSubmitResponse={handleSubmitResponse}
            />
        )}
      </main>

      {/* Modals & Overlays */}
      {view === 'create' && (
        <CreateChallenge 
            currentUser={currentUser}
            onClose={() => setView('feed')}
            onSubmit={handleCreateChallenge}
        />
      )}

      {activeCommentPostId && activePostForComments && (
          <CommentsModal 
            comments={activePostForComments.comments || []}
            currentUser={currentUser}
            onClose={() => setActiveCommentPostId(null)}
            onAddComment={handleAddComment}
            onLikeComment={handleLikeComment}
          />
      )}

      {showProfileModal && (
          <UserProfile 
            user={currentUser}
            streak={{ days: streakDays, hours: hoursLeft, minutes: minutesLeft }}
            onClose={() => setShowProfileModal(false)}
            onUpdateUser={setCurrentUser}
          />
      )}

      {showNotifications && (
          <NotificationsView 
            notifications={notifications}
            onClose={() => setShowNotifications(false)}
            onMarkAsRead={handleMarkNotificationsRead}
          />
      )}

      {/* Bottom Navigation */}
      <Navbar currentView={view} setView={setView} />
    </div>
  );
}

export default App;
