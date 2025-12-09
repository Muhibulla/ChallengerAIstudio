
import React from 'react';
import { User, Bell, Lock, HelpCircle, LogOut, ChevronRight } from 'lucide-react';

export const Settings: React.FC = () => {
  const sections = [
    {
        title: "Account",
        items: [
            { icon: User, label: "Profile Information" },
            { icon: Lock, label: "Privacy & Security" },
        ]
    },
    {
        title: "Preferences",
        items: [
            { icon: Bell, label: "Notifications" },
        ]
    },
    {
        title: "Support",
        items: [
            { icon: HelpCircle, label: "Help Center" },
            { icon: LogOut, label: "Log Out", color: "text-red-500" },
        ]
    }
  ];

  return (
    <div className="max-w-2xl mx-auto pt-4 md:pt-24 px-4 pb-24">
      <h2 className="text-3xl font-black italic text-white mb-8">SETTINGS</h2>

      <div className="space-y-6">
        {sections.map((section, idx) => (
            <div key={idx}>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 ml-2">{section.title}</h3>
                <div className="bg-dark-card border border-white/5 rounded-2xl overflow-hidden">
                    {section.items.map((item, itemIdx) => (
                        <div 
                            key={item.label} 
                            className={`flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors ${itemIdx !== section.items.length - 1 ? 'border-b border-white/5' : ''}`}
                        >
                            <div className="flex items-center gap-4">
                                <item.icon size={20} className={item.color || "text-gray-300"} />
                                <span className={`font-medium ${item.color || "text-white"}`}>{item.label}</span>
                            </div>
                            <ChevronRight size={16} className="text-gray-600" />
                        </div>
                    ))}
                </div>
            </div>
        ))}
      </div>
      
      <div className="text-center mt-12 text-xs text-gray-600">
        Challenger App v1.0.0 (Beta)
      </div>
    </div>
  );
};
