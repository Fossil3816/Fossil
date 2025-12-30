
import { 
  Wind, 
  CloudRain, 
  Waves, 
  Flame, 
  Trees, 
  Bird, 
  Moon,
  Coffee
} from 'lucide-react';
import { SoundItem } from './types';

export const INITIAL_SOUNDS: SoundItem[] = [
  {
    id: 'forest',
    name: '禅意森林',
    icon: Trees,
    description: '古松间的风声低语。',
    synthesis: {
      noiseType: 'pink',
      filterType: 'lowpass',
      frequency: 450,
      q: 1,
      lfo: { frequency: 0.15, depth: 200 } // 模拟风的起伏
    },
    theme: {
      cardBg: 'bg-emerald-50',
      iconBg: 'bg-emerald-100',
      iconText: 'text-emerald-700',
      border: 'border-emerald-200',
      glow: 'shadow-[0_0_15px_rgba(5,150,105,0.3)]',
      playerBtn: 'bg-emerald-500',
      playerAccent: 'accent-emerald-500'
    }
  },
  {
    id: 'rain',
    name: '绵绵细雨',
    icon: CloudRain,
    description: '窗外温柔的雨滴声。',
    synthesis: {
      noiseType: 'white',
      filterType: 'bandpass',
      frequency: 2500,
      q: 0.5
    },
    theme: {
      cardBg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      iconText: 'text-blue-600',
      border: 'border-blue-200',
      glow: 'shadow-[0_0_15px_rgba(37,99,235,0.3)]',
      playerBtn: 'bg-blue-500',
      playerAccent: 'accent-blue-500'
    }
  },
  {
    id: 'ocean',
    name: '午夜海浪',
    icon: Waves,
    description: '月光下有节奏的潮汐。',
    synthesis: {
      noiseType: 'brown',
      filterType: 'lowpass',
      frequency: 300,
      q: 2,
      lfo: { frequency: 0.08, depth: 150 } // 模拟潮汐周期
    },
    theme: {
      cardBg: 'bg-cyan-50',
      iconBg: 'bg-cyan-100',
      iconText: 'text-cyan-700',
      border: 'border-cyan-200',
      glow: 'shadow-[0_0_15px_rgba(8,145,178,0.3)]',
      playerBtn: 'bg-cyan-500',
      playerAccent: 'accent-cyan-500'
    }
  },
  {
    id: 'fire',
    name: '温暖篝火',
    icon: Flame,
    description: '木柴燃烧的噼啪声。',
    synthesis: {
      noiseType: 'brown',
      filterType: 'bandpass',
      frequency: 800,
      q: 5
    },
    theme: {
      cardBg: 'bg-orange-50',
      iconBg: 'bg-orange-100',
      iconText: 'text-orange-600',
      border: 'border-orange-200',
      glow: 'shadow-[0_0_15px_rgba(234,88,12,0.3)]',
      playerBtn: 'bg-orange-500',
      playerAccent: 'accent-orange-500'
    }
  },
  {
    id: 'wind',
    name: '高山清风',
    icon: Wind,
    description: '清冽的高山气流。',
    synthesis: {
      noiseType: 'pink',
      filterType: 'highpass',
      frequency: 800,
      q: 0.7,
      lfo: { frequency: 0.3, depth: 400 }
    },
    theme: {
      cardBg: 'bg-slate-50',
      iconBg: 'bg-slate-200',
      iconText: 'text-slate-600',
      border: 'border-slate-300',
      glow: 'shadow-[0_0_15px_rgba(71,85,105,0.2)]',
      playerBtn: 'bg-slate-500',
      playerAccent: 'accent-slate-500'
    }
  },
  {
    id: 'night',
    name: '纯净白噪',
    icon: Moon,
    description: '深度睡眠辅助。',
    synthesis: {
      noiseType: 'white',
      filterType: 'lowpass',
      frequency: 1000,
      q: 1
    },
    theme: {
      cardBg: 'bg-indigo-50',
      iconBg: 'bg-indigo-100',
      iconText: 'text-indigo-600',
      border: 'border-indigo-200',
      glow: 'shadow-[0_0_15px_rgba(79,70,229,0.3)]',
      playerBtn: 'bg-indigo-500',
      playerAccent: 'accent-indigo-500'
    }
  }
];
