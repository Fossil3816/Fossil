import React from 'react';
import { Play, Pause, Volume2, SkipBack, SkipForward } from 'lucide-react';
import { SoundItem } from '../types';

interface PlayerControlProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  currentSound?: SoundItem;
}

export const PlayerControl: React.FC<PlayerControlProps> = ({
  isPlaying,
  onPlayPause,
  volume,
  onVolumeChange,
  currentSound
}) => {
  return (
    <div className="bg-surface/90 backdrop-blur-md rounded-card p-4 shadow-soft border border-white/20">
      
      {/* Sound Info */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex flex-col">
          <span className="text-xs text-secondary-text uppercase tracking-wider font-semibold">正在播放</span>
          <span className="text-sm font-medium text-primary-text">
            {currentSound ? currentSound.name : '点击播放'}
          </span>
        </div>
        <div className="h-10 w-10 flex items-center justify-center bg-accent/30 rounded-full text-primary-text">
            {currentSound ? <currentSound.icon size={18} /> : <div className="w-2 h-2 bg-secondary-text rounded-full" />}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4">
        
        {/* Play/Pause Main Button - The 'Star' of the Design System */}
        <div className="flex items-center gap-4 flex-1 justify-center">
            <button className="text-secondary-text hover:text-primary-text transition-colors">
                <SkipBack size={20} />
            </button>

            <button 
            onClick={onPlayPause}
            className="w-16 h-16 bg-primary text-primary-text rounded-btn flex items-center justify-center shadow-glow transform transition-transform active:scale-95 hover:brightness-105"
            aria-label={isPlaying ? "暂停" : "播放"}
            >
            {isPlaying ? (
                <Pause size={28} fill="currentColor" className="text-primary-text" />
            ) : (
                <Play size={28} fill="currentColor" className="text-primary-text ml-1" />
            )}
            </button>

            <button className="text-secondary-text hover:text-primary-text transition-colors">
                <SkipForward size={20} />
            </button>
        </div>
      </div>

      {/* Volume Slider - Subtle */}
      <div className="flex items-center gap-3 mt-4 px-2">
        <Volume2 size={16} className="text-secondary-text" />
        <input 
            type="range" 
            min="0" 
            max="100" 
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
        />
      </div>
    </div>
  );
};