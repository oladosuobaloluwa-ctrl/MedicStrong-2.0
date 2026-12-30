import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { LeaderboardUser } from '../types/index.ts';
import { Search, Swords, Zap } from 'lucide-react';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface Props {
  onChallengeUser: (user: LeaderboardUser) => void;
}

export const LeaderboardView: React.FC<Props> = ({ onChallengeUser }) => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [filterType, setFilterType] = useState<'global' | 'university' | 'level'>('global');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        let url = '/api/leaderboard';
        if (filterType === 'university' && user?.university) {
          url += `?university=${encodeURIComponent(user.university.split(',')[0])}`;
        } else if (filterType === 'level' && user?.levelOfStudy) {
          url += `?level=${encodeURIComponent(user.levelOfStudy)}`;
        }
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setLeaderboard(data.leaderboard || []);
        }
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [filterType, user]);

  const filtered = leaderboard.filter(
    u =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.university.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
        <div>
          <span className="text-[11px] uppercase font-bold text-[#1D4ED8] dark:text-[#60A5FA] tracking-wider">
            Academic Rankings
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            Scholars Leaderboard
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
            Ranked by XP earned from file quizzes, study sessions, and peer duels.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFF6FF] dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold w-full sm:w-auto">
          {[
            { id: 'global', label: 'Global' },
            { id: 'university', label: 'My School' },
            { id: 'level', label: 'My Year' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id as typeof filterType)}
              className={`flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filterType === tab.id
                  ? 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9] font-bold shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      {filterType === 'global' && filtered.length >= 3 && !search && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end pt-2">
          {/* Rank 2 */}
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-[#E2E8F0] dark:border-[#334155] text-center space-y-2 order-2 sm:order-1">
            <span className="text-xs font-black uppercase tracking-wider text-[#475569] dark:text-[#9AA89D]">
              #2 · Silver
            </span>
            <img
              src={resolveSafeAvatar(filtered[1].avatar, filtered[1].name)}
              alt={filtered[1].name}
              className="w-16 h-16 rounded-full mx-auto object-cover border-2 border-[#CBD5E1] dark:border-[#334155]"
            />
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">{filtered[1].name}</h4>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">{filtered[1].university}</p>
            </div>
            <div className="text-sm font-black text-[#1D4ED8] dark:text-[#60A5FA]">
              {filtered[1].xp.toLocaleString()} XP
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#9AA89D]">
              Level {filtered[1].level} · {filtered[1].levelTitle}
            </div>
          </div>

          {/* Rank 1 */}
          <div className="bg-[#0F172A] text-white rounded-2xl p-6 border-2 border-[#3B82F6] text-center space-y-2 order-1 sm:order-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#FCD34D]">#1 · Top Scholar</span>
            <img
              src={resolveSafeAvatar(filtered[0].avatar, filtered[0].name)}
              alt={filtered[0].name}
              className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-[#93C5FD]"
            />
            <div>
              <h4 className="text-base font-extrabold text-white truncate">{filtered[0].name}</h4>
              <p className="text-xs text-[#93C5FD] truncate">{filtered[0].university}</p>
            </div>
            <div className="text-lg font-black text-[#FAF3E3] flex items-center justify-center gap-1">
              <Zap className="w-4 h-4 fill-current text-[#FCD34D]" />
              <span>{filtered[0].xp.toLocaleString()} XP</span>
            </div>
            <div className="text-[11px] text-[#CBD5E1]">
              Level {filtered[0].level} · {filtered[0].levelTitle}
            </div>
          </div>

          {/* Rank 3 */}
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-[#E2E8F0] dark:border-[#334155] text-center space-y-2 order-3">
            <span className="text-xs font-black uppercase tracking-wider text-[#8C4A27] dark:text-[#E07A5F]">
              #3 · Bronze
            </span>
            <img
              src={resolveSafeAvatar(filtered[2].avatar, filtered[2].name)}
              alt={filtered[2].name}
              className="w-16 h-16 rounded-full mx-auto object-cover border-2 border-[#E3D3B3] dark:border-[#5C461B]"
            />
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">{filtered[2].name}</h4>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">{filtered[2].university}</p>
            </div>
            <div className="text-sm font-black text-[#1D4ED8] dark:text-[#60A5FA]">
              {filtered[2].xp.toLocaleString()} XP
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#9AA89D]">
              Level {filtered[2].level} · {filtered[2].levelTitle}
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search student name or medical school..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full min-h-[46px] text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F1F5F9]"
        />
      </div>

      {/* Roster */}
      <div className="bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#475569] dark:text-[#94A3B8]">Loading rankings...</div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]/60 dark:divide-[#334155]">
            {filtered.map(item => {
              const isCurrentUser = item.id === user?.id;
              return (
                <div
                  key={item.id}
                  className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
                    isCurrentUser
                      ? 'bg-[#EFF6FF] dark:bg-[#1E3327] font-semibold'
                      : 'hover:bg-[#FFFFFF] dark:hover:bg-[#1E293B]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 text-center font-bold text-xs text-[#475569] dark:text-[#9AA89D] shrink-0">
                      #{item.rank}
                    </div>
                    <img
                      src={resolveSafeAvatar(item.avatar, item.name)}
                      alt={item.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0] dark:border-[#334155] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate flex items-center gap-1.5">
                        <span className="truncate">{item.name}</span>
                        {isCurrentUser && (
                          <span className="text-[10px] text-[#1D4ED8] dark:text-[#60A5FA] font-extrabold uppercase">
                            · You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                        {item.university} · {item.levelOfStudy}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs text-[#475569] dark:text-[#94A3B8] font-medium">
                        {item.currentStreak}d streak
                      </div>
                      <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">{item.accuracy}% acc</div>
                    </div>

                    <div className="text-right min-w-[68px]">
                      <div className="text-xs sm:text-sm font-black text-[#0F172A] dark:text-[#F1F5F9]">
                        {item.xp.toLocaleString()} XP
                      </div>
                      <div className="text-[10px] text-[#1D4ED8] dark:text-[#60A5FA] font-semibold">
                        Lv {item.level}
                      </div>
                    </div>

                    {!isCurrentUser && (
                      <button
                        type="button"
                        onClick={() => onChallengeUser(item)}
                        className="min-h-[40px] px-3 py-1.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        title={`Challenge ${item.name}`}
                      >
                        <Swords className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Duel</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
