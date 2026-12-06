
import { useState, useEffect } from "react";
import api from "../api/axios";
import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Palette,
  ChevronRight,
  Check,
  ArrowLeft,
  Camera,
  Upload,
  Trash2,
  Sun,
  Sparkles,
  Moon,
} from "lucide-react";

export default function SettingsPage({ user, onBack, onProfileUpdate }) {
  const [activeTab, setActiveTab] = useState("Profile");
  const [name, setName] = useState(user?.name || "");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState(user?.avatar || user?.photoURL || user?.picture || "");
  const [avatarError, setAvatarError] = useState("");
  const themeOptions = [
    { id: "mint", name: "Mint Ivory", description: "Mintora signature", colors: ["#F8F7F2", "#143D32", "#D7F36A", "#72A58B"], icon: Sun },
    { id: "sky", name: "Cloud Blue", description: "Calm & airy", colors: ["#F3F7FC", "#23466B", "#B9D9F5", "#77A9D2"], icon: Sparkles },
    { id: "sand", name: "Warm Sand", description: "Soft & grounded", colors: ["#FBF5EC", "#594332", "#E8C98B", "#C68C65"], icon: Sun },
    { id: "lilac", name: "Soft Lavender", description: "Quietly expressive", colors: ["#F7F4FC", "#493765", "#DCCCF8", "#A794D0"], icon: Moon },
  ];

  const [theme, setTheme] = useState(() => localStorage.getItem("mintora_theme") || "mint");

  const applyTheme = (themeId) => {
    const palettes = {
      mint: { page: "#F8F7F2", surface: "#FFFFFF", surfaceAlt: "#F4F5EF", primary: "#143D32", accent: "#D7F36A", secondary: "#72A58B", text: "#143D32", muted: "#143D32", border: "#143D32", soft: "#E6F2E8", sidebar: "#143D32", sidebarText: "#FFFFFF" },
      sky: { page: "#F3F7FC", surface: "#FFFFFF", surfaceAlt: "#EAF1F8", primary: "#23466B", accent: "#B9D9F5", secondary: "#77A9D2", text: "#23466B", muted: "#23466B", border: "#23466B", soft: "#DFECF8", sidebar: "#23466B", sidebarText: "#FFFFFF" },
      sand: { page: "#FBF5EC", surface: "#FFFFFF", surfaceAlt: "#F4EBDD", primary: "#594332", accent: "#E8C98B", secondary: "#C68C65", text: "#594332", muted: "#594332", border: "#594332", soft: "#F0E1C9", sidebar: "#594332", sidebarText: "#FFFFFF" },
      lilac: { page: "#F7F4FC", surface: "#FFFFFF", surfaceAlt: "#EEE8F8", primary: "#493765", accent: "#DCCCF8", secondary: "#A794D0", text: "#493765", muted: "#493765", border: "#493765", soft: "#E9DFF7", sidebar: "#493765", sidebarText: "#FFFFFF" },
    };

    const selected = palettes[themeId] || palettes.mint;
    setTheme(themeId);
    localStorage.setItem("mintora_theme", themeId);
    document.documentElement.setAttribute("data-mintora-theme", themeId);

    Object.entries(selected).forEach(([key, value]) => {
      document.documentElement.style.setProperty(`--mintora-${key}`, value);
    });
    document.body.style.backgroundColor = selected.page;
  };

  useEffect(() => { applyTheme(theme); }, []);

  useEffect(() => {
    setAvatar(user?.avatar || user?.photoURL || user?.picture || "");
  }, [user?.avatar, user?.photoURL, user?.picture]);

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarError("");
    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDimension = 512;
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const resizedAvatar = canvas.toDataURL("image/jpeg", 0.82);
        const updatedUser = { ...user, avatar: resizedAvatar };

        setAvatar(resizedAvatar);
        localStorage.setItem("mintora_user", JSON.stringify(updatedUser));
        onProfileUpdate?.(updatedUser);
      };
      image.onerror = () => setAvatarError("Unable to read this image.");
      image.src = reader.result;
    };
    reader.onerror = () => setAvatarError("Unable to load this image.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRemoveAvatar = () => {
    const updatedUser = { ...user, avatar: "" };
    setAvatar("");
    localStorage.setItem("mintora_user", JSON.stringify(updatedUser));
    onProfileUpdate?.(updatedUser);
    setAvatarError("");
  };

  const tabs = [
    { name: "Profile", icon: UserRound },
    { name: "Account", icon: Mail },
    { name: "Security", icon: ShieldCheck },
    { name: "Appearance", icon: Palette },
  ];

  const handleSaveProfile = async () => {
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters long.");
      setSaved(false);
      return;
    }

    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const response = await api.put("/auth/profile", { name: trimmedName });
      const updatedUser = {
        ...user,
        ...response.data,
        name: response.data.name,
      };

      localStorage.setItem("mintora_user", JSON.stringify(updatedUser));
      setName(updatedUser.name);
      onProfileUpdate?.(updatedUser);
      setSaved(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#143D32]">
      <div className="max-w-5xl mx-auto p-5 sm:p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white border border-[#143D32]/10 flex items-center justify-center hover:bg-[#EDF0E7] transition"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <p className="text-xs tracking-[0.18em] font-bold text-[#72A58B]">
              PERSONAL WORKSPACE
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              Settings
            </h1>
          </div>
        </div>

        {/* Profile banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#143D32] text-white rounded-3xl p-6 sm:p-8 mb-8 relative overflow-hidden"
        >
          <div className="absolute -right-16 -top-16 w-56 h-56 border border-white/10 rounded-full" />
          <div className="absolute -right-10 -top-10 w-36 h-36 border border-white/10 rounded-full" />

          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-[#D7F36A] text-[#143D32] overflow-hidden flex items-center justify-center text-3xl font-bold shrink-0">
              {avatar ? (
                <img src={avatar} alt="Profile avatar" className="w-full h-full object-cover" />
              ) : (
                name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-bold break-words">
                {name || "Mintora User"}
              </h2>
              <p className="text-white/55 mt-2 break-all">
                {user?.email || "No email available"}
              </p>

              <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full bg-white/10 text-[#D7F36A] text-xs font-medium">
                <ShieldCheck size={14} />
                Mintora account
              </div>
            </div>
          </div>
        </motion.div>

        {/* Settings layout */}
        <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-6">
          {/* Sidebar tabs */}
          <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-3 h-fit">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.name;

              return (
                <button
                  key={tab.name}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setSaved(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl mb-1 last:mb-0 transition ${
                    selected
                      ? "bg-[#143D32] text-white"
                      : "text-[#143D32]/60 hover:bg-[#F4F5EF] hover:text-[#143D32]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} />
                    <span className="text-sm font-medium">{tab.name}</span>
                  </div>

                  {selected && <ChevronRight size={16} />}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-7"
          >
            {activeTab === "Profile" && (
              <>
                <div className="mb-7">
                  <h3 className="text-xl font-bold">Personal profile</h3>
                  <p className="text-sm text-[#143D32]/45 mt-2">
                    Manage the information associated with your profile.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-[#F8F7F2] border border-[#143D32]/[0.06]">
                    <label className="text-sm font-semibold block mb-3">Profile photo</label>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="w-20 h-20 rounded-2xl bg-[#D7F36A] text-[#143D32] overflow-hidden flex items-center justify-center text-3xl font-bold">
                        {avatar ? (
                          <img src={avatar} alt="Profile avatar" className="w-full h-full object-cover" />
                        ) : (
                          name?.charAt(0)?.toUpperCase() || "U"
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#143D32] text-white text-sm font-semibold hover:bg-[#1C5142] transition">
                          <Upload size={16} /> Upload photo
                          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleAvatarUpload} />
                        </label>
                        {avatar && (
                          <button type="button" onClick={handleRemoveAvatar} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#143D32]/10 text-[#143D32]/70 text-sm font-semibold hover:bg-white transition">
                            <Trash2 size={16} /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#143D32]/45 mt-3">PNG, JPG, WEBP or GIF · Maximum 5 MB. Images are resized for your profile.</p>
                    {avatarError && <p role="alert" className="text-sm text-[#B55B4C] mt-3">{avatarError}</p>}
                    {user?.photoURL || user?.picture ? (
                      <p className="text-xs text-[#357D52] mt-2">Google profile photo detected. You can replace it with a custom photo.</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="text-sm font-medium block mb-2">
                      Full name
                    </label>

                    <input
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setSaved(false);
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-[#143D32]/10 bg-[#F8F7F2] outline-none focus:border-[#72A58B] focus:ring-2 focus:ring-[#72A58B]/20 transition"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium block mb-2">
                      Email address
                    </label>

                    <div className="w-full px-4 py-3 rounded-xl border border-[#143D32]/10 bg-[#F0F1EA] flex items-center justify-between gap-3">
                      <span className="text-sm break-all">
                        {user?.email || "No email available"}
                      </span>
                      <Mail size={18} className="text-[#143D32]/35 shrink-0" />
                    </div>

                    <p className="text-xs text-[#143D32]/40 mt-2">
                      Your registered email address.
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between gap-4 flex-wrap">
                    {saved && (
                      <div className="flex items-center gap-2 text-[#357D52] text-sm">
                        <Check size={16} />
                        Profile updated successfully.
                      </div>
                    )}

                    {error && (
                      <p className="text-sm text-[#B55B4C]" role="alert">
                        {error}
                      </p>
                    )}

                    <button
                      onClick={handleSaveProfile}
                      disabled={!name.trim() || saving}
                      className="ml-auto px-5 py-3 bg-[#143D32] text-white rounded-xl text-sm font-semibold hover:bg-[#1C5142] transition disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "Account" && (
              <>
                <div className="mb-7">
                  <h3 className="text-xl font-bold">Account information</h3>
                  <p className="text-sm text-[#143D32]/45 mt-2">
                    Details associated with your Mintora account.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#F8F7F2] border border-[#143D32]/[0.06]">
                    <p className="text-xs text-[#143D32]/45 mb-2">
                      Account name
                    </p>
                    <p className="font-medium">{user?.name || "Not available"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F7F2] border border-[#143D32]/[0.06]">
                    <p className="text-xs text-[#143D32]/45 mb-2">
                      Registered email
                    </p>
                    <p className="font-medium break-all">
                      {user?.email || "Not available"}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F7F2] border border-[#143D32]/[0.06]">
                    <p className="text-xs text-[#143D32]/45 mb-2">
                      Account type
                    </p>
                    <p className="font-medium">Email & password account</p>
                  </div>
                </div>
              </>
            )}

            {activeTab === "Security" && (
              <>
                <div className="mb-7">
                  <h3 className="text-xl font-bold">Security</h3>
                  <p className="text-sm text-[#143D32]/45 mt-2">
                    Protect your Mintora account.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8F7F2] border border-[#143D32]/[0.06]">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#DDEDE1] flex items-center justify-center text-[#357D52]">
                      <ShieldCheck size={22} />
                    </div>

                    <div>
                      <h4 className="font-semibold">Password protection</h4>
                      <p className="text-sm text-[#143D32]/50 mt-2 leading-relaxed">
                        Your password is securely stored using BCrypt hashing on
                        the backend. Password change functionality will be
                        connected to the backend next.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8F7F2] border border-[#143D32]/[0.06] mt-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E5E9E7] flex items-center justify-center text-[#465B56]">
                      <ShieldCheck size={22} />
                    </div>

                    <div>
                      <h4 className="font-semibold">Authentication</h4>
                      <p className="text-sm text-[#143D32]/50 mt-2 leading-relaxed">
                        Mintora uses JWT-based authentication to protect your
                        authenticated requests.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "Appearance" && (
              <>
                <div className="mb-7">
                  <h3 className="text-xl font-bold">Appearance</h3>
                  <p className="text-sm text-[#143D32]/45 mt-2">
                    Choose a palette that feels right. Your selection is saved on this device.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const selected = theme === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => applyTheme(option.id)}
                        className={`text-left p-4 rounded-2xl border-2 transition-all hover:-translate-y-0.5 hover:shadow-md ${selected ? "border-[#143D32] shadow-sm" : "border-[#143D32]/10 hover:border-[#143D32]/30"}`}
                        style={{ backgroundColor: option.colors[0] }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <h4 className="font-semibold" style={{ color: option.colors[1] }}>{option.name}</h4>
                            <p className="text-xs mt-1 opacity-65" style={{ color: option.colors[1] }}>{option.description}</p>
                          </div>
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: option.colors[1], color: option.colors[2] }}>
                            <Icon size={17} />
                          </div>
                          {selected && <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: option.colors[1], color: option.colors[2] }}><Check size={14}/></div>}
                        </div>
                        <div className="rounded-xl overflow-hidden border border-black/5">
                          <div className="h-16 flex">
                            <div className="flex-1" style={{ backgroundColor: option.colors[0] }} />
                            <div className="w-1/3" style={{ backgroundColor: option.colors[1] }} />
                          </div>
                          <div className="flex h-7">
                            <div className="flex-1" style={{ backgroundColor: option.colors[2] }} />
                            <div className="flex-1" style={{ backgroundColor: option.colors[3] }} />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs font-medium" style={{ color: option.colors[1] }}>{selected ? "Currently selected" : "Preview theme"}</span>
                          {selected && <span className="text-xs font-semibold" style={{ color: option.colors[1] }}>Active</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 p-4 rounded-2xl border border-[#143D32]/10 bg-[#F8F7F2]">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#DDEDE1] flex items-center justify-center text-[#143D32]"><Palette size={19}/></div>
                    <div>
                      <h4 className="font-semibold text-sm">Personalize your workspace</h4>
                      <p className="text-xs text-[#143D32]/55 leading-relaxed mt-1">Four refined light palettes are available. Theme preferences are saved locally and the active palette is exposed through theme variables for the rest of the Mintora UI to adopt.</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
