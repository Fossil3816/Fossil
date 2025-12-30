import React from 'react';
import { SoundItem } from '../types';
import { Pause } from 'lucide-react';

interface SoundGridProps {
  sounds: SoundItem[];
  activeId: string | null;
  isPlaying: boolean;
  onSelect: (id: string) => void;
}

export const SoundGrid: React.FC<SoundGridProps> = ({ sounds, activeId, isPlaying, onSelect }) => {
  return (
    <div className="grid grid-cols-2 gap-4 pb-24">
      {sounds.map((sound) => {
        const isActive = activeId === sound.id;
        const Icon = sound.icon;
        const theme = sound.theme;

        return (
          <button
            key={sound.id}
            onClick={() => onSelect(sound.id)}
            className={`
              relative group flex flex-col items-center justify-center p-6
              rounded-card transition-all duration-300 border
              ${isActive 
                ? `bg-surface ${theme.border} ${theme.glow} scale-[1.02] shadow-md` 
                : 'bg-surface/80 border-transparent shadow-soft hover:scale-[1.02] hover:shadow-lg hover:bg-surface'
              }
            `}
          >
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors duration-300
              ${isActive ? `${theme.playerBtn} text-white` : `${theme.iconBg} ${theme.iconText}`}
            `}>
              {isActive && isPlaying ? (
                <Pause size={20} className="animate-pulse" />
              ) : (
                <Icon size={24} strokeWidth={1.5} />
              )}
            </div>
            
            <h3 className={`font-medium text-base mb-1 text-primary-text`}>
              {sound.name}
            </h3>
            <p className="text-xs text-secondary-text text-center line-clamp-1">
              {sound.description}
            </p>

            {/* Active Indicator Dot */}
            {isActive && (
              <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${theme.playerBtn} opacity-80`} />
            )}
          </button>
        );
      })}
    </div>
  );
};