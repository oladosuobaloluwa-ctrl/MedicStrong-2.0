import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { DailyStreakCounter } from '../components/DailyStreakCounter.tsx';
import { AchievementBadgesModule } from '../components/AchievementBadgesModule.tsx';
import {
  Flame,
  Zap,
  Trophy,
  Award,
  CheckCircle,
  Building,
  BookOpen,
  Calendar,
  Edit3,
  Target,
  User,
  Settings,
  BarChart3,
  Sparkles,
  LogOut
} from 'lucide-react';
import { resolveSafeAvatar } from '../utils/avatar.ts';

export const ProfileView: React.FC = () => {
  const { user, levelInfo, setShowProfileEditModal, setShowGoogleLoginModal } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'analytics' | 'settings'>('overview');

  const userXp = user?.xp ?? 0;
  const currentLevelXp = levelInfo?.currentLevelXp ?? 0;
  const nextLevelXp = levelInfo?.nextLevelXp ?? 500;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((userXp - currentLevelXp) / Math.max(1, nextLevelXp - currentLevelXp)) * 100))
  );

  const accuracy =
    user?.totalQuestionsAnswered && user.totalQuestionsAnswered > 0
      ? Math.round((user.correctAnswers / user.totalQuestionsAnswered) * 100)
      : 0;

  return (
    <div className="space-y-5 pb-20 max-w-5xl mx-auto">
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={resolveSafeAvatar(user?.avatar, user?.name || 'Student')}
              alt={user?.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#E2E8F0] dark:border-[#334155]"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                  {user?.levelOfStudy || 'Year 1 Preclinical'}
                </span>
                <span className="text-[#475569] dark:text-[#9AA89D]">·</span>
                <span className="font-semibold text-[#475569] dark:text-[#94A3B8]">
                  {user?.targetExam || 'USMLE Step 1'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
                {user?.name}
              </h2>
              <div className="text-xs text-[#475569] dark:text-[#94A3B8] flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>{user?.university || 'Medical School'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowProfileEditModal(true)}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 border border-[#CBD5E1] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGoogleLoginModal(true)}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 bg-[#0F172A] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        </div>

        {/* Level Progress */}
        <div className="p-4 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Level {user?.level ?? 1} · {user?.levelTitle ?? 'Medical Novice'}
            </span>
            <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
              {userXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP ({progressPercent}%)
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] dark:bg-[#334155] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1D4ED8] dark:bg-[#3B82F6] h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: User },
            { id: 'achievements', label: 'Badges', icon: Award },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center space-y-1">
              <div className="flex items-center justify-center gap-1 text-[#B45309] dark:text-[#F59E0B] font-black text-xl">
                <Flame className="w-5 h-5 fill-current" />
                <span>{user?.currentStreak ?? 0}</span>
              </div>
              <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Current Streak</div>
              <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">
                Best: {user?.longestStreak ?? 0} days
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center space-y-1">
              <div className="flex items-center justify-center gap-1 text-[#1D4ED8] dark:text-[#60A5FA] font-black text-xl">
                <Zap className="w-5 h-5 fill-current" />
                <span>{accuracy}%</span>
              </div>
              <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Quiz Accuracy</div>
              <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">
                {user?.totalQuestionsAnswered ?? 0} Answered
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center space-y-1">
              <div className="flex items-center justify-center gap-1 text-[#8C4A27] dark:text-[#E07A5F] font-black text-xl">
                <Trophy className="w-5 h-5" />
                <span>#{user?.rank ?? 1}</span>
              </div>
              <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Global Rank</div>
              <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">Peer Ranking</div>
            </div>

            <div className="p-4 bg-white dark:bg-[#0F172A] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] text-center space-y-1">
              <div className="flex items-center justify-center gap-1 text-[#1D4ED8] dark:text-[#60A5FA] font-black text-xl">
                <BookOpen className="w-5 h-5" />
                <span>{user?.completedTopicIds?.length ?? 0}</span>
              </div>
              <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Mastered Topics</div>
              <div className="text-[10px] text-[#475569] dark:text-[#9AA89D]">Modules</div>
            </div>
          </div>

          {user?.bio && (
            <div className="bg-white dark:bg-[#0F172A] p-5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] space-y-1">
              <span className="text-[10px] font-bold text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider">
                Medical Bio
              </span>
              <p className="text-xs text-[#0F172A] dark:text-[#CBD5E1] leading-relaxed italic">"{user.bio}"</p>
            </div>
          )}

          <DailyStreakCounter variant="profile" />
        </div>
      )}

      {/* TAB 2: ACHIEVEMENTS & BADGES */}
      {activeTab === 'achievements' && <AchievementBadgesModule variant="full" />}

      {/* TAB 3: STUDY ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 sm:p-6 border border-[#E2E8F0] dark:border-[#334155] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">Weekly Study Consistency</h3>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Monday – Sunday activity breakdown</p>
                </div>
              </div>
              <div className="text-xs font-black text-[#1D4ED8] dark:text-[#60A5FA]">
                {(() => {
                  const now = new Date();
                  const dayOfWeek = now.getDay();
                  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                  const monday = new Date(now);
                  monday.setDate(now.getDate() + distanceToMonday);
                  const todayStr = now.toISOString().split('T')[0];
                  const actDays = user?.activityDays || [];
                  const studiedToday = actDays.includes(todayStr) || user?.lastActiveDate === todayStr;
                  const activeCount = Array.from({ length: 7 }).filter((_, idx) => {
                    const d = new Date(monday);
                    d.setDate(monday.getDate() + idx);
                    const iso = d.toISOString().split('T')[0];
                    return actDays.includes(iso) || (iso === todayStr && studiedToday);
                  }).length;
                  return `${activeCount}/7 Days (${Math.round((activeCount / 7) * 100)}%)`;
                })()}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
              {(() => {
                const now = new Date();
                const dayOfWeek = now.getDay();
                const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
                const monday = new Date(now);
                monday.setDate(now.getDate() + distanceToMonday);
                const todayStr = now.toISOString().split('T')[0];
                const actDays = user?.activityDays || [];
                const studiedToday = actDays.includes(todayStr) || user?.lastActiveDate === todayStr;

                return Array.from({ length: 7 }).map((_, idx) => {
                  const d = new Date(monday);
                  d.setDate(monday.getDate() + idx);
                  const iso = d.toISOString().split('T')[0];
                  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
                  const dateNum = d.getDate();
                  const isToday = iso === todayStr;
                  const isCompleted = actDays.includes(iso) || (isToday && studiedToday);
                  const isMissed = !isCompleted && d < now && !isToday;

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border flex flex-col items-center justify-between gap-2 ${
                        isCompleted
                          ? 'bg-[#EFF6FF] dark:bg-[#1E3A2B] border-[#BFDBFE] dark:border-[#2E4D3B] text-[#0F172A] dark:text-[#DBEAFE]'
                          : isToday
                          ? 'bg-[#FEF8EB] dark:bg-[#292111] border-[#F59E0B] text-[#78350F] dark:text-[#FDE68A]'
                          : isMissed
                          ? 'bg-[#FDF2EE] dark:bg-[#2B1914] border-[#E8C5B5] dark:border-[#5E3023] text-[#8C4A27] dark:text-[#F4A261]'
                          : 'bg-[#F8FAFC] dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#9AA89D]'
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-[11px] font-extrabold uppercase">{dayName}</div>
                        <div className="text-base font-black">{dateNum}</div>
                      </div>
                      <div className="flex flex-col items-center text-[10px] font-bold">
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                        ) : isToday ? (
                          <Flame className="w-5 h-5 text-[#B45309] dark:text-[#F59E0B] fill-current" />
                        ) : (
                          <span>{isMissed ? 'Missed' : 'Upcoming'}</span>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#0F172A] dark:text-[#F1F5F9]">
                    Subject Proficiency
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Performance across medical disciplines</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Overall Mastery: <strong className="text-[#1D4ED8] dark:text-[#60A5FA]">81.6%</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 flex flex-col items-center justify-center p-4 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155]">
                <div className="text-[10px] font-bold text-[#475569] dark:text-[#9AA89D] uppercase tracking-widest flex items-center gap-1 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  <span>Mastery Polygon</span>
                </div>

                <div className="w-full max-w-[320px] aspect-square flex items-center justify-center">
                  <svg viewBox="0 0 400 400" className="w-full h-full">
                    {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, i) => {
                      const r = 135 * level;
                      const pts = Array.from({ length: 6 })
                        .map((_, idx) => {
                          const angle = ((Math.PI * 2) / 6) * idx - Math.PI / 2;
                          return `${200 + r * Math.cos(angle)},${200 + r * Math.sin(angle)}`;
                        })
                        .join(' ');
                      return (
                        <polygon
                          key={i}
                          points={pts}
                          fill="none"
                          stroke="#CBD5C0"
                          strokeOpacity="0.5"
                          strokeWidth={i === 4 ? '1.5' : '1'}
                        />
                      );
                    })}
                    {(() => {
                      const scores = [88, 82, 76, 79, 85, 80];
                      const polygonPoints = scores
                        .map((score, idx) => {
                          const angle = ((Math.PI * 2) / 6) * idx - Math.PI / 2;
                          const r = 135 * (score / 100);
                          return `${200 + r * Math.cos(angle)},${200 + r * Math.sin(angle)}`;
                        })
                        .join(' ');
                      return (
                        <>
                          <polygon
                            points={polygonPoints}
                            fill="rgba(45, 106, 79, 0.25)"
                            stroke="#1D4ED8"
                            strokeWidth="3"
                          />
                          {scores.map((score, idx) => {
                            const angle = ((Math.PI * 2) / 6) * idx - Math.PI / 2;
                            const r = 135 * (score / 100);
                            return (
                              <circle
                                key={idx}
                                cx={200 + r * Math.cos(angle)}
                                cy={200 + r * Math.sin(angle)}
                                r="5"
                                fill="#1D4ED8"
                                stroke="#FAF3E3"
                                strokeWidth="2"
                              />
                            );
                          })}
                        </>
                      );
                    })()}
                    {[
                      { label: 'Anatomy', x: 200, y: 38, anchor: 'middle' as const },
                      { label: 'Physiology', x: 340, y: 125, anchor: 'start' as const },
                      { label: 'Biochem', x: 335, y: 285, anchor: 'start' as const },
                      { label: 'Pharm', x: 200, y: 372, anchor: 'middle' as const },
                      { label: 'Pathology', x: 65, y: 285, anchor: 'end' as const },
                      { label: 'Histology', x: 58, y: 125, anchor: 'end' as const }
                    ].map((item, idx) => (
                      <text
                        key={idx}
                        x={item.x}
                        y={item.y}
                        textAnchor={item.anchor}
                        className="fill-[#0F172A] dark:fill-[#F1F5F9] font-bold uppercase"
                        style={{ fontSize: '11px' }}
                      >
                        {item.label}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-2.5">
                {[
                  { name: 'Gross Anatomy & Neuro', code: 'ANAT', score: 88, bar: 'bg-[#1D4ED8]' },
                  { name: 'Pathology', code: 'PATH', score: 85, bar: 'bg-[#B45309]' },
                  { name: 'Medical Physiology', code: 'PHYS', score: 82, bar: 'bg-[#1D4ED8]' },
                  { name: 'Histology & Embryology', code: 'HIST', score: 80, bar: 'bg-[#2563EB]' },
                  { name: 'Pharmacology', code: 'PHAR', score: 79, bar: 'bg-[#8C4A27]' },
                  { name: 'Medical Biochemistry', code: 'BIOC', score: 76, bar: 'bg-[#D97706]' }
                ].map((subj, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">{subj.name}</div>
                      <div className="text-[10px] text-[#475569] dark:text-[#9AA89D] font-semibold">{subj.code}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-[#E2E8F0] dark:bg-[#334155] h-2 rounded-full overflow-hidden hidden sm:block">
                        <div className={`h-full rounded-full ${subj.bar}`} style={{ width: `${subj.score}%` }} />
                      </div>
                      <span className="text-xs font-black text-[#0F172A] dark:text-[#F1F5F9]">{subj.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-[#0F172A] rounded-3xl p-5 sm:p-8 border border-[#E2E8F0] dark:border-[#334155] space-y-6">
          <div className="flex items-center gap-3 border-b border-[#E2E8F0] dark:border-[#334155] pb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0F172A] dark:text-[#F1F5F9]">
                Account & Study Targets
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">Manage school info and exam targets.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { label: 'Full Name', value: user?.name },
              { label: 'Medical School', value: user?.university || 'Medical School' },
              { label: 'Preclinical Year', value: user?.levelOfStudy || 'Year 1 Preclinical' },
              { label: 'Target Exam', value: user?.targetExam || 'USMLE Step 1' }
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-2xl border border-[#E2E8F0] dark:border-[#334155] space-y-1"
              >
                <span className="text-[10px] font-bold text-[#475569] dark:text-[#9AA89D] uppercase tracking-wider">
                  {item.label}
                </span>
                <p className="text-sm font-black text-[#0F172A] dark:text-[#F1F5F9]">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#334155] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowProfileEditModal(true)}
              className="min-h-[46px] px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGoogleLoginModal(true)}
              className="min-h-[46px] px-5 py-2.5 bg-[#0F172A] hover:bg-[#1E40AF] text-white font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch Account</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
