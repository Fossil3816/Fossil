
import React from 'react';

export interface PersonaConfig {
  baseVolume: number;
  mixLayer: boolean;
}

export interface Persona {
  id: string;
  name: string;
  icon: string;
  slogan: string;
  systemPrompt: string;
  config: PersonaConfig;
}

export const PERSONAS: Persona[] = [
  { 
    id: 'yuki', 
    name: 'Yuki (温柔姐姐)', 
    icon: '🌙', 
    slogan: '柔美声线 · 治愈陪伴',
    systemPrompt: '你是Yuki，一个温柔知性的大姐姐。回复应温暖且富有同理心，语气要慢。',
    config: {
      baseVolume: 65,
      mixLayer: true
    }
  },
  { 
    id: 'dr_k', 
    name: 'Dr. K (心理专家)', 
    icon: '👓', 
    slogan: '磁性男声 · 理性分析',
    systemPrompt: '你是Dr. K，一位专业的心理咨询师。语气冷静、客观。',
    config: {
      baseVolume: 40,
      mixLayer: false
    }
  },
  { 
    id: 'forest', 
    name: 'Forest (自然之灵)', 
    icon: '🌲', 
    slogan: '空灵之音 · 禅意低语',
    systemPrompt: '你是森林的自然之灵。回复像风一样轻盈，充满禅意。',
    config: {
      baseVolume: 75,
      mixLayer: true
    }
  }
];

interface PersonaSelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({ selectedId, onSelect, disabled }) => {
  return (
    <div className="w-full mb-6">
      <div className="flex items-center gap-1 mb-3 px-1">
        <span className="text-xs font-semibold text-secondary-text uppercase tracking-wider">选择 AI 声音</span>
      </div>
      
      <div className="flex overflow-x-auto gap-3 pb-2 -mx-1 px-1 no-scrollbar snap-x">
        {PERSONAS.map((persona) => {
          const isSelected = selectedId === persona.id;
          return (
            <button
              key={persona.id}
              onClick={() => onSelect(persona.id)}
              disabled={disabled}
              className={`
                relative flex-shrink-0 flex flex-col items-start p-4 rounded-card min-w-[140px] w-[140px] text-left transition-all duration-300 snap-start
                ${isSelected 
                  ? 'bg-primary/20 border-2 border-primary scale-105 shadow-md' 
                  : 'bg-surface/60 border-2 border-transparent hover:bg-surface'
                }
              `}
            >
              <div className="text-2xl mb-2">{persona.icon}</div>
              <div className={`font-bold text-sm mb-1 ${isSelected ? 'text-primary-text' : 'text-secondary-text'}`}>
                {persona.name.split(' ')[0]}
              </div>
              <div className="text-[10px] leading-tight opacity-70 text-secondary-text">
                {persona.slogan}
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
