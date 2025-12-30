
import { LucideIcon } from 'lucide-react';

export interface SoundTheme {
  cardBg: string;
  iconBg: string;
  iconText: string;
  border: string;
  glow: string;
  playerBtn: string;
  playerAccent: string;
}

export interface SynthesisConfig {
  noiseType: 'white' | 'pink' | 'brown';
  filterType: BiquadFilterType;
  frequency: number;
  q: number;
  lfo?: {
    frequency: number;
    depth: number;
    target?: 'frequency' | 'gain'; // 新增：支持调制目标
  };
}

export interface SoundItem {
  id: string;
  name: string;
  icon: LucideIcon;
  theme: SoundTheme;
  description: string;
  synthesis: SynthesisConfig;
}

export interface AiResponse {
  message: string;
  suggestedSoundId: string;
}
