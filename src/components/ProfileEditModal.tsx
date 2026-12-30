import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  X,
  Save,
  User as UserIcon,
  Building,
  GraduationCap,
  Award,
  BookOpen,
  Mail,
  RotateCcw,
  Sparkles,
  CheckCircle,
  Image as ImageIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { NigerianUniversitySelect } from './NigerianUniversitySelect.tsx';
import {
  createInitialsAvatarUri,
  DEFAULT_AVATAR_PRESETS,
  resolveSafeAvatar
} from '../utils/avatar.ts';

export const ProfileEditModal: React.FC = () => {
  const { user, showProfileEditModal, setShowProfileEditModal, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    university: '',
    levelOfStudy: 'Year 2 Preclinical',
    targetExam: 'USMLE Step 1',
    bio: '',
    avatar: DEFAULT_AVATAR_PRESETS[0].url
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [useCustomAvatarUrl, setUseCustomAvatarUrl] = useState(false);
  const [customAvatarInput, setCustomAvatarInput] = useState('');

  useEffect(() => {
    if (user && showProfileEditModal) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        university: user.university || '',
        levelOfStudy: user.levelOfStudy || 'Year 2 Preclinical',
        targetExam: user.targetExam || 'USMLE Step 1',
        bio: user.bio || '',
        avatar: resolveSafeAvatar(user.avatar, user.name || 'Student')
      });
      setSavedSuccess(false);
    }
  }, [user, showProfileEditModal]);

  if (!showProfileEditModal) return null;

  const handleClearAll = () => {
    setFormData({
      name: '',
      email: '',
      university: '',
      levelOfStudy: 'Year 2 Preclinical',
      targetExam: 'USMLE Step 1',
      bio: '',
      avatar: createInitialsAvatarUri('Student')
    });
    setCustomAvatarInput('');
  };

  const handleGenerateInitialsAvatar = () => {
    const seed = formData.name.trim() || 'Medic Student';
    setFormData(prev => ({ ...prev, avatar: createInitialsAvatarUri(seed) }));
    setCustomAvatarInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const trimmedEmail =
      formData.email.trim() ||
      `${formData.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'student'}@medical.edu`;
    const finalAvatar =
      customAvatarInput.trim() || resolveSafeAvatar(formData.avatar, formData.name.trim());

    await updateProfile({
      name: formData.name.trim(),
      email: trimmedEmail,
      university: formData.university.trim() || 'Medical College',
      levelOfStudy: formData.levelOfStudy,
      targetExam: formData.targetExam,
      bio: formData.bio.trim(),
      avatar: finalAvatar
    });

    localStorage.setItem('medicstrong_custom_profile_saved', 'true');
    setSavedSuccess(true);

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    } catch {
      // non-fatal
    }

    setTimeout(() => {
      setShowProfileEditModal(false);
      setSavedSuccess(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl max-w-lg w-full shadow-xl border border-[#E2E8F0] dark:border-[#334155] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-[#0F172A] text-white flex items-center justify-between border-b border-[#334155]">
          <div>
            <div className="flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-[#93C5FD]" />
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                Student Profile Details
              </h3>
            </div>
            <p className="text-xs text-[#CBD5E1] mt-0.5">
              Customize your details for quizzes, rankings, and study sessions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowProfileEditModal(false)}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#CBD5E1] hover:text-white rounded-xl hover:bg-white/10 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Helper Bar */}
        <div className="px-5 py-2.5 bg-[#EFF6FF] dark:bg-[#1E293B] border-b border-[#D4E5DA] dark:border-[#334155] flex items-center justify-between text-xs">
          <span className="text-[#0F172A] dark:text-[#DBEAFE] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span>Personal medical profile</span>
          </span>
          <button
            type="button"
            onClick={handleClearAll}
            className="min-h-[36px] text-[#1D4ED8] dark:text-[#93C5FD] font-bold underline cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Start Fresh</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {savedSuccess && (
            <div className="p-3 bg-[#EFF6FF] dark:bg-[#1E3A2B] border border-[#BFDBFE] dark:border-[#334155] rounded-xl text-[#0F172A] dark:text-[#DBEAFE] text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Profile updated! Welcome, {formData.name || 'Doctor'}.</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Sarah Adebayo"
              className="w-full min-h-[44px] text-sm px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] font-medium text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#475569]" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. yourname@university.edu"
              className="w-full min-h-[44px] text-sm px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Medical School / University *</span>
            </label>
            <NigerianUniversitySelect
              value={formData.university}
              onChange={val => setFormData({ ...formData, university: val })}
              placeholder="Search or enter your medical school..."
              theme="light"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#475569]" />
                <span>Level of Study</span>
              </label>
              <select
                value={formData.levelOfStudy}
                onChange={e => setFormData({ ...formData, levelOfStudy: e.target.value })}
                className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-medium focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                <option value="Year 1 Preclinical">Year 1 Preclinical (MS1)</option>
                <option value="Year 2 Preclinical">Year 2 Preclinical (MS2)</option>
                <option value="MBBS Part 1">MBBS Part 1 Preclinical</option>
                <option value="MBBS Part 2">MBBS Part 2 Pathology & Pharm</option>
                <option value="Year 3 Clinical">Year 3 Clinical Clerkship</option>
                <option value="Final Year MBBS / MD">Final Year MBBS / MD</option>
                <option value="Intern Doctor">Intern Doctor / House Officer</option>
                <option value="Resident Physician">Resident Physician</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#475569]" />
                <span>Target Exam</span>
              </label>
              <select
                value={formData.targetExam}
                onChange={e => setFormData({ ...formData, targetExam: e.target.value })}
                className="w-full min-h-[44px] text-xs px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] font-medium focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                <option value="USMLE Step 1">USMLE Step 1</option>
                <option value="Preclinical MBBS Finals">Preclinical MBBS Finals (Part 1)</option>
                <option value="PLAB 1 / UKMLA">PLAB 1 / UKMLA</option>
                <option value="USMLE Step 2 CK">USMLE Step 2 CK</option>
                <option value="NCLEX-RN">NCLEX-RN</option>
                <option value="MCAT Pre-Med">MCAT Pre-Med</option>
                <option value="COMLEX Level 1">COMLEX Level 1</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#475569]" />
              <span>Study Bio</span>
            </label>
            <textarea
              rows={2}
              value={formData.bio}
              onChange={e => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Share your target specialty or focus subjects..."
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-[#0F172A] dark:text-[#F1F5F9]"
            />
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">Profile Avatar</label>
              <button
                type="button"
                onClick={handleGenerateInitialsAvatar}
                className="min-h-[36px] text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Use My Initials</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={resolveSafeAvatar(formData.avatar, formData.name || 'Student')}
                alt="Selected Avatar"
                className="w-12 h-12 rounded-full object-cover border-2 border-[#1D4ED8] shrink-0"
              />

              <div className="flex items-center gap-2 overflow-x-auto py-1">
                {DEFAULT_AVATAR_PRESETS.map((item, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => {
                      setFormData({ ...formData, avatar: item.url });
                      setCustomAvatarInput('');
                    }}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      formData.avatar === item.url
                        ? 'border-[#1D4ED8] scale-105 ring-2 ring-[#1D4ED8]/30'
                        : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                    }`}
                    title={item.label}
                  >
                    <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2.5">
              <button
                type="button"
                onClick={() => setUseCustomAvatarUrl(!useCustomAvatarUrl)}
                className="min-h-[36px] text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] underline flex items-center gap-1 cursor-pointer"
              >
                <ImageIcon className="w-3 h-3" />
                <span>{useCustomAvatarUrl ? 'Hide custom image URL' : 'Paste custom image URL'}</span>
              </button>
              {useCustomAvatarUrl && (
                <input
                  type="url"
                  placeholder="https://..."
                  value={customAvatarInput}
                  onChange={e => {
                    setCustomAvatarInput(e.target.value);
                    if (e.target.value.trim()) {
                      setFormData(prev => ({ ...prev, avatar: e.target.value.trim() }));
                    }
                  }}
                  className="mt-1.5 w-full min-h-[42px] text-xs px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowProfileEditModal(false)}
              className="min-h-[46px] px-4 py-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
