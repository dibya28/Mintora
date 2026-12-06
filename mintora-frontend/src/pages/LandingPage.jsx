
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  ChartNoAxesCombined,
  ShieldCheck,
  Sparkles,
  Wallet,
  Target,
  Menu,
  TrendingUp,
  ChevronRight,
  CircleDollarSign,
} from "lucide-react";
import MintoraLogo from "../components/MintoraLogo";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

// ========================= NAVBAR =========================

function Navbar({ onAuth }) {
  return (
    <nav className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 md:px-12 lg:px-20">
      <div className="flex items-center gap-3">
        <MintoraLogo size={40} />
        <span className="text-[25px] font-extrabold tracking-[-1.5px] text-[#143D32]">
          mintora
        </span>
      </div>

      <div className="hidden items-center gap-10 md:flex">
        {["Features", "Insights", "About"].map((item) => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            className="text-sm font-medium text-[#647067] transition hover:text-[#143D32]"
          >
            {item}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => onAuth("login")}
          className="hidden text-sm font-semibold text-[#143D32] sm:block"
        >
          Sign in
        </button>

        <button
          onClick={() => onAuth("register")}
          className="flex items-center gap-2 rounded-full bg-[#143D32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D5243]"
        >
          Get started
          <ArrowUpRight size={16} />
        </button>
      </div>
    </nav>
  );
}

// ========================= BALANCE CARD =========================

function BalanceCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="relative z-10 w-full max-w-[480px] rounded-[28px] bg-[#143D32] p-7 text-white shadow-[0_30px_80px_rgba(20,61,50,0.18)] md:p-9"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-white/60">Total balance</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight">
            ₹2,48,560.00
          </h3>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
          <Wallet size={22} />
        </div>
      </div>

      <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D7F36A]/10 px-3 py-2">
        <TrendingUp size={14} className="text-[#D7F36A]" />
        <span className="text-xs font-semibold text-[#D7F36A]">
          +8.42% this month
        </span>
      </div>

      <div className="mt-8 h-[155px]">
        <svg viewBox="0 0 400 150" className="h-full w-full" fill="none">
          <defs>
            <linearGradient
              id="mintoraChartFill"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#D7F36A" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D7F36A" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[30, 65, 100, 135].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="400"
              y2={y}
              stroke="white"
              strokeOpacity="0.08"
            />
          ))}

          <path
            d="M0 120 C30 115 45 90 75 100 S115 80 140 95 S180 60 210 72 S260 48 290 55 S340 20 400 18 L400 150 L0 150 Z"
            fill="url(#mintoraChartFill)"
          />

          <motion.path
            d="M0 120 C30 115 45 90 75 100 S115 80 140 95 S180 60 210 72 S260 48 290 55 S340 20 400 18"
            stroke="#D7F36A"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 0.7 }}
          />

          <circle cx="400" cy="18" r="5" fill="#D7F36A" />
        </svg>
      </div>

      <div className="mt-4 flex justify-between text-xs text-white/45">
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
      </div>
    </motion.div>
  );
}

// ========================= FLOATING EXPENSE =========================

function FloatingExpenseCard() {
  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -left-8 top-12 z-20 hidden w-[220px] rounded-2xl border border-[#E6E7DF] bg-white p-5 shadow-xl shadow-[#143D32]/[0.05] lg:block"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#728078]">Monthly spending</p>
        <CircleDollarSign size={18} className="text-[#72A58B]" />
      </div>

      <h3 className="mt-3 text-xl font-bold text-[#143D32]">₹32,450</h3>

      <div className="mt-4 flex gap-1">
        {[40, 60, 45, 85, 65, 100, 55, 70].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-full bg-[#E9EEE6]"
            style={{ height: 35 }}
          >
            <div
              className="mt-auto rounded-full bg-[#72A58B]"
              style={{ height: `${h}%` }}
            />
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs font-medium text-[#72A58B]">
        You're on track this month
      </p>
    </motion.div>
  );
}

// ========================= FLOATING SAVINGS =========================

function FloatingSavingsCard() {
  return (
    <motion.div
      animate={{ y: [0, 8, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -right-6 bottom-10 z-20 hidden w-[205px] rounded-2xl border border-[#E6E7DF] bg-white p-5 shadow-xl shadow-[#143D32]/[0.05] lg:block"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D7F36A]/40">
          <Target size={18} className="text-[#143D32]" />
        </div>

        <div>
          <p className="text-xs text-[#728078]">Savings goal</p>
          <p className="text-sm font-bold text-[#143D32]">New laptop</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs">
          <span className="font-semibold text-[#143D32]">72%</span>
          <span className="text-[#728078]">₹36,000</span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E9EEE6]">
          <div className="h-full w-[72%] rounded-full bg-[#D7F36A]" />
        </div>
      </div>
    </motion.div>
  );
}

// ========================= HERO =========================

function Hero({ onAuth }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute right-[-10%] top-[-10%] h-[600px] w-[600px] rounded-full bg-[#D7F36A]/10 blur-[120px]" />
        <div className="absolute left-[-10%] bottom-[-10%] h-[500px] w-[500px] rounded-full bg-[#72A58B]/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto grid max-w-[1440px] items-center gap-16 px-6 pb-24 pt-20 md:px-12 md:pt-28 lg:grid-cols-2 lg:px-20 lg:pb-32">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: { staggerChildren: 0.15 },
            },
          }}
        >
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#DCE4D8] bg-white/70 px-4 py-2"
          >
            <Sparkles size={15} className="text-[#72A58B]" />
            <span className="text-xs font-semibold text-[#143D32]">
              Your money, made meaningful
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="max-w-[680px] text-[52px] font-extrabold leading-[1.05] tracking-[-3px] text-[#143D32] md:text-[72px] lg:text-[82px]"
          >
            Money moves.
            <br />
            <span className="relative">
              Make it
              <span className="relative z-10"> meaningful.</span>
              <span className="absolute bottom-2 left-0 right-0 h-4 -rotate-2 bg-[#D7F36A]/60 md:h-6" />
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="mt-7 max-w-[500px] text-[17px] leading-8 text-[#647067]"
          >
            Understand your spending, build better habits and
            take control of your financial future — all in one
            beautifully simple place.
          </motion.p>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <button
              onClick={() => onAuth("register")}
              className="group flex items-center gap-3 rounded-full bg-[#143D32] px-7 py-4 font-semibold text-white transition hover:bg-[#1D5243]"
            >
              Start managing money
              <ArrowRight
                size={17}
                className="transition group-hover:translate-x-1"
              />
            </button>

            <button
              onClick={() =>
                document.getElementById("features")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="flex items-center gap-2 rounded-full border border-[#DCE2D8] bg-white/70 px-7 py-4 font-semibold text-[#143D32] transition hover:bg-white"
            >
              Explore features
              <ChevronRight size={17} />
            </button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="mt-12 flex items-center gap-4"
          >
            <div className="flex -space-x-3">
              {["#143D32", "#72A58B", "#D7F36A", "#A8B7A7"].map(
                (color, i) => (
                  <div
                    key={i}
                    className="h-10 w-10 rounded-full border-[3px] border-[#F8F7F2]"
                    style={{ background: color }}
                  />
                )
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-[#143D32]">
                Built for better money habits
              </p>
              <p className="text-xs text-[#728078]">Track. Plan. Grow.</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Hero visual */}
        <div className="relative mx-auto flex min-h-[530px] w-full max-w-[620px] items-center justify-center">
          <div className="absolute h-[430px] w-[430px] rounded-full border border-[#143D32]/[0.06]" />
          <div className="absolute h-[360px] w-[360px] rounded-full border border-[#143D32]/[0.06]" />
          <div className="absolute h-[290px] w-[290px] rounded-full bg-[#D7F36A]/20 blur-3xl" />

          <FloatingExpenseCard />
          <BalanceCard />
          <FloatingSavingsCard />

          <div className="absolute right-[12%] top-[8%] h-3 w-3 rounded-full bg-[#D7F36A]" />
          <div className="absolute left-[10%] bottom-[8%] h-2 w-2 rounded-full bg-[#72A58B]" />
        </div>
      </div>
    </section>
  );
}

// ========================= FEATURES =========================

function Features() {
  const features = [
    {
      icon: Wallet,
      title: "Know where it goes",
      description:
        "Track every transaction and understand exactly where your money flows.",
      number: "01",
    },
    {
      icon: ChartNoAxesCombined,
      title: "See the bigger picture",
      description:
        "Turn everyday financial activity into meaningful visual insights.",
      number: "02",
    },
    {
      icon: Target,
      title: "Budget with intention",
      description:
        "Create realistic spending limits and build financial discipline.",
      number: "03",
    },
    {
      icon: Sparkles,
      title: "Think smarter with AI",
      description:
        "Get personalized financial insights powered by intelligent analysis.",
      number: "04",
    },
  ];

  return (
    <section id="features" className="bg-white py-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-20">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[3px] text-[#72A58B]">
              THE MINTORA EXPERIENCE
            </p>

            <h2 className="mt-5 max-w-[700px] text-4xl font-bold tracking-[-2px] text-[#143D32] md:text-6xl">
              More than tracking.
              <br />
              <span className="text-[#72A58B]">A better perspective.</span>
            </h2>
          </div>

          <p className="max-w-[400px] leading-7 text-[#728078]">
            Your finances shouldn't feel complicated. Mintora
            brings your money, your goals and your decisions
            together.
          </p>
        </div>

        <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, i) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group rounded-[28px] border border-[#E6E7DF] bg-[#F8F7F2] p-7 transition duration-300 hover:-translate-y-2 hover:border-[#D0DCCD]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#143D32] text-[#D7F36A]">
                    <Icon size={23} />
                  </div>

                  <span className="text-xs font-medium text-[#A1AAA1]">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-bold text-[#143D32]">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-7 text-[#728078]">
                  {feature.description}
                </p>

                <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-[#143D32] opacity-60 transition group-hover:opacity-100">
                  Discover
                  <ArrowUpRight size={16} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ========================= INTELLIGENCE =========================

function Intelligence() {
  return (
    <section id="insights" className="overflow-hidden py-28">
      <div className="mx-auto grid max-w-[1440px] items-center gap-16 px-6 md:px-12 lg:grid-cols-2 lg:px-20">
        <div>
          <p className="text-xs font-bold tracking-[3px] text-[#72A58B]">
            MINTORA INTELLIGENCE
          </p>

          <h2 className="mt-5 text-4xl font-bold leading-tight tracking-[-2px] text-[#143D32] md:text-6xl">
            Your finances.
            <br />
            <span className="text-[#72A58B]">With intelligence.</span>
          </h2>

          <p className="mt-7 max-w-[500px] text-lg leading-8 text-[#728078]">
            Make sense of your spending with intelligent
            insights that help you identify patterns, make
            smarter decisions and plan ahead.
          </p>

          <div className="mt-9 space-y-5">
            {[
              "Personalized financial insights",
              "Smart budget recommendations",
              "Unusual spending detection",
              "Monthly financial summaries",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D7F36A]/50">
                  <ShieldCheck size={15} className="text-[#143D32]" />
                </div>

                <p className="font-medium text-[#143D32]">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* AI preview card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="absolute -inset-10 rounded-[50%] bg-[#D7F36A]/20 blur-[100px]" />

          <div className="relative rounded-[32px] bg-[#143D32] p-8 text-white shadow-2xl md:p-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D7F36A] text-[#143D32]">
                <Sparkles size={22} />
              </div>

              <div>
                <p className="font-bold">Mintora Intelligence</p>
                <p className="text-xs text-white/50">
                  Your financial assistant
                </p>
              </div>
            </div>

            <div className="mt-10 rounded-2xl bg-white/[0.07] p-6">
              <p className="text-xs font-medium tracking-wide text-[#D7F36A]">
                MONTHLY INSIGHT
              </p>

              <p className="mt-4 text-lg leading-8">
                Your dining expenses increased this month.
                Reducing them by 10% could help you reach
                your savings goal{" "}
                <span className="text-[#D7F36A]">2 weeks earlier.</span>
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/[0.07] p-5">
                <p className="text-xs text-white/50">Savings potential</p>
                <p className="mt-2 text-2xl font-bold">₹4,200</p>
              </div>

              <div className="rounded-2xl bg-white/[0.07] p-5">
                <p className="text-xs text-white/50">Financial health</p>
                <p className="mt-2 text-2xl font-bold text-[#D7F36A]">
                  Improving
                </p>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
              <p className="text-xs text-white/40">
                Intelligence powered by AI
              </p>

              <ArrowUpRight size={18} className="text-[#D7F36A]" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ========================= CTA =========================

function CTA({ onAuth }) {
  return (
    <section id="about" className="px-6 pb-24 md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[36px] bg-[#D7F36A] px-8 py-20 text-center md:px-16">
        <p className="text-xs font-bold tracking-[3px] text-[#143D32]/60">
          YOUR FINANCIAL JOURNEY STARTS HERE
        </p>

        <h2 className="mx-auto mt-6 max-w-[800px] text-4xl font-extrabold tracking-[-2px] text-[#143D32] md:text-7xl">
          Make every rupee count.
        </h2>

        <p className="mx-auto mt-6 max-w-[500px] leading-7 text-[#143D32]/70">
          Take the first step towards a clearer, smarter and
          more intentional financial future.
        </p>

        <button
          onClick={() => onAuth("register")}
          className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#143D32] px-8 py-4 font-semibold text-white transition hover:bg-[#1D5243]"
        >
          Get started with Mintora
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}

// ========================= FOOTER =========================

function Footer() {
  return (
    <footer className="border-t border-[#E6E7DF] bg-[#F8F7F2]">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 py-10 md:flex-row md:items-center md:px-12 lg:px-20">
        <div className="flex items-center gap-3">
          <MintoraLogo size={36} />

          <div>
            <p className="text-xl font-extrabold tracking-[-1px] text-[#143D32]">
              mintora
            </p>

            <p className="text-xs text-[#728078]">
              Clarity in every number.
            </p>
          </div>
        </div>

        <p className="text-sm text-[#728078]">
          © 2026 Mintora. Built for better financial habits.
        </p>
      </div>
    </footer>
  );
}

// ========================= MAIN LANDING PAGE =========================

export default function LandingPage({ onAuth }) {
  return (
    <div className="min-h-screen bg-[#F8F7F2]">
      <Navbar onAuth={onAuth} />
      <Hero onAuth={onAuth} />
      <Features />
      <Intelligence />
      <CTA onAuth={onAuth} />
      <Footer />
    </div>
  );
}
