
import { motion } from "framer-motion";
import MintoraLogo from "./MintoraLogo";

export default function SplashScreen() {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#F8F7F2]"
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.8 }}
    >
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#143D32 1px, transparent 1px), linear-gradient(90deg, #143D32 1px, transparent 1px)",
            backgroundSize: "65px 65px",
          }}
        />

        {/* Large ambient green glow */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.5, 0.7, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[35%] -right-[20%] h-[75vw] w-[75vw] rounded-full bg-[#DCE8D8] blur-[120px]"
        />

        <motion.div
          animate={{
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-[40%] -left-[20%] h-[70vw] w-[70vw] rounded-full bg-[#D7F36A]/20 blur-[120px]"
        />

        {/* Abstract dark shape */}
        <div className="absolute -right-[10%] top-[10%] h-[450px] w-[450px] rounded-full bg-[#143D32]/[0.035] blur-3xl" />

        {/* Decorative circles */}
        <div className="absolute -left-[15%] -top-[25%] h-[650px] w-[650px] rounded-full border border-[#143D32]/[0.07]" />

        <div className="absolute -left-[12%] -top-[22%] h-[520px] w-[520px] rounded-full border border-[#143D32]/[0.05]" />

        <div className="absolute -right-[15%] -bottom-[30%] h-[750px] w-[750px] rounded-full border border-[#143D32]/[0.07]" />

        {/* Financial graph background */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <motion.path
            d="M-50 650 C150 580 220 690 380 580 S650 510 790 430 S1100 480 1250 270 S1450 230 1500 170"
            stroke="#72A58B"
            strokeWidth="2"
            strokeOpacity="0.15"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3 }}
          />

          <motion.path
            d="M-50 730 C200 650 300 720 500 620 S800 680 950 500 S1200 440 1500 350"
            stroke="#143D32"
            strokeWidth="1.5"
            strokeOpacity="0.08"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3.5, delay: 0.3 }}
          />

          <path
            d="M0 780 C220 700 340 760 540 690 S900 580 1100 500 S1300 420 1440 380"
            stroke="#D7F36A"
            strokeWidth="3"
            strokeOpacity="0.13"
          />
        </svg>

        {/* Floating decorative data points */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute left-[12%] top-[22%] flex items-center gap-3 rounded-2xl border border-white/70 bg-white/50 px-5 py-4 backdrop-blur-xl"
        >
          <div className="h-2 w-2 rounded-full bg-[#72A58B]" />
          <div>
            <p className="text-[9px] tracking-widest text-[#728078]">
              FINANCIAL GROWTH
            </p>
            <p className="mt-1 text-sm font-semibold text-[#143D32]">
              +12.8%
            </p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute right-[13%] bottom-[22%] rounded-2xl border border-white/70 bg-white/40 px-5 py-4 backdrop-blur-xl"
        >
          <p className="text-[9px] tracking-widest text-[#728078]">
            SMART FINANCE
          </p>

          <div className="mt-2 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#D7F36A]" />
            <p className="text-sm font-semibold text-[#143D32]">
              Better decisions
            </p>
          </div>
        </motion.div>

        {/* Accent dots */}
        <div className="absolute left-[28%] bottom-[16%] h-2 w-2 rounded-full bg-[#D7F36A]" />

        <div className="absolute right-[28%] top-[17%] h-1.5 w-1.5 rounded-full bg-[#72A58B]" />

        <div className="absolute left-[70%] top-[30%] h-1 w-1 rounded-full bg-[#143D32]/30" />
      </div>

      {/* Main branding */}
      <div className="relative z-10 flex flex-col items-center">

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 1,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <MintoraLogo size={112} />
        </motion.div>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-8 text-[54px] font-extrabold tracking-[-3px] text-[#143D32]"
        >
          mintora
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-3 text-[12px] tracking-[4px] text-[#728078]"
        >
          CLARITY IN EVERY NUMBER
        </motion.p>

        {/* Loader */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 w-[220px]"
        >
          <p className="mb-3 text-[10px] uppercase tracking-[2px] text-[#728078]">
            Preparing your experience
          </p>

          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#E5E8DF]">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: 1.8,
                delay: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full rounded-full bg-[#143D32]"
            />
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
        className="absolute bottom-10 flex items-center gap-3"
      >
        <div className="h-[1px] w-8 bg-[#143D32]/20" />

        <p className="text-[10px] tracking-[3px] text-[#728078]">
          A NEW PERSPECTIVE ON MONEY
        </p>

        <div className="h-[1px] w-8 bg-[#143D32]/20" />
      </motion.div>
    </motion.div>
  );
}
