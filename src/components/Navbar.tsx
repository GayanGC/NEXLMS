"use client";

import { useState, useEffect } from "react";
import { GraduationCap, Sun, Moon, Menu, X, Users } from "lucide-react";
import { useTheme } from "./ThemeProvider";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Anti-Piracy", href: "#anti-piracy" },
  { label: "Savings", href: "#portal-preview" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleTabClick = (targetTab: "login" | "register" | "parent") => {
    if (typeof window === "undefined") return;
    const el = document.getElementById("login-card");
    if (el) {
      window.dispatchEvent(new CustomEvent("nexlms-switch-tab", { detail: targetTab }));
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = targetTab === "parent" ? "/#parent-portal" : "/#login-card";
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-150 ${
        scrolled
          ? "bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#" className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0D5C52] text-white">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
              Nex<span className="text-[#0D5C52] dark:text-emerald-400">LMS</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="min-h-[44px] px-3.5 flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={toggleTheme}
              type="button"
              aria-label="Toggle theme"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleTabClick("parent")}
              className="min-h-[44px] px-3 text-sm font-medium text-[#0D5C52] hover:text-[#09433c] dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Parent Portal</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabClick("login")}
              className="min-h-[44px] px-3 text-sm font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => handleTabClick("register")}
              className="min-h-[44px] px-4 text-sm font-medium rounded-lg text-white bg-[#E04818] hover:bg-[#c83e13] transition-colors flex items-center justify-center"
            >
              Register Class
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              type="button"
              aria-label="Toggle theme"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              type="button"
              aria-label="Toggle menu"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleTabClick("parent");
              }}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 text-sm font-medium text-[#0D5C52] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30"
            >
              <Users className="w-4 h-4" />
              <span>Parent Portal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleTabClick("login");
              }}
              className="w-full min-h-[44px] flex items-center justify-center px-3 text-sm font-medium text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-900"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleTabClick("register");
              }}
              className="w-full min-h-[44px] flex items-center justify-center px-3 text-sm font-medium text-white bg-[#E04818] hover:bg-[#c83e13] rounded-lg transition-colors"
            >
              Register Class
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
