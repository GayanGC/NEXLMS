"use client";

import { CheckCircle2, Star } from "lucide-react";

const teachers = [
  {
    name: "Ajith Bandara",
    subject: "A/L Physics (Theory & Revision)",
    institute: "Nugegoda & Maharagama",
    quote:
      "Counterfeit paper class cards used to cost us heavily every month. Scanning student IDs at the gate with automatic parent SMS stopped hall gate fraud.",
    tag: "Physics",
  },
  {
    name: "Nirosha Peris",
    subject: "A/L Combined Mathematics",
    institute: "Matara & Galle",
    quote:
      "When thousands of students join our Sunday paper discussion online, the portal stays responsive and our recorded lessons stay protected.",
    tag: "Combined Maths",
  },
  {
    name: "Channa Wijesuriya",
    subject: "A/L Accounting & Economics",
    institute: "Nugegoda",
    quote:
      "Tracking teacher-sponsored free cards separately from institute waivers saved us hours of manual spreadsheet reconciliation at month-end.",
    tag: "Commerce",
  },
  {
    name: "Dr. Dilanthi Seneviratne",
    subject: "A/L Chemistry",
    institute: "Kandy & Kurunegala",
    quote:
      "The moving phone number watermark stopped our recorded discussions from being shared in public Telegram groups.",
    tag: "Chemistry",
  },
];

const tiers = [
  {
    name: "Free Tier",
    badge: "Starters",
    price: "0",
    unit: "forever",
    description: "For individual teachers running a small paper or revision group.",
    capacity: "Up to 100 Students",
    highlight: false,
    cta: "Start Free Tier",
    ctaStyle:
      "bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-700",
    features: [
      "USB / phone QR attendance scan",
      "100 Dialog BizSMS included / mo",
      "Moving watermark on video",
      "Single-device login lock",
      "Digital student ID pass",
      "CSV student import & export",
    ],
  },
  {
    name: "Solo Tutor",
    badge: "Popular",
    price: "4,900",
    unit: "month",
    description: "For established tuition teachers managing hall and online batches.",
    capacity: "Up to 500 Students",
    highlight: true,
    cta: "Start Solo Tutor",
    ctaStyle: "bg-[#E04818] hover:bg-[#c83e13] text-white font-medium",
    features: [
      "Everything in Free Tier, plus:",
      "1,500 Dialog BizSMS included / mo",
      "PayHere & LANKAQR fee support",
      "Free-card sponsorship ledger",
      "Tute & exam mark tracking",
      "HD encrypted video hosting",
      "Daily cashier collection summary",
    ],
  },
  {
    name: "Multi-Branch Institute",
    badge: "Institutes",
    price: "39,900",
    unit: "month",
    description: "For physical tuition institutes managing multiple teachers and counters.",
    capacity: "5,000+ Students",
    highlight: false,
    cta: "Contact Sales",
    ctaStyle:
      "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200",
    features: [
      "Everything in Solo Tutor, plus:",
      "Unlimited gate scanners & counters",
      "Multi-teacher payout splits",
      "30-day safe staff archiving",
      "Custom BizSMS sender ID",
      "Local Sri Lankan CDN routing",
      "Priority WhatsApp support",
    ],
  },
];

export default function SocialProofPricing() {
  return (
    <>
      <section
        id="reviews"
        className="py-16 sm:py-20 bg-zinc-50 dark:bg-zinc-900/40 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 mb-2">
              Teacher Feedback
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Trusted by A/L Tuition Teachers Across Sri Lanka
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              How teachers in Colombo, Kandy, Galle, and Kurunegala manage attendance and fees without paper cards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {teachers.map((t) => (
              <div
                key={t.name}
                className="surface-card rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                      {t.tag}
                    </span>
                    <div className="flex text-amber-500" aria-label="5 out of 5 stars">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mb-4">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                    {t.name}
                  </div>
                  <div className="text-xs text-[#0D5C52] dark:text-emerald-400 font-medium">
                    {t.subject}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                    {t.institute}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="py-16 sm:py-20 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 mb-2">
              Local LKR Pricing
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Predictable Plans in Sri Lankan Rupees
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              No USD card surcharges or exchange rate surprises. Start free and upgrade when your batch grows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {tiers.map((t) => (
              <div
                key={t.name}
                className={`surface-card rounded-xl p-6 flex flex-col justify-between ${
                  t.highlight ? "border-2 border-[#0D5C52] dark:border-emerald-500" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                      {t.name}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                      {t.badge}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-mono text-zinc-500">LKR</span>
                      <span className="text-3xl font-bold font-mono tabular-nums tracking-tight text-zinc-950 dark:text-white">
                        {t.price}
                      </span>
                      <span className="text-xs text-zinc-500 font-mono">/{t.unit}</span>
                    </div>
                    <div className="text-xs text-[#0D5C52] dark:text-emerald-400 font-medium font-mono tabular-nums mt-1">
                      {t.capacity}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                    {t.description}
                  </p>

                  <div className="space-y-2.5 mb-7">
                    {t.features.map((f) => (
                      <div
                        key={f}
                        className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href="#login-card"
                  className={`w-full min-h-[44px] px-4 text-sm font-medium rounded-lg transition-colors flex items-center justify-center ${t.ctaStyle}`}
                >
                  {t.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
