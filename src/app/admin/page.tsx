'use client';

import React, { useEffect, useMemo, useState, ChangeEvent } from 'react';
import Link from 'next/link';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  getDocs,
  orderBy,
  query,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  addDoc,
} from 'firebase/firestore';
import OwnersPanel from './OwnersPanel';
import AdminEmailPanel from './AdminEmailPanel';
import AdminVoteAuditPanel from './AdminVoteAuditPanel';
import LocalProjectsPanel from './LocalProjectsPanel';
import { getQuestions } from '@/app/voting/services/storageService';
import type { Question } from '@/app/voting/types';

/* ---------- Types (unchanged) ---------- */
interface UserRegistration {
  id: string;
  email: string;
  fullName: string;
  username: string;
  property: string;
  createdAt?: string | Date | { toDate: () => Date };
  lastLoginAt?: string | Date | { toDate: () => Date };
  residentType?: string;
  residentTypeLabel?: string;
  userRole?: string;
  isFlagged?: boolean;
  isAdmin?: boolean;
  disabled?: boolean;
  requiresResidentTypeConfirmation?: boolean;
  residentTypeConfirmedAt?: string | Date;
  residentTypeConfirmedBy?: string;
}
interface BookingActivity {
  id: string;
  facility: string;
  time: string;
  user: string;
  date: string;
  timestamp: number | Date;
}
interface ActivityLog {
  id: string;
  action: string;
  admin: string;
  timestamp: number | Date;
}
interface Feedback {
  id: string;
  user: string;
  message: string;
  timestamp: number | Date;
}

type AdminAction =
  | 'UPDATE_USER'
  | 'DELETE_USER'
  | 'TOGGLE_ADMIN'
  | 'TOGGLE_FLAG'
  | 'TOGGLE_DISABLED'
  | 'REQUIRE_RESIDENT_TYPE_CONFIRMATION'
  | 'APPROVE_RESIDENT_TYPE';

interface PendingAdminAction {
  action: AdminAction;
  userId: string;
  payload?: Record<string, unknown>;
}

interface AdminActionFeedback {
  type: 'success' | 'error';
  message: string;
}

const PEAK_TIMES = new Set([
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
]);

const isPeakTime = (time: string) => PEAK_TIMES.has(time);

const SHOW_VOTING_OVERVIEW = false;

const PROPERTY_OVERVIEW_LIST = [
  '39/1', '39/2', '39/3', '39/4', '39/5', '39/6', '39/7', '39/8', '39/9', '39/10',
  '39/11', '39/12', '39/13', '39/14', '39/15', '39B',
  '45/1', '45/2', '45/3', '45/4', '45/5', '45/6', '45/7', '45/8', '45/9', '45/10',
  '45/11', '45/12', '45/13', '45/14', '45/15', '45/16', '45/17', '45/18', '45/19',
  '51/1', '51/2', '51/3', '51/4', '51/5', '51/6', '51/7', '51/8', '51/9', '51/10',
  '51/11', '51/12', '51/13', '51/14', '51/15', '51/16', '51/17', '51/18', '51/19',
  '51/20', '51/21', '51/22', '51/23', '51/24', '51/25', '51/26', '51/27', '51/28',
  '51/29', '51/30', '51/31',
  '55/1', '55/2', '55/3', '55/4', '55/5', '55/6', '55/7', '55/8', '55/9', '55/10',
  '55/11', '55/12', '55/13', '55/14', '55/15',
  '57/1', '57/2', '57/3', '57/4', '57/5', '57/6',
  '59/1', '59/2', '59/3', '59/4', '59/5', '59/6',
  '61/1', '61/2', '61/3', '61/4', '61/5', '61/6', '61/7', '61/8',
  '65/1', '65/2',
];

/* ---------- Small UI helpers (visual-only) ---------- */
function Section({
  title,
  subtitle,
  count,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="jqs-glass rounded-3xl p-6 border border-white/40 dark:border dark:border-white/10 bg-white/60 dark:bg-white/4 dark:backdrop-blur-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl shadow-sm">
      <button
        className="w-full flex items-start justify-between gap-4 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {typeof count === 'number' && (
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/60 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-white/40 dark:border-white/10">
              {count}
            </span>
          )}
          <span
            className={`inline-block transition-transform ${
              open ? 'rotate-180' : 'rotate-0'
            }`}
            aria-hidden
          >
            ▾
          </span>
        </div>
      </button>

      <div
        className={`overflow-hidden transition-[grid-template-rows] duration-300 mt-4 ${
          open ? 'grid grid-rows-[1fr]' : 'grid grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0">{children}</div>
      </div>
    </section>
  );
}

/* Badge “pills” for quick KPIs */
function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="jqs-glass rounded-2xl px-4 py-3 text-sm bg-white/60 dark:bg-white/5 border border-white/30 dark:border dark:border-white/10 dark:backdrop-blur-lg dark:shadow-[0_15px_40px_rgba(0,0,0,0.5)] backdrop-blur-lg">
      <div className="text-slate-600 dark:text-gray-400">{label}</div>
      <div className="text-lg font-semibold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

function ConfirmationModal({
  isOpen,
  title,
  description,
  warning,
  confirmLabel,
  errorMessage,
  isProcessing,
  onCancel,
  onConfirm,
}: {
  isOpen: boolean;
  title: string;
  description: string;
  warning?: string;
  confirmLabel: string;
  errorMessage?: string;
  isProcessing: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-white/40 dark:border-white/10 shadow-xl p-6 space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-sm text-slate-700 dark:text-slate-300">{description}</p>
          {warning && (
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
              {warning}
            </p>
          )}
          {errorMessage && (
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
              {errorMessage}
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="rounded-full px-4 py-2 text-sm font-semibold jqs-glass disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="rounded-full px-4 py-2 text-sm font-semibold bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  /* ---------- Auth / admin state (unchanged) ---------- */
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  /* ---------- Data state (unchanged) ---------- */
  const [users, setUsers] = useState<UserRegistration[]>([]);
  const [bookings, setBookings] = useState<BookingActivity[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [votingQuestions, setVotingQuestions] = useState<Question[]>([]);
  const [votingLoading, setVotingLoading] = useState<boolean>(true);
  const [votingError, setVotingError] = useState<string | null>(null);

  /* ---------- UI state (unchanged) ---------- */
  const [editingUser, setEditingUser] = useState<UserRegistration | null>(null);
  const [customNotice, setCustomNotice] = useState<string>('');
  const [facilityRules, setFacilityRules] = useState<string>('');
  const [debugMode, setDebugMode] = useState<boolean>(false);
  const [residentFilter, setResidentFilter] = useState<
    'all' | 'owners' | 'renters' | 'unknown'
  >('all');
  const [activityFilter, setActivityFilter] = useState<
    'all' | 'active' | 'inactive' | 'never'
  >('all');
  const [bookingFacilityFilter, setBookingFacilityFilter] = useState<
    'all' | 'Pool' | 'Gym' | 'Sauna'
  >('all');
  const [activeTab, setActiveTab] = useState<
    'overview' | 'voting' | 'users' | 'owners' | 'comms' | 'local' | 'system'
  >('overview');
  const [bookingTimeFilter, setBookingTimeFilter] = useState<
    'all' | 'peak' | 'off-peak'
  >('all');
  const [bookingUserFilter, setBookingUserFilter] = useState<string>('all');
  const [bookingViewMode, setBookingViewMode] = useState<
    'chronological' | 'grouped'
  >('chronological');
  const [showBookingFilters, setShowBookingFilters] = useState<boolean>(false);
  const [showPropertyOverview, setShowPropertyOverview] = useState<boolean>(false);

  /* ---------- Admin action confirmation ---------- */
  const [pendingAction, setPendingAction] = useState<PendingAdminAction | null>(null);
  const [isActionProcessing, setIsActionProcessing] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<AdminActionFeedback | null>(null);


  /* ---------- Auth check (unchanged) ---------- */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists() && userSnap.data().isAdmin) {
          setIsAdmin(true);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  /* ---------- Fetch data (unchanged) ---------- */
  useEffect(() => {
    if (!isAdmin) return;

    const fetchUsers = async () => {
      const qUsers = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(qUsers);
      const list: UserRegistration[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as UserRegistration);
      });
      setUsers(list);
    };

    const fetchBookings = async () => {
      const qBookings = query(collection(db, 'bookings'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(qBookings);
      const list: BookingActivity[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as BookingActivity);
      });
      setBookings(list);
    };

    const fetchActivityLogs = async () => {
      const qLogs = query(collection(db, 'activityLogs'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(qLogs);
      const list: ActivityLog[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as ActivityLog);
      });
      setActivityLogs(list);
    };

    const fetchFeedbacks = async () => {
      const qFb = query(collection(db, 'feedback'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(qFb);
      const list: Feedback[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as Feedback);
      });
      setFeedbacks(list);
    };

    const fetchFacilityConfig = async () => {
      const configDocRef = doc(db, 'siteConfigs', 'facilityInfo');
      const docSnap = await getDoc(configDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCustomNotice(data.customNotice || '');
        setFacilityRules(data.facilityRules || '');
      }
    };

    const fetchVotingQuestions = async () => {
      setVotingLoading(true);
      setVotingError(null);
      try {
        const list = await getQuestions();
        setVotingQuestions(list);
      } catch (error) {
        console.error('Failed to load voting questions:', error);
        setVotingError('Unable to load voting questions.');
      } finally {
        setVotingLoading(false);
      }
    };

    fetchUsers();
    fetchBookings();
    fetchActivityLogs();
    fetchFeedbacks();
    fetchFacilityConfig();
    fetchVotingQuestions();
  }, [isAdmin]);

  /* ---------- User Editing & Controls (unchanged) ---------- */
  const startEditing = (user: UserRegistration) => setEditingUser({ ...user });
  const cancelEditing = () => setEditingUser(null);
  const handleEditChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (editingUser) {
      setEditingUser({ ...editingUser, [e.target.name]: e.target.value });
    }
  };
  const openConfirmation = (action: PendingAdminAction) => {
    if (isActionProcessing) return;
    setActionFeedback(null);
    setPendingAction(action);
  };

  const closeConfirmation = () => {
    if (isActionProcessing) return;
    setPendingAction(null);
  };

  const requestUserUpdate = () => {
    if (!editingUser) return;
    openConfirmation({
      action: 'UPDATE_USER',
      userId: editingUser.id,
      payload: {
        fullName: editingUser.fullName,
        username: editingUser.username,
        property: editingUser.property,
      },
    });
  };

  const getActionCopy = (
    action: PendingAdminAction,
    user?: UserRegistration
  ) => {
    const displayName = user?.fullName || user?.email || 'this user';
    switch (action.action) {
      case 'UPDATE_USER':
        return {
          title: 'Confirm profile update',
          description: `Are you sure you want to update ${displayName}'s profile details?`,
          warning: 'This will immediately update the user’s account.',
          confirmLabel: 'Confirm update',
          successMessage: `Updated ${displayName}'s profile.`,
        };
      case 'DELETE_USER':
        return {
          title: 'Confirm user removal',
          description: `Are you sure you want to delete ${displayName}?`,
          warning: 'This action cannot be undone.',
          confirmLabel: 'Delete user',
          successMessage: `Removed ${displayName}'s account.`,
        };
      case 'TOGGLE_ADMIN': {
        const isAdmin = Boolean(action.payload?.isAdmin);
        return {
          title: 'Confirm admin access change',
          description: `Are you sure you want to ${
            isAdmin ? 'grant' : 'revoke'
          } admin access for ${displayName}?`,
          warning: 'This will immediately update the user’s account.',
          confirmLabel: isAdmin ? 'Grant admin' : 'Revoke admin',
          successMessage: isAdmin
            ? `Granted admin access to ${displayName}.`
            : `Revoked admin access from ${displayName}.`,
        };
      }
      case 'TOGGLE_FLAG': {
        const isFlagged = Boolean(action.payload?.isFlagged);
        return {
          title: 'Confirm user flag change',
          description: `Are you sure you want to ${
            isFlagged ? 'flag' : 'unflag'
          } ${displayName}?`,
          warning: 'This will immediately update the user’s account.',
          confirmLabel: isFlagged ? 'Flag user' : 'Unflag user',
          successMessage: isFlagged
            ? `Flagged ${displayName} for review.`
            : `Removed flag from ${displayName}.`,
        };
      }
      case 'TOGGLE_DISABLED': {
        const disabled = Boolean(action.payload?.disabled);
        return {
          title: 'Confirm account status change',
          description: `Are you sure you want to ${
            disabled ? 'disable' : 'enable'
          } ${displayName}'s account?`,
          warning: 'This will immediately update the user’s account.',
          confirmLabel: disabled ? 'Disable account' : 'Enable account',
          successMessage: disabled
            ? `Disabled ${displayName}'s account.`
            : `Enabled ${displayName}'s account.`,
        };
      }
      case 'REQUIRE_RESIDENT_TYPE_CONFIRMATION':
        return {
          title: 'Confirm resident type review',
          description: `Are you sure you want to require ${displayName} to confirm their resident type?`,
          warning: 'This will immediately update the user’s account.',
          confirmLabel: 'Require confirmation',
          successMessage: `Required resident type confirmation for ${displayName}.`,
        };
      case 'APPROVE_RESIDENT_TYPE':
        return {
          title: 'Approve resident status',
          description:
            'This user has requested confirmation of their resident status. Approving will mark the status as verified by an administrator.',
          confirmLabel: 'Approve',
          successMessage: `Approved resident status for ${displayName}.`,
        };
      default:
        return {
          title: 'Confirm admin action',
          description: 'Are you sure you want to make this change?',
          warning: 'This will immediately update the user’s account.',
          confirmLabel: 'Confirm',
          successMessage: 'Admin action completed.',
        };
    }
  };

  const confirmAdminAction = async () => {
    if (!pendingAction || isActionProcessing) return;
    const targetUser = users.find((user) => user.id === pendingAction.userId);
    const copy = getActionCopy(pendingAction, targetUser);
    setIsActionProcessing(true);
    setActionFeedback(null);

    try {
      const userRef = doc(db, 'users', pendingAction.userId);
      const adminEmail = auth.currentUser?.email || 'unknown';

      switch (pendingAction.action) {
        case 'UPDATE_USER': {
          const updates = {
            fullName: String(pendingAction.payload?.fullName ?? ''),
            username: String(pendingAction.payload?.username ?? ''),
            property: String(pendingAction.payload?.property ?? ''),
          };
          await updateDoc(userRef, updates);
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId ? { ...user, ...updates } : user
            )
          );
          setEditingUser(null);
          break;
        }
        case 'DELETE_USER': {
          await deleteDoc(userRef);
          setUsers((prev) => prev.filter((user) => user.id !== pendingAction.userId));
          if (editingUser?.id === pendingAction.userId) {
            setEditingUser(null);
          }
          break;
        }
        case 'TOGGLE_ADMIN': {
          const isAdmin = Boolean(pendingAction.payload?.isAdmin);
          await updateDoc(userRef, { isAdmin });
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId ? { ...user, isAdmin } : user
            )
          );
          await addDoc(collection(db, 'activityLogs'), {
            action: isAdmin ? 'Promoted to Admin' : 'Demoted from Admin',
            admin: adminEmail,
            timestamp: new Date(),
          });
          break;
        }
        case 'TOGGLE_FLAG': {
          const isFlagged = Boolean(pendingAction.payload?.isFlagged);
          await updateDoc(userRef, { isFlagged });
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId ? { ...user, isFlagged } : user
            )
          );
          await addDoc(collection(db, 'activityLogs'), {
            action: isFlagged ? 'Flagged user' : 'Unflagged user',
            admin: adminEmail,
            timestamp: new Date(),
          });
          break;
        }
        case 'TOGGLE_DISABLED': {
          const disabled = Boolean(pendingAction.payload?.disabled);
          await updateDoc(userRef, { disabled });
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId ? { ...user, disabled } : user
            )
          );
          await addDoc(collection(db, 'activityLogs'), {
            action: disabled ? 'Disabled user account' : 'Enabled user account',
            admin: adminEmail,
            timestamp: new Date(),
          });
          break;
        }
        case 'REQUIRE_RESIDENT_TYPE_CONFIRMATION': {
          await updateDoc(userRef, { requiresResidentTypeConfirmation: true });
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId
                ? { ...user, requiresResidentTypeConfirmation: true }
                : user
            )
          );
          await addDoc(collection(db, 'activityLogs'), {
            action: 'Flagged resident type confirmation requirement',
            admin: adminEmail,
            timestamp: new Date(),
          });
          break;
        }
        case 'APPROVE_RESIDENT_TYPE': {
          const updates = {
            requiresResidentTypeConfirmation: false,
            residentTypeConfirmedAt: new Date(),
            residentTypeConfirmedBy: adminEmail,
          };
          await updateDoc(userRef, updates);
          setUsers((prev) =>
            prev.map((user) =>
              user.id === pendingAction.userId ? { ...user, ...updates } : user
            )
          );
          break;
        }
        default:
          break;
      }

      setPendingAction(null);
      setActionFeedback({ type: 'success', message: copy.successMessage });
    } catch (error) {
      console.error('Failed to complete admin action:', error);
      setActionFeedback({
        type: 'error',
        message: 'Unable to complete the admin action. Please try again.',
      });
    } finally {
      setIsActionProcessing(false);
    }
  };

  /* ---------- Booking / Logs controls (unchanged) ---------- */
  const resetBookings = async () => {
    if (window.confirm('Are you sure you want to reset all bookings? This action cannot be undone.')) {
      try {
        const bookingsCollectionRef = collection(db, 'bookings');
        const snapshot = await getDocs(bookingsCollectionRef);
        const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
        await Promise.all(deletePromises);
        setBookings([]);
        alert('All bookings have been reset.');
        await addDoc(collection(db, 'activityLogs'), {
          action: 'Reset all bookings',
          admin: auth.currentUser?.email || 'unknown',
          timestamp: new Date(),
        });
      } catch (error) {
        console.error('Failed to reset bookings:', error);
        alert('Failed to reset bookings. Please try again later.');
      }
    }
  };

  /* ---------- Facility config (unchanged) ---------- */
  const updateFacilityConfig = async () => {
    try {
      const configDocRef = doc(db, 'siteConfigs', 'facilityInfo');
      await setDoc(
        configDocRef,
        { customNotice, facilityRules },
        { merge: true }
      );
      alert('Facility configuration updated.');
      await addDoc(collection(db, 'activityLogs'), {
        action: 'Updated facility configuration',
        admin: auth.currentUser?.email || 'unknown',
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Failed to update facility configuration:', error);
      alert('Failed to update facility configuration.');
    }
  };


  /* ---------- Export / Debug (unchanged) ---------- */
  const exportDataAsCSV = () => {
    const convertToCSV = <T extends Record<string, unknown>>(data: T[]): string => {
      if (data.length === 0) return '';
      const header = Object.keys(data[0]);
      const rows = data.map((item) =>
        header.map((field) => String(item[field]))
      );
      return [header.join(','), ...rows.map(row => row.join(','))].join('\n');
    };

    let csvContent = '';
    if (users.length > 0) {
      csvContent += 'Users:\n' + convertToCSV(users.map(u => ({
        ...u,
        lastLoginAt: formatLastLoginForExport(u),
      }))) + '\n\n';
    }
    if (bookings.length > 0) {
      csvContent += 'Bookings:\n' + convertToCSV(bookings.map(b => ({ ...b }))) + '\n\n';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'export_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleDebugMode = () => setDebugMode((prev) => !prev);

  const formatDate = (dateValue: UserRegistration['createdAt']) => {
    if (!dateValue) return 'Unknown';

    if (typeof dateValue === 'string' || dateValue instanceof Date) {
      return new Date(dateValue).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
      });
    }

    const timestamp = dateValue as { toDate?: () => Date };

    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
      });
    }

    return 'Unknown';
  };

  const formatLastLoginForExport = (user: UserRegistration) => {
    const lastLoginDate = getLastLoginDate(user.lastLoginAt);
    return lastLoginDate ? lastLoginDate.toISOString() : 'Before tracking enabled';
  };

  const getLastLoginDate = (dateValue: UserRegistration['lastLoginAt']) => {
    if (!dateValue) return null;

    if (typeof dateValue === 'string' || dateValue instanceof Date) {
      const parsed = new Date(dateValue);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const timestamp = dateValue as { toDate?: () => Date };

    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate();
    }

    return null;
  };

  const getLastLoginDisplay = (user: UserRegistration) => {
    const lastLoginDate = getLastLoginDate(user.lastLoginAt);
    if (!lastLoginDate) {
      return {
        label: 'Before tracking enabled',
        status: 'never',
      } as const;
    }

    const daysSinceLogin = Math.floor(
      (Date.now() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    const label = lastLoginDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });

    if (daysSinceLogin >= 30) {
      return { label, status: 'inactive' } as const;
    }

    return { label, status: 'active' } as const;
  };

  const getResidentTypeLabel = (user: UserRegistration) => {
    const rawLabel = user.residentTypeLabel?.trim();
    if (!rawLabel) {
      return {
        label: 'Unknown – confirmation required',
        isMissing: true,
      };
    }
    return { label: rawLabel, isMissing: false };
  };

  const getEffectiveResidentType = (user: UserRegistration) => {
    if (user.residentType) return user.residentType;
    if (user.userRole?.toLowerCase() === 'owner') return 'owner';
    if (user.userRole?.toLowerCase() === 'renter') return 'renter';
    return 'unknown';
  };

  const getResidentCategory = (user: UserRegistration) => {
    const label = (user.residentTypeLabel || user.residentType || '').toLowerCase();
    const effectiveType = getEffectiveResidentType(user);
    if (label.includes('owner') || effectiveType === 'owner') {
      return 'owners';
    }
    if (label.includes('rent') || effectiveType === 'renter') {
      return 'renters';
    }
    return 'unknown';
  };

  const getPropertyRoleLabel = (user: UserRegistration) => {
    const rawLabel = (
      user.residentTypeLabel ||
      user.residentType ||
      user.userRole ||
      ''
    ).toLowerCase();
    if (rawLabel.includes('owner')) return 'Owner';
    if (rawLabel.includes('tenant') || rawLabel.includes('renter')) return 'Tenant';
    if (rawLabel.includes('holiday') || rawLabel.includes('stl')) return 'Holiday Guest';
    return 'Unknown';
  };

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  /* ---------- Derived stats (unchanged) ---------- */
  const bookingStats = bookings.reduce((stats: { [key: string]: number }, booking) => {
    stats[booking.facility] = (stats[booking.facility] || 0) + 1;
    return stats;
  }, {});

  const nonAdminBookings = useMemo(() => {
    const adminEmails = new Set(
      users.filter((user) => user.isAdmin).map((user) => user.email)
    );
    return bookings.filter((booking) => !adminEmails.has(booking.user));
  }, [bookings, users]);

  const bookingInsights = useMemo(() => {
    const totalBookings = nonAdminBookings.length;
    const uniqueUsers = new Set(nonAdminBookings.map((booking) => booking.user));
    const uniqueUsersCount = uniqueUsers.size;
    const averageBookingsPerUser = uniqueUsersCount
      ? totalBookings / uniqueUsersCount
      : 0;
    const peakBookings = nonAdminBookings.filter((booking) =>
      isPeakTime(booking.time)
    ).length;
    const peakPercentage = totalBookings
      ? (peakBookings / totalBookings) * 100
      : 0;

    return {
      totalBookings,
      uniqueUsersCount,
      averageBookingsPerUser,
      peakBookings,
      peakPercentage,
    };
  }, [nonAdminBookings]);

  const bookingFilterOptions = useMemo(() => {
    const uniqueUsers = Array.from(
      new Set(nonAdminBookings.map((booking) => booking.user))
    ).sort((a, b) => a.localeCompare(b));
    return uniqueUsers;
  }, [nonAdminBookings]);

  const filteredBookings = useMemo(() => {
    return nonAdminBookings.filter((booking) => {
      if (bookingFacilityFilter !== 'all' && booking.facility !== bookingFacilityFilter) {
        return false;
      }
      if (bookingTimeFilter === 'peak' && !isPeakTime(booking.time)) {
        return false;
      }
      if (bookingTimeFilter === 'off-peak' && isPeakTime(booking.time)) {
        return false;
      }
      if (bookingUserFilter !== 'all' && booking.user !== bookingUserFilter) {
        return false;
      }
      return true;
    });
  }, [bookingFacilityFilter, bookingTimeFilter, bookingUserFilter, nonAdminBookings]);

  const bookingUserBreakdown = useMemo(() => {
    const totals = new Map<
      string,
      { total: number; peak: number }
    >();
    filteredBookings.forEach((booking) => {
      const current = totals.get(booking.user) ?? { total: 0, peak: 0 };
      const next = {
        total: current.total + 1,
        peak: current.peak + (isPeakTime(booking.time) ? 1 : 0),
      };
      totals.set(booking.user, next);
    });

    const overallTotal = filteredBookings.length;
    const averagePerUser = totals.size ? overallTotal / totals.size : 0;

    const breakdown = Array.from(totals.entries()).map(([user, stats]) => {
      const share = overallTotal ? (stats.total / overallTotal) * 100 : 0;
      let indicator: 'High usage' | 'Above average' | null = null;
      if (averagePerUser > 0 && stats.total > averagePerUser * 2) {
        indicator = 'High usage';
      } else if (averagePerUser > 0 && stats.total > averagePerUser * 1.5) {
        indicator = 'Above average';
      }
      return {
        user,
        total: stats.total,
        peak: stats.peak,
        share,
        indicator,
      };
    });

    breakdown.sort((a, b) => b.total - a.total);

    return { breakdown, averagePerUser };
  }, [filteredBookings]);

  const timeSlotBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    filteredBookings.forEach((booking) => {
      totals.set(booking.time, (totals.get(booking.time) ?? 0) + 1);
    });
    const breakdown = Array.from(totals.entries()).map(([time, total]) => ({
      time,
      total,
    }));
    breakdown.sort((a, b) => b.total - a.total || a.time.localeCompare(b.time));
    const topTimes = new Set(breakdown.slice(0, 5).map((item) => item.time));

    return {
      breakdown,
      topTimes,
    };
  }, [filteredBookings]);

  const peakOffPeakStats = useMemo(() => {
    const peakBookings = filteredBookings.filter((booking) =>
      isPeakTime(booking.time)
    ).length;
    const totalBookings = filteredBookings.length;
    const offPeakBookings = totalBookings - peakBookings;
    const peakPercentage = totalBookings ? (peakBookings / totalBookings) * 100 : 0;
    const offPeakPercentage = totalBookings ? 100 - peakPercentage : 0;
    return {
      peakBookings,
      offPeakBookings,
      peakPercentage,
      offPeakPercentage,
    };
  }, [filteredBookings]);

  const facilityUsage = useMemo(() => {
    const totals = new Map<
      string,
      { total: number; peak: number }
    >();
    filteredBookings.forEach((booking) => {
      const current = totals.get(booking.facility) ?? { total: 0, peak: 0 };
      totals.set(booking.facility, {
        total: current.total + 1,
        peak: current.peak + (isPeakTime(booking.time) ? 1 : 0),
      });
    });

    const overallTotal = filteredBookings.length || 1;

    const breakdown = Array.from(totals.entries()).map(([facility, stats]) => ({
      facility,
      total: stats.total,
      peak: stats.peak,
      share: (stats.total / overallTotal) * 100,
    }));

    breakdown.sort((a, b) => b.total - a.total);

    return breakdown;
  }, [filteredBookings]);

  const groupedBookingsByUser = useMemo(() => {
    const grouped = new Map<string, BookingActivity[]>();
    filteredBookings.forEach((booking) => {
      const current = grouped.get(booking.user) ?? [];
      current.push(booking);
      grouped.set(booking.user, current);
    });
    const entries = Array.from(grouped.entries()).map(([user, entries]) => ({
      user,
      entries,
      total: entries.length,
    }));
    entries.sort((a, b) => b.total - a.total);
    return entries;
  }, [filteredBookings]);

  const mobileBookingGroups = useMemo(() => {
    const groups: Array<{ user: string; entries: BookingActivity[] }> = [];
    let currentGroup: { user: string; entries: BookingActivity[] } | null = null;

    filteredBookings.forEach((booking) => {
      if (!currentGroup || currentGroup.user !== booking.user) {
        currentGroup = { user: booking.user, entries: [booking] };
        groups.push(currentGroup);
        return;
      }
      currentGroup.entries.push(booking);
    });

    return groups;
  }, [filteredBookings]);

  const residentStats = useMemo(() => {
    const nonAdminUsers = users.filter((user) => !user.isAdmin);
    const stats = nonAdminUsers.reduce(
      (acc, user) => {
        const category = getResidentCategory(user);
        if (category === 'owners') {
          acc.owners += 1;
        } else if (category === 'renters') {
          acc.renters += 1;
        } else {
          acc.unknown += 1;
        }
        return acc;
      },
      { total: nonAdminUsers.length, owners: 0, renters: 0, unknown: 0 }
    );

    return { ...stats };
  }, [users]);

  const propertyOverview = useMemo(() => {
    if (!showPropertyOverview) {
      return {
        rows: [],
        summary: {
          totalProperties: PROPERTY_OVERVIEW_LIST.length,
          propertiesWithResidents: 0,
          propertiesWithoutResidents: PROPERTY_OVERVIEW_LIST.length,
          unknownResidents: 0,
        },
      };
    }

    const nonAdminUsers = users.filter((user) => !user.isAdmin);
    const residentsByProperty = new Map<string, UserRegistration[]>();
    nonAdminUsers.forEach((user) => {
      const property = user.property?.trim();
      if (!property) return;
      const group = residentsByProperty.get(property) ?? [];
      group.push(user);
      residentsByProperty.set(property, group);
    });

    let propertiesWithResidents = 0;
    let unknownResidents = 0;

    const rows = PROPERTY_OVERVIEW_LIST.map((property) => {
      const residents = residentsByProperty.get(property) ?? [];
      if (residents.length > 0) {
        propertiesWithResidents += 1;
      }

      const residentEntries = residents.map((resident) => {
        const name =
          resident.fullName?.trim() ||
          resident.username?.trim() ||
          resident.email?.trim() ||
          'Unknown name';
        const email = resident.email?.trim() || '';
        const roleLabel = getPropertyRoleLabel(resident);
        if (roleLabel === 'Unknown') {
          unknownResidents += 1;
        }
        return {
          id: resident.id,
          name,
          email,
          roleLabel,
        };
      });

      const hasResidents = residentEntries.length > 0;
      const hasMissingEmail = residentEntries.some((entry) => !entry.email);
      const hasUnknownRole = residentEntries.some((entry) => entry.roleLabel === 'Unknown');

      return {
        property,
        residentEntries,
        hasResidents,
        hasMissingEmail,
        hasUnknownRole,
      };
    });

    return {
      rows,
      summary: {
        totalProperties: PROPERTY_OVERVIEW_LIST.length,
        propertiesWithResidents,
        propertiesWithoutResidents: PROPERTY_OVERVIEW_LIST.length - propertiesWithResidents,
        unknownResidents,
      },
    };
  }, [showPropertyOverview, users]);

  const activityStats = useMemo(() => {
    const nonAdminUsers = users.filter((user) => !user.isAdmin);
    return nonAdminUsers.reduce(
      (acc, user) => {
        const status = getLastLoginDisplay(user).status;
        if (status === 'inactive') {
          acc.inactive += 1;
        }
        if (status === 'never') {
          acc.never += 1;
        }
        return acc;
      },
      { inactive: 0, never: 0 }
    );
  }, [users]);

  const votingOverview = useMemo(() => {
    const activeVotes = votingQuestions.filter((question) => question.status === 'open');
    const totalsByQuestion = votingQuestions.map((question) => {
      const total = Object.values(question.voteTotals ?? {}).reduce(
        (sum, count) => sum + count,
        0
      );
      return { id: question.id, title: question.title, total };
    });
    const totalBallotsCast = totalsByQuestion.reduce((sum, q) => sum + q.total, 0);

    return {
      activeCount: activeVotes.length,
      totalBallotsCast,
      totalsByQuestion,
    };
  }, [votingQuestions]);

  const filteredUsers = useMemo(() => {
    const nonAdminUsers = users.filter((user) => !user.isAdmin);
    const residentFiltered = residentFilter === 'all'
      ? nonAdminUsers
      : nonAdminUsers.filter(
        (user) => getResidentCategory(user) === residentFilter
      );

    if (activityFilter === 'all') {
      return residentFiltered;
    }

    return residentFiltered.filter((user) => {
      const status = getLastLoginDisplay(user).status;
      if (activityFilter === 'active') {
        return status === 'active';
      }
      if (activityFilter === 'inactive') {
        return status === 'inactive';
      }
      return status === 'never';
    });
  }, [activityFilter, residentFilter, users]);

  const stlUsers = useMemo(
    () => users.filter((user) => getEffectiveResidentType(user) === 'stl'),
    [users]
  );

  const usersById = useMemo(() => {
    const map: Record<
      string,
      { id: string; fullName?: string; username?: string; email?: string; property?: string }
    > = {};
    users.forEach((user) => {
      map[user.id] = {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        property: user.property,
      };
    });
    return map;
  }, [users]);

  /* ---------- Guards (unchanged) ---------- */
  if (loading) {
    return (
      <main className="jqs-gradient-bg min-h-screen">
        <div className="max-w-7xl mx-auto p-6">
          <div className="jqs-glass rounded-2xl p-4">Loading admin dashboard...</div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="jqs-gradient-bg min-h-screen">
        <div className="max-w-7xl mx-auto p-6">
          <div className="jqs-glass rounded-2xl p-4 text-red-600 dark:text-red-400">
            Access denied. Admins only.
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Render ---------- */
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'voting', label: 'Voting' },
    { id: 'users', label: 'Users' },
    { id: 'owners', label: 'Owners' },
    { id: 'comms', label: 'Comms' },
    { id: 'local', label: 'Living Here' },
    { id: 'system', label: 'System' },
  ] as const;

  const isUserActionLocked = isActionProcessing || pendingAction !== null;
  const pendingUser = pendingAction
    ? users.find((user) => user.id === pendingAction.userId)
    : undefined;
  const pendingCopy = pendingAction
    ? getActionCopy(pendingAction, pendingUser)
    : null;

  return (
    <main className="jqs-gradient-bg min-h-screen text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 dark:bg-gradient-to-b dark:from-[#141926]/90 dark:to-[#0f1320]/95 dark:backdrop-blur-xl dark:border dark:border-white/10 dark:shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
              Manage users, bookings, configuration, and communications.
            </p>
          </div>
          <div className="grid grid-flow-col auto-cols-max gap-3">
            <StatPill label="Users" value={users.length} />
            <StatPill label="Bookings" value={bookings.length} />
            <StatPill label="Logs" value={activityLogs.length} />
            <StatPill label="Feedback" value={feedbacks.length} />
          </div>
        </header>

        <div className="sticky top-0 z-20 -mx-6 px-6 py-2 md:static">
          <div className="jqs-glass rounded-full px-2 py-2 bg-white/60 dark:bg-white/5 border border-white/40 dark:border dark:border-white/10 dark:backdrop-blur-lg backdrop-blur-xl shadow-sm">
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-thin">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow dark:bg-indigo-500/20 dark:text-indigo-200 dark:shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                        : 'text-slate-600 dark:text-gray-400 hover:bg-white/30 dark:hover:text-gray-200 dark:hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="jqs-glass rounded-2xl p-4 dark:bg-white/4 dark:border dark:border-white/10 dark:backdrop-blur-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-lg font-semibold dark:text-white">Resident Breakdown</h2>
                  <p className="text-xs opacity-75 dark:text-gray-400">
                    Admin/system accounts excluded from totals.
                  </p>
                </div>
                <div className="text-xs opacity-70 dark:text-gray-400">Matches the filtered user list.</div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <StatPill label="Total Residents" value={residentStats.total} />
                <StatPill label="Owners" value={residentStats.owners} />
                <StatPill label="Renters" value={residentStats.renters} />
                <StatPill label="Unknown" value={residentStats.unknown} />
                <StatPill label="Inactive 30+ days" value={activityStats.inactive} />
              </div>
            </div>
            <div className="jqs-glass rounded-2xl px-4 py-3 text-xs opacity-80 dark:bg-white/4 dark:border dark:border-white/10 dark:backdrop-blur-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] dark:text-gray-400">
              Some residents signed up before resident-type confirmation existed. Unknown residents will be
              asked to confirm their status later. (Admin-only notice)
            </div>
            <div className="jqs-glass rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Property Overview</h2>
                  <p className="text-xs opacity-75">
                    Shows all properties and associated residents. Useful for identifying missing or incomplete records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPropertyOverview((prev) => !prev)}
                  className="text-xs font-semibold rounded-full px-3 py-1 jqs-glass"
                >
                  {showPropertyOverview
                    ? '▼ Hide property list'
                    : `▶ Show property list (${PROPERTY_OVERVIEW_LIST.length} properties)`}
                </button>
              </div>
              {showPropertyOverview && (
                <div className="space-y-3">
                  <div className="text-xs opacity-70">
                    {propertyOverview.summary.totalProperties} properties •{' '}
                    {propertyOverview.summary.propertiesWithResidents} with at least one resident •{' '}
                    {propertyOverview.summary.propertiesWithoutResidents} with no linked residents •{' '}
                    {propertyOverview.summary.unknownResidents} residents marked as “Unknown”
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-300">
                          <th className="px-3 py-2 text-left">Property</th>
                          <th className="px-3 py-2 text-left">Residents</th>
                          <th className="px-3 py-2 text-left">Contact</th>
                          <th className="px-3 py-2 text-left">Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {propertyOverview.rows.map((row) => {
                          const showMissingBadge =
                            !row.hasResidents || row.hasMissingEmail || row.hasUnknownRole;
                          return (
                            <tr
                              key={row.property}
                              className="border-t border-white/40 dark:border-white/10"
                            >
                              <td className="px-3 py-3 align-top">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">{row.property}</span>
                                  {showMissingBadge && (
                                    <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                                      Missing data
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-3 align-top">
                                {row.residentEntries.length === 0 ? (
                                  <span className="italic text-amber-700 dark:text-amber-300">
                                    No residents linked
                                  </span>
                                ) : (
                                  <div className="flex flex-col gap-1">
                                    {row.residentEntries.map((resident) => (
                                      <span key={resident.id}>{resident.name}</span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-3 align-top">
                                {row.residentEntries.length === 0 ? (
                                  <span className="italic text-amber-700 dark:text-amber-300">
                                    No residents linked
                                  </span>
                                ) : (
                                  <div className="flex flex-col gap-1">
                                    {row.residentEntries.map((resident) => (
                                      <span
                                        key={resident.id}
                                        className={
                                          resident.email
                                            ? 'break-all'
                                            : 'italic text-amber-700 dark:text-amber-300'
                                        }
                                      >
                                        {resident.email || 'Missing email'}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-3 align-top">
                                {row.residentEntries.length === 0 ? (
                                  <span className="italic text-amber-700 dark:text-amber-300">
                                    Unknown
                                  </span>
                                ) : (
                                  <div className="flex flex-col gap-1">
                                    {row.residentEntries.map((resident) => (
                                      <span
                                        key={resident.id}
                                        className={
                                          resident.roleLabel === 'Unknown'
                                            ? 'italic text-amber-700 dark:text-amber-300'
                                            : ''
                                        }
                                      >
                                        {resident.roleLabel}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'owners' && (
          <Section
            title="Owners"
            subtitle="Grant or revoke owner access without sharing the passcode"
            defaultOpen
          >
            <OwnersPanel />
          </Section>
        )}

        {activeTab === 'local' && (
          <Section
            title="Local Projects"
            subtitle="Add, edit, hide or delete the projects shown on the Living Here page"
            defaultOpen
          >
            <LocalProjectsPanel />
          </Section>
        )}

        {activeTab === 'comms' && (
          <Section
            title="Email Residents"
            subtitle="Send announcements to selected owners or all residents"
          >
            <AdminEmailPanel />
          </Section>
        )}

        {SHOW_VOTING_OVERVIEW && (activeTab === 'overview' || activeTab === 'voting') && (
          <Section
            title="Voting Overview"
            subtitle="High-level totals with quick access to the full audit"
            defaultOpen
          >
            <div className="space-y-4">
              {votingLoading ? (
                <div className="jqs-glass rounded-xl p-3">Loading voting overview...</div>
              ) : votingError ? (
                <div className="jqs-glass rounded-xl p-3 text-red-600 dark:text-red-400">
                  {votingError}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <StatPill label="Active votes" value={votingOverview.activeCount} />
                    <StatPill label="Total ballots cast" value={votingOverview.totalBallotsCast} />
                    <div className="jqs-glass rounded-2xl px-4 py-3 text-sm flex flex-col justify-between gap-2">
                      <div className="opacity-80">Voting audit</div>
                      <Link
                        href="/admin/voting"
                        className="text-sm font-semibold text-indigo-600 hover:underline"
                      >
                        Open detailed audit →
                      </Link>
                    </div>
                  </div>
                  <div className="jqs-glass rounded-2xl p-4">
                    <h3 className="text-sm font-semibold mb-3">Votes per question</h3>
                    {votingOverview.totalsByQuestion.length === 0 ? (
                      <div className="text-sm opacity-80">No questions created yet.</div>
                    ) : (
                      <div className="space-y-2 text-sm">
                        {votingOverview.totalsByQuestion.map((question) => (
                          <div key={question.id} className="flex flex-wrap justify-between gap-2">
                            <span className="font-medium">{question.title}</span>
                            <span className="opacity-80">{question.total} ballots</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </Section>
        )}

        {activeTab === 'voting' && (
          <Section title="Voting Audit" subtitle="Review ballot details by voter">
            <AdminVoteAuditPanel usersById={usersById} />
          </Section>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <Section
            title="Users"
            subtitle="Manage accounts, roles, and access"
            count={filteredUsers.length}
            defaultOpen
          >
            {filteredUsers.length === 0 ? (
              <div className="jqs-glass rounded-xl p-3">No users found.</div>
            ) : (
              <>
              <div className="flex flex-col gap-3 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide opacity-70">Resident type</span>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'owners', label: 'Owners' },
                    { id: 'renters', label: 'Renters' },
                    { id: 'unknown', label: 'Unknown' },
                  ].map((filter) => {
                    const isActive = residentFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() =>
                          setResidentFilter(
                            filter.id as 'all' | 'owners' | 'renters' | 'unknown'
                          )
                        }
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow'
                            : 'jqs-glass hover:brightness-[1.05]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide opacity-70">Activity</span>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'inactive', label: 'Inactive 30+ days' },
                    { id: 'never', label: 'Never logged in' },
                  ].map((filter) => {
                    const isActive = activityFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() =>
                          setActivityFilter(
                            filter.id as 'all' | 'active' | 'inactive' | 'never'
                          )
                        }
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow'
                            : 'jqs-glass hover:brightness-[1.05]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2 mb-4">
                {isActionProcessing && (
                  <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    Saving…
                  </div>
                )}
                {actionFeedback && (
                  <div
                    className={`rounded-xl px-4 py-2 text-sm ${
                      actionFeedback.type === 'success'
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100'
                        : 'bg-red-100 text-red-900 dark:bg-red-500/20 dark:text-red-100'
                    }`}
                  >
                    {actionFeedback.message}
                  </div>
                )}
              </div>
              {stlUsers.length > 0 && (
                <div className="jqs-glass rounded-xl p-3 text-sm mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">STL residents</span>
                    <span className="text-xs opacity-70">{stlUsers.length} total</span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {stlUsers.map((user) => (
                      <li key={user.id} className="flex flex-wrap justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {user.fullName || user.email}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">{user.email}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto jqs-glass rounded-2xl">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      {[
                        'Email',
                        'Full Name',
                        'Username',
                        'Property',
                        'Type',
                        'Registered',
                        'Last login',
                        'Flagged',
                        'Admin',
                        'Disabled',
                        'Actions',
                      ].map((h) => (
                        <th key={h} className="px-3 py-2 border-b border-[color:var(--glass-border)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) =>
                      editingUser && editingUser.id === user.id ? (
                        <tr key={user.id} className="align-top">
                          <td className="px-3 py-2">{user.email}</td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              name="fullName"
                              value={editingUser.fullName || ''}
                              onChange={handleEditChange}
                              className="w-full border rounded px-2 py-1 bg-transparent"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              name="username"
                              value={editingUser.username || ''}
                              onChange={handleEditChange}
                              className="w-full border rounded px-2 py-1 bg-transparent"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              name="property"
                              value={editingUser.property || ''}
                              onChange={handleEditChange}
                              className="w-full border rounded px-2 py-1 bg-transparent"
                            />
                          </td>
                          <td className="px-3 py-2">
                            {(() => {
                              const status = getResidentTypeLabel(user);
                              return (
                                <div className="space-y-1">
                                  <span className={status.isMissing ? 'text-amber-600 font-semibold' : undefined}>
                                    {status.label}
                                  </span>
                                  {user.requiresResidentTypeConfirmation && (
                                    <span className="text-xs text-amber-500">
                                      Pending admin review
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-2">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-3 py-2">
                            {(() => {
                              const lastLogin = getLastLoginDisplay(user);
                              return (
                                <div className="space-y-1">
                                  <div>{lastLogin.label}</div>
                                  {lastLogin.status === 'inactive' && (
                                    <div className="text-xs text-amber-600">Inactive 30+ days</div>
                                  )}
                                  {lastLogin.status === 'never' && (
                                    <div className="text-xs text-slate-500">Never logged in</div>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-2">{user.isFlagged ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2">{user.isAdmin ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2">{user.disabled ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2 space-x-1">
                            <button
                              onClick={requestUserUpdate}
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Save
                            </button>
                            <button
                              onClick={cancelEditing}
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs jqs-glass disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                            {user.requiresResidentTypeConfirmation && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'APPROVE_RESIDENT_TYPE',
                                    userId: user.id,
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="rounded-full px-3 py-1 text-xs bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Approve status
                              </button>
                            )}
                            {getResidentCategory(user) === 'unknown' && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'REQUIRE_RESIDENT_TYPE_CONFIRMATION',
                                    userId: user.id,
                                    payload: { requiresResidentTypeConfirmation: true },
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="rounded-full px-3 py-1 text-xs bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Require confirmation
                              </button>
                            )}
                            <button
                              onClick={() =>
                                openConfirmation({ action: 'DELETE_USER', userId: user.id })
                              }
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-red-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ) : (
                        <tr key={user.id} className="align-top">
                          <td className="px-3 py-2">{user.email}</td>
                          <td className="px-3 py-2">{user.fullName}</td>
                          <td className="px-3 py-2">{user.username}</td>
                          <td className="px-3 py-2">{user.property}</td>
                          <td className="px-3 py-2">
                            {(() => {
                              const status = getResidentTypeLabel(user);
                              return (
                                <div className="space-y-1">
                                  <span className={status.isMissing ? 'text-amber-600 font-semibold' : undefined}>
                                    {status.label}
                                  </span>
                                  {user.requiresResidentTypeConfirmation && (
                                    <span className="text-xs text-amber-500">
                                      Pending admin review
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-2">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-3 py-2">
                            {(() => {
                              const lastLogin = getLastLoginDisplay(user);
                              return (
                                <div className="space-y-1">
                                  <div>{lastLogin.label}</div>
                                  {lastLogin.status === 'inactive' && (
                                    <div className="text-xs text-amber-600">Inactive 30+ days</div>
                                  )}
                                  {lastLogin.status === 'never' && (
                                    <div className="text-xs text-slate-500">Never logged in</div>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-2">{user.isFlagged ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2">{user.isAdmin ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2">{user.disabled ? 'Yes' : 'No'}</td>
                          <td className="px-3 py-2 space-x-1">
                            <button
                              onClick={() => startEditing(user)}
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs jqs-glass disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_ADMIN',
                                  userId: user.id,
                                  payload: { isAdmin: !user.isAdmin },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-indigo-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_DISABLED',
                                  userId: user.id,
                                  payload: { disabled: !user.disabled },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-amber-500 text-black disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.disabled ? 'Enable' : 'Disable'}
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_FLAG',
                                  userId: user.id,
                                  payload: { isFlagged: !user.isFlagged },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.isFlagged ? 'Unflag' : 'Flag'}
                            </button>
                            {user.requiresResidentTypeConfirmation && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'APPROVE_RESIDENT_TYPE',
                                    userId: user.id,
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="rounded-full px-3 py-1 text-xs bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Approve status
                              </button>
                            )}
                            {getResidentCategory(user) === 'unknown' && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'REQUIRE_RESIDENT_TYPE_CONFIRMATION',
                                    userId: user.id,
                                    payload: { requiresResidentTypeConfirmation: true },
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="rounded-full px-3 py-1 text-xs bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Require confirmation
                              </button>
                            )}
                            <button
                              onClick={() =>
                                openConfirmation({ action: 'DELETE_USER', userId: user.id })
                              }
                              disabled={isUserActionLocked}
                              className="rounded-full px-3 py-1 text-xs bg-red-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4 mt-4">
                {filteredUsers.map((user) => {
                  const isEditing = editingUser?.id === user.id;
                  return (
                    <div key={user.id} className="jqs-glass rounded-2xl p-3 text-sm">
                      <div className="flex flex-col gap-1">
                        <div className="text-base font-semibold">{user.fullName}</div>
                        <div className="text-sm opacity-80">{user.property}</div>
                      </div>
                      {isEditing ? (
                        <div className="mt-3 space-y-3">
                          <label className="block text-xs uppercase tracking-wide opacity-70">
                            Full name
                            <input
                              type="text"
                              name="fullName"
                              value={editingUser?.fullName || ''}
                              onChange={handleEditChange}
                              className="mt-1 w-full rounded-md border border-white/40 bg-transparent px-3 py-2 text-sm"
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-wide opacity-70">
                            Username
                            <input
                              type="text"
                              name="username"
                              value={editingUser?.username || ''}
                              onChange={handleEditChange}
                              className="mt-1 w-full rounded-md border border-white/40 bg-transparent px-3 py-2 text-sm"
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-wide opacity-70">
                            Property
                            <input
                              type="text"
                              name="property"
                              value={editingUser?.property || ''}
                              onChange={handleEditChange}
                              className="mt-1 w-full rounded-md border border-white/40 bg-transparent px-3 py-2 text-sm"
                            />
                          </label>
                        </div>
                      ) : (
                        <>
                          <div className="mt-2 space-y-1">
                            <p>
                              <strong>Status:</strong>{' '}
                              <span
                                className={
                                  getResidentTypeLabel(user).isMissing
                                    ? 'text-amber-600 font-semibold'
                                    : undefined
                                }
                              >
                                {getResidentTypeLabel(user).label}
                              </span>
                            </p>
                            {user.requiresResidentTypeConfirmation && (
                              <span className="text-xs text-amber-500">
                                Pending admin review
                              </span>
                            )}
                            <p><strong>Email:</strong> {user.email}</p>
                            <p><strong>Username:</strong> {user.username}</p>
                          </div>
                          <p>
                            <strong>Registered:</strong>{' '}
                            {formatDate(user.createdAt)}
                          </p>
                          <p>
                            <strong>Last login:</strong>{' '}
                            <span>{getLastLoginDisplay(user).label}</span>
                          </p>
                          {getLastLoginDisplay(user).status === 'inactive' && (
                            <p className="text-xs text-amber-600">Inactive 30+ days</p>
                          )}
                          {getLastLoginDisplay(user).status === 'never' && (
                            <p className="text-xs text-slate-500">Never logged in</p>
                          )}
                          <p><strong>Flagged:</strong> {user.isFlagged ? 'Yes' : 'No'}</p>
                          <p><strong>Admin:</strong> {user.isAdmin ? 'Yes' : 'No'}</p>
                          <p><strong>Disabled:</strong> {user.disabled ? 'Yes' : 'No'}</p>
                        </>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {isEditing ? (
                          <>
                            <button
                              onClick={requestUserUpdate}
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Save
                            </button>
                            <button
                              onClick={cancelEditing}
                              disabled={isUserActionLocked}
                              className="jqs-glass px-4 py-2 rounded-full text-xs font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                            {user.requiresResidentTypeConfirmation && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'APPROVE_RESIDENT_TYPE',
                                    userId: user.id,
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Approve status
                              </button>
                            )}
                            {getResidentCategory(user) === 'unknown' && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'REQUIRE_RESIDENT_TYPE_CONFIRMATION',
                                    userId: user.id,
                                    payload: { requiresResidentTypeConfirmation: true },
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Require confirmation
                              </button>
                            )}
                            <button
                              onClick={() =>
                                openConfirmation({ action: 'DELETE_USER', userId: user.id })
                              }
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-red-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(user)}
                              disabled={isUserActionLocked}
                              className="jqs-glass px-4 py-2 rounded-full text-xs font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_ADMIN',
                                  userId: user.id,
                                  payload: { isAdmin: !user.isAdmin },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_DISABLED',
                                  userId: user.id,
                                  payload: { disabled: !user.disabled },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-amber-500 text-black disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.disabled ? 'Enable' : 'Disable'}
                            </button>
                            <button
                              onClick={() =>
                                openConfirmation({
                                  action: 'TOGGLE_FLAG',
                                  userId: user.id,
                                  payload: { isFlagged: !user.isFlagged },
                                })
                              }
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              {user.isFlagged ? 'Unflag' : 'Flag'}
                            </button>
                            {user.requiresResidentTypeConfirmation && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'APPROVE_RESIDENT_TYPE',
                                    userId: user.id,
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Approve status
                              </button>
                            )}
                            {getResidentCategory(user) === 'unknown' && (
                              <button
                                onClick={() =>
                                  openConfirmation({
                                    action: 'REQUIRE_RESIDENT_TYPE_CONFIRMATION',
                                    userId: user.id,
                                    payload: { requiresResidentTypeConfirmation: true },
                                  })
                                }
                                disabled={isUserActionLocked}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                              >
                                Require confirmation
                              </button>
                            )}
                            <button
                              onClick={() =>
                                openConfirmation({ action: 'DELETE_USER', userId: user.id })
                              }
                              disabled={isUserActionLocked}
                              className="px-4 py-2 rounded-full text-xs font-semibold bg-red-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              </>
            )}
          </Section>
        )}

        {activeTab === 'system' && (
          <Section
            title="Booking Insights"
            subtitle="Read-only analysis of facility usage patterns"
            defaultOpen
          >
            <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">Overview</h3>
                  <p className="text-xs opacity-75">
                    Admin and system accounts are excluded from insight totals.
                  </p>
                </div>
                <div className="text-xs opacity-70">
                  Based on all bookings in the system.
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                <StatPill label="Total bookings" value={bookingInsights.totalBookings} />
                <StatPill label="Unique booking users" value={bookingInsights.uniqueUsersCount} />
                <StatPill
                  label="Average bookings per user"
                  value={bookingInsights.averageBookingsPerUser.toFixed(1)}
                />
                <StatPill
                  label="Peak-time bookings"
                  value={`${bookingInsights.peakBookings} (${formatPercentage(
                    bookingInsights.peakPercentage
                  )})`}
                />
              </div>
            </div>

            <div className="jqs-glass rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Booking filters</h3>
                  <p className="text-xs opacity-75">
                    Filters apply to the insights and recent activity list below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBookingFilters((prev) => !prev)}
                  className="md:hidden text-xs font-semibold rounded-full px-3 py-1 jqs-glass"
                >
                  {showBookingFilters ? 'Hide filters' : 'Show filters'}
                </button>
              </div>
              <div
                className={`mt-4 space-y-4 md:space-y-0 md:grid md:grid-cols-3 md:gap-4 ${
                  showBookingFilters ? 'block' : 'hidden md:grid'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">
                    Facility
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'Pool', label: 'Pool' },
                      { id: 'Gym', label: 'Gym' },
                      { id: 'Sauna', label: 'Sauna' },
                    ].map((filter) => {
                      const isActive = bookingFacilityFilter === filter.id;
                      return (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() =>
                            setBookingFacilityFilter(
                              filter.id as 'all' | 'Pool' | 'Gym' | 'Sauna'
                            )
                          }
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                            isActive
                              ? 'bg-indigo-600 text-white shadow'
                              : 'jqs-glass hover:brightness-[1.05]'
                          }`}
                        >
                          {filter.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">
                    Time category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'peak', label: 'Peak' },
                      { id: 'off-peak', label: 'Off-peak' },
                    ].map((filter) => {
                      const isActive = bookingTimeFilter === filter.id;
                      return (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() =>
                            setBookingTimeFilter(filter.id as 'all' | 'peak' | 'off-peak')
                          }
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                            isActive
                              ? 'bg-emerald-600 text-white shadow'
                              : 'jqs-glass hover:brightness-[1.05]'
                          }`}
                        >
                          {filter.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-2">
                    User
                  </p>
                  <select
                    value={bookingUserFilter}
                    onChange={(event) => setBookingUserFilter(event.target.value)}
                    className="w-full rounded-xl border border-transparent bg-transparent jqs-glass px-3 py-2 text-sm"
                  >
                    <option value="all">All users</option>
                    {bookingFilterOptions.map((email) => (
                      <option key={email} value={email}>
                        {email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="jqs-glass rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-semibold">Bookings per user</h3>
                    <p className="text-xs opacity-75">
                      Compare booking share by resident email.
                    </p>
                  </div>
                  <div className="text-xs opacity-70">
                    Baseline: {bookingUserBreakdown.averagePerUser.toFixed(1)} avg per user
                  </div>
                </div>
                {bookingUserBreakdown.breakdown.length === 0 ? (
                  <div className="text-sm opacity-80">No bookings match the filters.</div>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="text-left">
                            {['User', 'Total', '% of all', 'Peak-time', 'Indicator'].map((h) => (
                              <th
                                key={h}
                                className="px-3 py-2 border-b border-[color:var(--glass-border)]"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {bookingUserBreakdown.breakdown.map((item) => (
                            <tr key={item.user}>
                              <td className="px-3 py-2">{item.user}</td>
                              <td className="px-3 py-2">{item.total}</td>
                              <td className="px-3 py-2">{formatPercentage(item.share)}</td>
                              <td className="px-3 py-2">{item.peak}</td>
                              <td className="px-3 py-2">
                                {item.indicator ? (
                                  <span className="text-xs font-semibold px-2 py-1 rounded-full jqs-glass">
                                    {item.indicator}
                                  </span>
                                ) : (
                                  <span className="text-xs opacity-70">In line with average</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="md:hidden space-y-3">
                      {bookingUserBreakdown.breakdown.map((item) => (
                        <div key={item.user} className="jqs-glass rounded-2xl p-3 text-sm">
                          <div className="font-semibold">{item.user}</div>
                          <div className="mt-2 space-y-1">
                            <p>
                              <strong>Total bookings:</strong> {item.total} (
                              {formatPercentage(item.share)})
                            </p>
                            <p>
                              <strong>Peak-time bookings:</strong> {item.peak}
                            </p>
                            <div className="pt-1">
                              <span className="text-xs font-semibold px-2 py-1 rounded-full jqs-glass">
                                {item.indicator ?? 'In line with average'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="jqs-glass rounded-2xl p-4">
                <h3 className="text-sm font-semibold">Peak vs off-peak usage</h3>
                <p className="text-xs opacity-75 mt-1">
                  Peak time is defined as 5pm–8:30pm, matching the booking system&apos;s fair-use
                  logic.
                </p>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <StatPill
                    label="Peak bookings"
                    value={`${peakOffPeakStats.peakBookings} (${formatPercentage(
                      peakOffPeakStats.peakPercentage
                    )})`}
                  />
                  <StatPill
                    label="Off-peak bookings"
                    value={`${peakOffPeakStats.offPeakBookings} (${formatPercentage(
                      peakOffPeakStats.offPeakPercentage
                    )})`}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="jqs-glass rounded-2xl p-4">
                <h3 className="text-sm font-semibold mb-3">Busiest time slots</h3>
                {timeSlotBreakdown.breakdown.length === 0 ? (
                  <div className="text-sm opacity-80">No time slots to display yet.</div>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="text-left">
                            {['Time', 'Bookings'].map((h) => (
                              <th
                                key={h}
                                className="px-3 py-2 border-b border-[color:var(--glass-border)]"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {timeSlotBreakdown.breakdown.map((item) => (
                            <tr
                              key={item.time}
                              className={
                                timeSlotBreakdown.topTimes.has(item.time)
                                  ? 'bg-amber-500/10'
                                  : undefined
                              }
                            >
                              <td className="px-3 py-2 font-medium">{item.time}</td>
                              <td className="px-3 py-2">{item.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="md:hidden space-y-3">
                      {timeSlotBreakdown.breakdown.map((item) => {
                        const maxCount = timeSlotBreakdown.breakdown[0]?.total ?? 0;
                        const width = maxCount ? Math.round((item.total / maxCount) * 100) : 0;
                        return (
                          <div key={item.time} className="text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{item.time}</span>
                              <span className="opacity-70">{item.total} bookings</span>
                            </div>
                            <div className="mt-2 h-2 rounded-full bg-slate-200/40 overflow-hidden">
                              <div
                                className={`h-full ${
                                  timeSlotBreakdown.topTimes.has(item.time)
                                    ? 'bg-amber-500'
                                    : 'bg-slate-500'
                                }`}
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div className="jqs-glass rounded-2xl p-4">
                <h3 className="text-sm font-semibold mb-3">Facility usage comparison</h3>
                {facilityUsage.length === 0 ? (
                  <div className="text-sm opacity-80">No facility usage data available.</div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {facilityUsage.map((facility) => (
                      <div key={facility.facility} className="jqs-glass rounded-2xl p-3 text-sm">
                        <div className="text-base font-semibold">{facility.facility}</div>
                        <div className="mt-2 space-y-1">
                          <p>
                            <strong>Total bookings:</strong> {facility.total} (
                            {formatPercentage(facility.share)})
                          </p>
                          <p>
                            <strong>Peak-time bookings:</strong> {facility.peak}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            </div>
          </Section>
        )}

        {/* Booking Activities */}
        {activeTab === 'system' && (
          <Section
            title="Recent Booking Activities"
            subtitle="Newest first"
            count={filteredBookings.length}
          >
            {filteredBookings.length === 0 ? (
              <div className="jqs-glass rounded-xl p-3">No booking activities found.</div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="text-xs opacity-70">
                    Showing {filteredBookings.length} of {nonAdminBookings.length} bookings.
                  </div>
                  <div className="flex items-center gap-2 md:hidden">
                    <button
                      type="button"
                      onClick={() => setBookingViewMode('chronological')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        bookingViewMode === 'chronological'
                          ? 'bg-indigo-600 text-white shadow'
                          : 'jqs-glass hover:brightness-[1.05]'
                      }`}
                    >
                      Chronological
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingViewMode('grouped')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        bookingViewMode === 'grouped'
                          ? 'bg-indigo-600 text-white shadow'
                          : 'jqs-glass hover:brightness-[1.05]'
                      }`}
                    >
                      Grouped by user
                    </button>
                  </div>
                </div>
                <div className="hidden md:block overflow-x-auto jqs-glass rounded-2xl">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left">
                        {['Facility', 'Time', 'User', 'Date', 'Timestamp'].map((h) => (
                          <th key={h} className="px-3 py-2 border-b border-[color:var(--glass-border)]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((b) => (
                        <tr key={b.id}>
                          <td className="px-3 py-2">{b.facility}</td>
                          <td className="px-3 py-2">{b.time}</td>
                          <td className="px-3 py-2">{b.user}</td>
                          <td className="px-3 py-2">{b.date}</td>
                          <td className="px-3 py-2">
                            {b.timestamp instanceof Date
                              ? b.timestamp.toLocaleString()
                              : new Date(b.timestamp).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="md:hidden space-y-4">
                  {bookingViewMode === 'chronological' ? (
                    mobileBookingGroups.map((group, index) => (
                      <div key={`${group.user}-${index}`} className="jqs-glass rounded-2xl p-3">
                        <div className="text-sm font-semibold">{group.user}</div>
                        <div className="mt-2 space-y-2">
                          {group.entries.map((booking) => (
                            <div key={booking.id} className="text-sm">
                              <div className="font-medium">{booking.facility}</div>
                              <div className="text-xs opacity-80">
                                {booking.date} · {booking.time}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    groupedBookingsByUser.map((group) => (
                      <div key={group.user} className="jqs-glass rounded-2xl p-3">
                        <div className="text-sm font-semibold">{group.user}</div>
                        <div className="text-xs opacity-80">
                          {group.total} bookings
                        </div>
                        <div className="mt-2 space-y-2">
                          {group.entries.map((booking) => (
                            <div key={booking.id} className="text-sm">
                              <div className="font-medium">{booking.facility}</div>
                              <div className="text-xs opacity-80">
                                {booking.date} · {booking.time}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </Section>
        )}

        {/* Booking Statistics */}
        {activeTab === 'system' && (
          <Section
            title="Booking Statistics"
            subtitle="Quick totals by facility"
          >
            {Object.keys(bookingStats).length === 0 ? (
              <div className="jqs-glass rounded-xl p-3">No booking data available.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(bookingStats).map(([facility, count]) => (
                  <div key={facility} className="jqs-glass p-4 rounded-2xl">
                    <h3 className="text-lg font-semibold">{facility}</h3>
                    <p className="opacity-80">{count} bookings</p>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* Activity Logs */}
        {activeTab === 'system' && (
          <Section
            title="Activity Logs"
            subtitle="Admin actions recorded by the system"
            count={activityLogs.length}
          >
            {activityLogs.length === 0 ? (
              <div className="jqs-glass rounded-xl p-3">No activity logs found.</div>
            ) : (
              <div className="overflow-x-auto jqs-glass rounded-2xl">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      {['Action', 'Admin', 'Timestamp'].map((h) => (
                        <th key={h} className="px-3 py-2 border-b border-[color:var(--glass-border)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activityLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-3 py-2">{log.action}</td>
                        <td className="px-3 py-2">{log.admin}</td>
                        <td className="px-3 py-2">
                          {log.timestamp instanceof Date
                            ? log.timestamp.toLocaleString()
                            : new Date(log.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        )}

        {/* Facility Management */}
        {activeTab === 'system' && (
          <Section
            title="Facility Management"
            subtitle="Notice and rules displayed to users"
            defaultOpen
          >
            <div className="grid gap-4">
              <div className="jqs-glass rounded-2xl p-4">
                <label className="block font-medium mb-1">Custom Notice:</label>
                <textarea
                  value={customNotice}
                  onChange={(e) => setCustomNotice(e.target.value)}
                  rows={3}
                  className="w-full border rounded p-2 bg-transparent"
                />
              </div>
              <div className="jqs-glass rounded-2xl p-4">
                <label className="block font-medium mb-1">Facility Rules:</label>
                <textarea
                  value={facilityRules}
                  onChange={(e) => setFacilityRules(e.target.value)}
                  rows={3}
                  className="w-full border rounded p-2 bg-transparent"
                />
              </div>
              <div>
                <button
                  onClick={updateFacilityConfig}
                  className="px-4 py-2 rounded-full jqs-glass font-semibold hover:brightness-[1.05] transition"
                >
                  Update Facility Info
                </button>
              </div>
            </div>
          </Section>
        )}

        {/* Technical Tools */}
        {(activeTab === 'comms' || activeTab === 'system') && (
          <Section
            title="Technical Tools"
            subtitle="Debug and data export"
          >
            <div className="flex flex-wrap gap-3 mb-4">
              <button
                onClick={toggleDebugMode}
                className="px-4 py-2 rounded-full jqs-glass font-semibold hover:brightness-[1.05] transition"
              >
                {debugMode ? 'Disable Debug Mode' : 'Enable Debug Mode'}
              </button>
              <button
                onClick={exportDataAsCSV}
                className="px-4 py-2 rounded-full jqs-glass font-semibold hover:brightness-[1.05] transition"
              >
                Export Data as CSV
              </button>
            </div>

            <div className="jqs-glass rounded-2xl p-4">
              <h3 className="text-lg font-semibold mb-2">Feedback Inbox</h3>
              {feedbacks.length === 0 ? (
                <div>No feedback found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left">
                        {['User', 'Message', 'Timestamp'].map((h) => (
                          <th key={h} className="px-3 py-2 border-b border-[color:var(--glass-border)]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {feedbacks.map((fb) => (
                        <tr key={fb.id}>
                          <td className="px-3 py-2">{fb.user}</td>
                          <td className="px-3 py-2">{fb.message}</td>
                          <td className="px-3 py-2">
                            {fb.timestamp instanceof Date
                              ? fb.timestamp.toLocaleString()
                              : new Date(fb.timestamp).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {debugMode && (
              <div className="jqs-glass rounded-2xl p-4 mt-4">
                <h3 className="text-lg font-semibold mb-2">Debug Information</h3>
                <pre className="text-xs overflow-auto">
                  {JSON.stringify({ users, bookings, activityLogs, feedbacks }, null, 2)}
                </pre>
              </div>
            )}
          </Section>
        )}

        {/* Danger Zone */}
        {activeTab === 'system' && (
          <Section
            title="Danger Zone"
            subtitle="Irreversible system actions — use with caution"
          >
            <div className="jqs-glass p-4 rounded-2xl">
              <p className="text-sm opacity-90 mb-3">
                Clicking the button below will <strong>delete all existing facility bookings</strong> from the system.
                This action is <strong>permanent and cannot be undone</strong>.
              </p>
              <button
                aria-label="Reset all facility bookings permanently"
                onClick={resetBookings}
                className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 transition font-semibold shadow"
              >
                Reset All Bookings
              </button>
            </div>
          </Section>
        )}
      </div>
      {pendingCopy && (
        <ConfirmationModal
          isOpen={Boolean(pendingAction)}
          title={pendingCopy.title}
          description={pendingCopy.description}
          warning={pendingCopy.warning}
          confirmLabel={pendingCopy.confirmLabel}
          errorMessage={actionFeedback?.type === 'error' ? actionFeedback.message : undefined}
          isProcessing={isActionProcessing}
          onCancel={closeConfirmation}
          onConfirm={confirmAdminAction}
        />
      )}
    </main>
  );
}
