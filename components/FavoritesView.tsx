import React from 'react';
import { SoundItem } from '../types';
import { SoundGrid } from './SoundGrid';
import { Heart } from 'lucide-react';

interface FavoritesViewProps {
    favorites: string[];
    allSounds: SoundItem[];
    activeSoundId: string | null;
    isPlaying: boolean;
    onSelect: (id: string) => void;
    onGoHome: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({ 
    favorites, 
    allSounds, 
    activeSoundId, 
    isPlaying, 
    onSelect,
    onGoHome
}) => {
    const favoriteSounds = allSounds.filter(s => favorites.includes(s.id));

    return (
        <div className="animate-fade-in pb-24">
            <div className="mb-6 flex items-center gap-3 px-1">
                 <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shadow-sm border border-rose-100">
                    <Heart size={20} fill="currentColor" />
                 </div>
                 <div>
                    <h2 className="text-xl font-bold text-primary-text">我的收藏</h2>
                    <p className="text-secondary-text text-xs">这里珍藏着你喜欢的频率</p>
                 </div>
            </div>

            {favoriteSounds.length > 0 ? (
                <SoundGrid 
                    sounds={favoriteSounds} 
                    activeId={activeSoundId} 
                    isPlaying={isPlaying}
                    onSelect={onSelect}
                />
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-300">
                        <Heart size={32} />
                    </div>
                    <p className="text-secondary-text font-medium">还没有收藏任何声音</p>
                    <p className="text-xs text-gray-400 mt-2 mb-6">去首页探索一下吧</p>
                    <button 
                        onClick={onGoHome}
                        className="px-6 py-2 bg-white border border-gray-200 shadow-sm rounded-full text-sm text-primary-text hover:bg-gray-50 transition-colors"
                    >
                        返回首页
                    </button>
                </div>
            )}
        </div>
    )
}