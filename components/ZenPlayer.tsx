
import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, Clock, Waves, ChevronUp, Heart, Settings2, Wind, Sparkles, RefreshCcw } from 'lucide-react';
import { SoundItem } from '../types';
import { zenAudio, MelodyThemeId, MELODY_PRESETS } from '../services/audioEngine';

interface ZenPlayerProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  currentSound?: SoundItem;
  
  // Personalization Props
  volume: number;
  onVolumeChange: (val: number) => void;
  timer: number | null;
  onSetTimer: (minutes: number | null) => void;
  mixLayerActive: boolean;
  onToggleMixLayer: () => void;
  melodyActive?: boolean;
  onToggleMelody?: () => void;
  melodyTheme?: MelodyThemeId;
  onCycleTheme?: () => void;

  // Favorite Props
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  
  // Breath Guide Trigger
  onOpenBreathGuide?: () => void;
}

type PanelMode = 'none' | 'settings';

export const ZenPlayer: React.FC<ZenPlayerProps> = ({
  isPlaying,
  onPlayPause,
  currentSound,
  volume,
  onVolumeChange,
  timer,
  onSetTimer,
  mixLayerActive,
  onToggleMixLayer,
  melodyActive = false,
  onToggleMelody,
  melodyTheme = 'morning',
  onCycleTheme,
  isFavorite = false,
  onToggleFavorite,
  onOpenBreathGuide
}) => {
  const [activePanel, setActivePanel] = useState<PanelMode>('none');

  const togglePanel = (mode: PanelMode) => {
    setActivePanel(prev => prev === mode ? 'none' : mode);
  };

  const handlePlayAction = () => {
    zenAudio.resumeContext();
    onPlayPause();
  };

  const TIMER_OPTIONS = [15, 30, 60];

  const theme = currentSound?.theme || {
    iconBg: 'bg-gray-100',
    iconText: 'text-secondary-text',
    playerBtn: 'bg-primary',
    playerAccent: 'accent-primary',
    cardBg: 'bg-white/90'
  };

  useEffect(() => {
    if (isPlaying && currentSound) {
      const config = currentSound.synthesis;
      zenAudio.play(
        config.noiseType,
        { frequency: config.frequency, q: config.q, type: config.filterType },
        config.lfo
      );
      zenAudio.setVolume(volume);
    } else {
      zenAudio.stop(2.0);
    }

    return () => {
      zenAudio.stop(1.0); 
    };
  }, [currentSound?.id, isPlaying]);

  useEffect(() => {
    zenAudio.setVolume(volume);
  }, [volume]);

  const isPanelOpen = activePanel !== 'none';
  const playerBgClass = currentSound ? currentSound.theme.cardBg : 'bg-white/90';

  return (
    <div 
      className={`
          ${playerBgClass} backdrop-blur-xl rounded-[32px] shadow-[0_-8px_30px_rgba(0,0,0,0.04)] border border-white/50 w-full transition-all duration-1000 ease-spring
          ${isPanelOpen ? 'p-6 pb-6' : 'p-3 pr-4'}
      `}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
           <div className={`
              w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-500 shrink-0
              ${isPlaying ? `${theme.playerBtn} text-white shadow-glow` : 'bg-gray-100 text-secondary-text'}
           `}>
              {currentSound && <currentSound.icon size={20} strokeWidth={2} />}
           </div>
           
           <div className="flex flex-col overflow-hidden">
             <h3 className="font-bold text-primary-text text-base truncate leading-tight">
               {currentSound ? currentSound.name : '选择声景'}
             </h3>
             <div className="flex items-center gap-1.5 h-4">
               {timer && (
                  <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                      <Clock size={8} /> {timer}m
                  </span>
               )}
               {(mixLayerActive || melodyActive) && (
                  <span className="text-[10px] bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                      <Sparkles size={8} /> {melodyActive ? MELODY_PRESETS[melodyTheme].name : '深度模式'}
                  </span>
               )}
             </div>
           </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
              onClick={onToggleFavorite}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isFavorite ? 'bg-rose-50 text-rose-500' : 'text-secondary-text'}`}
          >
              <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
          </button>

          <button
              onClick={handlePlayAction}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 ${isPlaying ? `${theme.iconBg} ${theme.iconText}` : 'bg-gray-100 text-secondary-text'}`}
          >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>

          <button
              onClick={() => togglePanel('settings')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${activePanel === 'settings' ? 'bg-gray-800 text-white' : 'text-secondary-text'}`}
          >
              {activePanel === 'settings' ? <ChevronUp size={20} /> : <Settings2 size={20} />}
          </button>
        </div>
      </div>

      <div className={`overflow-hidden transition-all duration-500 ease-spring ${isPanelOpen ? 'max-h-[28rem] opacity-100 mt-6' : 'max-h-0 opacity-0 mt-0'}`}>
          {activePanel === 'settings' && (
              <div className="flex flex-col gap-6">
                  <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs font-medium text-secondary-text">
                          <div className="flex items-center gap-2"><Volume2 size={14} /><span>主音量</span></div>
                          <span>{volume}%</span>
                      </div>
                      <input 
                          type="range" min="0" max="100" value={volume}
                          onChange={(e) => onVolumeChange(Number(e.target.value))}
                          className={`w-full h-2 bg-gray-100 rounded-full appearance-none cursor-pointer ${theme.playerAccent}`}
                      />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                      <button 
                          onClick={onToggleMixLayer}
                          className={`flex flex-col p-3 rounded-2xl border transition-all ${mixLayerActive ? 'bg-purple-50 border-purple-100' : 'bg-canvas border-gray-100'}`}
                      >
                          <div className="flex items-center justify-between mb-2">
                              <Waves size={16} className={mixLayerActive ? 'text-purple-600' : 'text-gray-400'} />
                              <div className={`w-3 h-3 rounded-full ${mixLayerActive ? 'bg-purple-500' : 'bg-gray-300'}`} />
                          </div>
                          <div className="text-left"><div className="text-xs font-bold">深度模式</div><div className="text-[10px]">物理引擎叠加</div></div>
                      </button>

                      <button 
                          onClick={onToggleMelody}
                          className={`flex flex-col p-3 rounded-2xl border transition-all relative group ${melodyActive ? 'bg-amber-50 border-amber-100' : 'bg-canvas border-gray-100'}`}
                      >
                          <div className="flex items-center justify-between mb-2">
                              <Sparkles size={16} className={melodyActive ? 'text-amber-600' : 'text-gray-400'} />
                              <div className={`w-3 h-3 rounded-full ${melodyActive ? 'bg-amber-500' : 'bg-gray-300'}`} />
                          </div>
                          <div className="text-left">
                            <div className="text-xs font-bold">旋律主题</div>
                            <div className="text-[10px] flex items-center gap-1">
                                {melodyActive ? MELODY_PRESETS[melodyTheme].name : '生成式氛围'}
                            </div>
                          </div>
                          
                          {melodyActive && (
                              <button 
                                onClick={(e) => { e.stopPropagation(); onCycleTheme?.(); }}
                                className="absolute top-2 right-2 p-1.5 rounded-full bg-white shadow-sm border border-amber-100 text-amber-600 hover:rotate-180 transition-transform duration-500"
                              >
                                <RefreshCcw size={10} />
                              </button>
                          )}
                      </button>
                  </div>

                  <div className="grid grid-cols-1">
                      <button onClick={onOpenBreathGuide} className="flex items-center justify-between p-4 rounded-2xl bg-canvas border border-gray-100">
                          <div className="flex items-center gap-3">
                             <Wind size={20} className="text-green-600" />
                             <div className="text-left"><div className="text-xs font-bold">呼吸练习</div><div className="text-[10px]">禅意同步引导</div></div>
                          </div>
                          <div className="p-1 px-3 bg-gray-100 rounded-lg text-[10px] font-bold">START</div>
                      </button>
                  </div>

                  <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-secondary-text"><Clock size={14} /><span>定时关闭</span></div>
                      <div className="grid grid-cols-4 gap-2">
                          <button onClick={() => onSetTimer(null)} className={`py-2 rounded-xl text-xs transition-all ${timer === null ? `${theme.playerBtn} text-white` : 'bg-gray-50'}`}>关闭</button>
                          {TIMER_OPTIONS.map(m => (
                              <button key={m} onClick={() => onSetTimer(m)} className={`py-2 rounded-xl text-xs transition-all ${timer === m ? `${theme.playerBtn} text-white` : 'bg-gray-50'}`}>{m}分</button>
                          ))}
                      </div>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};
