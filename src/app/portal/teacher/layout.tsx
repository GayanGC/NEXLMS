"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  DollarSign,
  CalendarCheck,
  UserCheck,
  ClipboardCheck,
  MoreHorizontal,
  X,
  LucideIcon,
} from "lucide-react";

interface TabItem {
  label: string;
  shortLabel: string;
  href: string;
  icon: LucideIcon;
  requiresTeacher?: boolean;
}

const navTabs: TabItem[] = [
  { label: "Overview", shortLabel: "Overview", href: "/portal/teacher", icon: LayoutDashboard },
  { label: "Tutes & Requests", shortLabel: "Tutes", href: "/portal/teacher/tutes", icon: FileText },
  { label: "Exams & Reports", shortLabel: "Exams", href: "/portal/teacher/exams", icon: ClipboardCheck },
  { label: "Appointments & Summons", shortLabel: "Summons", href: "/portal/teacher/appointments", icon: CalendarCheck },
  { label: "Finance & Profit", shortLabel: "Finance", href: "/portal/teacher/finance", icon: DollarSign, requiresTeacher: true },
  { label: "Class Assistant", shortLabel: "Assistant", href: "/portal/teacher/assistant", icon: UserCheck, requiresTeacher: true },
];

export default function TeacherPortalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string>("SOLO_TEACHER");
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    async function loadRole() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUserRole(data.user.role);
        }
      } catch {
        // Fallback default
      }
    }
    loadRole();
  }, []);

  const visibleTabs = navTabs.filter((tab) => {
    if (tab.requiresTeacher && userRole === "CLASS_ASSISTANT") {
      return false;
    }
    return true;
  });

  // Keep mobile bottom navigation to at most 5 core items.
  const hasOverflow = visibleTabs.length > 5;
  const mobilePrimaryTabs = hasOverflow ? visibleTabs.slice(0, 4) : visibleTabs;
  const mobileOverflowTabs = hasOverflow ? visibleTabs.slice(4) : [];
  const isOverflowActive = mobileOverflowTabs.some((t) => pathname.startsWith(t.href));

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="hidden md:block border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <nav className="flex flex-wrap gap-1.5" aria-label="Teacher Portal Navigation">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/portal/teacher"
                ? pathname === "/portal/teacher"
                : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`min-h-[44px] px-3.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex items-center gap-2 ${
                  isActive
                    ? "bg-[#0D5C52] text-white"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="min-w-0">{children}</div>

      {moreOpen && hasOverflow && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50 flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 rounded-t-2xl p-4 pb-safe space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                More Tools
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {mobileOverflowTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setMoreOpen(false)}
                  className={`min-h-[48px] px-4 rounded-xl border flex items-center gap-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#0D5C52] text-white border-[#0D5C52]"
                      : "bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-t border-zinc-200 dark:border-zinc-800 z-40 pb-safe"
      >
        <div className="h-16 flex items-center justify-around px-1">
          {mobilePrimaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/portal/teacher"
                ? pathname === "/portal/teacher"
                : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center flex-1 min-h-[44px] py-1 rounded-lg transition-colors ${
                  isActive
                    ? "text-[#0D5C52] dark:text-emerald-400 font-semibold"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full flex items-center justify-center transition-colors ${
                    isActive ? "bg-emerald-50 dark:bg-emerald-950/70" : "bg-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5">{tab.shortLabel}</span>
              </Link>
            );
          })}

          {hasOverflow && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex flex-col items-center justify-center flex-1 min-h-[44px] py-1 rounded-lg transition-colors ${
                isOverflowActive
                  ? "text-[#0D5C52] dark:text-emerald-400 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <div
                className={`px-3 py-1 rounded-full flex items-center justify-center transition-colors ${
                  isOverflowActive ? "bg-emerald-50 dark:bg-emerald-950/70" : "bg-transparent"
                }`}
              >
                <MoreHorizontal className="w-4 h-4" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">More</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
