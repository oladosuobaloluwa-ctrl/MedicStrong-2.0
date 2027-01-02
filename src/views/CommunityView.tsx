import React, { useState, useEffect } from 'react';
import {
  Users,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Award,
  BookOpen,
  AlertCircle,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { auth } from '../services/firebaseAuth.ts';
import {
  dbFirestore,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  logFirestoreError,
  formatFirestoreError,
  OperationType
} from '../services/firebaseFirestore.ts';
import { resolveSafeAvatar } from '../utils/avatar.ts';

interface CommunityPost {
  id: string;
  authorUid: string;
  authorName: string;
  courseId?: string;
  postType: 'discussion' | 'study_group' | 'achievement' | 'question';
  title: string;
  body: string;
  createdAt?: any;
}

interface PeerStudent {
  id: string;
  name: string;
  avatar: string;
  university: string;
  levelOfStudy: string;
  xp: number;
  level: number;
}

export const CommunityView: React.FC = () => {
  const { user, setShowGoogleLoginModal } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [peers, setPeers] = useState<PeerStudent[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [firestoreNeedsAuth, setFirestoreNeedsAuth] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  const [showComposer, setShowComposer] = useState(false);
  const [postType, setPostType] = useState<CommunityPost['postType']>('discussion');
  const [courseId, setCourseId] = useState('subj-anatomy');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load real verified student cohort from backend
  useEffect(() => {
    let active = true;
    fetch('/api/leaderboard')
      .then(res => (res.ok ? res.json() : { leaderboard: [] }))
      .then(data => {
        if (active && Array.isArray(data.leaderboard)) {
          setPeers(data.leaderboard.slice(0, 12));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to Firestore communityPosts only when Firebase Auth user is active & verified
  useEffect(() => {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) {
      setFirestoreNeedsAuth(true);
      setIsLoadingPosts(false);
      return;
    }

    setFirestoreNeedsAuth(false);
    setIsLoadingPosts(true);
    const q = query(
      collection(dbFirestore, 'communityPosts'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const items: CommunityPost[] = snapshot.docs.map(d => ({
          id: d.id,
          ...(d.data() as Omit<CommunityPost, 'id'>)
        }));
        setPosts(items);
        setIsLoadingPosts(false);
      },
      err => {
        setIsLoadingPosts(false);
        logFirestoreError(err, OperationType.LIST, 'communityPosts');
        setPostError(formatFirestoreError(err, 'load community discussions'));
      }
    );

    return () => unsubscribe();
  }, [user?.id]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const fbUser = auth.currentUser;
    if (!fbUser) {
      setShowGoogleLoginModal(true);
      return;
    }
    if (!title.trim() || !body.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setPostError(null);
    try {
      await addDoc(collection(dbFirestore, 'communityPosts'), {
        authorUid: fbUser.uid,
        authorName: user?.name || fbUser.displayName || 'Medical Student',
        courseId,
        postType,
        title: title.trim(),
        body: body.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setTitle('');
      setBody('');
      setShowComposer(false);
    } catch (err: any) {
      logFirestoreError(err, OperationType.CREATE, 'communityPosts');
      setPostError(formatFirestoreError(err, 'publish post'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(dbFirestore, 'communityPosts', postId));
    } catch (err: any) {
      logFirestoreError(err, OperationType.DELETE, `communityPosts/${postId}`);
      setPostError(formatFirestoreError(err, 'remove post'));
    }
  };

  const courseLabel = (id?: string) => {
    if (id === 'subj-anatomy') return 'Anatomy';
    if (id === 'subj-physiology') return 'Physiology';
    if (id === 'subj-biochem') return 'Biochemistry';
    return 'General MBBS';
  };

  const postTypeLabel = (t: CommunityPost['postType']) => {
    if (t === 'study_group') return 'Study Group';
    if (t === 'question') return 'Clinical Question';
    if (t === 'achievement') return 'Milestone';
    return 'Discussion';
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <section className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
            <Users className="w-4 h-4" />
            <span>Strong Community · Peer Learning Network</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Academic Discussions &amp; Study Groups
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
            Connect with MBBS and health science peers across universities to clarify concepts and form study circles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!auth.currentUser) {
              setShowGoogleLoginModal(true);
            } else {
              setShowComposer(prev => !prev);
            }
          }}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Academic Post</span>
        </button>
      </section>

      {/* Post Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white dark:bg-[#0F172A] border border-[#1D4ED8]/40 rounded-2xl p-5 space-y-4 animate-fadeIn"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
                Post Category
              </label>
              <select
                value={postType}
                onChange={e => setPostType(e.target.value as CommunityPost['postType'])}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                <option value="discussion">Academic Discussion</option>
                <option value="study_group">Study Group Invite</option>
                <option value="question">Concept / Past Question Help</option>
                <option value="achievement">Study Milestone</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
                Department
              </label>
              <select
                value={courseId}
                onChange={e => setCourseId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                <option value="subj-anatomy">Anatomy</option>
                <option value="subj-physiology">Physiology</option>
                <option value="subj-biochem">Biochemistry</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
              Title
            </label>
            <input
              type="text"
              required
              maxLength={180}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Brachial plexus root-to-branch mnemonics for 2nd MB OSPE"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
              Details
            </label>
            <textarea
              required
              rows={3}
              maxLength={4000}
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Share clear clinical reasoning, study group schedule, or specific questions..."
              className="w-full p-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !body.trim()}
              className="min-h-[44px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Publishing...' : 'Publish Post'}</span>
            </button>
          </div>
        </form>
      )}

      {postError && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{postError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Feed Column */}
        <div className="lg:col-span-8 space-y-4">
          {firestoreNeedsAuth ? (
            <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mx-auto">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Verify Google session to load live community posts
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
                Community discussions are synced directly via verified Firebase Authentication so every post belongs to an authentic student.
              </p>
              <button
                type="button"
                onClick={() => setShowGoogleLoginModal(true)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
              >
                Verify Google Session
              </button>
            </div>
          ) : isLoadingPosts ? (
            <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-8 text-center text-xs text-[#475569] dark:text-[#94A3B8]">
              Loading academic discussions...
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center mx-auto">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Start the first discussion in Strong Community
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
                Ask a tricky physiology question, organize an Anatomy OSPE study group, or share a study milestone with peers.
              </p>
            </div>
          ) : (
            posts.map(post => {
              const isAuthor = auth.currentUser?.uid === post.authorUid || user?.role === 'admin';
              return (
                <article
                  key={post.id}
                  className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {post.authorName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                        {postTypeLabel(post.postType)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{courseLabel(post.courseId)}</span>
                    </div>
                    {isAuthor && (
                      <button
                        type="button"
                        onClick={() => void handleDeletePost(post.id)}
                        aria-label="Delete post"
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {post.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                    {post.body}
                  </p>
                </article>
              );
            })
          )}
        </div>

        {/* Peer Discovery Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Verified Medical Peers
                </h2>
              </div>
              <span className="text-xs font-mono text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {peers.length}
              </span>
            </div>

            {peers.length === 0 ? (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Verified students appear here as classmates join MedicStrong.
              </p>
            ) : (
              <div className="space-y-3">
                {peers.map(peer => (
                  <div
                    key={peer.id}
                    className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#F1F5F9] dark:border-[#1E293B]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={resolveSafeAvatar(peer.avatar, peer.name)}
                        alt={peer.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-xl object-cover border border-[#E2E8F0] dark:border-[#334155] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {peer.name}
                        </div>
                        <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                          {peer.university}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {peer.xp.toLocaleString()} XP
                      </div>
                      <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                        Lv {peer.level}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#EFF6FF] dark:bg-[#1E293B]/70 border border-[#DBEAFE] dark:border-[#334155] rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
              <BookOpen className="w-4 h-4" />
              <span>Academic Focus Policy</span>
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              Strong Community is dedicated to MBBS exam mastery, peer explanations, and study groups. Keep discussions clinical, respectful, and evidence-grounded.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
