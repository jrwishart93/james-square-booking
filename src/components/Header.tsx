'use client';

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, onSnapshot, DocumentData, type Timestamp } from "firebase/firestore";
import { motion } from "framer-motion";
import { getUnreadMessageBoardCount } from "@/lib/messageBoardNotifications";
import { lightHaptic } from "@/lib/haptics";
import { bookingEnabled } from "@/components/home/facilityStatus";

/** Shape of the Firestore user document */
type UserDoc = {
  fullName?: string;
  isAdmin?: boolean;
  email?: string;
  lastSeenMessageBoardAt?: Timestamp;
} & DocumentData;

export default function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const [lastSeenMessageBoardAt, setLastSeenMessageBoardAt] = useState<Timestamp | null | undefined>(
    undefined
  );
  const [hasUnreadMessageBoard, setHasUnreadMessageBoard] = useState<boolean>(false);

  const handleMenuClose = () => {
    setOpen((prev) => {
      if (prev) {
        lightHaptic();
      }
      return false;
    });
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setUserName("");
        setIsAdmin(false);
        return;
      }
      try {
        // Read the profile directly by uid. The previous email query needed the
        // whole /users collection to be listable, which is what made every
        // resident's details readable by anyone.
        const snap = await getDoc(doc(db, "users", u.uid));
        const docData = snap.data() as UserDoc | undefined;

        setUserName(docData?.fullName || u.displayName || "");
        setIsAdmin(Boolean(docData?.isAdmin));
      } catch {
        // ignore
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setLastSeenMessageBoardAt(undefined);
      return;
    }

    const userRef = doc(db, "users", user.uid);
    const unsub = onSnapshot(userRef, (snap) => {
      const data = snap.data() as UserDoc | undefined;
      setLastSeenMessageBoardAt(data?.lastSeenMessageBoardAt ?? null);
    });

    return () => unsub();
  }, [user]);

  useEffect(() => {
    let active = true;

    const checkUnread = async () => {
      if (!user) {
        setHasUnreadMessageBoard(false);
        return;
      }

      try {
        const { hasUnread } = await getUnreadMessageBoardCount(user.uid, lastSeenMessageBoardAt);
        if (active) setHasUnreadMessageBoard(hasUnread);
      } catch {
        if (active) setHasUnreadMessageBoard(false);
      }
    };

    void checkUnread();

    return () => {
      active = false;
    };
  }, [user, lastSeenMessageBoardAt]);

  // Close mobile nav on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY.current && currentScrollY > 64) {
        setHidden(true);
      } else {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function NavLink({ href, label, showUnread }: { href: string; label: string; showUnread?: boolean }) {
    const active = pathname?.startsWith(href);

    return (
      <li>
        <motion.div className="relative group rounded-xl">
          <Link
            href={href}
            onClick={() => open && setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={[
              "relative px-3 py-2 rounded-xl transition-all active:scale-[0.97]",
              active
                ? "bg-white/25 dark:bg-white/10 border border-white/30 dark:border-white/20 text-black dark:text-white shadow-[0_4px_20px_rgba(96,165,250,0.25)] backdrop-blur-xl font-semibold"
                : "text-black/80 dark:text-white/80 hover:bg-white/15 dark:hover:bg-white/10"
            ].join(" ")}
          >
            {active ? (
              <>
                <span
                  className="pointer-events-none absolute inset-0 rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.35),rgba(255,255,255,0))] opacity-60"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -inset-2 rounded-2xl bg-[radial-gradient(circle_at_30%_50%,rgba(96,165,250,0.35),transparent_70%)] blur-xl opacity-60"
                  aria-hidden="true"
                />
              </>
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-2">
              {label}
              {showUnread ? (
                <>
                  <span
                    className="inline-flex h-2 w-2 rounded-full bg-emerald-400/80 shadow-[0_0_0_3px_rgba(52,211,153,0.15)]"
                    aria-hidden="true"
                  />
                  <span className="sr-only">New message board activity</span>
                </>
              ) : null}
            </span>

            {/* sheen on hover */}
            <span
              className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
              aria-hidden="true"
            >
              <span className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-white/20 to-white/0" />
            </span>

            {/* underline slide */}
            <span
              className={[
                "pointer-events-none absolute left-3 right-3 -bottom-1 h-[2px] rounded-full",
                active
                  ? "bg-black/60"
                  : "bg-black/30 scale-x-0 group-hover:scale-x-100 origin-left transition-transform"
              ].join(" ")}
              aria-hidden="true"
            />
          </Link>
        </motion.div>
      </li>
    );
  }

  return (
    <div
      className={[
        "header-safe-wrapper",
        "transition-transform duration-300 ease-out",
        hidden ? "-translate-y-full" : "translate-y-0",
        "md:translate-y-0"
      ].join(" ")}
    >
      <div className="site-header-shell">
        <header className="site-header mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between px-3 sm:px-4 py-2">
            {/* Brand */}
            <motion.div whileHover={{ scale: 1.02 }} className="shrink-0 rounded-xl">
              <Link
                href="/"
                onClick={() => open && setOpen(false)}
                className="flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold tracking-tight rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
                aria-label="Go to homepage"
              >
                <span className="relative inline-flex items-center justify-center">
                  <span
                    className="pointer-events-none absolute -inset-2 rounded-2xl blur-xl opacity-0 dark:opacity-70 bg-[radial-gradient(circle_at_30%_30%,rgba(96,165,250,0.55),rgba(96,165,250,0.18),transparent_70%)]"
                    aria-hidden="true"
                  />
                  <Image
                    src="/images/logo/Logo.png"
                    alt="James Square logo"
                    width={36}
                    height={36}
                    priority
                    className="relative z-10 rounded-lg dark:hidden"
                  />
                  <Image
                    src="/images/logo/Logo-white.PNG"
                    alt="James Square logo"
                    width={36}
                    height={36}
                    priority
                    className="relative z-10 hidden rounded-lg dark:block"
                  />
                </span>
                <span className="relative text-lg sm:text-xl">
                  <span
                    className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-2xl blur-2xl opacity-0 dark:opacity-50 bg-[radial-gradient(circle_at_20%_50%,rgba(96,165,250,0.35),transparent_70%)]"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">
                    James <span className="text-slate-500">Square</span>
                  </span>
                </span>
              </Link>
            </motion.div>

            {/* Desktop nav */}
            <nav className="hidden lg:block">
              <ul className="flex items-center gap-2 text-sm">
                <NavLink href="/updates" label="Notices" />
                <NavLink href="/local" label="Living Here" />
                <NavLink href="/owners" label="Owners" />
                <NavLink href="/message-board" label="Message Board" showUnread={hasUnreadMessageBoard} />
                <NavLink href="/cleaning" label="Cleaning" />
                <NavLink href="/book" label={bookingEnabled ? "Book Facilities" : "Facilities"} />
                {bookingEnabled && user && <NavLink href="/dashboard" label="My Dashboard" />}
                {isAdmin && <NavLink href="/admin" label="Admin" />}

                {user ? (
                  <>
                    {userName && (
                      <li className="px-2 py-1 text-slate-600 dark:text-slate-300 hidden xl:block">
                        Hi, {userName.split(" ")[0]}
                      </li>
                    )}
                    <li>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => signOut(auth)}
                        className="px-3 py-2 rounded-xl bg-black/80 text-white hover:bg-black"
                      >
                        Sign Out
                      </motion.button>
                    </li>
                  </>
                ) : (
                  <NavLink href="/login" label="Sign In" />
                )}
              </ul>
            </nav>

            {/* Mobile toggle */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              className="lg:hidden px-4 py-2 rounded-2xl border backdrop-blur-xl bg-white/55 dark:bg-white/10 border-black/10 dark:border-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.10)] text-black/80 dark:text-white/90 relative overflow-hidden"
              aria-expanded={open}
              aria-label="Toggle menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.35),rgba(255,255,255,0.08),rgba(255,255,255,0))] opacity-60 dark:opacity-40"
                aria-hidden="true"
              />
              <span className="relative z-10">{open ? "Close" : "Menu"}</span>
            </motion.button>
          </div>
        </header>
      </div>

      {/* Mobile sheet */}
      {open && (
        <div className="mt-2 px-4 sm:px-6">
          <div className="glass p-3 lg:hidden">
            <ul className="flex flex-col gap-2">
              <NavLink href="/updates" label="Notices" />
              <NavLink href="/local" label="Living Here" />
              <NavLink href="/owners" label="Owners" />
              <NavLink href="/message-board" label="Message Board" showUnread={hasUnreadMessageBoard} />
              <NavLink href="/cleaning" label="Cleaning" />
              <NavLink href="/book" label={bookingEnabled ? "Book Facilities" : "Facilities"} />
              {bookingEnabled && user && <NavLink href="/dashboard" label="My Dashboard" />}
              {isAdmin && <NavLink href="/admin" label="Admin" />}

              {user ? (
                <>
                  {userName && (
                    <li className="px-2 py-1 text-slate-600 dark:text-slate-300">
                      Hi, {userName.split(" ")[0]}
                    </li>
                  )}
                  <li>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        handleMenuClose();
                        signOut(auth);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-black/80 text-white hover:bg-black"
                    >
                      Sign Out
                    </motion.button>
                  </li>
                </>
              ) : (
                <NavLink href="/login" label="Sign In" />
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
