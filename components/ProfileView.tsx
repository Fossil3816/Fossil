import React, { useEffect, useState } from 'react';
import { User, Calendar, Award, TrendingUp } from 'lucide-react';

type MoodType = 'calm' | 'anxious' | 'sad' | 'none';

interface MoodRecord {
  date: string;
  mood: MoodType;
}

export const ProfileView: React.FC = () => {
  const [moodHistory, setMoodHistory] = useState<MoodRecord[]>([]);
  const [streakDays, setStreakDays] = useState(12); // Mock data
  const [topMood, setTopMood] = useState<{ mood: string, count: number }>({ mood: '平静', count: 0 });

  useEffect(() => {
    // 1. Try to load from localStorage
    const saved = localStorage.getItem('mood_history');
    let data: MoodRecord[] = [];

    if (saved) {
      data = JSON.parse(saved);
    } else {
      // 2. Generate Mock Data (Last 35 days) for the "Mood Garden" demo
      const today = new Date();
      for (let i = 34; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        
        // Randomly assign moods to simulate history
        const rand = Math.random();
        let m: MoodType = 'none';
        if (rand > 0.8) m = 'none';
        else if (rand > 0.5) m = 'calm';
        else if (rand > 0.3) m = 'anxious';
        else m = 'sad';

        data.push({
          date: d.toISOString().split('T')[0],
          mood: m
        });
      }
      // Save mock data so it persists in session
      // localStorage.setItem('mood_history', JSON.stringify(data));
    }
    setMoodHistory(data);

    // 3. Calculate Stats (Simple logic)
    const recentWeek = data.slice(-7);
    const counts: Record<string, number> = { 'calm': 0, 'anxious': 0, 'sad': 0 };
    recentWeek.forEach(r => {
      if (r.mood !== 'none') counts[r.mood] = (counts[r.mood] || 0) + 1;
    });
    
    // Find max
    let maxMood = 'calm';
    let maxCount = 0;
    Object.entries(counts).forEach(([k, v]) => {
      if (v > maxCount) {
        maxCount = v;
        maxMood = k;
      }
    });

    const moodNames: Record<string, string> = {
      'calm': '平静',
      'anxious': '焦虑',
      'sad': '难过',
      'none': '无'
    };

    setTopMood({ mood: moodNames[maxMood], count: maxCount });

  }, []);

  const getMoodColor = (mood: MoodType) => {
    switch (mood) {
      case 'calm': return 'bg-primary shadow-[0_0_8px_rgba(134,239,172,0.6)]';
      case 'anxious': return 'bg-gray-300';
      case 'sad': return 'bg-blue-300';
      default: return 'bg-transparent border-2 border-gray-200';
    }
  };

  return (
    <div className="w-full animate-fade-in pb-32">
      {/* Header Profile Info */}
      <div className="flex items-center gap-4 mb-8 bg-surface p-6 rounded-card shadow-soft border border-white/50">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-accent to-white p-1 shadow-inner">
           <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-primary-text/50">
             <User size={32} />
           </div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary-text">早安，旅行者</h2>
          <div className="flex items-center gap-2 mt-1 text-sm text-secondary-text">
            <Award size={14} className="text-primary" />
            <span>已坚持疗愈 <span className="font-bold text-primary">{streakDays}</span> 天</span>
          </div>
        </div>
      </div>

      {/* Mood Garden Calendar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="font-bold text-lg text-primary-text flex items-center gap-2">
            <Calendar size={18} className="text-secondary-text" />
            情绪花园
          </h3>
          <span className="text-xs text-secondary-text bg-surface px-2 py-1 rounded-full border border-gray-100">
            近 5 周
          </span>
        </div>

        <div className="bg-surface rounded-card p-6 shadow-soft border border-white/50">
          {/* Legend */}
          <div className="flex justify-end gap-3 mb-4 text-[10px] text-secondary-text">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary" />平静</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-gray-300" />焦虑</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-300" />难过</div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-3">
             {/* Weekday Headers */}
             {['日','一','二','三','四','五','六'].map(d => (
               <div key={d} className="text-center text-[10px] text-secondary-text mb-1">{d}</div>
             ))}

             {/* Days */}
             {moodHistory.map((record, index) => (
               <div key={index} className="aspect-square flex items-center justify-center">
                 <div 
                    className={`w-3 h-3 md:w-4 md:h-4 rounded-full transition-all duration-500 hover:scale-125 ${getMoodColor(record.mood)}`} 
                    title={`${record.date}: ${record.mood}`}
                 />
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Stats Card */}
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-card p-6 shadow-soft border border-white/50 relative overflow-hidden group">
         <div className="absolute right-0 top-0 w-24 h-24 bg-accent/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/30 transition-colors" />
         
         <div className="relative z-10">
            <h3 className="text-sm font-semibold text-secondary-text mb-1 flex items-center gap-2">
              <TrendingUp size={16} />
              本周状态
            </h3>
            <div className="flex items-end gap-2 mt-2">
               <span className="text-3xl font-bold text-primary-text">
                 {topMood.count > 0 ? topMood.mood : '暂无数据'}
               </span>
               <span className="text-sm text-secondary-text mb-1">是近期最常造访的情绪</span>
            </div>
            <p className="text-xs text-secondary-text mt-3 opacity-80 leading-relaxed">
               {topMood.mood === '平静' && "保持这份宁静，你正在慢慢找回生活的节奏。"}
               {topMood.mood === '焦虑' && "焦虑是成长的伴奏，试着多听听雨声来平复心跳。"}
               {topMood.mood === '难过' && "允许自己悲伤，眼泪也是一种排毒。给心灵放个假。"}
               {topMood.mood === '无' && "开始记录你的心情吧，哪怕只是一个简单的表情。"}
            </p>
         </div>
      </div>
    </div>
  );
};