
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import api from "../api/axios";
import { auth, googleProvider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.61l6.85-6.85C35.86 2.39 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.66 17.74 9.5 24 9.5z"
        transform="translate(0 4)"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 3-2.26 5.54-4.72 7.27l7.72 6C44.43 38.08 46.98 31.77 46.98 24.55z"
      />
      <path
        fill="#34A853"
        d="M10.53 28.59 2.56 34.78C6.51 42.62 14.62 48 24 48c6.47 0 11.86-2.39 15.94-6.44l-7.72-6c-2.14 1.44-4.87 2.3-8.22 2.3-6.26 0-11.57-4.16-13.46-9.77z"
        transform="translate(0 -4)"
      />
      <path
        fill="#FBBC05"
        d="M10.53 20.59c-.48-1.44-.75-2.98-.75-4.59s.27-3.15.75-4.59L2.56 5.22C.93 8.51 0 12.15 0 16s.93 7.49 2.56 10.78z"
        transform="translate(0 4)"
      />
    </svg>
  );
}

export default function AuthPage({
  mode = "login",
  onBack,
  onAuthSuccess,
}) {
  const [isLogin, setIsLogin] = useState(mode === "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve existing locally saved profile information
  const getExistingUser = () => {
    try {
      return JSON.parse(localStorage.getItem("mintora_user") || "{}");
    } catch {
      return {};
    }
  };

  // EMAIL/PASSWORD AUTHENTICATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!isLogin && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";

      const payload = isLogin
        ? { email, password }
        : { name, email, password };

      const response = await api.post(endpoint, payload);

      localStorage.setItem("mintora_token", response.data.token);

      // Preserve existing avatar for the same account
      const existingUser = getExistingUser();

      const updatedUser = {
        ...existingUser,
        id: response.data.userId,
        name: response.data.name,
        email: response.data.email,
        avatar: existingUser.email === response.data.email
          ? existingUser.avatar || existingUser.photoURL || existingUser.picture || ""
          : "",
        photoURL: existingUser.email === response.data.email
          ? existingUser.photoURL || existingUser.picture || ""
          : "",
      };

      localStorage.setItem(
        "mintora_user",
        JSON.stringify(updatedUser)
      );

      setSuccess(
        isLogin
          ? "Welcome back! Authentication successful."
          : "Your Mintora account has been created successfully."
      );

      if (onAuthSuccess) {
        onAuthSuccess({
          ...response.data,
          avatar: updatedUser.avatar,
          photoURL: updatedUser.photoURL,
        });
      }
    } catch (err) {
      const status = err.response?.status;
      const serverMessage = err.response?.data?.message;

      if (status === 409) {
        setError("This email is already registered. Try logging in.");
      } else if (status === 401) {
        setError("Invalid email or password.");
      } else if (status === 400) {
        setError(serverMessage || "Please check the information you entered.");
      } else {
        setError(
          serverMessage ||
            "Unable to connect to Mintora. Please check that the backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // SWITCH BETWEEN LOGIN AND REGISTER
  const switchMode = () => {
    setIsLogin((prev) => !prev);
    setError("");
    setSuccess("");
    setName("");
    setPassword("");
  };

  // GOOGLE AUTHENTICATION
  const handleGoogleSignIn = async () => {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Open Google authentication popup
      const result = await signInWithPopup(auth, googleProvider);

      // Obtain Firebase ID token
      const firebaseIdToken = await result.user.getIdToken();

      // Send Firebase token to Spring Boot
      const response = await api.post("/auth/google", {
        idToken: firebaseIdToken,
      });

      // Store Mintora JWT
      localStorage.setItem("mintora_token", response.data.token);

      // Retrieve previous profile data
      const existingUser = getExistingUser();

      // Google profile photo
      const googlePhoto = result.user.photoURL || "";

      // Preserve uploaded custom avatar, otherwise use Google photo
      const customAvatar =
        existingUser.email === response.data.email
          ? existingUser.avatar || ""
          : "";

      const updatedUser = {
        id: response.data.userId,
        name: response.data.name,
        email: response.data.email,
        avatar: customAvatar || googlePhoto,
        photoURL: googlePhoto,
      };

      // Store Mintora user information including avatar
      localStorage.setItem(
        "mintora_user",
        JSON.stringify(updatedUser)
      );

      setSuccess("Google authentication successful!");

      // Notify App.jsx with avatar information
      if (onAuthSuccess) {
        onAuthSuccess({
          ...response.data,
          avatar: updatedUser.avatar,
          photoURL: updatedUser.photoURL,
        });
      }
    } catch (err) {
      console.error("Google Sign-In Error:", err);

      if (err.code === "auth/popup-closed-by-user") {
        setError("Google Sign-In was cancelled.");
      } else if (err.code === "auth/popup-blocked") {
        setError("Your browser blocked the Google Sign-In popup.");
      } else if (err.code === "auth/unauthorized-domain") {
        setError(
          "This domain is not authorized for Google Sign-In in Firebase."
        );
      } else if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            "Unable to authenticate this Google account."
        );
      } else if (err.response?.status === 401) {
        setError("Google authentication token was rejected.");
      } else {
        setError(
          err.response?.data?.message ||
            "Google Sign-In failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#143D32] flex overflow-hidden">
      {/* LEFT VISUAL PANEL */}
      <div className="hidden lg:flex lg:w-[48%] relative bg-[#143D32] min-h-screen p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-[0.08]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#D7F36A,transparent_35%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,#72A58B,transparent_40%)]" />
        </div>

        <div className="absolute -right-36 -top-36 w-[550px] h-[550px] rounded-full border border-white/10" />
        <div className="absolute -right-24 -top-24 w-[450px] h-[450px] rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 w-[350px] h-[350px] rounded-full border border-white/10" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D7F36A] flex items-center justify-center">
              <span className="font-black text-[#143D32] text-xl">M</span>
            </div>
            <span className="text-white text-2xl font-bold tracking-tight">
              mintora
            </span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-xl"
        >
          <div className="text-[#D7F36A] text-sm font-semibold tracking-[0.25em] mb-6">
            CLARITY IN EVERY NUMBER
          </div>

          <h1 className="text-5xl xl:text-6xl font-bold leading-[1.12] tracking-tight text-white">
            Your money.
            <br />
            Your direction.
            <br />
            <span className="text-[#D7F36A]">Your future.</span>
          </h1>

          <p className="text-white/65 text-lg leading-relaxed mt-7 max-w-md">
            A smarter perspective on your finances. Understand where your money
            goes, make intentional decisions and build a future that feels yours.
          </p>

          <div className="mt-12 flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-9 h-9 rounded-full bg-[#D7F36A] border-2 border-[#143D32]" />
              <div className="w-9 h-9 rounded-full bg-[#72A58B] border-2 border-[#143D32]" />
              <div className="w-9 h-9 rounded-full bg-[#E8D9B5] border-2 border-[#143D32]" />
            </div>
            <span className="text-white/60 text-sm">
              Designed for intentional living
            </span>
          </div>
        </motion.div>

        <div className="relative z-10 text-white/40 text-xs tracking-widest">
          © 2026 MINTORA
        </div>
      </div>

      {/* AUTHENTICATION PANEL */}
      <div className="w-full lg:w-[52%] flex items-center justify-center p-6 sm:p-10 relative">
        <button
          onClick={onBack}
          className="absolute top-7 left-7 flex items-center gap-2 text-[#143D32]/65 hover:text-[#143D32] transition-colors text-sm"
        >
          <ArrowLeft size={18} />
          Back to home
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[440px] mt-16 lg:mt-0"
        >
          {/* MOBILE BRANDING */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-[#143D32] flex items-center justify-center">
              <span className="font-black text-[#D7F36A] text-lg">M</span>
            </div>
            <span className="font-bold text-xl">mintora</span>
          </div>

          <div className="mb-8">
            <p className="text-[#72A58B] text-xs font-bold tracking-[0.22em] mb-3">
              {isLogin ? "WELCOME BACK" : "GET STARTED"}
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {isLogin ? "Sign in to Mintora" : "Create your account"}
            </h2>

            <p className="text-[#143D32]/55 mt-3 leading-relaxed">
              {isLogin
                ? "Your financial clarity is just a step away."
                : "Begin your journey towards more intentional finances."}
            </p>
          </div>

          {/* GOOGLE BUTTON */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-13 border border-[#143D32]/15 bg-white rounded-xl flex items-center justify-center gap-3 hover:bg-[#F0F1E9] transition-all font-medium text-[#143D32] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <GoogleLogo />
            {loading ? "Please wait..." : "Continue with Google"}
          </button>

          <div className="flex items-center gap-4 my-6">
            <div className="h-px flex-1 bg-[#143D32]/10" />
            <span className="text-xs text-[#143D32]/40">
              OR CONTINUE WITH EMAIL
            </span>
            <div className="h-px flex-1 bg-[#143D32]/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Full name
                </label>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#143D32]/40"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-13 pl-12 pr-4 rounded-xl bg-white border border-[#143D32]/10 outline-none focus:border-[#72A58B] focus:ring-2 focus:ring-[#72A58B]/20 transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-2 block">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#143D32]/40"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full h-13 pl-12 pr-4 rounded-xl bg-white border border-[#143D32]/10 outline-none focus:border-[#72A58B] focus:ring-2 focus:ring-[#72A58B]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#143D32]/40"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  className="w-full h-13 pl-12 pr-12 rounded-xl bg-white border border-[#143D32]/10 outline-none focus:border-[#72A58B] focus:ring-2 focus:ring-[#72A58B]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#143D32]/45 hover:text-[#143D32]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {!isLogin && (
                <p className="text-xs text-[#143D32]/45 mt-2">
                  Password must contain at least 8 characters.
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-[#FCE8E5] border border-[#E9B8B0] px-4 py-3 text-sm text-[#9B3429]">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl bg-[#E7F2E9] border border-[#B5D5B9] px-4 py-3 text-sm text-[#28643C]">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-xl bg-[#143D32] text-white font-semibold flex items-center justify-center gap-2 hover:bg-[#1C5142] transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_8px_24px_rgba(20,61,50,0.15)]"
            >
              {loading
                ? "Please wait..."
                : isLogin
                ? "Sign in"
                : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-[#143D32]/60 mt-7">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={switchMode}
              className="font-semibold text-[#143D32] hover:text-[#72A58B] transition-colors"
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </p>

          <p className="text-center text-xs text-[#143D32]/35 mt-8 leading-relaxed">
            By continuing, you agree to use Mintora responsibly and protect the
            security of your account.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
