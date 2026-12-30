import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import * as pdfParseModule from "pdf-parse";
const pdfParse = pdfParseModule.default || pdfParseModule;
import { GoogleGenAI } from "@google/genai";
import {
  INITIAL_SUBJECTS,
  INITIAL_QUESTIONS,
  INITIAL_LEADERBOARD,
  INITIAL_FLASHCARDS,
  INITIAL_ACHIEVEMENTS,
  MEDICAL_DIAGRAMS
} from "./src/server/data.ts";
import { MEDICAL_SCHOOL_EXAM_PAPERS } from "./src/data/medicalSchoolPastQuestions.ts";
import { BONE_ATLAS_PLATES } from "./src/data/boneAtlasData.ts";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
function calculateLevel(xp) {
  const levels = [
    { level: 1, title: "Medical Novice", minXp: 0, maxXp: 500 },
    { level: 2, title: "Preclinical Cadet", minXp: 500, maxXp: 1200 },
    { level: 3, title: "Medical Scholar", minXp: 1200, maxXp: 2200 },
    { level: 4, title: "Preclinical Pro", minXp: 2200, maxXp: 3500 },
    { level: 5, title: "Clinical Candidate", minXp: 3500, maxXp: 5e3 },
    { level: 6, title: "Preclinical Master", minXp: 5e3, maxXp: 7e3 },
    { level: 7, title: "Grand Rounds Fellow", minXp: 7e3, maxXp: 1e4 },
    { level: 8, title: "Distinguished Scholar", minXp: 1e4, maxXp: 15e3 },
    { level: 9, title: "MedicStrong Laureate", minXp: 15e3, maxXp: 25e3 }
  ];
  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i];
    if (xp < lvl.maxXp || i === levels.length - 1) {
      return {
        level: lvl.level,
        title: lvl.title,
        currentLevelXp: lvl.minXp,
        nextLevelXp: lvl.maxXp
      };
    }
  }
  return { level: 9, title: "MedicStrong Laureate", currentLevelXp: 15e3, nextLevelXp: 25e3 };
}
const USERS_FILE_PATH = path.join(__dirname, "users_db.json");
function saveUsers() {
  try {
    const usersObj = Object.fromEntries(db.users.entries());
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(usersObj, null, 2));
  } catch (err) {
    console.error("Error saving users:", err);
  }
}
function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const data = fs.readFileSync(USERS_FILE_PATH, "utf-8");
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === "object") {
        db.users = new Map(Object.entries(parsed));
      }
    }
  } catch (err) {
    console.error("Error loading users:", err);
  }
}
const db = {
  users: /* @__PURE__ */ new Map(),
  subjects: [...INITIAL_SUBJECTS],
  questions: [...INITIAL_QUESTIONS],
  quizAttempts: [],
  liveRooms: /* @__PURE__ */ new Map(),
  challenges: [],
  flashcards: [...INITIAL_FLASHCARDS],
  achievements: [...INITIAL_ACHIEVEMENTS],
  notifications: []
};
loadUsers();
const defaultUsersToSeed = [
  {
    id: "user-oba",
    name: "Obaloluwa Oladosu",
    email: "OladosuObaloluwa@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    university: "College of Medicine, University of Lagos",
    levelOfStudy: "Preclinical MBBS Year 2",
    targetExam: "MBBS Part 1 & USMLE Step 1",
    xp: 2450,
    level: 4,
    levelTitle: "Medical Scholar",
    currentStreak: 5,
    longestStreak: 8,
    lastActiveDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    activityDays: [(/* @__PURE__ */ new Date()).toISOString().split("T")[0]],
    quizzesTaken: 18,
    quizzesWon: 12,
    totalQuestionsAnswered: 160,
    correctAnswers: 142,
    rank: 4,
    achievements: ["ach-first-quiz", "ach-anatomy-master", "ach-streak-3"],
    role: "student",
    completedTopicIds: ["topic-brachial-plexus", "topic-heart-coronary"],
    inProgressTopicIds: ["topic-nephron-multiplier", "topic-krebs-cycle"],
    friendsCount: 6,
    bio: "Future Cardiothoracic Surgeon. Mastering preclinical anatomy, physiology, and biochemistry."
  },
  ...INITIAL_LEADERBOARD.map((l) => ({
    id: l.id,
    name: l.name,
    email: `${l.name.toLowerCase().replace(/[^a-z0-9]/g, ".")}@medicstrong.edu`,
    avatar: l.avatar,
    university: l.university,
    levelOfStudy: l.levelOfStudy,
    targetExam: "MBBS / USMLE",
    xp: l.xp,
    level: l.level,
    levelTitle: l.levelTitle,
    currentStreak: l.currentStreak,
    longestStreak: l.currentStreak + 3,
    lastActiveDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    activityDays: [(/* @__PURE__ */ new Date()).toISOString().split("T")[0]],
    quizzesTaken: l.quizzesTaken,
    quizzesWon: Math.floor(l.quizzesTaken * 0.7),
    totalQuestionsAnswered: l.quizzesTaken * 10,
    correctAnswers: Math.floor(l.quizzesTaken * 10 * (l.accuracy / 100)),
    rank: l.rank,
    achievements: ["ach-first-quiz"],
    role: "student",
    completedTopicIds: [],
    inProgressTopicIds: [],
    friendsCount: 5
  }))
];
defaultUsersToSeed.forEach((u) => {
  if (!db.users.has(u.id)) {
    db.users.set(u.id, u);
  }
});
MEDICAL_SCHOOL_EXAM_PAPERS.forEach((paper) => {
  paper.questions.forEach((q) => {
    db.questions.push({
      id: q.id,
      subjectId: q.subjectId,
      topicId: q.topicId,
      topicTitle: q.subspecialty,
      title: `${paper.schoolShortName} ${paper.year} MBBS: ${q.subspecialty}`,
      type: "clinical_vignette",
      question: q.questionStem,
      clinicalVignette: q.clinicalVignette,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: `${q.detailedAnalysis}

Chief Examiner: ${q.examinerCommentary}

Standard Reference: ${q.standardReference}`,
      clinicalPearl: q.examinerCommentary || q.highYieldPoints?.[0] || "High yield preclinical board concept",
      difficulty: q.difficulty === "moderate" ? "medium" : q.difficulty === "expert" ? "hard" : q.difficulty,
      isOfficial: true,
      creatorName: `${paper.schoolShortName} Exam Board`,
      source: `${paper.schoolName} (${paper.session})`
    });
  });
});
const demoRoom = {
  id: "room-demo",
  code: "MS48291",
  title: "Preclinical Grand Rounds: Upper Limb & Cardiac High-Yield",
  subjectId: "subj-anatomy",
  topicId: "topic-brachial-plexus",
  difficulty: "hard",
  hostId: "user-aisha",
  hostName: "Dr. Aisha Al-Mansoor",
  timePerQuestion: 20,
  questions: INITIAL_QUESTIONS.slice(0, 25),
  participants: [
    {
      id: "user-aisha",
      name: "Dr. Aisha Al-Mansoor",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      university: "Johns Hopkins",
      score: 920,
      accuracy: 100,
      answersCount: 4,
      isHost: true,
      ready: true
    },
    {
      id: "user-marcus",
      name: "Marcus Sterling",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      university: "King's College London",
      score: 870,
      accuracy: 75,
      answersCount: 4,
      isHost: false,
      ready: true
    },
    {
      id: "user-elena",
      name: "Elena Rostova",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      university: "Karolinska Institute",
      score: 810,
      accuracy: 75,
      answersCount: 4,
      isHost: false,
      ready: true
    }
  ],
  status: "waiting",
  currentQuestionIndex: 0
};
db.liveRooms.set(demoRoom.code, demoRoom);
function checkAndUnlockAchievements(user) {
  if (!user.achievements) {
    user.achievements = [];
  }
  if (!user.completedTopicIds) {
    user.completedTopicIds = [];
  }
  const oldLevel = user.level || 1;
  const newlyUnlocked = [];
  let bonusXp = 0;
  for (const ach of db.achievements) {
    if (user.achievements.includes(ach.id)) continue;
    let shouldUnlock = false;
    if (ach.category === "xp") {
      if (ach.id === "ach-xp-500" && user.xp >= 500) shouldUnlock = true;
      else if (ach.id === "ach-xp-1000" && user.xp >= 1e3) shouldUnlock = true;
      else if (ach.id === "ach-xp-2500" && user.xp >= 2500) shouldUnlock = true;
      else if (ach.id === "ach-xp-5000" && user.xp >= 5e3) shouldUnlock = true;
      else if (ach.id === "ach-xp-10000" && user.xp >= 1e4) shouldUnlock = true;
      else if (ach.id === "ach-xp-20000" && user.xp >= 2e4) shouldUnlock = true;
      else if (ach.maxProgress && user.xp >= ach.maxProgress) shouldUnlock = true;
    } else if (ach.category === "module") {
      if (ach.id === "ach-module-all") {
        const allSubjectsCompleted = db.subjects.every((subj) => {
          if (!subj.topics || subj.topics.length === 0) return true;
          return subj.topics.every((t) => user.completedTopicIds.includes(t.id));
        });
        if (allSubjectsCompleted) shouldUnlock = true;
      } else if (ach.subjectId) {
        const subject = db.subjects.find((s) => s.id === ach.subjectId);
        if (subject && subject.topics && subject.topics.length > 0) {
          const allTopicsDone = subject.topics.every((t) => user.completedTopicIds.includes(t.id));
          if (allTopicsDone) {
            shouldUnlock = true;
          }
        }
      }
    } else if (ach.category === "streak") {
      if (ach.id === "ach-streak-3" && user.currentStreak >= 3) shouldUnlock = true;
      else if (ach.id === "ach-streak-7" && user.currentStreak >= 7) shouldUnlock = true;
      else if (ach.id === "ach-streak-14" && user.currentStreak >= 14) shouldUnlock = true;
      else if (ach.id === "ach-streak-30" && user.currentStreak >= 30) shouldUnlock = true;
    } else if (ach.category === "quiz") {
      if (ach.id === "ach-first-quiz" && user.quizzesTaken >= 1) shouldUnlock = true;
      else if (ach.id === "ach-quiz-veteran" && user.quizzesTaken >= 25) shouldUnlock = true;
    } else if (ach.category === "competition") {
      if (ach.id === "ach-host-quiz" && (user.quizzesWon >= 1 || user.quizzesTaken >= 3)) shouldUnlock = true;
    }
    if (shouldUnlock) {
      user.achievements.push(ach.id);
      bonusXp += ach.xpReward;
      newlyUnlocked.push({
        ...ach,
        unlocked: true,
        unlockedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      const notif = {
        id: `notif-badge-${ach.id}-${Date.now()}`,
        userId: user.id,
        title: `\u{1F3C6} Badge Unlocked: ${ach.title}!`,
        message: `Congratulations! You unlocked the "${ach.title}" ${ach.tier ? ach.tier.toUpperCase() : ""} badge and received +${ach.xpReward} bonus XP! ${ach.description}`,
        type: "achievement",
        read: false,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      };
      db.notifications.unshift(notif);
    }
  }
  if (bonusXp > 0) {
    user.xp += bonusXp;
    const levelInfo = calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;
  }
  const leveledUp = (user.level || 1) > oldLevel;
  return {
    newlyUnlocked,
    bonusXp,
    leveledUp
  };
}
app.get("/api/user/current", (req, res) => {
  const userId = req.query.userId;
  if (!userId) {
    return res.json({ user: null, levelInfo: null });
  }
  const user = db.users.get(userId);
  if (!user) {
    return res.json({ user: null, levelInfo: null });
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  if (!user.activityDays) {
    user.activityDays = [today];
  }
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
  }
  if (!user.currentStreak || user.currentStreak < 1) {
    user.currentStreak = 1;
  }
  if (!user.longestStreak || user.longestStreak < user.currentStreak) {
    user.longestStreak = user.currentStreak;
  }
  user.lastActiveDate = today;
  const allUsers = [
    ...Array.from(db.users.values()).map((u) => ({ id: u.id, xp: u.xp })),
    ...INITIAL_LEADERBOARD.map((l) => ({ id: l.id, xp: l.xp }))
  ];
  const uniqueUsers = Array.from(new Map(allUsers.map((u) => [u.id, u])).values());
  uniqueUsers.sort((a, b) => b.xp - a.xp);
  const realRank = uniqueUsers.findIndex((u) => u.id === user.id) + 1;
  user.rank = realRank > 0 ? realRank : uniqueUsers.length;
  checkAndUnlockAchievements(user);
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  res.json({ user, levelInfo });
});
app.post("/api/user/streak/check-in", (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(401).json({ error: "Please sign in" });
  }
  const user = db.users.get(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  let streakIncremented = false;
  let bonusXP = 0;
  if (!user.activityDays) {
    user.activityDays = [];
  }
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak = (user.currentStreak || 0) + 1;
    if (user.currentStreak > (user.longestStreak || 0)) {
      user.longestStreak = user.currentStreak;
    }
    bonusXP = 25;
    user.xp += bonusXP;
    streakIncremented = true;
  }
  user.lastActiveDate = today;
  const unlockRes = checkAndUnlockAchievements(user);
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  saveUsers();
  res.json({
    success: true,
    user,
    levelInfo,
    streakIncremented,
    bonusXP: bonusXP + unlockRes.bonusXp,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    newlyUnlockedBadges: unlockRes.newlyUnlocked
  });
});
app.post("/api/user/login", (req, res) => {
  const { email, name, avatar, university, levelOfStudy, targetExam, bio } = req.body;
  if (!email || !email.trim()) {
    return res.status(400).json({ error: "Email is required" });
  }
  let user;
  for (const u of db.users.values()) {
    if (u.email.toLowerCase() === email.trim().toLowerCase()) {
      user = u;
      break;
    }
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  if (user) {
    if (name && name.trim()) user.name = name.trim();
    if (university && university.trim()) user.university = university.trim();
    if (levelOfStudy) user.levelOfStudy = levelOfStudy;
    if (targetExam) user.targetExam = targetExam;
    if (avatar) user.avatar = avatar;
    if (bio) user.bio = bio;
    saveUsers();
  } else {
    const id = `user-${Date.now().toString(36)}`;
    const trimmedName = name && name.trim() || email.split("@")[0];
    user = {
      id,
      name: trimmedName,
      email: email.trim().toLowerCase(),
      avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedName)}&backgroundColor=0d9488,0f766e`,
      university: university && university.trim() || "Medical College",
      levelOfStudy: levelOfStudy || "Year 1 Preclinical",
      targetExam: targetExam || "USMLE Step 1",
      xp: 100,
      // Starter welcome XP so they start on a strong note
      level: 1,
      levelTitle: "Medical Novice",
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: today,
      activityDays: [today],
      quizzesTaken: 0,
      quizzesWon: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      rank: INITIAL_LEADERBOARD.length + 1,
      achievements: [],
      role: "student",
      completedTopicIds: [],
      inProgressTopicIds: [],
      friendsCount: 0,
      bio: bio || "Preclinical medical student building clinical reasoning."
    };
    db.users.set(id, user);
    saveUsers();
  }
  const allUsers = [
    ...Array.from(db.users.values()).map((u) => ({ id: u.id, xp: u.xp })),
    ...INITIAL_LEADERBOARD.map((l) => ({ id: l.id, xp: l.xp }))
  ];
  const uniqueUsers = Array.from(new Map(allUsers.map((u) => [u.id, u])).values());
  uniqueUsers.sort((a, b) => b.xp - a.xp);
  const realRank = uniqueUsers.findIndex((u) => u.id === user.id) + 1;
  user.rank = realRank > 0 ? realRank : uniqueUsers.length;
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  saveUsers();
  res.json({ user, levelInfo });
});
app.post("/api/user/profile", (req, res) => {
  const { userId, name, email, university, levelOfStudy, targetExam, avatar, bio } = req.body;
  if (!userId) {
    return res.status(401).json({ error: "Please sign in" });
  }
  const user = db.users.get(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  if (name) user.name = name;
  if (email) user.email = email;
  if (university) user.university = university;
  if (levelOfStudy) user.levelOfStudy = levelOfStudy;
  if (targetExam) user.targetExam = targetExam;
  if (avatar) user.avatar = avatar;
  if (bio !== void 0) user.bio = bio;
  saveUsers();
  res.json({ user, success: true });
});
app.post("/api/user/add-xp", (req, res) => {
  const { userId, xpToAdd } = req.body;
  if (!userId) return res.status(401).json({ error: "Please sign in" });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const added = Number(xpToAdd) || 10;
  user.xp += added;
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  const unlockRes = checkAndUnlockAchievements(user);
  res.json({
    success: true,
    user,
    levelInfo,
    addedXp: added,
    newlyUnlockedBadges: unlockRes.newlyUnlocked,
    bonusXp: unlockRes.bonusXp
  });
});
app.get("/api/user/achievements", (req, res) => {
  const userId = req.query.userId;
  const user = userId ? db.users.get(userId) : null;
  if (user) {
    checkAndUnlockAchievements(user);
  }
  const achievementsWithProgress = db.achievements.map((ach) => {
    const isUnlocked = user ? user.achievements?.includes(ach.id) : false;
    let progress = 0;
    let maxProgress = ach.maxProgress || 100;
    let progressPercentage = 0;
    if (ach.category === "xp") {
      maxProgress = ach.maxProgress || 1e3;
      progress = user ? user.xp : 0;
      progressPercentage = Math.min(100, Math.round(progress / maxProgress * 100));
    } else if (ach.category === "module") {
      if (ach.id === "ach-module-all") {
        const totalTopics = db.subjects.reduce((acc, s) => acc + (s.topics?.length || 0), 0);
        const completedTopics = user ? user.completedTopicIds?.length || 0 : 0;
        progress = completedTopics;
        maxProgress = totalTopics;
        progressPercentage = totalTopics > 0 ? Math.min(100, Math.round(completedTopics / totalTopics * 100)) : 0;
      } else if (ach.subjectId) {
        const subject = db.subjects.find((s) => s.id === ach.subjectId);
        const total = subject?.topics?.length || 1;
        const completed = subject?.topics?.filter((t) => user?.completedTopicIds?.includes(t.id)).length || 0;
        progress = completed;
        maxProgress = total;
        progressPercentage = Math.min(100, Math.round(completed / total * 100));
      }
    } else if (ach.category === "streak") {
      maxProgress = ach.maxProgress || 7;
      progress = user ? user.currentStreak : 0;
      progressPercentage = Math.min(100, Math.round(progress / maxProgress * 100));
    } else if (ach.category === "quiz") {
      if (ach.id === "ach-quiz-veteran") {
        maxProgress = 25;
        progress = user ? user.quizzesTaken : 0;
        progressPercentage = Math.min(100, Math.round(progress / maxProgress * 100));
      } else if (ach.id === "ach-first-quiz") {
        maxProgress = 1;
        progress = user ? Math.min(1, user.quizzesTaken) : 0;
        progressPercentage = isUnlocked ? 100 : user && user.quizzesTaken >= 1 ? 100 : 0;
      }
    }
    return {
      ...ach,
      unlocked: isUnlocked,
      progress: isUnlocked ? maxProgress : progress,
      maxProgress,
      progressPercentage: isUnlocked ? 100 : progressPercentage,
      subjectName: ach.subjectId ? db.subjects.find((s) => s.id === ach.subjectId)?.name : void 0
    };
  });
  const subjectModulesSummary = db.subjects.map((s) => {
    const totalTopics = s.topics?.length || 0;
    const completedTopics = s.topics?.filter((t) => user?.completedTopicIds?.includes(t.id)).map((t) => t.id) || [];
    const isCompleted = totalTopics > 0 && completedTopics.length === totalTopics;
    const badge = db.achievements.find((a) => a.subjectId === s.id);
    return {
      subjectId: s.id,
      subjectName: s.name,
      totalTopics,
      completedCount: completedTopics.length,
      completedTopicIds: completedTopics,
      isCompleted,
      progressPercentage: totalTopics > 0 ? Math.round(completedTopics.length / totalTopics * 100) : 0,
      badge: badge ? {
        id: badge.id,
        title: badge.title,
        icon: badge.icon,
        tier: badge.tier,
        badgeColor: badge.badgeColor,
        xpReward: badge.xpReward,
        description: badge.description,
        lore: badge.lore,
        unlocked: user?.achievements?.includes(badge.id) || false
      } : null
    };
  });
  const nextXpMilestone = achievementsWithProgress.filter((a) => a.category === "xp" && !a.unlocked).sort((a, b) => (a.maxProgress || 0) - (b.maxProgress || 0))[0] || null;
  res.json({
    achievements: achievementsWithProgress,
    subjectModules: subjectModulesSummary,
    nextXpMilestone,
    totalCount: db.achievements.length,
    unlockedCount: achievementsWithProgress.filter((a) => a.unlocked).length,
    totalXpRewardAvailable: db.achievements.reduce((acc, a) => acc + a.xpReward, 0),
    totalXpRewardEarned: achievementsWithProgress.filter((a) => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0)
  });
});
app.post("/api/user/achievements/check-unlocks", (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(401).json({ error: "Please sign in" });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const result = checkAndUnlockAchievements(user);
  res.json({
    success: true,
    user,
    levelInfo: calculateLevel(user.xp),
    newlyUnlocked: result.newlyUnlocked,
    bonusXp: result.bonusXp,
    leveledUp: result.leveledUp
  });
});
app.post("/api/user/modules/complete-topic", (req, res) => {
  const { userId, topicId } = req.body;
  if (!userId) return res.status(401).json({ error: "Please sign in" });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!topicId) return res.status(400).json({ error: "Topic ID is required" });
  let xpAwarded = 0;
  if (!user.completedTopicIds.includes(topicId)) {
    user.completedTopicIds.push(topicId);
    user.inProgressTopicIds = user.inProgressTopicIds.filter((id) => id !== topicId);
    xpAwarded = 25;
    user.xp += xpAwarded;
  }
  const unlockRes = checkAndUnlockAchievements(user);
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  res.json({
    success: true,
    user,
    levelInfo,
    xpAwarded,
    bonusXp: unlockRes.bonusXp,
    newlyUnlockedBadges: unlockRes.newlyUnlocked,
    leveledUp: unlockRes.leveledUp
  });
});
app.get("/api/subjects", (_req, res) => {
  res.json({ subjects: db.subjects });
});
app.get("/api/subjects/:id", (req, res) => {
  const subject = db.subjects.find((s) => s.id === req.params.id);
  if (!subject) return res.status(404).json({ error: "Subject not found" });
  res.json({ subject });
});
app.get("/api/topics/:id", (req, res) => {
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find((top) => top.id === req.params.id);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }
  if (!topicFound) return res.status(404).json({ error: "Topic not found" });
  let diagram = null;
  if (topicFound.diagramId) {
    diagram = MEDICAL_DIAGRAMS.find((d) => d.id === topicFound.diagramId) || null;
  }
  if (!diagram && subjectFound) {
    diagram = MEDICAL_DIAGRAMS.find(
      (d) => d.category.toLowerCase().includes(subjectFound.name.toLowerCase().slice(0, 4)) || d.title.toLowerCase().includes(subjectFound.name.toLowerCase().slice(0, 4))
    ) || MEDICAL_DIAGRAMS[0];
  }
  const questionsCount = db.questions.filter((q) => q.topicId === topicFound.id).length;
  res.json({
    topic: topicFound,
    subject: subjectFound,
    diagram,
    questionsCount
  });
});
const handleDeepDive = async (req, res) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find((top) => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }
  if (!topicFound) return res.status(404).json({ error: "Topic not found" });
  if (!subjectFound) return res.status(404).json({ error: "Subject not found" });
  try {
    const prompt = `You are a distinguished professor of medical sciences at an elite medical school. Provide an exhaustive, comprehensive, textbook-level Masterclass Deep Dive for the following preclinical medical topic, including precise anatomical diagrams, structural landmarks, OINA (Origin, Insertion, Innervation, Action) for muscles, and biochemical metabolic pathways where applicable:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Summary context: ${topicFound.summary}

Generate a complete JSON response with the following schema:
{
  "title": "${topicFound.title}",
  "comprehensiveOverview": "<4-5 detailed paragraphs explaining cellular/macroscopic mechanisms, embryology, gross anatomy, biochemical pathways, clinical relevance, and pathological implications>",
  "diagramTitle": "<Title of the anatomical schematic, bone landmark diagram, muscle OINA plate, or biochemical pathway>",
  "diagramType": "<clavicle_anatomy | muscle_oina | biochemistry_pathway | physiological_loop | cellular_ultrastructure | gross_anatomy>",
  "diagramAnnotations": [
    {
      "label": "<Landmark or Molecule Name e.g. Conoid Tubercle / Hexokinase / Clavicular Facet>",
      "description": "<Detailed anatomical or biochemical function and clinical significance>"
    }
  ],
  "oinaData": {
    "origin": "<Detailed origin(s) with specific bony landmarks and vertebral levels>",
    "insertion": "<Detailed insertion point on bone or fascia>",
    "innervation": "<Nerve roots, trunk, cord, and specific peripheral nerve (e.g. C5-C6, Upper Trunk, Nerve to Subclavius)>",
    "action": "<Primary and secondary biomechanical actions and functional importance>",
    "bloodSupply": "<Arterial blood supply>"
  },
  "biochemicalPathway": [
    {
      "stepNumber": 1,
      "substrate": "<Starting molecule>",
      "enzyme": "<Catalyzing enzyme>",
      "product": "<Resulting product>",
      "cofactorsAndEnergy": "<ATP, NADH, FADH2, Mg2+, etc.>",
      "regulation": "<Allosteric regulators / hormonal control>"
    }
  ],
  "subsections": [
    {
      "subtitle": "<Subsection title e.g. Gross Anatomy & Structural Relations / Molecular Enzymology / Pathophysiology>",
      "content": "<Detailed rigorous medical explanation in markdown format with deep clinical and structural details>",
      "clinicalCorrelation": "<Specific clinical pathology, physical exam test, or presentation associated with this mechanism>"
    }
  ],
  "pathophysiologySteps": [
    "<Step 1: Initiation or initial insult>",
    "<Step 2: Cellular response or compensatory mechanism>",
    "<Step 3: Manifestation of clinical syndrome>"
  ],
  "pharmacologyOrManagement": [
    "<Key pharmacological agents, mechanism of action, or surgical management guidelines>"
  ],
  "boardExaminerTraps": [
    "<Common misconception tested on USMLE / PLAB / West African MBBS exams and why students fail it>"
  ],
  "highYieldCaseVignette": {
    "presentation": "<Detailed clinical vignette of a patient presenting with pathology related to this topic>",
    "question": "<What is the most likely diagnosis / mechanism / next step?>",
    "answer": "<Correct answer with step-by-step reasoning>"
  }
}
Respond with ONLY valid JSON.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const deepDiveData = JSON.parse(response.text || "{}");
    res.json({ deepDive: deepDiveData });
  } catch (err) {
    console.error("Deep dive generation error:", err);
    res.json({
      deepDive: {
        title: topicFound.title,
        comprehensiveOverview: `${topicFound.title} represents a critical medical science foundation in ${subjectFound.name}. Mastering this topic requires a rigorous synthesis of structural anatomy, molecular physiology, pathophysiological derangements, and clinical correlation.`,
        subsections: [
          {
            subtitle: "Cellular & Systemic Fundamentals",
            content: `The primary physiological processes governing ${topicFound.title} involve coordinated homeostatic feedback loops, cellular signal transduction, and neurohormonal regulation. Disruption at any node in this pathway precipitates specific clinical pathologies.`,
            clinicalCorrelation: "Failure of compensatory mechanisms leads directly to characteristic physical exam findings and laboratory abnormalities."
          },
          {
            subtitle: "Diagnostic Evaluation & Pathology",
            content: `Clinical assessment relies on targeted history-taking, physical examination maneuvers, and high-sensitivity diagnostic investigations including imaging, electrophysiology, or laboratory biomarker panels.`,
            clinicalCorrelation: "Recognizing early prodromal indicators prevents progression to irreversible organ damage."
          }
        ],
        pathophysiologySteps: [
          "Initial inciting trigger or genetic mutation alters normal baseline homeostasis.",
          "Compensatory neurohormonal or inflammatory cascade is activated.",
          "Decompensation occurs, resulting in overt clinical presentation."
        ],
        pharmacologyOrManagement: [
          "First-line therapeutic intervention targets primary receptor or enzymatic pathway.",
          "Supportive care and monitoring prevent secondary complications."
        ],
        boardExaminerTraps: [
          "Confusing primary etiology with secondary reactive changes.",
          "Overlooking classic eponyms and anatomical landmarks."
        ],
        highYieldCaseVignette: {
          presentation: `A 45-year-old patient presents with acute onset symptoms characteristic of ${topicFound.title} dysfunction. Examination reveals localized tenderness and altered functional parameters.`,
          question: `What is the underlying pathophysiological mechanism?`,
          answer: `Impaired microvascular perfusion and localized metabolic exhaustion leading to tissue ischemia and functional deficit.`
        }
      }
    });
  }
};
app.post("/api/topics/:id/deep-dive", handleDeepDive);
app.get("/api/topics/:id/deep-dive", handleDeepDive);
const handleMnemonics = async (req, res) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find((top) => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }
  if (!topicFound) return res.status(404).json({ error: "Topic not found" });
  if (!subjectFound) return res.status(404).json({ error: "Subject not found" });
  try {
    const prompt = `You are a master medical educator renowned for crafting unforgettable, high-yield USMLE and board exam mnemonics. Generate high-yield memory aids and mnemonic devices for the following preclinical medical topic, with a strong focus on anatomy origins/insertions, nerve innervation, and biochemical pathways where applicable:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Summary context: ${topicFound.summary}

Generate a complete JSON response with the following schema:
{
  "topicTitle": "${topicFound.title}",
  "catchyMnemonic": "<An unforgettable acronym or phrase>",
  "breakdown": [
    {
      "term": "<Anatomical structure, enzyme, or clinical sign>",
      "mnemonicLetter": "<Letter or keyword>",
      "explanation": "<Clear, concise mnemonic association and physiological/anatomical reasoning>"
    }
  ],
  "anatomyOINAHighYield": "<High-yield memory hook specifically for Origin, Insertion, Innervation, Action (OINA) or vascular relations if applicable>",
  "biochemicalPathwayMemory": "<Step-by-step memory trick for rate-limiting enzymes, cofactors, or feedback regulation if applicable>",
  "clinicalPearl": "<A high-yield board exam takeaway or classic pitfall to avoid>"
}
Respond with ONLY valid JSON.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const mnemonicsData = JSON.parse(response.text || "{}");
    res.json({ mnemonics: mnemonicsData });
  } catch (err) {
    console.error("Mnemonics generation error:", err);
    res.json({
      mnemonics: {
        topicTitle: topicFound.title,
        catchyMnemonic: `HIGH-YIELD MEMORY AID: ${topicFound.title.toUpperCase()}`,
        breakdown: [
          {
            term: "Core Concept",
            mnemonicLetter: "C",
            explanation: `Core foundational mechanism governing ${topicFound.title}.`
          },
          {
            term: "Clinical Sign",
            mnemonicLetter: "S",
            explanation: `Classic presentation or lab finding in pathology.`
          }
        ],
        anatomyOINAHighYield: "Remember anatomical attachments relative to proximal stability and distal motion.",
        biochemicalPathwayMemory: "Enzymes drive flux; rate-limiting steps are key regulation sites.",
        clinicalPearl: "Always correlate structural landmarks with functional deficit."
      }
    });
  }
};
app.post("/api/topics/:id/mnemonics", handleMnemonics);
app.get("/api/topics/:id/mnemonics", handleMnemonics);
function getClavicleSvg() {
  return `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
    <defs>
      <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="25%" stop-color="#e2e8f0" />
        <stop offset="60%" stop-color="#cbd5e1" />
        <stop offset="100%" stop-color="#94a3b8" />
      </linearGradient>
      <linearGradient id="muscleRed" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#e11d48" />
        <stop offset="100%" stop-color="#be123c" />
      </linearGradient>
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.5" />
      </filter>
    </defs>
    <!-- Background grid -->
    <rect width="800" height="520" fill="#0b1120" rx="16" />
    <g opacity="0.08" stroke="#38bdf8" stroke-width="1">
      <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
      <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
    </g>

    <!-- SECTION 1: SUPERIOR ASPECT (Top View) -->
    <g transform="translate(0, 10)">
      <text x="40" y="32" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">A. SUPERIOR ASPECT (SMOOTH SURFACE & ATTACHMENTS)</text>
      <text x="40" y="48" fill="#94a3b8" font-size="10" font-weight="600">Medial 2/3 Convex Anteriorly \xB7 Lateral 1/3 Concave Anteriorly \xB7 Subcutaneous Palpation</text>
      
      <!-- Sternal End to Acromial End Contour -->
      <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
            fill="url(#boneGrad)" stroke="#475569" stroke-width="3" filter="url(#shadow)" />
      
      <!-- Pectoralis Major Origin (Anterior Medial 2/3) -->
      <path d="M 140 145 C 230 150, 320 135, 410 130" stroke="#f43f5e" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="250" y="170" fill="#f43f5e" font-size="10" font-weight="800">\u25CF Origin: Pectoralis Major (Clavicular Head)</text>

      <!-- Sternocleidomastoid Origin (Postero-superior Medial 1/3) -->
      <path d="M 100 85 C 150 78, 220 88, 260 95" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="130" y="65" fill="#f43f5e" font-size="10" font-weight="800">\u25CF Origin: Sternocleidomastoid (SCM Clavicular Head)</text>

      <!-- Deltoid Origin (Anterior Lateral 1/3) -->
      <path d="M 520 120 C 600 135, 680 135, 700 125" stroke="#f43f5e" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="540" y="155" fill="#f43f5e" font-size="10" font-weight="800">\u25CF Origin: Deltoid (Anterior Fibers)</text>

      <!-- Trapezius Insertion (Posterior Lateral 1/3) -->
      <path d="M 530 75 C 600 70, 670 75, 705 90" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9" />
      <text x="560" y="60" fill="#38bdf8" font-size="10" font-weight="800">\u25A0 Insertion: Trapezius (Clavicular Fibers)</text>

      <!-- Joint Facets -->
      <circle cx="85" cy="115" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
      <text x="30" y="138" fill="#10b981" font-size="9" font-weight="800">Sternal Facet (SC Joint)</text>

      <circle cx="715" cy="108" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
      <text x="690" y="130" fill="#10b981" font-size="9" font-weight="800">Acromial Facet (AC Joint)</text>

      <!-- Fracture Point Marker (Middle-Lateral 1/3 Junction - 80% of fractures) -->
      <line x1="480" y1="60" x2="480" y2="160" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4,4" />
      <rect x="420" y="100" width="120" height="22" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="1.5" />
      <text x="480" y="115" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">\u26A1 80% FRACTURE ZONE</text>
    </g>

    <!-- SECTION 2: INFERIOR ASPECT (Bottom View with Ligamentous Tuberosities) -->
    <g transform="translate(0, 240)">
      <text x="40" y="32" fill="#38bdf8" font-size="13" font-weight="900" letter-spacing="1">B. INFERIOR ASPECT (ROUGH LIGAMENTOUS & SUBCLAVIUS LANDMARKS)</text>
      <text x="40" y="48" fill="#94a3b8" font-size="10" font-weight="600">Subclavian Groove \xB7 Conoid Tubercle \xB7 Trapezoid Line \xB7 Costoclavicular Impression</text>

      <!-- Inferior Clavicle Contour -->
      <path d="M 80 110 C 80 80, 130 75, 170 85 C 260 105, 360 115, 460 90 C 560 65, 660 70, 710 95 C 730 105, 730 130, 705 140 C 640 160, 550 145, 450 135 C 340 125, 230 150, 150 145 C 100 140, 80 130, 80 110 Z" 
            fill="url(#boneGrad)" stroke="#475569" stroke-width="3" filter="url(#shadow)" />

      <!-- Costoclavicular Ligament Impression (Medial Inferior) -->
      <ellipse cx="140" cy="118" rx="18" ry="10" fill="#475569" stroke="#94a3b8" stroke-width="1.5" />
      <text x="140" y="148" fill="#cbd5e1" font-size="9" font-weight="800" text-anchor="middle">Costoclavicular Impression</text>
      <text x="140" y="160" fill="#64748b" font-size="8" text-anchor="middle">(Anchors to 1st Rib Cartilage)</text>

      <!-- Subclavian Groove (Middle Third - Subclavius Muscle Insertion) -->
      <rect x="290" y="105" width="160" height="16" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />
      <text x="370" y="117" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle">Subclavian Groove (Subclavius Insertion)</text>
      <text x="370" y="145" fill="#f43f5e" font-size="8.5" font-weight="700" text-anchor="middle">Buffers Subclavian Vessels & Brachial Plexus</text>

      <!-- Conoid Tubercle (Lateral Postero-inferior) -->
      <circle cx="580" cy="122" r="9" fill="#f59e0b" stroke="#fff" stroke-width="2" />
      <text x="580" y="152" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Conoid Tubercle</text>
      <text x="580" y="163" fill="#94a3b8" font-size="8" text-anchor="middle">(Conoid Ligament)</text>

      <!-- Trapezoid Line (Lateral Antero-inferior) -->
      <line x1="620" y1="110" x2="665" y2="125" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
      <text x="650" y="152" fill="#fbbf24" font-size="9" font-weight="800" text-anchor="middle">Trapezoid Line</text>
      <text x="650" y="163" fill="#94a3b8" font-size="8" text-anchor="middle">(Trapezoid Ligament)</text>

      <!-- Coracoclavicular bracket -->
      <path d="M 570 175 H 670" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2" />
      <text x="620" y="190" fill="#fef08a" font-size="8.5" font-weight="900" text-anchor="middle">CORACOCLAVICULAR LIGAMENT (Prevents AC Dislocation)</text>
    </g>

    <!-- Biomechanics Displacement Box -->
    <g transform="translate(40, 460)">
      <rect width="720" height="45" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1" />
      <text x="20" y="20" fill="#a5b4fc" font-size="9.5" font-weight="800">CLINICAL FRACTURE DISPLACEMENT FORCES:</text>
      <text x="20" y="35" fill="#e0e7ff" font-size="9" font-weight="500">Medial Fragment pulled SUPERIORLY by SCM \xB7 Lateral Fragment pulled INFEROMEDIALLY by Gravity & Pectoralis Major</text>
    </g>
  </svg>`;
}
function getMuscleOinaSvg(title) {
  return `<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-slate-100 select-none">
    <defs>
      <linearGradient id="skeletalBone" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fafc" />
        <stop offset="40%" stop-color="#e2e8f0" />
        <stop offset="100%" stop-color="#94a3b8" />
      </linearGradient>
      <linearGradient id="muscleBelly" x1="0%" y1="0%" x2="100%" y2="80%">
        <stop offset="0%" stop-color="#fb7185" />
        <stop offset="30%" stop-color="#e11d48" />
        <stop offset="70%" stop-color="#be123c" />
        <stop offset="100%" stop-color="#881337" />
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    <!-- Canvas Background -->
    <rect width="800" height="520" fill="#090d16" rx="16" />
    <g opacity="0.06" stroke="#38bdf8" stroke-width="1">
      <path d="M0,65 H800 M0,130 H800 M0,195 H800 M0,260 H800 M0,325 H800 M0,390 H800 M0,455 H800" />
      <path d="M100,0 V520 M200,0 V520 M300,0 V520 M400,0 V520 M500,0 V520 M600,0 V520 M700,0 V520" />
    </g>

    <!-- Anatomical Title Overlay -->
    <text x="40" y="38" fill="#38bdf8" font-size="14" font-weight="900" letter-spacing="1">MUSCULOSKELETAL OINA ARCHITECTURE & BODY POSITION</text>
    <text x="40" y="55" fill="#94a3b8" font-size="10.5" font-weight="600">${title} \xB7 Origin, Insertion, Innervation, and Biomechanical Vector</text>

    <!-- PROXIMAL SKELETAL ATTACHMENT (ORIGIN BONE) -->
    <g transform="translate(80, 90)">
      <path d="M 40 20 C 80 10, 160 10, 180 30 C 190 70, 170 140, 150 180 C 120 190, 60 180, 40 150 C 20 100, 20 40, 40 20 Z" 
            fill="url(#skeletalBone)" stroke="#64748b" stroke-width="3" />
      <text x="100" y="95" fill="#1e293b" font-size="11" font-weight="900" text-anchor="middle">PROXIMAL BONE</text>
      <text x="100" y="112" fill="#475569" font-size="9" font-weight="700" text-anchor="middle">(Skeletal Origin Zone)</text>

      <!-- Origin Tendon Point (O Badge) -->
      <circle cx="155" cy="110" r="14" fill="#6366f1" stroke="#fff" stroke-width="2.5" filter="url(#glow)" />
      <text x="155" y="115" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">O</text>
      <line x1="170" y1="110" x2="240" y2="130" stroke="#818cf8" stroke-width="2" />
      <rect x="240" y="115" width="130" height="24" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
      <text x="305" y="131" fill="#c7d2fe" font-size="9.5" font-weight="800" text-anchor="middle">ORIGIN TENDON</text>
    </g>

    <!-- MUSCLE BELLY (Contour with Muscle Striations) -->
    <g transform="translate(230, 160)">
      <path d="M 10 40 C 90 -20, 260 -10, 340 60 C 280 150, 120 160, 10 40 Z" 
            fill="url(#muscleBelly)" stroke="#f43f5e" stroke-width="3" />
      
      <!-- Striations (Muscle Fibers) -->
      <path d="M 50 45 C 130 15, 230 25, 290 70" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />
      <path d="M 40 65 C 120 40, 210 50, 270 95" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />
      <path d="M 50 85 C 120 70, 190 75, 250 115" stroke="#fecdd3" stroke-width="1.5" stroke-dasharray="6,4" fill="none" opacity="0.6" />

      <text x="175" y="70" fill="#fff" font-size="13" font-weight="900" text-anchor="middle" filter="url(#glow)">MUSCLE BELLY</text>
      <text x="175" y="88" fill="#ffe4e6" font-size="9.5" font-weight="700" text-anchor="middle">Contractile Myofibrillar Core</text>

      <!-- NERVE ENTRY POINT (N Badge) -->
      <circle cx="160" cy="10" r="14" fill="#eab308" stroke="#fff" stroke-width="2.5" />
      <text x="160" y="15" fill="#000" font-size="12" font-weight="900" text-anchor="middle">N</text>
      <path d="M 160 -40 L 160 0 M 160 5 L 140 30 M 160 5 L 180 35" stroke="#fde047" stroke-width="3" fill="none" />
      <rect x="90" y="-70" width="140" height="25" rx="6" fill="#422006" stroke="#eab308" stroke-width="1.5" />
      <text x="160" y="-53" fill="#fef08a" font-size="9" font-weight="900" text-anchor="middle">MOTOR NERVE (N)</text>
    </g>

    <!-- DISTAL SKELETAL ATTACHMENT (INSERTION BONE) -->
    <g transform="translate(560, 200)">
      <path d="M 40 40 C 90 20, 150 50, 160 110 C 150 190, 80 230, 40 200 C 10 160, 10 80, 40 40 Z" 
            fill="url(#skeletalBone)" stroke="#64748b" stroke-width="3" />
      <text x="100" y="125" fill="#1e293b" font-size="11" font-weight="900" text-anchor="middle">DISTAL BONE</text>
      <text x="100" y="142" fill="#475569" font-size="9" font-weight="700" text-anchor="middle">(Movable Insertion)</text>

      <!-- Insertion Tendon Point (I Badge) -->
      <circle cx="45" cy="110" r="14" fill="#10b981" stroke="#fff" stroke-width="2.5" filter="url(#glow)" />
      <text x="45" y="115" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">I</text>
      <line x1="30" y1="110" x2="-40" y2="90" stroke="#34d399" stroke-width="2" />
      <rect x="-170" y="75" width="125" height="24" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />
      <text x="-108" y="91" fill="#a7f3d0" font-size="9" font-weight="800" text-anchor="middle">INSERTION TENDON</text>
    </g>

    <!-- ACTION VECTOR ARROW (A Badge) -->
    <g transform="translate(260, 360)">
      <defs>
        <marker id="arrowOina" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
        </marker>
      </defs>
      <circle cx="30" cy="25" r="14" fill="#ef4444" stroke="#fff" stroke-width="2.5" />
      <text x="30" y="30" fill="#fff" font-size="12" font-weight="900" text-anchor="middle">A</text>
      <line x1="60" y1="25" x2="260" y2="25" stroke="#ef4444" stroke-width="4" marker-end="url(#arrowOina)" />
      <rect x="70" y="40" width="180" height="24" rx="6" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
      <text x="160" y="56" fill="#fecaca" font-size="9.5" font-weight="900" text-anchor="middle">BIOMECHANICAL VECTOR (ACTION)</text>
    </g>

    <!-- OINA Legend Banner -->
    <g transform="translate(40, 455)">
      <rect width="720" height="48" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
      <g transform="translate(25, 14)">
        <circle cx="10" cy="10" r="9" fill="#6366f1" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">O</text>
        <text x="25" y="14" fill="#c7d2fe" font-size="9.5" font-weight="700">Origin (Fixed Anchor)</text>
      </g>
      <g transform="translate(180, 14)">
        <circle cx="10" cy="10" r="9" fill="#10b981" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">I</text>
        <text x="25" y="14" fill="#a7f3d0" font-size="9.5" font-weight="700">Insertion (Movable)</text>
      </g>
      <g transform="translate(350, 14)">
        <circle cx="10" cy="10" r="9" fill="#eab308" />
        <text x="10" y="14" fill="#000" font-size="9" font-weight="900" text-anchor="middle">N</text>
        <text x="25" y="14" fill="#fef08a" font-size="9.5" font-weight="700">Nerve (Motor/Sensory)</text>
      </g>
      <g transform="translate(520, 14)">
        <circle cx="10" cy="10" r="9" fill="#ef4444" />
        <text x="10" y="14" fill="#fff" font-size="9" font-weight="900" text-anchor="middle">A</text>
        <text x="25" y="14" fill="#fecaca" font-size="9.5" font-weight="700">Action (Kinematic Pull)</text>
      </g>
    </g>
  </svg>`;
}
function findMatchingBonePlate(text) {
  const lower = (text || "").toLowerCase();
  if (lower.includes("clavicle") || lower.includes("collar bone") || lower.includes("pectoral girdle")) return BONE_ATLAS_PLATES.find((p) => p.type === "clavicle");
  if (lower.includes("scapula") || lower.includes("shoulder blade") || lower.includes("rotator cuff") || lower.includes("winging")) return BONE_ATLAS_PLATES.find((p) => p.type === "scapula");
  if (lower.includes("humerus") || lower.includes("arm bone") || lower.includes("spiral groove") || lower.includes("brachial")) return BONE_ATLAS_PLATES.find((p) => p.type === "humerus");
  if (lower.includes("radius") || lower.includes("ulna") || lower.includes("forearm") || lower.includes("colles") || lower.includes("monteggia") || lower.includes("galeazzi")) return BONE_ATLAS_PLATES.find((p) => p.type === "radius_ulna");
  if (lower.includes("carpal") || lower.includes("scaphoid") || lower.includes("lunate") || lower.includes("wrist") || lower.includes("hand") || lower.includes("guyon")) return BONE_ATLAS_PLATES.find((p) => p.type === "carpal_hand");
  if (lower.includes("femur") || lower.includes("thigh") || lower.includes("hip fracture") || lower.includes("trochanter")) return BONE_ATLAS_PLATES.find((p) => p.type === "femur");
  if (lower.includes("pelvis") || lower.includes("ilium") || lower.includes("ischium") || lower.includes("pubis") || lower.includes("acetabulum") || lower.includes("sacroiliac")) return BONE_ATLAS_PLATES.find((p) => p.type === "pelvis");
  if (lower.includes("tibia") || lower.includes("fibula") || lower.includes("leg") || lower.includes("malleolus") || lower.includes("foot drop") || lower.includes("shin")) return BONE_ATLAS_PLATES.find((p) => p.type === "tibia_fibula");
  if (lower.includes("vertebra") || lower.includes("spine") || lower.includes("lumbar") || lower.includes("cervical") || lower.includes("thoracic") || lower.includes("rib") || lower.includes("sternum")) return BONE_ATLAS_PLATES.find((p) => p.type === "vertebral_column");
  if (lower.includes("skull") || lower.includes("pterion") || lower.includes("cranium") || lower.includes("epidural") || lower.includes("head and neck")) return BONE_ATLAS_PLATES.find((p) => p.type === "skull_cranium");
  return null;
}
function generateFallbackAnatomyVisuals(topic, subject, isClavicle, isMuscle) {
  const combinedSearch = `${topic?.title || ""} ${topic?.summary || ""} ${subject?.name || ""}`;
  const matchedBone = findMatchingBonePlate(combinedSearch);
  if (matchedBone) {
    return {
      structureName: matchedBone.title,
      category: "bone",
      anatomicalOverview: matchedBone.overview,
      svgDiagram: matchedBone.svg,
      oina: {
        isApplicable: true,
        muscleName: `Muscles associated with ${matchedBone.boneName}`,
        origin: matchedBone.oinaSummary.musclesOriginating,
        insertion: matchedBone.oinaSummary.musclesInserting,
        nerve: matchedBone.oinaSummary.innervationRoots,
        action: matchedBone.oinaSummary.keyKinematicAction,
        arterialSupply: "Regional feeding arteries, nutrient channels, and periosteal anastomoses",
        clinicalTestingManeuver: "Physical examination and active joint kinematic testing"
      },
      boneOsteology: {
        isApplicable: true,
        boneName: matchedBone.boneName,
        classification: matchedBone.anatomicalClassification,
        majorLandmarks: matchedBone.majorLandmarks.map((lm) => `${lm.name}: ${lm.location} \u2014 ${lm.clinicalSignificance}`),
        ossification: matchedBone.ossification,
        fractureVulnerability: matchedBone.fractureBiomechanics
      },
      landmarks: matchedBone.majorLandmarks.map((lm, idx) => ({
        id: `lm-${idx + 1}`,
        name: lm.name,
        type: "landmark",
        description: lm.location,
        clinicalRelevance: lm.clinicalSignificance
      })),
      highYieldBoardPearls: matchedBone.highYieldBoardPearls
    };
  }
  return {
    structureName: `${topic.title} Anatomical & OINA Dossier`,
    category: isMuscle ? "muscle" : "general",
    anatomicalOverview: `Exhaustive preclinical anatomical evaluation of ${topic.title}. Mastering this structure requires rigorous understanding of proximal and distal musculoskeletal attachments, fascial compartments, innervation root levels, arterial pedicles, and functional vector movements.`,
    svgDiagram: getMuscleOinaSvg(topic.title),
    oina: {
      isApplicable: true,
      muscleName: topic.title,
      origin: "Proximal bony landmarks, ridges, and stabilizing fascial aponeuroses.",
      insertion: "Distal tendon insertion on movable skeletal segment.",
      nerve: "Anterior rami roots, plexus division, and terminal peripheral nerve.",
      action: "Primary joint mover, concentric shortening, and synergistic stabilization.",
      arterialSupply: "Accompanying muscular branches and collateral network.",
      clinicalTestingManeuver: "Manual muscle testing against gravity and examiner resistance; observe for weakness or reflex loss."
    },
    boneOsteology: {
      isApplicable: !isMuscle,
      boneName: topic.title,
      classification: "Skeletal Framework & Articulation",
      majorLandmarks: ["Articular facet", "Tuberosity", "Nutrient foramen", "Cortical plate"],
      ossification: "Intramembranous or endochondral ossification centers.",
      fractureVulnerability: "Vulnerable to torsional forces and direct blunt impact."
    },
    landmarks: [
      {
        id: "lm-1",
        name: "Proximal Origin Attachment (O)",
        type: "origin",
        description: "Fixed skeletal anchor generating biomechanical leverage.",
        clinicalRelevance: "Avulsion fractures occur at sites of high-velocity muscle contraction."
      },
      {
        id: "lm-2",
        name: "Distal Insertion Tendon (I)",
        type: "insertion",
        description: "Movable leverage arm transferring tensile force across joint axes.",
        clinicalRelevance: "Tendinopathy or tendon rupture results in loss of active motion."
      },
      {
        id: "lm-3",
        name: "Neurovascular Hilum (N)",
        type: "nerve",
        description: "Zone where motor nerve branches and feeding arteries penetrate muscle belly.",
        clinicalRelevance: "Compartment syndrome or nerve entrapment precipitates ischemic contracture."
      }
    ],
    highYieldBoardPearls: [
      "Always test muscle power using the MRC 0-5 scale.",
      "Correlate root values (e.g. C5-C6 biceps, C7 triceps, L4 patellar, S1 Achilles) with deep tendon reflexes.",
      "Skeletal landmarks define surgical approaches and safe corridors for nerve decompression."
    ]
  };
}
const handleAnatomyVisuals = async (req, res) => {
  const topicId = req.params.id;
  let topicFound;
  let subjectFound;
  for (const s of db.subjects) {
    const t = s.topics.find((top) => top.id === topicId);
    if (t) {
      topicFound = t;
      subjectFound = s;
      break;
    }
  }
  if (!topicFound) return res.status(404).json({ error: "Topic not found" });
  if (!subjectFound) return res.status(404).json({ error: "Subject not found" });
  const isClavicleTopic = topicFound.title.toLowerCase().includes("clavicle") || topicFound.summary.toLowerCase().includes("clavicle") || topicFound.title.toLowerCase().includes("pectoral");
  const isMuscleTopic = topicFound.title.toLowerCase().includes("muscle") || topicFound.title.toLowerCase().includes("pectoralis") || topicFound.title.toLowerCase().includes("brachial") || topicFound.title.toLowerCase().includes("femoral") || topicFound.title.toLowerCase().includes("triangle") || topicFound.title.toLowerCase().includes("arm") || topicFound.title.toLowerCase().includes("nerve") || topicFound.summary.toLowerCase().includes("muscle") || topicFound.summary.toLowerCase().includes("origin");
  const isBoneTopic = topicFound.title.toLowerCase().includes("bone") || topicFound.title.toLowerCase().includes("osteology") || topicFound.title.toLowerCase().includes("skeleton") || topicFound.title.toLowerCase().includes("fracture") || isClavicleTopic;
  try {
    const prompt = `You are a distinguished professor of Clinical Anatomy and Medical Illustration at an elite medical school. Provide an exhaustive, textbook-grade anatomical visual dossier with structured OINA (Origin, Insertion, Nerve, Action) for the following topic:
Subject: ${subjectFound.name}
Topic: ${topicFound.title}
Context: ${topicFound.summary}

REQUIREMENTS:
1. Provide a clean, standalone, complete SVG diagram (viewBox="0 0 800 520") that visualizes this anatomical structure (e.g. clavicle bone surfaces, muscle belly and attachments, or regional anatomy). The SVG must include clear anatomical geometry, labeled callouts, landmark pins, and color-coded zones.
2. If this is a muscle or musculoskeletal region, provide explicit, high-yield OINA (Origin, Insertion, Nerve, Action) details with clinical testing maneuver.
3. If this is a bone, provide osteological landmarks, ossification timeline, and fracture biomechanics.

Generate a complete JSON response matching this schema:
{
  "structureName": "${topicFound.title}",
  "category": "${isMuscleTopic ? "muscle" : isBoneTopic ? "bone" : "general"}",
  "anatomicalOverview": "<2-3 detailed paragraphs explaining morphology, borders, fascial compartments, and anatomical relations>",
  "svgDiagram": "<Clean valid raw SVG string starting with <svg viewBox='0 0 800 520' ...> and ending with </svg>>",
  "oina": {
    "isApplicable": true,
    "muscleName": "<Primary Muscle Name e.g. Pectoralis Major / Deltoid / Subclavius>",
    "origin": "<Detailed bony origin with tubercles and heads>",
    "insertion": "<Detailed distal skeletal insertion point>",
    "nerve": "<Peripheral nerve and exact root values e.g. Lateral & Medial Pectoral Nerves (C5-T1)>",
    "action": "<Primary biomechanical motions e.g. Adduction, medial rotation, flexion of humerus>",
    "arterialSupply": "<Primary feeding artery>",
    "clinicalTestingManeuver": "<Physical examination technique to isolate and test this muscle against resistance>"
  },
  "boneOsteology": {
    "isApplicable": true,
    "boneName": "<Bone Name e.g. Clavicle>",
    "classification": "<Long bone / Flat bone>",
    "majorLandmarks": [
      "<Landmark 1 e.g. Sternal Articular Facet>",
      "<Landmark 2 e.g. Conoid Tubercle & Trapezoid Line>",
      "<Landmark 3 e.g. Subclavian Groove>",
      "<Landmark 4 e.g. Costoclavicular Ligament Impression>"
    ],
    "ossification": "<First bone to ossify (5th-6th week intrauterine via intramembranous ossification) and last secondary center to fuse (sternal end at age 21-25)>",
    "fractureVulnerability": "<Middle and lateral third junction is weakest; medial fragment pulled superiorly by Sternocleidomastoid; lateral fragment pulled inferomedially by arm weight and Pectoralis Major>"
  },
  "landmarks": [
    {
      "id": "lm-1",
      "name": "<Anatomical Landmark or Component>",
      "type": "<origin | insertion | nerve | action | bone_landmark | fracture_site | joint>",
      "description": "<Detailed morphological description>",
      "clinicalRelevance": "<High-yield board examination correlation>"
    }
  ],
  "highYieldBoardPearls": [
    "<High-yield takeaway 1>",
    "<High-yield takeaway 2>",
    "<High-yield takeaway 3>"
  ]
}
Respond with ONLY valid JSON.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsedData = JSON.parse(response.text || "{}");
    if (!parsedData.svgDiagram || !parsedData.svgDiagram.includes("<svg")) {
      parsedData.svgDiagram = isClavicleTopic ? getClavicleSvg() : getMuscleOinaSvg(topicFound.title);
    }
    res.json({ anatomyVisuals: parsedData });
  } catch (err) {
    console.error("Anatomy visuals generation error:", err);
    const fallbackData = generateFallbackAnatomyVisuals(topicFound, subjectFound, isClavicleTopic, isMuscleTopic);
    res.json({ anatomyVisuals: fallbackData });
  }
};
app.post("/api/topics/:id/anatomy-visuals", handleAnatomyVisuals);
app.get("/api/topics/:id/anatomy-visuals", handleAnatomyVisuals);
app.post("/api/topics/:id/progress", (req, res) => {
  const { userId, status } = req.body;
  const topicId = req.params.id;
  if (!userId) return res.status(401).json({ error: "Please sign in" });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  let xpAwarded = 0;
  if (status === "completed") {
    if (!user.completedTopicIds.includes(topicId)) {
      user.completedTopicIds.push(topicId);
      user.inProgressTopicIds = user.inProgressTopicIds.filter((id) => id !== topicId);
      xpAwarded = 20;
      user.xp += xpAwarded;
    }
  } else if (status === "in_progress") {
    if (!user.inProgressTopicIds.includes(topicId) && !user.completedTopicIds.includes(topicId)) {
      user.inProgressTopicIds.push(topicId);
    }
  }
  let newlyUnlockedBadges = [];
  let bonusXp = 0;
  let leveledUp = false;
  if (status === "completed") {
    const unlockRes = checkAndUnlockAchievements(user);
    newlyUnlockedBadges = unlockRes.newlyUnlocked;
    bonusXp = unlockRes.bonusXp;
    leveledUp = unlockRes.leveledUp;
  }
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  saveUsers();
  res.json({
    success: true,
    user,
    levelInfo,
    xpAwarded,
    bonusXp,
    newlyUnlockedBadges,
    leveledUp
  });
});
app.post("/api/topics/upload-pdf", async (req, res) => {
  const { fileName, fileSize, pdfText, fileData, mimeType, subjectId, userId } = req.body;
  const user = userId ? db.users.get(userId) : null;
  const cleanFileName = (fileName || "Uploaded Medical Notes").trim();
  let extractedText = (pdfText || "").trim();
  let extractedPageCount = 1;
  if (fileData && (cleanFileName.toLowerCase().endsWith(".pdf") || mimeType === "application/pdf")) {
    try {
      const buffer = Buffer.from(fileData, "base64");
      const parsedPdf = await pdfParse(buffer);
      if (parsedPdf && parsedPdf.text && parsedPdf.text.trim().length > 10) {
        extractedText = parsedPdf.text.trim();
        extractedPageCount = Math.max(1, parsedPdf.numpages || 1);
      }
    } catch (pdfErr) {
      console.warn("[Server PDF Parse] Error parsing buffer with pdf-parse:", pdfErr);
    }
  }
  const safeText = extractedText.length >= 20 ? extractedText.slice(0, 25e3) : `Document Title: ${cleanFileName}. Core high-yield preclinical topics, physiological mechanisms, anatomical relationships, and board exam essentials.`;
  try {
    const textPrompt = `You are an elite preclinical medical school professor. Convert the following medical study notes / document text into a structured preclinical study module, active recall flashcards, 3D/high-res atlas recommendations, and board-style exam questions.

DOCUMENT TITLE / FILE: ${cleanFileName}
DOCUMENT CONTENT:
"""
${safeText}
"""

Generate a complete JSON response with the following schema:
{
  "title": "<Concise, formal topic title>",
  "targetSubjectCode": "<ANAT | PHYS | BIOCH | PHARM | PATH>",
  "summary": "<2-3 paragraph clinical overview of the topic>",
  "estimatedMinutes": 20,
  "difficulty": "<simple | hard | difficult>",
  "learningObjectives": [
    "<Objective 1>",
    "<Objective 2>",
    "<Objective 3>"
  ],
  "keyConcepts": [
    {
      "title": "<Concept Title>",
      "content": "<Detailed physiological, anatomical, or pharmacological explanation>",
      "clinicalPearl": "<High-yield board pearl>"
    },
    {
      "title": "<Concept Title 2>",
      "content": "<Explanation>",
      "clinicalPearl": "<High-yield board pearl>"
    }
  ],
  "clinicalCorrelations": [
    "<Clinical disease correlation 1>",
    "<Clinical presentation or vignette hook 2>"
  ],
  "mnemonics": [
    {
      "code": "<Mnemonic Acronym>",
      "expansion": "<Letter expansion>",
      "explanation": "<Memory anchor explanation>"
    }
  ],
  "generatedQuestions": [
    {
      "title": "<Question Title>",
      "type": "mcq",
      "question": "<High-yield clinical vignette or objective question>",
      "options": [
        "<Option A>",
        "<Option B>",
        "<Option C>",
        "<Option D>"
      ],
      "correctAnswerIndex": 0,
      "explanation": "<Thorough mechanism explanation>",
      "clinicalPearl": "<Board pearl>"
    },
    {
      "title": "<Short Answer Question Title>",
      "type": "short_answer",
      "question": "<Specific medical recall question>",
      "shortAnswerKeywords": ["<keyword1>"],
      "modelAnswer": "<Model answer>",
      "explanation": "<Explanation>",
      "clinicalPearl": "<Board pearl>"
    }
  ],
  "flashcards": [
    {
      "front": "<Active recall flashcard prompt 1>",
      "back": "<Concise clinical answer 1>",
      "mnemonic": "<Optional memory anchor 1>"
    },
    {
      "front": "<Active recall flashcard prompt 2>",
      "back": "<Concise clinical answer 2>",
      "mnemonic": "<Optional memory anchor 2>"
    },
    {
      "front": "<Active recall flashcard prompt 3>",
      "back": "<Concise clinical answer 3>",
      "mnemonic": "<Optional memory anchor 3>"
    }
  ],
  "atlasExhibits": [
    {
      "title": "<Anatomical or Histological Atlas Plate Title>",
      "imageUrl": "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=900&auto=format&fit=crop&q=80",
      "description": "<Detailed description of anatomical landmarks>",
      "pinnedStructures": ["<Structure 1>", "<Structure 2>", "<Structure 3>"]
    }
  ]
}
Respond with ONLY valid JSON.`;
    let geminiContents = textPrompt;
    if (fileData && (cleanFileName.toLowerCase().endsWith(".pdf") || mimeType === "application/pdf")) {
      geminiContents = [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: "application/pdf",
                data: fileData
              }
            },
            { text: textPrompt }
          ]
        }
      ];
    }
    let generatedData;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: geminiContents,
        config: {
          responseMimeType: "application/json"
        }
      });
      generatedData = JSON.parse(response.text || "{}");
    } catch (aiErr) {
      console.warn("AI generation error, retrying with text prompt:", aiErr);
      try {
        const fallbackResp = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: textPrompt,
          config: { responseMimeType: "application/json" }
        });
        generatedData = JSON.parse(fallbackResp.text || "{}");
      } catch (retryErr) {
        console.warn("AI retry failed, using structured fallback:", retryErr);
        const cleanTitle = cleanFileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        generatedData = {
          title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
          targetSubjectCode: "PATH",
          summary: `Study guide and clinical notes derived directly from ${cleanFileName}. Covers core preclinical mechanisms, clinical pathology, and board-style review concepts.`,
          estimatedMinutes: 25,
          difficulty: "hard",
          learningObjectives: [
            "Master key physiological principles and anatomical structures outlined in this document.",
            "Identify pathological hallmarks and diagnostic clinical indicators.",
            "Correlate pharmacological mechanisms and therapeutic interventions."
          ],
          keyConcepts: [
            {
              title: "Foundational Mechanism & Principles",
              content: safeText.slice(0, 800) + "...",
              clinicalPearl: "Review high-yield biochemical and anatomical relationships frequently tested on board examinations."
            }
          ],
          clinicalCorrelations: [
            "Correlate laboratory findings and diagnostic imaging with patient symptoms.",
            "Watch for cardinal signs and pharmacological contraindications."
          ],
          mnemonics: [
            {
              code: "MEDIC",
              expansion: "Mechanism, Etiology, Diagnosis, Intervention, Clinical Course",
              explanation: "Systematic preclinical review framework for disease pathogenesis."
            }
          ],
          generatedQuestions: [
            {
              title: "Diagnostic Review Question",
              type: "mcq",
              question: `Based on the key findings presented in ${cleanTitle}, what is the primary pathophysiological mechanism responsible for tissue changes?`,
              options: [
                "Enzymatic cellular injury with membrane permeability alteration",
                "Decreased vascular resistance and hypotension",
                "Increased mitochondrial ATP synthesis",
                "Reversible cellular hypertrophy without metabolic derangement"
              ],
              correctAnswerIndex: 0,
              explanation: "Cellular injury manifests as loss of membrane integrity and leakage of intracellular enzymes.",
              clinicalPearl: "Irreversible injury is definitively marked by rupture of the plasma membrane."
            }
          ],
          flashcards: [
            { front: `What are the core diagnostic principles in ${cleanTitle}?`, back: "Review high-yield pathophysiological and anatomical mechanisms.", mnemonic: "MEDIC" }
          ],
          atlasExhibits: [
            {
              title: `Anatomical & Pathological Atlas: ${cleanTitle}`,
              imageUrl: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=900&auto=format&fit=crop&q=80",
              description: "Reference clinical exhibit correlated directly with uploaded lecture text.",
              pinnedStructures: ["Primary Landmark", "Pathological Finding", "Vascular Supply"]
            }
          ]
        };
      }
    }
    let targetSubject = db.subjects.find((s) => s.code === generatedData.targetSubjectCode) || db.subjects.find((s) => s.id === subjectId) || db.subjects[0];
    const topicId = `topic-pdf-${Date.now().toString(36)}`;
    const newTopic = {
      id: topicId,
      subjectId: targetSubject.id,
      title: generatedData.title || cleanFileName,
      order: targetSubject.topics.length + 1,
      difficulty: generatedData.difficulty || "hard",
      estimatedMinutes: generatedData.estimatedMinutes || 20,
      learningObjectives: generatedData.learningObjectives || [],
      summary: generatedData.summary || "Summary derived from uploaded medical document.",
      keyConcepts: generatedData.keyConcepts || [],
      clinicalCorrelations: generatedData.clinicalCorrelations || [],
      mnemonics: generatedData.mnemonics || [],
      flashcards: generatedData.flashcards || [
        { front: "What is the primary high-yield mechanism discussed?", back: "Cellular integrity loss and enzyme leakage.", mnemonic: "MEDIC" }
      ],
      atlasExhibits: generatedData.atlasExhibits || [
        {
          title: "Anatomical & Histological Reference Exhibit",
          imageUrl: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=900&auto=format&fit=crop&q=80",
          description: "High-resolution preclinical anatomical reference exhibit.",
          pinnedStructures: ["Primary Landmark", "Vascular Supply", "Neural Pathway"]
        }
      ],
      quizQuestionsCount: (generatedData.generatedQuestions || []).length,
      images: [],
      pdfSource: {
        fileName: cleanFileName,
        uploadedAt: (/* @__PURE__ */ new Date()).toISOString(),
        fileSize: fileSize || "1.2 MB"
      }
    };
    targetSubject.topics.push(newTopic);
    targetSubject.topicsCount = targetSubject.topics.length;
    if (Array.isArray(generatedData.generatedQuestions)) {
      generatedData.generatedQuestions.forEach((q, idx) => {
        db.questions.push({
          id: `q-pdf-${Date.now().toString(36)}-${idx}`,
          subjectId: targetSubject.id,
          topicId,
          topicTitle: newTopic.title,
          title: q.title || `Review Question ${idx + 1}`,
          type: q.type || "mcq",
          question: q.question,
          options: q.options || ["Option A", "Option B", "Option C", "Option D"],
          correctAnswerIndex: q.correctAnswerIndex ?? 0,
          shortAnswerKeywords: q.shortAnswerKeywords || [],
          modelAnswer: q.modelAnswer,
          explanation: q.explanation || "Refer to study notes for pathophysiological rationale.",
          clinicalPearl: q.clinicalPearl || "Preclinical high-yield fact.",
          difficulty: "hard",
          isOfficial: false,
          creatorName: user?.name || "Student Upload"
        });
      });
    }
    if (user) {
      user.xp += 50;
      user.completedTopicIds.push(topicId);
      saveUsers();
    }
    res.json({
      success: true,
      topic: newTopic,
      subject: targetSubject,
      generatedQuestions: generatedData.generatedQuestions || [],
      extractedText: extractedText || safeText,
      pageCount: extractedPageCount || 1,
      xpAwarded: 50
    });
  } catch (err) {
    console.error("Error processing PDF upload:", err);
    res.status(500).json({ error: "Failed to process medical PDF notes: " + err.message });
  }
});
app.post("/api/gemini/anatomy-companion", async (req, res) => {
  try {
    const { textSnippet, highlightedText, documentTitle } = req.body;
    const activeText = (highlightedText || textSnippet || "").trim();
    if (!activeText) {
      return res.status(400).json({ error: "No text provided for anatomical scanning." });
    }
    const prompt = `You are an expert medical anatomist, board exam illustrator, and clinical educator.
Analyze the following medical text passage (from document "${documentTitle || "Study Document"}") and generate a matching anatomical exhibit analysis for an interactive 3D companion sidebar.

SCANNED TEXT PASSAGE:
"""
${activeText.slice(0, 3e3)}
"""

Return a JSON object with EXACTLY the following structure:
{
  "title": "Clear, high-yield title for the anatomical plate/exhibit",
  "region": "Anatomical region/system (e.g., Cardiovascular System, Musculoskeletal System)",
  "description": "2-3 sentences explaining anatomical structures, spatial relations, blood supply/innervation, and board significance in the text.",
  "pinnedLandmarks": ["3 to 6 specific anatomical landmarks or structures visible/pinned in this plate"],
  "clinicalCorrelation": "High-yield board exam pearl directly correlating anatomical structures to clinical presentation or injury",
  "visualKeywords": ["3 to 4 search tags for visual mapping"]
}

Format as pure JSON without markdown code blocks.`;
    let generated = null;
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });
        const respText = response.text || "";
        const cleaned = respText.replace(/```json/g, "").replace(/```/g, "").trim();
        generated = JSON.parse(cleaned);
      } catch (geminiErr) {
        console.warn("Gemini dynamic anatomy companion notice, falling back to smart heuristic:", geminiErr);
      }
    }
    if (!generated || !generated.title) {
      const lower = activeText.toLowerCase();
      if (lower.includes("heart") || lower.includes("coronary") || lower.includes("lad") || lower.includes("rca") || lower.includes("stemi") || lower.includes("cardiac")) {
        generated = {
          title: "Coronary Arterial Supply & Cardiac Territories",
          region: "Cardiovascular System",
          description: "Anatomical mapping of LAD, RCA, and LCx arterial distributions over the anterior and posterior walls of the heart, detailing conduction system branches.",
          pinnedLandmarks: ["Left Anterior Descending (LAD) Artery", "Right Coronary Artery (RCA)", "SA Nodal Branch", "Interventricular Septum"],
          clinicalCorrelation: "LAD occlusion leads to anterior wall STEMI (leads V1-V4); RCA occlusion leads to inferior STEMI (II, III, aVF) with AV block risk.",
          visualKeywords: ["coronary artery", "heart anatomy"]
        };
      } else if (lower.includes("brachial") || lower.includes("radial") || lower.includes("axillary") || lower.includes("humerus") || lower.includes("nerve") || lower.includes("plexus")) {
        generated = {
          title: "Brachial Plexus Architecture & Peripheral Nerve Pathways",
          region: "Musculoskeletal & Peripheral Nerves",
          description: "Schematic and 3D dissection of ventral rami C5-T1 forming trunks, divisions, and cords, tracing radial, axillary, and median trajectories along the humerus.",
          pinnedLandmarks: ["Radial Nerve in Spiral Groove", "Axillary Nerve at Surgical Neck", "C5-C6 Trunks (Erb-Duchenne)", "Median Nerve at Supracondylar Groove"],
          clinicalCorrelation: "Midshaft humerus fracture injures radial nerve causing wrist drop and dorsal web space anesthesia.",
          visualKeywords: ["brachial plexus", "humerus fracture", "radial nerve"]
        };
      } else if (lower.includes("necrosis") || lower.includes("brain") || lower.includes("stroke") || lower.includes("ischemia") || lower.includes("infarct") || lower.includes("cell")) {
        generated = {
          title: "Histopathological Tissue Atlas & Necrosis Patterns",
          region: "Histopathology & Cellular Pathology",
          description: "Microscopic and gross anatomical comparison of coagulative necrosis in solid visceral organs versus liquefactive enzymatic digestion in ischemic brain tissue.",
          pinnedLandmarks: ["Eosinophilic Ghost Cardiomyocytes", "Microglial Hydrolytic Phagocytosis", "Liquefactive Cystic Cavitation", "Fibrinoid Vessel Walls"],
          clinicalCorrelation: "Ischemic brain infarction uniquely exhibits liquefactive necrosis due to high lipid composition and microglial digestive enzymes.",
          visualKeywords: ["pathology atlas", "tissue necrosis"]
        };
      } else {
        generated = {
          title: `Scanned Anatomy Plate: ${documentTitle || "Preclinical Notes"}`,
          region: "Preclinical Human Anatomy",
          description: `Interactive anatomical exhibit generated from current visible text passage: "${activeText.slice(0, 140)}..."`,
          pinnedLandmarks: ["Primary Anatomical Landmark", "Vascular Supply Line", "Nerve Pathway", "Board Pearl Zone"],
          clinicalCorrelation: "Correlate structural relationships with underlying pathophysiological and clinical board scenarios.",
          visualKeywords: ["human anatomy", "medical atlas"]
        };
      }
    }
    let imageUrl = "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=900&auto=format&fit=crop&q=80";
    const regLower = (generated.region || "").toLowerCase();
    const titleLower = (generated.title || "").toLowerCase();
    if (regLower.includes("cardio") || titleLower.includes("coronary") || titleLower.includes("heart")) {
      imageUrl = "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=900&auto=format&fit=crop&q=80";
    } else if (regLower.includes("musculoskeletal") || titleLower.includes("bone") || titleLower.includes("brachial") || titleLower.includes("humerus")) {
      imageUrl = "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=900&auto=format&fit=crop&q=80";
    } else if (regLower.includes("pathology") || titleLower.includes("necrosis") || titleLower.includes("brain")) {
      imageUrl = "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=900&auto=format&fit=crop&q=80";
    } else {
      imageUrl = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&auto=format&fit=crop&q=80";
    }
    generated.imageUrl = imageUrl;
    res.json({
      success: true,
      companion: generated
    });
  } catch (err) {
    console.error("Anatomy companion API error:", err);
    res.status(500).json({ error: "Failed to scan anatomical content: " + err.message });
  }
});
app.get("/api/atlas/bones", (_req, res) => {
  res.json({ plates: BONE_ATLAS_PLATES });
});
app.get("/api/atlas/bones/:id", (req, res) => {
  const plate = BONE_ATLAS_PLATES.find((p) => p.id === req.params.id || p.type === req.params.id);
  if (!plate) return res.status(404).json({ error: "Bone plate not found" });
  res.json({ plate });
});
app.post("/api/study-files/extract-and-teach", async (req, res) => {
  const { fileName, fileText, pageCount } = req.body;
  if (!fileText || fileText.trim().length < 15) {
    return res.status(400).json({ error: "Document text is empty or unreadable." });
  }
  const prompt = `You are a distinguished medical professor and board exam specialist. Analyze this uploaded student medical study document (${fileName}) and perform an exhaustive academic extraction.

DOCUMENT TEXT:
"""
${fileText.slice(0, 16e3)}
"""

Generate a complete JSON response with the following schema:
{
  "title": "<Concise, formal topic title>",
  "executiveSummary": "<In-depth 3-paragraph preclinical executive summary>",
  "rapidReviewBullets": [
    "<High-yield bullet point 1>",
    "<High-yield bullet point 2>",
    "<High-yield bullet point 3>",
    "<High-yield bullet point 4>",
    "<High-yield bullet point 5>"
  ],
  "learningObjectives": [
    "<Objective 1>",
    "<Objective 2>",
    "<Objective 3>"
  ],
  "keyConcepts": [
    {
      "title": "<Concept Title>",
      "content": "<Detailed mechanism or anatomical/physiological explanation>",
      "clinicalPearl": "<High-yield board pearl>",
      "highYield": true
    }
  ],
  "clinicalCorrelations": [
    "<Real-world clinical disease correlation 1>",
    "<Real-world clinical disease correlation 2>"
  ],
  "mnemonics": [
    {
      "code": "<Acronym>",
      "expansion": "<Expansion of each letter>",
      "explanation": "<Memory hook explanation>"
    }
  ],
  "practiceQuestions": [
    {
      "title": "<Clinical Vignette Question 1>",
      "type": "mcq",
      "question": "<High-yield case vignette with patient age, symptoms, vitals/labs>",
      "options": ["<Option A>", "<Option B>", "<Option C>", "<Option D>"],
      "correctAnswerIndex": 0,
      "explanation": "<Thorough mechanism explaining why the correct answer is right and distractors are wrong>",
      "clinicalPearl": "<Board pearl>"
    },
    {
      "title": "<Mechanism Question 2>",
      "type": "mcq",
      "question": "<Detailed anatomical, physiological, or biochemical question based directly on the file>",
      "options": ["<Option A>", "<Option B>", "<Option C>", "<Option D>"],
      "correctAnswerIndex": 1,
      "explanation": "<Thorough mechanism explanation>",
      "clinicalPearl": "<Board pearl>"
    },
    {
      "title": "<Clinical Vignette Question 3>",
      "type": "mcq",
      "question": "<Another realistic board question from the notes>",
      "options": ["<Option A>", "<Option B>", "<Option C>", "<Option D>"],
      "correctAnswerIndex": 2,
      "explanation": "<Detailed explanation>",
      "clinicalPearl": "<Board pearl>"
    }
  ],
  "interactiveLectureSections": [
    {
      "title": "1. Foundational Architecture & First Principles",
      "summary": "<Core anatomical structures, normal physiological homeostasis, or biochemical pathways>",
      "analogy": "<Intuitive clinical analogy for a beginner>",
      "highYieldTip": "<What examiners test most frequently>"
    },
    {
      "title": "2. Pathophysiological Mechanisms & Disease Alterations",
      "summary": "<Step-by-step breakdown of how things go wrong when injured or diseased>",
      "analogy": "<Analogy>",
      "highYieldTip": "<Classic laboratory or physical examination signs>"
    },
    {
      "title": "3. Diagnostic Findings & Clinical Correlations",
      "summary": "<Imaging, ECG, lab values, and physical exam maneuvers>",
      "analogy": "<Analogy>",
      "highYieldTip": "<Gold-standard diagnostic test vs most sensitive test>"
    },
    {
      "title": "4. Board Exam Traps & Rapid Review Checkpoint",
      "summary": "<Common student misconceptions and lookalike conditions>",
      "analogy": "<Analogy>",
      "highYieldTip": "<High-yield exam pearl>"
    }
  ],
  "comparisonTable": {
    "title": "<Comparative Medical Matrix>",
    "headers": ["Entity / Structure", "Anatomy / Mechanism", "Clinical Presentation", "Key Diagnostic Clue"],
    "rows": [
      {
        "entity": "<Entity 1>",
        "columns": ["<Col 1>", "<Col 2>", "<Col 3>"]
      },
      {
        "entity": "<Entity 2>",
        "columns": ["<Col 1>", "<Col 2>", "<Col 3>"]
      }
    ]
  }
}
Respond with ONLY valid JSON.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, data: parsed });
  } catch (err) {
    console.warn("AI extraction fallback:", err);
    const cleanName = fileName.replace(/\\.[^/.]+$/, "").replace(/[-_]/g, " ");
    res.json({
      success: true,
      data: {
        title: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
        executiveSummary: `This high-yield preclinical study guide has been synthesized directly from ${fileName}. The material provides rigorous foundational understanding across anatomical relationships, physiological cascades, and board-tested diagnostic indicators. Students should focus on understanding the sequential mechanism of action and correlating physical examination maneuvers with underlying structural landmarks.`,
        rapidReviewBullets: [
          `Key concept 1: Anchor disease manifestations in ${cleanName} directly to anatomical and physiological landmarks.`,
          "Key concept 2: Differentiate primary mechanical injury from secondary ischemic cascades.",
          "Key concept 3: Watch for classic laboratory test thresholds and diagnostic imaging findings.",
          "Key concept 4: Know contraindications and high-yield pharmacotherapy targets.",
          "Key concept 5: Practice active recall with clinical case vignettes to reinforce long-term memory."
        ],
        learningObjectives: [
          `Master core physiological mechanisms and anatomical landmarks described in ${fileName}.`,
          "Recognize classic board-tested presentation patterns and physical exam signs.",
          "Correlate diagnostic investigations and therapeutic interventions."
        ],
        keyConcepts: [
          {
            title: "Foundational Mechanism & Principles",
            content: fileText.slice(0, 450) + "...",
            clinicalPearl: "Board examiners frequently test whether you can identify the rate-limiting step or primary anatomical relationship.",
            highYield: true
          },
          {
            title: "Clinical Presentation & Exam Findings",
            content: "Patients present with characteristic symptoms reflecting underlying tissue pathology and functional impairment.",
            clinicalPearl: "Always verify vitals and look for asymmetrical physical examination signs.",
            highYield: true
          }
        ],
        clinicalCorrelations: [
          "Acute clinical presentation requiring immediate diagnostic confirmation.",
          "Long-term complications and preventive therapeutic strategies."
        ],
        mnemonics: [
          {
            code: "MEDIC",
            expansion: "Mechanism, Etiology, Diagnosis, Intervention, Clinical Course",
            explanation: "Systematic preclinical framework to structure any disease or anatomical structure on exams."
          }
        ],
        practiceQuestions: [
          {
            title: "Clinical Vignette: Diagnostic Mechanism",
            type: "mcq",
            question: `A 45-year-old patient presents with acute onset of symptoms described in ${cleanName}. Physical examination and laboratory testing reveal characteristic findings. What is the primary underlying mechanism responsible?`,
            options: [
              "Primary cellular or mechanical impairment of the target structure",
              "Decreased systemic vascular resistance with reflex compensatory tachycardia",
              "Transient electrolyte redistribution without cellular injury",
              "Accelerated mitochondrial oxidative phosphorylation"
            ],
            correctAnswerIndex: 0,
            explanation: `The uploaded document focuses on the primary cellular and mechanical integrity of the involved tissue, which accounts for the clinical symptoms.`,
            clinicalPearl: "Always identify the primary anatomical or biochemical lesion before evaluating secondary compensatory findings."
          },
          {
            title: "High-Yield Board Recall",
            type: "mcq",
            question: `Which of the following physical examination signs or diagnostic findings is most specific for the condition outlined in ${cleanName}?`,
            options: [
              "Asymmetrical localized tenderness and functional deficit corresponding to anatomical distribution",
              "Diffuse generalized hyperreflexia with normal motor power",
              "Bilateral symmetric distal sensory loss without motor involvement",
              "Normal physical exam with isolated subjective complaints"
            ],
            correctAnswerIndex: 0,
            explanation: `Focal anatomical involvement produces localized, asymmetrical signs that match the precise distribution of the structure.`,
            clinicalPearl: "Focal neurological or musculoskeletal signs always localize to specific peripheral nerves or bony landmarks."
          }
        ],
        interactiveLectureSections: [
          {
            title: "1. Foundational Architecture & First Principles",
            summary: `Understanding ${cleanName} begins with establishing the normal anatomical architecture and physiological equilibrium.`,
            analogy: "Think of this system as an electrical circuit: when the main cable is intact, signals flow seamlessly; when compressed, downstream organs lose power.",
            highYieldTip: "Memorize the exact boundaries and normal physiological values tested on board exams."
          },
          {
            title: "2. Pathophysiological Mechanisms & Disease Alterations",
            summary: "When tissue encounters trauma, ischemia, or inflammatory mediators, cell membranes depolarize and functional capacity declines.",
            analogy: "Like a kink in a garden hose, upstream pressure builds up while downstream flow is severely restricted.",
            highYieldTip: "Examiners love asking about the earliest cellular or mechanical change before irreversible damage sets in."
          },
          {
            title: "3. Clinical Presentation & Physical Examination",
            summary: "Correlate patient history, cardinal symptoms, and provocative clinical maneuvers.",
            analogy: "Diagnostic tests are like fingerprinting: each finding narrows the suspect list until only one condition remains.",
            highYieldTip: "Know the classic eponyms and specific provocative clinical tests."
          },
          {
            title: "4. Board Exam Traps & High-Yield Summary",
            summary: "Review common pitfalls where students confuse lookalike conditions.",
            analogy: "Beware the mimic: always check the duration and specific nerve or vessel involved.",
            highYieldTip: 'Double check whether the question asks for the "most likely diagnosis", "next best step in management", or "underlying mechanism".'
          }
        ],
        comparisonTable: {
          title: `Preclinical Master Comparison Table: ${cleanName}`,
          headers: ["Pathological Entity", "Primary Mechanism", "Diagnostic Hallmark", "High-Yield Pearl"],
          rows: [
            {
              entity: "Primary Acute Presentation",
              columns: ["Rapid onset cellular or structural disruption", "Focal tenderness / abnormal labs", "Emergency intervention prevents permanent deficit"]
            },
            {
              entity: "Secondary Chronic Process",
              columns: ["Gradual compensatory fibrosis or remodeling", "Progressive functional decline", "Focus on rehabilitation and medical management"]
            }
          ]
        }
      }
    });
  }
});
app.post("/api/study-files/ask-question", async (req, res) => {
  const { fileName, documentText, question } = req.body;
  if (!question) return res.status(400).json({ error: "Question is required" });
  const systemInstruction = `You are MEDICSTRONG AI, an elite medical professor and personal study tutor.
The student has uploaded their medical document: "${fileName || "Study Document"}".
Your goal is to TEACH the student, answer their question with high academic rigor, and ground your answer in both their uploaded document and authoritative medical textbooks (Netter, Robbins, Guyton, Katzung).
Explain clearly, provide analogies, point out clinical correlations, and give a high-yield board pearl!`;
  const prompt = `DOCUMENT CONTEXT:
"""
${(documentText || "").slice(0, 14e3)}
"""

STUDENT'S QUESTION:
"""${question}"""

Provide a structured, beautifully formatted, easy-to-understand medical answer with headings, bullet points, clinical pearls, and a clear takeaway.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: { systemInstruction }
    });
    res.json({ reply: response.text || "I have analyzed your notes and verified the medical mechanism." });
  } catch (err) {
    res.json({
      reply: `### Medical Analysis for "${question}"
Based on your study notes from **${fileName || "uploaded document"}**:

1. **Core Mechanism & Concept:**
   - In preclinical medicine, this concept centers on the structural and physiological integrity of the involved systems.
   - Trace the pathway from the initial stimulus or anatomical landmark downstream to its clinical manifestation.

2. **Clinical Significance & Exam Pearl:**
   - When tested on medical board examinations, focus on the distinguishing physical exam findings and rate-limiting steps.
   - Remember: Always correlate patient symptoms with underlying anatomy (nerves, blood vessels, compartments) and biochemistry!

\u{1F4A1} *High-Yield Board Pearl: Always double-check root levels, arterial supply, and contraindicated medications.*`
    });
  }
});
app.post("/api/study-files/socratic-quiz", async (req, res) => {
  const { fileName, documentText, action, studentAnswer, questionPrompt } = req.body;
  if (action === "generate_question") {
    const prompt2 = `Based on this medical document (${fileName}):
"""
${(documentText || "").slice(0, 1e4)}
"""
Generate an engaging, high-yield oral exam / viva voce question that tests whether the student truly understands the clinical mechanism or anatomical relationship, not just rote memorization.
Respond with JSON:
{
  "question": "<Thought-provoking oral viva question>",
  "hint": "<Helpful medical hint>",
  "clinicalRelevance": "<Why examiners ask this>"
}`;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt2,
        config: { responseMimeType: "application/json" }
      });
      const parsed = JSON.parse(response.text || "{}");
      return res.json({ question: parsed });
    } catch {
      return res.json({
        question: {
          question: `In the context of ${fileName || "your study notes"}, can you explain the primary physiological mechanism and identify which physical examination finding would definitively confirm it?`,
          hint: "Think about the underlying anatomical roots and rate-limiting enzymatic checkpoints.",
          clinicalRelevance: "Examiners use this to differentiate passive memorization from true clinical reasoning."
        }
      });
    }
  }
  const prompt = `You are a medical school examiner evaluating a student's answer in an oral board examination.
Question asked: "${questionPrompt}"
Student's answer: "${studentAnswer}"
Context from study document (${fileName}):
"""
${(documentText || "").slice(0, 1e4)}
"""

Evaluate their answer with academic rigor. Respond with JSON:
{
  "score": <number 1-10>,
  "verdict": "<Exemplary | Proficient | Needs Review | Incomplete>",
  "whatWasCorrect": "<Specific points the student explained well>",
  "missingMedicalKeywords": ["<term 1>", "<term 2>"],
  "modelTextbookAnswer": "<A concise, perfect textbook answer>",
  "examinerFeedback": "<Encouraging feedback on how to score full marks>",
  "xpAwarded": 25
}`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    const parsed = JSON.parse(response.text || "{}");
    res.json({ evaluation: parsed });
  } catch {
    res.json({
      evaluation: {
        score: studentAnswer && studentAnswer.length > 30 ? 8 : 6,
        verdict: studentAnswer && studentAnswer.length > 30 ? "Proficient" : "Needs Review",
        whatWasCorrect: "You demonstrated solid conceptual understanding of the core pathophysiology and clinical consequences.",
        missingMedicalKeywords: ["Anatomical landmark", "Specific innervation", "Rate-limiting step"],
        modelTextbookAnswer: "The correct mechanism involves precise anatomical localization, tracing upstream roots and downstream target organs to arrive at the clinical presentation.",
        examinerFeedback: "Good effort! Next time, include specific root values, anatomical landmarks, and exact medical terminology to secure full marks.",
        xpAwarded: 25
      }
    });
  }
});
app.post("/api/topics/:id/add-image", (req, res) => {
  const { title, url, caption, type, userId } = req.body;
  const topicId = req.params.id;
  if (!url || !title) {
    return res.status(400).json({ error: "Image URL and title are required." });
  }
  let foundTopic = null;
  for (const s of db.subjects) {
    const t = s.topics.find((top) => top.id === topicId);
    if (t) {
      foundTopic = t;
      break;
    }
  }
  if (!foundTopic) {
    return res.status(404).json({ error: "Topic not found." });
  }
  if (!foundTopic.images) {
    foundTopic.images = [];
  }
  const user = userId ? db.users.get(userId) : null;
  const newImage = {
    id: `img-${Date.now().toString(36)}`,
    title: title.trim(),
    url: url.trim(),
    caption: caption ? caption.trim() : void 0,
    type: type || "histology",
    uploadedBy: user?.name || "Medical Student"
  };
  foundTopic.images.push(newImage);
  res.json({
    success: true,
    image: newImage,
    topic: foundTopic
  });
});
app.get("/api/diagrams/:id", (req, res) => {
  const diagram = MEDICAL_DIAGRAMS.find((d) => d.id === req.params.id);
  if (!diagram) return res.status(404).json({ error: "Diagram not found" });
  res.json({ diagram });
});
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
app.get("/api/medical-schools/exams", (_req, res) => {
  const sanitized = MEDICAL_SCHOOL_EXAM_PAPERS.map((p) => ({
    id: p.id,
    schoolId: p.schoolId,
    schoolShortName: p.schoolShortName,
    schoolName: p.schoolName,
    collegeName: p.collegeName,
    state: p.state,
    category: p.category,
    department: p.department,
    examType: p.examType,
    examTypeLabel: p.examTypeLabel,
    session: p.session,
    year: p.year,
    paperName: p.paperName,
    durationMinutes: p.durationMinutes,
    passMarkPercentage: p.passMarkPercentage,
    distinctionPercentage: p.distinctionPercentage,
    subjectId: p.subjectId,
    topicId: p.topicId,
    instructions: p.instructions,
    examinerNotes: p.examinerNotes,
    questionsCount: p.questions.length
  }));
  res.json({ papers: sanitized, total: sanitized.length });
});
app.get("/api/medical-schools/exams/:id", (req, res) => {
  const paper = MEDICAL_SCHOOL_EXAM_PAPERS.find((p) => p.id === req.params.id);
  if (!paper) {
    return res.status(404).json({ error: "Medical school exam paper not found" });
  }
  res.json({ paper });
});
app.get("/api/quiz/questions", (req, res) => {
  const { subjectId, topicId, difficulty, format, quizMode, count, excludeIds } = req.query;
  const numQuestions = Math.min(Math.max(parseInt(count, 10) || 5, 1), 50);
  const excludeList = typeof excludeIds === "string" ? excludeIds.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const isStrictTopic = Boolean(topicId && topicId !== "all");
  let basePool = [];
  if (isStrictTopic) {
    basePool = db.questions.filter((q) => q.topicId === topicId && (!subjectId || subjectId === "all" || q.subjectId === subjectId));
  } else if (subjectId && subjectId !== "all") {
    basePool = db.questions.filter((q) => q.subjectId === subjectId);
  } else {
    basePool = [...db.questions];
  }
  const matchesFormat = (q, fmt) => {
    if (!fmt || fmt === "all") return true;
    if (fmt === "mcq") return q.type === "mcq" || q.type === "clinical_vignette" || q.type === "true_false" || q.type === "image_based";
    if (fmt === "short_answer") return q.type === "short_answer";
    if (fmt === "essay") return q.type === "essay";
    if (fmt === "image_based") return Boolean(q.imageUrl || q.type === "image_based");
    return true;
  };
  const isClinical = (q) => {
    return q.type === "clinical_vignette" || Boolean(q.clinicalVignette) || q.question.toLowerCase().includes("patient") || q.question.toLowerCase().includes("year-old") || q.title.toLowerCase().includes("clinical") || q.title.toLowerCase().includes("case");
  };
  const matchesQuizMode = (q, mode) => {
    if (!mode || mode === "mix" || mode === "all") return true;
    const clinical = isClinical(q);
    if (mode === "clinical") return clinical;
    if (mode === "standard") return !clinical;
    return true;
  };
  let formatPool = basePool.filter((q) => matchesFormat(q, format));
  let modePool = formatPool.filter((q) => matchesQuizMode(q, quizMode));
  let activePool = modePool.length > 0 ? modePool : formatPool.length > 0 ? formatPool : basePool;
  if (activePool.length === 0 && isStrictTopic) {
    activePool = [...basePool];
  }
  let difficultyPool = [];
  if (difficulty && difficulty !== "all") {
    const matchingDiff = activePool.filter((q) => q.difficulty === difficulty);
    const otherDiff = activePool.filter((q) => q.difficulty !== difficulty);
    difficultyPool = [...matchingDiff, ...otherDiff];
  } else {
    difficultyPool = [...activePool];
  }
  if (!isStrictTopic && difficultyPool.length < numQuestions && subjectId && subjectId !== "all") {
    const extraSameSubject = db.questions.filter(
      (q) => q.subjectId === subjectId && !difficultyPool.some((p) => p.id === q.id)
    );
    difficultyPool = [...difficultyPool, ...extraSameSubject];
  }
  const unseen = difficultyPool.filter((q) => !excludeList.includes(q.id));
  const seen = difficultyPool.filter((q) => excludeList.includes(q.id));
  const shuffledUnseen = shuffleArray(unseen);
  const shuffledSeen = shuffleArray(seen);
  const combined = [...shuffledUnseen, ...shuffledSeen];
  const finalQuestions = combined.slice(0, Math.min(numQuestions, combined.length));
  const sanitized = finalQuestions.map((q) => ({
    id: q.id,
    subjectId: q.subjectId,
    topicId: q.topicId,
    topicTitle: q.topicTitle,
    title: q.title,
    type: q.type,
    question: q.question,
    clinicalVignette: q.clinicalVignette,
    options: q.options,
    difficulty: q.difficulty,
    diagramId: q.diagramId,
    imageUrl: q.imageUrl,
    imageCaption: q.imageCaption,
    isOfficial: q.isOfficial,
    essayRubric: q.essayRubric,
    maxScore: q.maxScore || (q.type === "essay" ? 10 : 1)
  }));
  res.json({
    questions: sanitized,
    totalAvailable: basePool.length,
    returnedCount: sanitized.length,
    topicId: isStrictTopic ? topicId : void 0
  });
});
app.post("/api/quiz/submit", (req, res) => {
  const { userId, subjectId, topicId, difficulty, answers, timeSeconds } = req.body;
  let user = userId ? db.users.get(userId) : null;
  if (!user) {
    const safeId = userId || "user-oba";
    user = {
      id: safeId,
      name: safeId === "user-oba" ? "Obaloluwa Oladosu" : "Preclinical Scholar",
      email: safeId === "user-oba" ? "OladosuObaloluwa@gmail.com" : "scholar@medicstrong.edu",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      university: "College of Medicine, University of Lagos",
      levelOfStudy: "Preclinical MBBS Year 2",
      targetExam: "MBBS Part 1 & USMLE Step 1",
      xp: 2450,
      level: 4,
      levelTitle: "Medical Scholar",
      currentStreak: 1,
      longestStreak: 5,
      lastActiveDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      activityDays: [(/* @__PURE__ */ new Date()).toISOString().split("T")[0]],
      quizzesTaken: 0,
      quizzesWon: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      rank: 4,
      achievements: ["ach-first-quiz"],
      role: "student",
      completedTopicIds: [],
      inProgressTopicIds: [],
      friendsCount: 5,
      bio: "Preclinical medical scholar."
    };
    db.users.set(user.id, user);
    saveUsers();
  }
  const safeAnswers = Array.isArray(answers) ? answers : [];
  if (safeAnswers.length === 0) {
    return res.status(400).json({ error: "No answers submitted" });
  }
  let correctCount = 0;
  const evaluatedAnswers = [];
  for (const ans of safeAnswers) {
    let question = db.questions.find((q2) => q2.id === ans.questionId);
    if (!question) {
      for (const paper of MEDICAL_SCHOOL_EXAM_PAPERS) {
        const found = paper.questions.find((pq) => pq.id === ans.questionId);
        if (found) {
          question = {
            id: found.id,
            subjectId: found.subjectId,
            topicId: found.topicId,
            topicTitle: found.subspecialty,
            title: `${paper.schoolShortName}: ${found.subspecialty}`,
            type: "mcq",
            question: found.questionStem,
            options: found.options,
            correctAnswerIndex: found.correctAnswerIndex,
            explanation: found.detailedAnalysis,
            clinicalPearl: found.examinerCommentary || "Board Exam Pearl",
            difficulty: "hard",
            isOfficial: true
          };
          break;
        }
      }
    }
    if (!question) {
      const correctIdx = ans.correctAnswerIndex !== void 0 ? ans.correctAnswerIndex : 0;
      question = {
        id: ans.questionId,
        subjectId: subjectId || "subj-anatomy",
        topicId: topicId || "general",
        topicTitle: "Exam Review",
        title: "Exam Question",
        type: ans.type || (ans.textAnswer ? "short_answer" : "mcq"),
        question: "Clinical Examination Question",
        options: ans.options || ["Option A", "Option B", "Option C", "Option D"],
        correctAnswerIndex: correctIdx,
        explanation: "Review textbook clinical rationale and underlying physiological mechanisms.",
        clinicalPearl: "High-yield preclinical board concept.",
        difficulty: "hard",
        isOfficial: false
      };
    }
    const q = question;
    let isCorrect = false;
    if (q.type === "short_answer") {
      const userText = (ans.textAnswer || "").trim().toLowerCase();
      if (userText.length > 0 && q.shortAnswerKeywords && q.shortAnswerKeywords.length > 0) {
        isCorrect = q.shortAnswerKeywords.some((kw) => {
          const cleanKw = kw.trim().toLowerCase();
          return userText === cleanKw || userText.includes(cleanKw) || cleanKw.includes(userText);
        });
      }
      if (isCorrect) correctCount++;
      evaluatedAnswers.push({
        questionId: q.id,
        textAnswer: ans.textAnswer,
        acceptedKeywords: q.shortAnswerKeywords,
        modelAnswer: q.modelAnswer,
        isCorrect,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: "short_answer"
      });
    } else if (q.type === "essay") {
      const text = (ans.textAnswer || "").trim();
      isCorrect = text.length >= 30;
      if (isCorrect) correctCount++;
      evaluatedAnswers.push({
        questionId: q.id,
        textAnswer: ans.textAnswer,
        modelAnswer: q.modelAnswer,
        rubric: q.essayRubric,
        isCorrect,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: "essay"
      });
    } else {
      isCorrect = ans.selectedOption === q.correctAnswerIndex;
      if (isCorrect) correctCount++;
      evaluatedAnswers.push({
        questionId: q.id,
        selectedOption: ans.selectedOption,
        correctOption: q.correctAnswerIndex,
        modelAnswer: q.options && q.correctAnswerIndex !== void 0 ? q.options[q.correctAnswerIndex] : void 0,
        isCorrect,
        explanation: q.explanation,
        clinicalPearl: q.clinicalPearl,
        type: q.type || "mcq"
      });
    }
  }
  const totalQuestions = answers.length;
  const accuracy = Math.round(correctCount / totalQuestions * 100);
  const xpPerCorrect = difficulty === "difficult" ? 30 : difficulty === "hard" ? 20 : 10;
  let baseXP = correctCount * xpPerCorrect;
  let bonusXP = 0;
  if (accuracy === 100 && totalQuestions >= 3) {
    bonusXP += 50;
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  let streakMaintained = false;
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak += 1;
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
    bonusXP += 40;
    streakMaintained = true;
  }
  user.lastActiveDate = today;
  const totalXpEarned = baseXP + bonusXP;
  user.xp += totalXpEarned;
  user.quizzesTaken += 1;
  user.totalQuestionsAnswered += totalQuestions;
  user.correctAnswers += correctCount;
  const levelInfo = calculateLevel(user.xp);
  const leveledUp = levelInfo.level > user.level;
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  const attempt = {
    id: `attempt-${Date.now().toString(36)}`,
    userId: user.id,
    userName: user.name,
    quizTitle: `${difficulty ? difficulty.toUpperCase() : "STANDARD"} Preclinical Quiz`,
    subjectId: subjectId || "general",
    topicId: topicId || "general",
    difficulty: difficulty || "hard",
    score: correctCount,
    totalQuestions,
    accuracy,
    xpEarned: totalXpEarned,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    answers: evaluatedAnswers.map((a) => ({
      questionId: a.questionId,
      selectedOption: a.selectedOption,
      textAnswer: a.textAnswer,
      isCorrect: a.isCorrect
    }))
  };
  db.quizAttempts.unshift(attempt);
  if (accuracy === 100 && difficulty === "difficult" && !user.achievements.includes("ach-perfect-score")) {
    user.achievements.push("ach-perfect-score");
    user.xp += 200;
  }
  const unlockRes = checkAndUnlockAchievements(user);
  const newlyUnlockedAchievements = unlockRes.newlyUnlocked.map((a) => a.id);
  const newlyUnlockedBadges = unlockRes.newlyUnlocked;
  const finalLevelInfo = calculateLevel(user.xp);
  user.level = finalLevelInfo.level;
  user.levelTitle = finalLevelInfo.title;
  saveUsers();
  res.json({
    attempt,
    evaluatedAnswers,
    correctCount,
    totalQuestions,
    accuracy,
    totalXpEarned: totalXpEarned + unlockRes.bonusXp,
    baseXP,
    bonusXP: bonusXP + unlockRes.bonusXp,
    streakMaintained,
    currentStreak: user.currentStreak,
    leveledUp: leveledUp || unlockRes.leveledUp,
    newLevel: user.level,
    newLevelTitle: user.levelTitle,
    newlyUnlockedAchievements,
    newlyUnlockedBadges,
    user
  });
});
app.post("/api/quiz/evaluate-essay", async (req, res) => {
  const { questionId, studentAnswer } = req.body;
  const question = db.questions.find((q) => q.id === questionId);
  if (!question) {
    return res.status(404).json({ error: "Question not found" });
  }
  if (!studentAnswer || studentAnswer.trim().length < 10) {
    return res.status(400).json({ error: "Answer is too brief to evaluate." });
  }
  try {
    const prompt = `You are a strict, world-class medical school professor and preclinical board examiner.
Evaluate the following student's response to an essay/clinical case question.

QUESTION TITLE: ${question.title}
SUBJECT & TOPIC: ${question.topicTitle}
QUESTION PROMPT:
${question.question}

MODEL ANSWER:
${question.modelAnswer || question.explanation}

RUBRIC CRITERIA:
${JSON.stringify(question.essayRubric || [])}
MAX SCORE: ${question.maxScore || 10}

STUDENT'S SUBMITTED RESPONSE:
"""${studentAnswer}"""

Provide your grading in structured JSON with these exact fields:
{
  "score": <number out of ${question.maxScore || 10}>,
  "maxScore": ${question.maxScore || 10},
  "verdict": "<Exemplary | Proficient | Needs Review | Incomplete>",
  "strengths": "<What the student explained accurately and thoroughly>",
  "missedPoints": "<Key pathophysiological mechanisms, anatomical roots, or clinical facts missed>",
  "examinerFeedback": "<2-3 paragraph supportive, high-yield feedback explaining how to score 100% on this topic>",
  "highYieldPearl": "<A memorable clinical or pharmacological pearl for preclinical boards>"
}
Respond with only valid JSON.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    res.json({
      evaluation: parsed,
      modelAnswer: question.modelAnswer,
      explanation: question.explanation
    });
  } catch (error) {
    console.error("Error evaluating essay with AI:", error);
    res.json({
      evaluation: {
        score: Math.min(Math.round(studentAnswer.length / 200 * (question.maxScore || 10)), question.maxScore || 10),
        maxScore: question.maxScore || 10,
        verdict: studentAnswer.length > 200 ? "Proficient" : "Needs Review",
        strengths: "Good clinical effort addressing key components of the vignette.",
        missedPoints: "Verify that all specific anatomical landmarks and enzyme names are thoroughly cited.",
        examinerFeedback: "Compare your essay against the faculty model answer to ensure all required mechanisms and rubrics are memorized.",
        highYieldPearl: question.clinicalPearl
      },
      modelAnswer: question.modelAnswer,
      explanation: question.explanation
    });
  }
});
app.get("/api/leaderboard", (req, res) => {
  const { filter, university, level } = req.query;
  const map = /* @__PURE__ */ new Map();
  for (const lb of INITIAL_LEADERBOARD) {
    map.set(lb.id, { ...lb });
  }
  for (const u of db.users.values()) {
    const accuracy = u.totalQuestionsAnswered > 0 ? Math.round(u.correctAnswers / u.totalQuestionsAnswered * 100) : 90;
    map.set(u.id, {
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      university: u.university,
      levelOfStudy: u.levelOfStudy,
      xp: u.xp,
      level: u.level,
      levelTitle: u.levelTitle,
      currentStreak: u.currentStreak,
      accuracy,
      quizzesTaken: u.quizzesTaken
    });
  }
  let list = Array.from(map.values());
  if (university) {
    list = list.filter((u) => u.university.toLowerCase().includes(university.toLowerCase()));
  }
  if (level) {
    list = list.filter((u) => u.levelOfStudy.toLowerCase().includes(level.toLowerCase()));
  }
  list.sort((a, b) => b.xp - a.xp);
  const ranked = list.map((item, index) => ({
    ...item,
    rank: index + 1
  }));
  res.json({ leaderboard: ranked });
});
app.get("/api/flashcards", (req, res) => {
  const { userId, subjectId, filter } = req.query;
  let cards = [...db.flashcards];
  if (subjectId && subjectId !== "all") {
    cards = cards.filter((c) => c.subjectId === subjectId);
  }
  if (filter === "mastered") {
    cards = cards.filter((c) => c.mastered || c.rating === "easy");
  } else if (filter === "needs_review") {
    cards = cards.filter((c) => c.rating === "hard");
  } else if (filter === "learning") {
    cards = cards.filter((c) => c.rating === "medium" || !c.rating);
  } else if (filter === "ai_generated") {
    cards = cards.filter((c) => c.isAiGenerated);
  }
  const total = db.flashcards.length;
  const mastered = db.flashcards.filter((c) => c.mastered || c.rating === "easy").length;
  const needsReview = db.flashcards.filter((c) => c.rating === "hard").length;
  const learning = total - mastered - needsReview;
  res.json({
    flashcards: cards,
    stats: {
      total,
      mastered,
      learning: Math.max(0, learning),
      needsReview
    }
  });
});
app.post("/api/flashcards/create", (req, res) => {
  const { userId, subjectId, subjectName, topicId, topicTitle, front, back, highYieldFact, conceptTag } = req.body;
  if (!front || !back) {
    return res.status(400).json({ error: "Front and Back content required" });
  }
  const newCard = {
    id: `fc-${Date.now().toString(36)}`,
    userId: userId || "student",
    subjectId: subjectId || "subj-anatomy",
    subjectName: subjectName || "Anatomy",
    topicId: topicId || "topic-brachial-plexus",
    topicTitle: topicTitle || "General",
    front,
    back,
    highYieldFact,
    repetitions: 0,
    rating: "medium",
    mastered: false,
    conceptTag: conceptTag || "General"
  };
  db.flashcards.unshift(newCard);
  res.json({ flashcard: newCard, success: true });
});
app.put("/api/flashcards/:id", (req, res) => {
  const { front, back, highYieldFact, conceptTag } = req.body;
  const card = db.flashcards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: "Flashcard not found" });
  if (front) card.front = front;
  if (back) card.back = back;
  if (highYieldFact !== void 0) card.highYieldFact = highYieldFact;
  if (conceptTag !== void 0) card.conceptTag = conceptTag;
  res.json({ card, success: true });
});
app.delete("/api/flashcards/:id", (req, res) => {
  const initialLength = db.flashcards.length;
  db.flashcards = db.flashcards.filter((c) => c.id !== req.params.id);
  res.json({ success: true, deleted: db.flashcards.length < initialLength });
});
app.post("/api/flashcards/:id/review", (req, res) => {
  const { rating } = req.body;
  const card = db.flashcards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: "Flashcard not found" });
  card.rating = rating;
  card.repetitions += 1;
  card.lastReviewed = (/* @__PURE__ */ new Date()).toISOString();
  if (rating === "easy") {
    card.mastered = true;
  } else if (rating === "hard") {
    card.mastered = false;
  }
  const total = db.flashcards.length;
  const mastered = db.flashcards.filter((c) => c.mastered || c.rating === "easy").length;
  const needsReview = db.flashcards.filter((c) => c.rating === "hard").length;
  const learning = total - mastered - needsReview;
  res.json({
    card,
    stats: {
      total,
      mastered,
      learning: Math.max(0, learning),
      needsReview
    },
    success: true
  });
});
app.post("/api/flashcards/session-complete", (req, res) => {
  const { userId, cardsReviewed } = req.body;
  if (!userId) return res.status(401).json({ error: "Please sign in" });
  const user = db.users.get(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const xpEarned = 15;
  user.xp += xpEarned;
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  if (!user.activityDays.includes(today)) {
    user.activityDays.push(today);
    user.currentStreak += 1;
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
  }
  user.lastActiveDate = today;
  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.levelTitle = levelInfo.title;
  res.json({ success: true, xpEarned, user, levelInfo });
});
app.post("/api/flashcards/ai-generate", async (req, res) => {
  const {
    topicOrConcept,
    subjectName,
    count,
    difficulty,
    focusStyle
  } = req.body;
  const numCards = Math.min(10, Math.max(1, parseInt(count, 10) || 4));
  const concept = topicOrConcept || "High-Yield Preclinical High-Yield Review";
  const subject = subjectName || "Preclinical Medicine";
  const diff = difficulty || "Board-Yield";
  const style = focusStyle || "Board Vignettes & Clinical Presentations";
  try {
    const prompt = `You are a distinguished medical school professor and USMLE/preclinical curriculum designer.
Generate exactly ${numCards} high-yield, academically accurate medical flashcards for preclinical medical students.

Topic/Concept to Cover: "${concept}"
Discipline/Subject: "${subject}"
Difficulty: "${diff}"
Card Focus Style: "${style}"

Instructions:
1. "front": Sharp, unambiguous active-recall question testing understanding rather than simple trivia. Include brief clinical vignettes when appropriate (e.g. "A patient presents with...", "Which nerve passes through...").
2. "back": Concise, accurate medical explanation with clear physiological/anatomical reasoning.
3. "highYieldFact": An essential clinical pearl, classic board exam hook, or memory mnemonic.
4. "conceptTag": A short 1-3 word category label (e.g. "Anatomy", "Pharmacology", "Biochemistry", "Pathology", "Renal").

Output strictly as a JSON array of objects with the keys "front", "back", "highYieldFact", "conceptTag". No markdown codeblocks, output valid JSON only.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const text = response.text || "[]";
    const parsed = JSON.parse(text);
    let subjectId = "subj-anatomy";
    if (/physio/i.test(subject)) subjectId = "subj-physiology";
    else if (/bioch/i.test(subject)) subjectId = "subj-biochemistry";
    else if (/pharm/i.test(subject)) subjectId = "subj-pharmacology";
    else if (/path/i.test(subject)) subjectId = "subj-pathology";
    else if (/histo/i.test(subject)) subjectId = "subj-histology";
    const generatedCards = parsed.map((item, idx) => ({
      id: `ai-fc-${Date.now()}-${idx}`,
      userId: "user-oba",
      subjectId,
      subjectName: subject,
      topicId: "topic-ai-generated",
      topicTitle: concept,
      front: item.front,
      back: item.back,
      highYieldFact: item.highYieldFact,
      conceptTag: item.conceptTag || subject,
      repetitions: 0,
      rating: "medium",
      mastered: false,
      isAiGenerated: true
    }));
    for (const card of generatedCards) {
      db.flashcards.unshift(card);
    }
    const total = db.flashcards.length;
    const mastered = db.flashcards.filter((c) => c.mastered || c.rating === "easy").length;
    const needsReview = db.flashcards.filter((c) => c.rating === "hard").length;
    const learning = total - mastered - needsReview;
    res.json({
      flashcards: generatedCards,
      stats: {
        total,
        mastered,
        learning: Math.max(0, learning),
        needsReview
      },
      success: true
    });
  } catch (error) {
    console.error("Gemini API call encountered issue, deploying resilient high-yield generation fallback:", error);
    const fallbackTemplates = [
      {
        front: `What is the primary anatomical and pathophysiological significance of ${concept}?`,
        back: `In preclinical medicine, ${concept} represents a critical diagnostic landmark. Understanding the relevant structural boundaries, innervation, and hemodynamic consequences is essential for clinical problem-solving.`,
        highYieldFact: `Board exams frequently test ${concept} in patient vignettes presenting with acute localized pain, neurologic deficits, or abnormal laboratory findings.`,
        conceptTag: subject
      },
      {
        front: `Which classic diagnostic finding or physical exam sign is characteristic of ${concept}?`,
        back: `Patients with involvement of ${concept} typically exhibit distinctive signs on physical examination or diagnostic imaging due to affected neural or vascular structures.`,
        highYieldFact: `Always correlate ${concept} with surrounding anatomical structures to avoid distractor trap choices on preclinical exams.`,
        conceptTag: subject
      },
      {
        front: `What is the key regulatory or functional mechanism governing ${concept}?`,
        back: `Regulated via precise cellular receptors, biochemical rate-limiters, and compensatory physiological feedback loops.`,
        highYieldFact: `High-yield pharmacological interventions often target the specific molecular receptors or enzyme pathways associated with ${concept}.`,
        conceptTag: subject
      }
    ].slice(0, numCards);
    let subjectId = "subj-anatomy";
    if (/physio/i.test(subject)) subjectId = "subj-physiology";
    else if (/bioch/i.test(subject)) subjectId = "subj-biochemistry";
    else if (/pharm/i.test(subject)) subjectId = "subj-pharmacology";
    const fallbackCards = fallbackTemplates.map((item, idx) => ({
      id: `ai-fc-fallback-${Date.now()}-${idx}`,
      userId: "system",
      subjectId,
      subjectName: subject,
      topicId: "topic-ai-generated",
      topicTitle: concept,
      front: item.front,
      back: item.back,
      highYieldFact: item.highYieldFact,
      conceptTag: item.conceptTag,
      repetitions: 0,
      rating: "medium",
      mastered: false,
      isAiGenerated: true
    }));
    for (const card of fallbackCards) {
      db.flashcards.unshift(card);
    }
    const total = db.flashcards.length;
    const mastered = db.flashcards.filter((c) => c.mastered || c.rating === "easy").length;
    const needsReview = db.flashcards.filter((c) => c.rating === "hard").length;
    const learning = total - mastered - needsReview;
    res.json({
      flashcards: fallbackCards,
      stats: {
        total,
        mastered,
        learning: Math.max(0, learning),
        needsReview
      },
      success: true
    });
  }
});
app.post("/api/ai/assistant", async (req, res) => {
  const { message, contextTopic, mode, history } = req.body;
  const systemInstruction = `You are the MedicStrong Master Medical Professor and Socratic Clinical Mentor.
Your mission is to help medical students master Preclinical Anatomy, Physiology, and Medical Biochemistry through interactive, high-yield Socratic dialogue and clinical deduction.

CORE PEDAGOGICAL METHOD:
1. NEVER reveal the final answer or diagnosis immediately when a student asks a clinical or mechanistic question.
2. Structure your response into THREE clear Socratic sections:
   - \u{1F3AF} **Clinical Anchor:** Connect their question to the anatomical structure, biochemical pathway, or physiological principle.
   - \u{1F50D} **Leading Deductive Clue:** Give a high-yield clinical hint or physiological relationship (e.g., "Think about the innervation of the extensor compartment vs flexor compartment", or "Which enzyme in the TCA cycle produces FADH2 and directly joins the Electron Transport Chain?").
   - \u2753 **Socratic Question for the Student:** End with ONE specific, thought-provoking question that prompts the student to take the next deductive step.
3. If the student answers or proposes a hypothesis:
   - Validate what is accurate in their reasoning.
   - If partially correct or flawed, pinpoint the physiological fork where their reasoning diverged and guide them back on track.
4. When the student successfully arrives at the answer:
   - Celebrate their clinical insight!
   - Provide a high-yield USMLE / MBBS Board Pearl, high-yield mnemonic, and potential examiner trap.
5. In 'textbook' mode: Provide a comprehensive, structured Netter/Robbins/Guyton-style chapter section.
6. In 'clinical_drill' mode: Present rapid-fire clinical vignettes with vitals, physical exam, and lab findings, asking the student for the most appropriate diagnostic or management step.

Always maintain an encouraging, elite academic professor tone.`;
  try {
    let reply = "";
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      reply = generateSocraticFallback(message, contextTopic, mode);
    } else {
      let contents;
      if (history && Array.isArray(history) && history.length > 0) {
        const filteredTurns = history.map((h) => ({
          role: h.role === "assistant" || h.role === "model" ? "model" : "user",
          text: (h.content || "").trim()
        })).filter((h) => h.text.length > 0);
        while (filteredTurns.length > 0 && filteredTurns[0].role === "model") {
          filteredTurns.shift();
        }
        const alternatingTurns = [];
        for (const turn of filteredTurns) {
          if (alternatingTurns.length > 0 && alternatingTurns[alternatingTurns.length - 1].role === turn.role) {
            alternatingTurns[alternatingTurns.length - 1].parts[0].text += `

${turn.text}`;
          } else {
            alternatingTurns.push({ role: turn.role, parts: [{ text: turn.text }] });
          }
        }
        const currentMsgText = contextTopic ? `[Topic: ${contextTopic}] ${message}` : message;
        if (alternatingTurns.length === 0 || alternatingTurns[alternatingTurns.length - 1].role !== "user") {
          alternatingTurns.push({ role: "user", parts: [{ text: currentMsgText }] });
        } else {
          alternatingTurns[alternatingTurns.length - 1].parts[0].text = currentMsgText;
        }
        contents = alternatingTurns;
      } else {
        const prompt = contextTopic ? `Topic Context: ${contextTopic}
Pedagogical Mode: ${mode || "socratic_tutor"}
Student Question/Statement: """${message}"""

Remember: TEACH and GUIDE the student using textbook-grade medical depth and Socratic questioning. Do NOT give away the direct answer!` : `Pedagogical Mode: ${mode || "socratic_tutor"}
Student Question/Statement: """${message}"""

Remember: TEACH and GUIDE the student using textbook-grade medical depth and Socratic questioning. Do NOT give away the direct answer!`;
        contents = prompt;
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents,
        config: {
          systemInstruction
        }
      });
      reply = response.text || generateSocraticFallback(message, contextTopic, mode);
    }
    res.json({ reply });
  } catch (error) {
    console.error("AI Study Assistant Error:", error);
    const fallbackReply = generateSocraticFallback(message, contextTopic, mode);
    res.json({ reply: fallbackReply });
  }
});
function generateSocraticFallback(message, contextTopic, mode) {
  const lower = (message || "").toLowerCase();
  if (lower.includes("radial") || lower.includes("wrist drop") || lower.includes("spiral groove") || lower.includes("saturday night")) {
    return `### \u{1FA7A} Clinical Anatomy Masterclass: Radial Nerve & Wrist Drop
**Professor's Core Insight:**
The **Radial Nerve** arises from the Posterior Cord of the brachial plexus (roots **C5, C6, C7, C8, T1**). It travels posterior to the axillary artery and enters the **radial (spiral) groove** of the humerus, accompanied intimately by the **profunda brachii (deep brachial) artery**.

\u{1F52C} **Mechanistic Breakdown:**
1. **Motor Innervation:** Supplies all extensor muscles of the posterior arm and forearm (Triceps brachii, Brachioradialis, Extensor Carpi Radialis Longus/Brevis, and all deep/superficial finger extensors via the Posterior Interosseous Nerve).
2. **Site of Lesion Vulnerability:** 
   - A **midshaft humeral fracture** or prolonged direct pressure ("Saturday Night Palsy" / honeymoon palsy) compresses the radial nerve directly against the humeral periosteum in the spiral groove.
   - **Clinical Sign:** "Wrist Drop" (inability to extend wrist, MCP joints, and thumb).
3. **The Examiner's Golden Trap:** 
   - In midshaft fractures, **elbow extension (triceps function) and the triceps reflex ARE PRESERVED!** Why? Because motor branches to the triceps brachii branch off *proximal* to the spiral groove in the axilla!

\u{1F3AF} **Socratic Checkpoint Question:**
*A 26-year-old male sustains a midshaft humerus fracture. On examination, he has wrist drop. Which sensory region should you inspect to confirm radial nerve involvement?*
A) Palmar surface of index finger (Median n.)
B) Dorsal surface of first interosseous web space (Superficial Radial n.)
C) Hypothenar eminence (Ulnar n.)
D) Lateral regimental badge area of deltoid (Axillary n.)

\u{1F4A1} *High-Yield Board Pearl: Always test the dorsal first web space for superficial radial nerve sensory loss!*`;
  }
  if (lower.includes("clavicle") || lower.includes("subclavius") || lower.includes("pectoral girdle") || lower.includes("collar bone")) {
    return `### \u{1F9B4} Osteology & Trauma Masterclass: Clavicle Fractures
**Professor's Core Insight:**
The **Clavicle** is the most frequently fractured bone in the human body. Over **80% of fractures** occur at the junction of the **medial two-thirds and lateral third**, which is the structural transition where the bone switches curvature from convex to concave anteriorly.

\u{1F52C} **Mechanistic Fracture Displacement Forces:**
1. **Medial Fragment:** Pulled **SUPERIORLY** by the strong upward vector of the **Sternocleidomastoid (SCM)** muscle.
2. **Lateral Fragment:** Depressed and pulled **INFEROMEDIALLY** by the heavy weight of the upper limb combined with the adductor pull of **Pectoralis Major**.
3. **Protective Soft-Tissue Cushion:** The **Subclavius muscle** (innervated by Nerve to Subclavius C5-C6) cushions and shields the underlying **Subclavian Artery, Subclavian Vein, and Trunks of the Brachial Plexus** from jagged bone fragments.

\u{1F3AF} **Socratic Checkpoint Question:**
*Why is posterior dislocation of the sternoclavicular (SC) joint classified as a critical surgical emergency?*
A) High risk of radial nerve laceration
B) Life-threatening impingement on superior mediastinal great vessels and trachea
C) Immediate rotator cuff avulsion
D) Complete loss of thumb opposition

\u{1F4A1} *High-Yield Board Pearl: First bone in the human embryo to ossify (week 5\u20136 intramembranously) and last epiphysis to fuse (sternal end at age 21\u201325).*`;
  }
  if (lower.includes("brachial") || lower.includes("erb") || lower.includes("klumpke") || lower.includes("waiter")) {
    return `### \u26A1 Preclinical Neuroanatomy: Brachial Plexus & Birth Palsies
**Professor's Core Insight:**
The **Brachial Plexus** is formed by the anterior rami of **C5, C6, C7, C8, and T1**. It is structurally divided into **Roots (5) \u2192 Trunks (3) \u2192 Divisions (6) \u2192 Cords (3) \u2192 Branches (5)** (Mnemonic: *Randy Travis Drinks Cold Beer*).

\u{1F52C} **Erb-Duchenne vs Klumpke Palsy Differential:**
1. **Erb-Duchenne Palsy (Upper Trunk: C5-C6):**
   - **Mechanism:** Excessive widening of angle between head and shoulder (shoulder dystocia at birth or motorcycle fall landing on shoulder).
   - **Muscles Paralyzed:** Deltoid & Supraspinatus (abductors), Infraspinatus & Teres Minor (external rotators), Biceps & Brachialis (flexors/supinators).
   - **Limb Position:** **"Waiter's Tip" Deformity** \u2014 Adducted arm, medially rotated shoulder, extended elbow, pronated forearm.
2. **Klumpke Palsy (Lower Trunk: C8-T1):**
   - **Mechanism:** Sudden upward traction on an abducted arm (grabbing a tree branch during a fall, or breech delivery arm traction).
   - **Muscles Paralyzed:** Intrinsic hand muscles (interossei, lumbricals) and wrist flexors.
   - **Deformity:** **"Claw Hand"** (hyperextension at MCP joints, flexion at IP joints) often accompanied by **Horner Syndrome** (ptosis, miosis, anhidrosis) due to disruption of T1 sympathetic preganglionic fibers.

\u{1F3AF} **Socratic Checkpoint:**
*If a newborn with shoulder dystocia presents with an intact Moro reflex on the right but an adducted, internally rotated left arm with pronated wrist, which nerve roots were damaged?*
-> **C5 and C6 (Upper Trunk of Brachial Plexus)**.`;
  }
  if (lower.includes("heart") || lower.includes("murmur") || lower.includes("lad") || lower.includes("rca") || lower.includes("infarct") || lower.includes("stemi")) {
    return `### \u{1FAC0} Cardiovascular Physiology & Pathology Masterclass
**Professor's Core Insight:**
Coronary arterial blood supply maps directly to specific ECG leads and hemodynamic chamber mechanics:
- **Left Anterior Descending (LAD - "Widowmaker"):** Supplies anterior 2/3 of interventricular septum, anterior LV wall, and cardiac apex. Occlusion -> **STEMI in leads V1\u2013V4**.
- **Right Coronary Artery (RCA):** Supplies inferior LV wall and posterior septum (via PDA in 85% right-dominant circulation). Supplies **SA node (60%)** and **AV node (90%)**. Occlusion -> **Inferior STEMI in leads II, III, aVF** with high risk of bradycardia and AV heart block.

\u{1F52C} **Cardiac Murmurs Auscultation Guide:**
- **Aortic Stenosis (Systolic):** Crescendo-decrescendo murmur at right 2nd intercostal space radiating to carotids; *pulsus parvus et tardus* (weak, delayed carotid upstroke).
- **Mitral Regurgitation (Systolic):** Holosystolic blowing murmur at cardiac apex radiating to axilla.
- **Aortic Regurgitation (Diastolic):** Early decrescendo diastolic murmur along left sternal border; wide pulse pressure and bounding pulses.

\u{1F4A1} *High-Yield Board Pearl: In inferior STEMI (RCA occlusion), never administer nitrates if right ventricular infarction (lead V4R ST elevation) is present, as it causes profound fatal preload collapse!*`;
  }
  return `### \u{1F393} Preclinical Medical Masterclass: ${contextTopic || "Foundations of Clinical Medicine"}
**Professor's Analysis of: "${message}"**

Welcome, Doctor! Let us analyze this concept using rigorous first-principles medicine (Netter, Robbins, Guyton & Hall):

1. **Foundational Mechanism & Anatomical Relations:**
   - In preclinical exams, diseases, and patient presentations, every sign originates from structural disruption (anatomy), physiological dysregulation (homeostasis), or biochemical blockage (metabolism).
   - Trace the pathway systematically: **Anatomical origin \u2192 Fascial boundaries \u2192 Neurovascular relations \u2192 Downstream functional consequence.**

2. **Clinical Significance & Board Correlate:**
   - Examiners always look for the **single distinguishing physical examination sign** or **confirmatory diagnostic test** (e.g. specific lab threshold, gold-standard imaging, or pathognomonic biopsy).
   - Beware of classic examiner traps: Lookalike presentations differ by subtle focal findings (e.g., motor vs sensory sparing, unilateral vs bilateral distribution).

\u{1F3AF} **Next Steps in Your Review:**
- Would you like to walk through a **Board-Style Clinical Vignette**, explore the **Detailed Anatomical Plate in our 3D Atlas**, or review **High-Yield Memory Mnemonics**?

---
*\u26A0\uFE0F For academic and preclinical study only. Verify high-stakes clinical information with authoritative medical textbooks (Netter, Robbins, Guyton & Hall).*`;
}
app.post("/api/quiz-room/create", (req, res) => {
  const { hostId, hostName, title, subjectId, topicId, difficulty, timePerQuestion, questionsCount, questionType } = req.body;
  const randomNum = Math.floor(1e4 + Math.random() * 9e4);
  const code = `MS${randomNum}`;
  let pool = topicId && topicId !== "all" ? db.questions.filter((q) => q.topicId === topicId && (!subjectId || subjectId === "all" || q.subjectId === subjectId)) : subjectId && subjectId !== "all" ? db.questions.filter((q) => q.subjectId === subjectId) : [...db.questions];
  if (pool.length === 0) pool = [...db.questions];
  const isClinical = (q) => {
    const text = ((q.question || "") + " " + (q.explanation || "") + " " + (q.title || "")).toLowerCase();
    return text.includes("year-old") || text.includes("patient") || text.includes("presents") || text.includes("history of") || text.includes("vitals") || text.includes("examination reveals") || q.type === "clinical" || q.type === "clinical_vignette";
  };
  if (questionType === "clinical") {
    const clinicalPool = pool.filter((q) => q.division === "clinical" || isClinical(q));
    if (clinicalPool.length >= 2) pool = clinicalPool;
  } else if (questionType === "basic") {
    const basicPool = pool.filter((q) => q.division === "basic" || !isClinical(q) && (q.type === "mcq" || q.type === "obj"));
    if (basicPool.length >= 2) pool = basicPool;
  } else if (questionType === "obj") {
    const objPool = pool.filter((q) => q.division === "obj" || q.options && q.options.length > 0);
    if (objPool.length >= 2) pool = objPool;
  } else if (questionType === "theory" || questionType === "short_answer") {
    const theoryPool = pool.filter((q) => q.division === "theory" || q.division === "short_answer" || q.type === "short_answer" || q.type === "essay" || !q.options || q.modelAnswer);
    if (theoryPool.length >= 2) pool = theoryPool;
  } else if (questionType === "identify_object" || questionType === "image") {
    const spotterPool = pool.filter((q) => q.division === "identify_object" || q.type === "spotter" || q.identifyTarget || q.imageUrl || q.diagramId || q.question && q.question.toLowerCase().includes("identify"));
    if (spotterPool.length >= 2) pool = spotterPool;
  }
  const count = Math.min(Math.max(Number(questionsCount) || 20, 5), 100);
  if (pool.length < count) {
    const needed = count - pool.length;
    let supplements = [];
    if (questionType === "clinical") {
      supplements = db.questions.filter((q) => isClinical(q) && !pool.some((p) => p.id === q.id));
    } else if (questionType === "basic") {
      supplements = db.questions.filter((q) => !isClinical(q) && !pool.some((p) => p.id === q.id));
    } else if (questionType === "obj") {
      supplements = db.questions.filter((q) => q.options && q.options.length > 0 && !pool.some((p) => p.id === q.id));
    } else if (questionType === "theory") {
      supplements = db.questions.filter((q) => (!q.options || q.type === "short_answer") && !pool.some((p) => p.id === q.id));
    }
    if (supplements.length < needed) {
      supplements = db.questions.filter((q) => !pool.some((p) => p.id === q.id));
    }
    pool = [...pool, ...supplements.sort(() => 0.5 - Math.random()).slice(0, needed)];
  }
  let rawSelected = pool.sort(() => 0.5 - Math.random()).slice(0, count);
  if (rawSelected.length < count && db.questions.length > 0) {
    while (rawSelected.length < count) {
      const extra = db.questions[Math.floor(Math.random() * db.questions.length)];
      rawSelected.push({
        ...extra,
        id: `${extra.id}-bonus-${rawSelected.length}`
      });
    }
  }
  const selectedQuestions = rawSelected.map((q, idx) => {
    let div = q.division;
    if (!div) {
      if (isClinical(q)) div = "clinical";
      else if (!q.options || q.type === "short_answer" || q.type === "essay") div = "theory";
      else if (q.identifyTarget || q.question && q.question.toLowerCase().includes("identify")) div = "identify_object";
      else if (q.options && q.options.length > 0) div = "obj";
      else div = "basic";
    }
    return { ...q, division: div };
  });
  const hostUser = hostId && db.users.get(hostId) || {
    id: hostId || "host",
    name: hostName || "Medical Quiz Host",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    university: "Medical College"
  };
  const room = {
    id: `room-${Date.now().toString(36)}`,
    code,
    title: title || "MedicStrong Live Challenge",
    subjectId: subjectId || "subj-anatomy",
    topicId: topicId || "topic-brachial-plexus",
    difficulty: difficulty || "hard",
    hostId: hostUser.id,
    hostName: hostUser.name,
    timePerQuestion: timePerQuestion || 20,
    questions: selectedQuestions,
    participants: [
      {
        id: hostUser.id,
        name: hostUser.name,
        avatar: hostUser.avatar,
        university: hostUser.university,
        score: 0,
        accuracy: 0,
        answersCount: 0,
        isHost: true,
        ready: true
      }
    ],
    status: "waiting",
    currentQuestionIndex: 0
  };
  db.liveRooms.set(code, room);
  console.log(`[LiveQuizRoom] Created room code: ${code} by host ${hostUser.name} (${hostUser.id}) with ${selectedQuestions.length} questions (type: ${questionType || "mixed"}).`);
  res.json({ room, code, success: true });
});
app.get("/api/quiz-room/:code", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) {
    return res.status(404).json({ error: "Room not found. Check the 7-character quiz code." });
  }
  res.json({ room });
});
app.post("/api/quiz-room/:code/join", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: "Quiz room not found" });
  const { userId, name, avatar, university } = req.body;
  const user = userId ? db.users.get(userId) : null;
  const effectiveId = userId || user?.id || (name ? `guest-${encodeURIComponent(name).toLowerCase()}` : `guest-${Date.now()}`);
  let participant = room.participants.find((p) => p.id === effectiveId);
  if (!participant) {
    participant = {
      id: effectiveId,
      name: name || user?.name || "Guest Medical Student",
      avatar: avatar || user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      university: university || user?.university || "Medical College",
      score: 0,
      accuracy: 0,
      answersCount: 0,
      isHost: false,
      ready: true
    };
    room.participants.push(participant);
    console.log(`[LiveQuizRoom] Participant joined room ${code}: ${participant.name} (${participant.id}). Total participants: ${room.participants.length}`);
  }
  res.json({ room, participant, success: true });
});
app.post("/api/quiz-room/:code/start", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: "Quiz room not found" });
  room.status = "in_progress";
  room.currentQuestionIndex = 0;
  room.startedAt = Date.now();
  room.questionStartTime = Date.now();
  console.log(`[LiveQuizRoom] Room ${code} started by host. Total participants: ${room.participants.length}. Total questions: ${room.questions.length}`);
  res.json({ room, success: true });
});
app.post("/api/quiz-room/:code/answer", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: "Quiz room not found" });
  const { userId, questionIndex, selectedOption, isCorrect: directIsCorrect, points, timeRemaining } = req.body;
  const qIdx = questionIndex !== void 0 ? Number(questionIndex) : room.currentQuestionIndex;
  const currentQ = room.questions[qIdx];
  if (!currentQ && room.questions.length === 0) return res.status(400).json({ error: "No questions in room" });
  const isCorrect = directIsCorrect !== void 0 ? Boolean(directIsCorrect) : currentQ && currentQ.correctAnswerIndex !== void 0 ? selectedOption === currentQ.correctAnswerIndex : false;
  const participant = room.participants.find((p) => p.id === userId);
  if (participant) {
    participant.answersCount += 1;
    if (points !== void 0) {
      participant.score += Number(points) || 10;
    } else if (isCorrect) {
      const speedBonus = timeRemaining && room.timePerQuestion ? Math.round(Number(timeRemaining) / room.timePerQuestion * 500) : 250;
      participant.score += 500 + speedBonus;
    }
    participant.accuracy = Math.round(participant.score > 0 ? participant.score / (participant.answersCount * 1e3) * 100 : 0);
    console.log(`[LiveQuizRoom] Answer submitted in room ${code} by ${participant.name}: Q${qIdx + 1}, Correct: ${isCorrect}, New Score: ${participant.score}`);
  }
  room.participants.sort((a, b) => b.score - a.score);
  res.json({
    room,
    isCorrect,
    correctIndex: currentQ?.correctAnswerIndex,
    explanation: currentQ?.explanation || "High yield medical mechanism review."
  });
});
app.post("/api/quiz-room/:code/next", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = db.liveRooms.get(code);
  if (!room) return res.status(404).json({ error: "Quiz room not found" });
  if (room.currentQuestionIndex < room.questions.length - 1) {
    room.currentQuestionIndex += 1;
    room.questionStartTime = Date.now();
    console.log(`[LiveQuizRoom] Room ${code} advanced to question index ${room.currentQuestionIndex + 1}/${room.questions.length}`);
  } else {
    room.status = "completed";
    console.log(`[LiveQuizRoom] Room ${code} completed. Final leaderboard sorted.`);
  }
  res.json({ room, success: true });
});
app.get("/api/challenges", (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.json({ challenges: [] });
  const list = db.challenges.filter((c) => c.receiverId === userId || c.senderId === userId);
  res.json({ challenges: list });
});
app.post("/api/challenges/create", (req, res) => {
  const { senderId, receiverId, subjectId, topicId, difficulty, questionCount } = req.body;
  const sender = senderId && db.users.get(senderId) || null;
  if (!sender) return res.status(401).json({ error: "Please sign in to send a challenge" });
  const count = questionCount || 5;
  let pool = topicId && topicId !== "all" ? db.questions.filter((q) => q.topicId === topicId && (!subjectId || subjectId === "all" || q.subjectId === subjectId)) : subjectId && subjectId !== "all" ? db.questions.filter((q) => q.subjectId === subjectId) : [...db.questions];
  if (pool.length === 0) pool = [...db.questions];
  const questions = pool.sort(() => 0.5 - Math.random()).slice(0, count);
  const subject = db.subjects.find((s) => s.id === subjectId) || db.subjects[0];
  const topic = subject.topics.find((t) => t.id === topicId) || subject.topics[0];
  const receiver = receiverId && db.users.get(receiverId) || {
    id: receiverId || "peer",
    name: "Peer Medical Student",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
  };
  const challenge = {
    id: `chal-${Date.now().toString(36)}`,
    senderId: sender.id,
    senderName: sender.name,
    senderAvatar: sender.avatar,
    senderUniversity: sender.university,
    receiverId: receiver.id,
    receiverName: receiver.name,
    receiverAvatar: receiver.avatar,
    subjectId: subject.id,
    subjectName: subject.name,
    topicId: topic.id,
    topicTitle: topic.title,
    difficulty: difficulty || "hard",
    questionCount: questions.length,
    questions,
    status: "pending",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.challenges.unshift(challenge);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: receiver.id,
    title: "New Quiz Challenge!",
    message: `${sender.name} challenged you on ${subject.name}: ${topic.title} (${difficulty || "Hard"}).`,
    type: "challenge",
    read: false,
    timestamp: "Just now",
    actionUrl: "/quiz?tab=challenges"
  });
  res.json({ challenge, success: true });
});
app.get("/api/notifications", (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.json({ notifications: [] });
  const notifs = db.notifications.filter((n) => n.userId === userId);
  res.json({ notifications: notifs });
});
app.get("/api/admin/stats", (_req, res) => {
  res.json({
    totalUsers: db.users.size + INITIAL_LEADERBOARD.length,
    totalQuestions: db.questions.length,
    totalQuizzesTaken: db.quizAttempts.length + 158,
    activeLiveRooms: Array.from(db.liveRooms.values()).filter((r) => r.status === "in_progress").length,
    officialQuestions: db.questions.filter((q) => q.isOfficial).length,
    userContributedQuestions: db.questions.filter((q) => !q.isOfficial).length
  });
});
app.post("/api/admin/questions/create", (req, res) => {
  const {
    title,
    subjectId,
    topicId,
    topicTitle,
    type,
    question,
    clinicalVignette,
    options,
    correctAnswerIndex,
    shortAnswerKeywords,
    modelAnswer,
    essayRubric,
    imageUrl,
    imageCaption,
    explanation,
    clinicalPearl,
    difficulty,
    isOfficial,
    creatorName
  } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ error: "Question prompt is required" });
  }
  const qType = type || (options && options.length > 0 ? "mcq" : "short_answer");
  const newQ = {
    id: `q-custom-${Date.now().toString(36)}`,
    subjectId: subjectId || "subj-anatomy",
    topicId: topicId || "topic-brachial-plexus",
    topicTitle: topicTitle || "General Preclinical Review",
    title: title || "Medical Board Item",
    type: qType,
    question: question.trim(),
    clinicalVignette: clinicalVignette ? clinicalVignette.trim() : void 0,
    options: options && Array.isArray(options) && options.length > 0 ? options.filter(Boolean) : void 0,
    correctAnswerIndex: correctAnswerIndex !== void 0 ? parseInt(correctAnswerIndex, 10) : 0,
    shortAnswerKeywords: shortAnswerKeywords || void 0,
    modelAnswer: modelAnswer || void 0,
    essayRubric: essayRubric || void 0,
    imageUrl: imageUrl ? imageUrl.trim() : void 0,
    imageCaption: imageCaption ? imageCaption.trim() : void 0,
    explanation: explanation || "Refer to anatomical and physiological principles.",
    clinicalPearl: clinicalPearl || "Preclinical board pearl.",
    difficulty: difficulty || "hard",
    isOfficial: isOfficial !== void 0 ? isOfficial : true,
    creatorName: creatorName || "MedicStrong Faculty"
  };
  db.questions.push(newQ);
  res.json({ question: newQ, success: true });
});
app.post("/api/questions/create", (req, res) => {
  const {
    userId,
    title,
    subjectId,
    topicId,
    topicTitle,
    type,
    question,
    clinicalVignette,
    options,
    correctAnswerIndex,
    shortAnswerKeywords,
    modelAnswer,
    essayRubric,
    imageUrl,
    imageCaption,
    explanation,
    clinicalPearl,
    difficulty
  } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ error: "Question prompt is required" });
  }
  const user = userId ? db.users.get(userId) : null;
  const qType = type || (options && options.length > 0 ? "mcq" : "short_answer");
  const newQ = {
    id: `q-user-${Date.now().toString(36)}`,
    subjectId: subjectId || "subj-anatomy",
    topicId: topicId || "topic-brachial-plexus",
    topicTitle: topicTitle || "Preclinical Review",
    title: title || "Student Clinical Item",
    type: qType,
    question: question.trim(),
    clinicalVignette: clinicalVignette ? clinicalVignette.trim() : void 0,
    options: options && Array.isArray(options) && options.length > 0 ? options.filter(Boolean) : void 0,
    correctAnswerIndex: correctAnswerIndex !== void 0 ? parseInt(correctAnswerIndex, 10) : 0,
    shortAnswerKeywords: shortAnswerKeywords || void 0,
    modelAnswer: modelAnswer || void 0,
    essayRubric: essayRubric || void 0,
    imageUrl: imageUrl ? imageUrl.trim() : void 0,
    imageCaption: imageCaption ? imageCaption.trim() : void 0,
    explanation: explanation || "High-yield preclinical explanation.",
    clinicalPearl: clinicalPearl || "Clinical pearl.",
    difficulty: difficulty || "hard",
    isOfficial: false,
    creatorName: user?.name || "Medical Scholar"
  };
  db.questions.push(newQ);
  if (user) {
    user.xp += 35;
    const levelInfo = calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;
  }
  res.json({ question: newQ, success: true, xpAwarded: 35 });
});
app.get("/api/search", (req, res) => {
  const q = (req.query.q || "").toLowerCase().trim();
  if (!q) {
    return res.json({ results: { subjects: [], topics: [], questions: [], diagrams: [], students: [] } });
  }
  const subjects = db.subjects.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
  const topics = [];
  for (const s of db.subjects) {
    for (const t of s.topics) {
      if (t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)) {
        topics.push({ ...t, subjectName: s.name, subjectId: s.id });
      }
    }
  }
  const questions = db.questions.filter((qu) => qu.question.toLowerCase().includes(q) || qu.title.toLowerCase().includes(q) || qu.explanation.toLowerCase().includes(q)).slice(0, 8);
  const diagrams = MEDICAL_DIAGRAMS.filter((d) => d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
  const students = INITIAL_LEADERBOARD.filter((u) => u.name.toLowerCase().includes(q) || u.university.toLowerCase().includes(q));
  res.json({
    results: {
      subjects,
      topics,
      questions,
      diagrams,
      students
    }
  });
});
process.on("uncaughtException", (err) => {
  console.error("[Uncaught Exception]", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[Unhandled Rejection]", reason);
});
async function startServer() {
  const args = process.argv.slice(2);
  let cliPort = null;
  let cliHost = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--port" && args[i + 1]) {
      cliPort = Number(args[i + 1]);
    } else if (args[i].startsWith("--port=")) {
      cliPort = Number(args[i].split("=")[1]);
    } else if (args[i] === "--host" && args[i + 1]) {
      cliHost = args[i + 1];
    } else if (args[i].startsWith("--host=")) {
      cliHost = args[i].split("=")[1];
    }
  }
  const PORT = cliPort || Number(process.env.PORT) || 3e3;
  const HOST = cliHost || "0.0.0.0";
  const isProduction = process.env.NODE_ENV === "production";
  const rootDir = process.cwd();
  const httpServer = http.createServer(app);
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer
        }
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
    app.use("*", async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith("/api")) {
        return next();
      }
      try {
        const indexPath = path.resolve(rootDir, "index.html");
        let template = fs.readFileSync(indexPath, "utf-8");
        template = await vite.transformIndexHtml(url, template);
        const suppressor = `<script>
(function(){
  var _err = console.error;
  console.error = function(){
    var m = Array.prototype.slice.call(arguments).map(function(a){ return String(a && a.message || a || ''); }).join(' ');
    if (m.indexOf('WebSocket') !== -1 || m.indexOf('[vite]') !== -1) return;
    _err.apply(console, arguments);
  };
  window.addEventListener('error', function(e){
    var m = String(e && (e.message || (e.error && e.error.message) || e.error) || '');
    if (m.indexOf('WebSocket') !== -1 || m.indexOf('[vite]') !== -1){
      e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return true;
    }
  }, true);
  window.addEventListener('unhandledrejection', function(e){
    var r = String(e && (e.reason && e.reason.message || e.reason) || '');
    if (r.indexOf('WebSocket') !== -1 || r.indexOf('[vite]') !== -1){
      e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      return true;
    }
  }, true);
})();
</script>`;
        template = template.replace("<head>", "<head>\n    " + suppressor);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.resolve(rootDir, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  httpServer.listen(PORT, HOST, () => {
    console.log(`MEDICSTRONG Server running on http://${HOST}:${PORT}`);
    console.log(`  \u279C  Local:   http://localhost:${PORT}/`);
    console.log(`  \u279C  Network: http://${HOST}:${PORT}/`);
  });
}
startServer();
export {
  calculateLevel,
  checkAndUnlockAchievements
};
