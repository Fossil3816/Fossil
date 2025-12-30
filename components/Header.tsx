import React from 'react';
import { Sparkles, User, Heart } from 'lucide-react';

interface HeaderProps {
    onAiClick?: () => void;
    onProfileClick?: () => void;
    onFavoritesClick?: () => void;
    currentView?: 'home' | 'profile' | 'favorites';
}

export const Header: React.FC<HeaderProps> = ({ 
    onAiClick, 
    onProfileClick, 
    onFavoritesClick, 
    currentView = 'home' 
}) => {
  
  // Helper to determine title
  const getTitle = () => {
      switch(currentView) {
          case 'profile': return '个人中心';
          case 'favorites': return '我的收藏';
          default: return 'AuraSound';
      }
  };

  return (
    <header className="pt-8 pb-4 px-6 flex items-center justify-between sticky top-0 z-30 bg-transparent">
      {/* Title / Logo Area */}
      <div 
        className="flex items-center gap-3 cursor-pointer" 
        onClick={() => onProfileClick && currentView !== 'home' ? onProfileClick() : null} // Simple back logic
      >
        {currentView === 'home' ? (
            <>
                <div className="w-9 h-9 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-glow rotate-3">
                    <span className="font-bold text-white text-lg">A</span>
                </div>
                <h1 className="text-xl font-bold text-primary-text tracking-tight">AuraSound</h1>
            </>
        ) : (
             <h1 className="text-xl font-bold text-primary-text tracking-tight">{getTitle()}</h1>
        )}
      </div>

      {/* Right Navigation */}
      <div className="flex items-center gap-3">
        
        {/* AI Button (Only on Home) */}
        {currentView === 'home' && (
            <button 
                onClick={onAiClick}
                className="p-2.5 rounded-full bg-white/80 backdrop-blur-sm shadow-soft text-secondary-text hover:text-primary hover:shadow-glow transition-all duration-300"
                aria-label="打开 AI 调音"
            >
                <Sparkles size={20} />
            </button>
        )}

        {/* Favorites Button */}
        <button
            onClick={onFavoritesClick}
            className={`
                p-2.5 rounded-full shadow-soft transition-all duration-300 border border-white/50
                ${currentView === 'favorites'
                    ? 'bg-rose-50 text-rose-500 ring-2 ring-rose-100'
                    : 'bg-white/80 text-secondary-text hover:text-rose-400 hover:bg-rose-50'
                }
            `}
            aria-label="我的收藏"
        >
            <Heart size={20} fill={currentView === 'favorites' ? "currentColor" : "none"} />
        </button>
        
        {/* Profile Button */}
        <button 
            onClick={onProfileClick}
            className={`
                w-10 h-10 rounded-full flex items-center justify-center shadow-soft transition-all duration-300 overflow-hidden border border-white/50
                ${currentView === 'profile' 
                    ? 'ring-2 ring-primary ring-offset-2' 
                    : 'hover:scale-105'
                }
            `}
            aria-label={currentView === 'home' ? "个人中心" : "返回首页"}
        >
            <div className="w-full h-full bg-gradient-to-tr from-accent to-gray-100 flex items-center justify-center">
                 {currentView === 'profile' ? (
                     <div className="w-2 h-2 rounded-full bg-primary" />
                 ) : (
                     <User size={20} className="text-secondary-text/80" />
                 )}
            </div>
        </button>
      </div>
    </header>
  );
};