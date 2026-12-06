
import { motion } from "framer-motion";

export default function MintoraLogo({ size = 80 }) {
  return (
    <motion.div
      style={{ width: size, height: size }}
      className="relative"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        fill="none"
      >
        <rect
          x="5"
          y="5"
          width="110"
          height="110"
          rx="34"
          fill="#143D32"
        />

        {/* Main flowing M */}
        <motion.path
          d="M31 80 V45 C31 33 43 29 51 39 L61 53 L72 39 C80 29 91 33 91 45 V80"
          stroke="#F8F7F2"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { duration: 1.1, ease: "easeInOut" },
            opacity: { duration: 0.4 }
          }}
        />

        {/* Accent growth stroke */}
        <motion.path
          d="M43 76 L59 63 L72 71 L87 54"
          stroke="#D7F36A"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        />

        <motion.circle
          cx="87"
          cy="54"
          r="5"
          fill="#D7F36A"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.3, type: "spring" }}
        />
      </svg>
    </motion.div>
  );
}
