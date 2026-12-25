"use client";

import {
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Lock,
  FileCheck2,
  ArrowRight,
} from "lucide-react";

const footerNavigation = {
  Features: [
    { name: "Hall Gate QR Scan", href: "#features" },
    { name: "Watermarked Video", href: "#anti-piracy" },
    { name: "Free Card Ledger", href: "#features" },
    { name: "Staff Archiving", href: "#features" },
    { name: "Dialog BizSMS Alerts", href: "#features" },
  ],
  Teachers: [
    { name: "Solo Tutor Plan", href: "#pricing" },
    { name: "Multi-Hall Institutes", href: "#pricing" },
    { name: "Savings Calculator", href: "#portal-preview" },
    { name: "Student Digital Pass", href: "#login-card" },
    { name: "Parent Portal", href: "#login-card" },
  ],
  Compliance: [
    { name: "PDPA Privacy Notice", href: "#" },
    { name: "Terms of Service", href: "#" },
    { name: "Data Processing Policy", href: "#" },
  ],
  Support: [
    { name: "Colombo Support Desk", href: "#" },
    { name: "WhatsApp Helpdesk", href: "https://wa.me/94771234567" },
    { name: "support@nexlms.lk", href: "mailto:support@nexlms.lk" },
  ],
};

export default function Footer() {
  return (
    <footer id="contact" className="bg-zinc-950 text-zinc-400 border-t border-zinc-800">
      <div className="bg-[#0D5C52] text-white py-12 border-b border-emerald-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-emerald-200 mb-1">
                No setup fee • Ready in minutes
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                Move your tuition class to NexLMS
              </h3>
              <p className="text-sm text-emerald-100 mt-1 max-w-xl">
                Stop paper card fraud, automate parent SMS alerts, and manage fees from your phone.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <a
                href="#login-card"
                className="min-h-[44px] px-5 text-sm font-medium rounded-lg text-white bg-[#E04818] hover:bg-[#c83e13] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Register Class Free</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/94771234567?text=Hi%20NexLMS%2C%20I%20would%20like%20to%20set%20up%20my%20tuition%20class"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 text-sm font-medium rounded-lg text-white border border-emerald-300/40 hover:bg-emerald-900/40 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 text-emerald-200" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#0D5C52] text-white flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="text-base font-semibold text-white">
                Nex<span className="text-emerald-400">LMS</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              Attendance, monthly fee tracking, and protected video lessons for Sri Lankan tuition teachers.
            </p>
            <div className="space-y-1.5 text-[11px] font-mono text-zinc-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>PayHere Supported</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-bit SSL Encryption</span>
              </div>
              <div className="flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>PDPA Aligned</span>
              </div>
            </div>
          </div>

          {Object.entries(footerNavigation).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono mb-3">
                {category}
              </h4>
              <ul className="space-y-1 text-xs">
                {links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="inline-flex items-center min-h-[36px] text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div>© 2026 NexLMS (Pvt) Ltd • Colombo 03, Sri Lanka</div>
          <div className="flex items-center gap-3 text-zinc-400">
            <span>Dialog BizSMS</span>
            <span>•</span>
            <span>LANKAQR</span>
            <span>•</span>
            <span>PayHere</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
