
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SettingsPage from "./SettingsPage";
import BudgetPage from "./BudgetPage";
import AnalyticsPage from "./AnalyticsPage";
import RecurringTransactionsPage from "./RecurringTransactionsPage";
import SavingsGoalsPage from "./SavingsGoalsPage";
import FinancialInsightsPage from "./FinancialInsightsPage";
import SmartBudgetPlannerPage from "./SmartBudgetPlannerPage";
import MonthlyReportPage from "./MonthlyReportPage";
import { getMonthlyFinancialReport } from "../api/monthlyReportApi";
import { getBudgetsByMonth } from "../api/budgetApi";
import TransactionModal from "../components/TransactionModal";
import { getNotifications, getUnreadCount, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } from "../api/notificationApi";
import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
} from "../api/transactionApi";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Target,
  PiggyBank,
  Repeat,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  ChevronDown,
  Sparkles,
  ShoppingBag,
  Coffee,
  CarFront,
  House,
  Menu,
  X,
  LogOut,
  Pencil,
  Trash2,
  Check,
  CheckCheck,
  FileText,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Transactions", icon: ArrowLeftRight },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Budgets", icon: Wallet },
  { label: "Recurring", icon: Repeat },
  { label: "Goals", icon: Target },
  { label: "AI Insights", icon: Sparkles },
  { label: "Smart Budget Planner", icon: PiggyBank },
  { label: "Monthly Report", icon: FileText },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function Sidebar({
  activeItem,
  setActiveItem,
  user,
  onLogout,
  mobileOpen,
  setMobileOpen,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#143D32]/30 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#143D32] text-white flex flex-col p-6 overflow-y-auto transition-transform duration-300 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D7F36A] rounded-xl flex items-center justify-center">
              <span className="text-[#143D32] text-xl font-black">M</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">
              mintora
            </span>
          </div>

          <button
            className="lg:hidden text-white/70"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-white/35 text-[10px] font-bold tracking-[0.2em] uppercase mb-4">
            Workspace
          </p>

          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setActiveItem(item.label);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                    active
                      ? "bg-[#D7F36A] text-[#143D32] font-semibold"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <p className="text-white/35 text-[10px] font-bold tracking-[0.2em] uppercase mb-4">
            Preferences
          </p>

          <button
            onClick={() => {
              setActiveItem("Settings");
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
              activeItem === "Settings"
                ? "bg-[#D7F36A] text-[#143D32] font-semibold"
                : "text-white/65 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Settings size={19} />
            Settings
          </button>
        </div>

        <div className="mt-auto">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-[#D7F36A]" />
              <span className="text-sm font-semibold">Mintora AI</span>
            </div>

            <p className="text-white/50 text-xs leading-relaxed">
              Your financial decisions, backed by intelligence.
            </p>

            <button onClick={() => { setActiveItem("AI Insights"); setMobileOpen(false); }} className="text-[#D7F36A] text-xs font-semibold mt-4 flex items-center gap-2">
              Explore intelligence <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="border-t border-white/10 pt-5">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActiveItem("Settings");
                  setMobileOpen(false);
                }}
                title="Open profile settings"
                className="flex flex-1 min-w-0 items-center gap-3 text-left rounded-xl hover:bg-white/5 p-2 -ml-2 transition"
              >
                <div className="w-10 h-10 shrink-0 rounded-full overflow-hidden bg-[#D7F36A] text-[#143D32] flex items-center justify-center font-bold">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {user?.name || "Mintora User"}
                  </p>
                  <p className="text-white/40 text-xs truncate">
                    {user?.email || "user@email.com"}
                  </p>
                </div>
              </button>

              <button
                onClick={onLogout}
                title="Logout"
                className="shrink-0 text-white/50 hover:text-[#D7F36A] transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function StatCard({
  title,
  amount,
  change,
  icon: Icon,
  positive,
  description,
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <p className="text-[#143D32]/55 text-sm">{title}</p>

        <div className="w-10 h-10 rounded-xl bg-[#F4F5EF] flex items-center justify-center text-[#143D32]">
          <Icon size={19} />
        </div>
      </div>

      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#143D32]">
        {amount}
      </h3>

      <div className="flex items-center gap-2 mt-3">
        <span
          className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
            positive
              ? "bg-[#E6F2E8] text-[#357D52]"
              : "bg-[#F5E8E5] text-[#B55B4C]"
          }`}
        >
          {positive ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {change}
        </span>

        <span className="text-xs text-[#143D32]/40">
          {description}
        </span>
      </div>
    </motion.div>
  );
}

function formatTransactionDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTransactionAmount(amount, type) {
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
  return type === "INCOME" ? `+${formatted}` : `-${formatted}`;
}

function getTransactionVisual(type, category) {
  if (type === "INCOME") return { icon: ArrowUpRight, color: "#DDEDE1", iconColor: "#357D52" };
  const normalized = (category || "").toLowerCase();
  if (normalized.includes("food")) return { icon: Coffee, color: "#E8E1D6", iconColor: "#8C6749" };
  if (normalized.includes("transport")) return { icon: CarFront, color: "#E5E9E7", iconColor: "#465B56" };
  if (normalized.includes("housing")) return { icon: House, color: "#E3E5F1", iconColor: "#636A9B" };
  if (normalized.includes("shop")) return { icon: ShoppingBag, color: "#E8E4D9", iconColor: "#8B7051" };
  return { icon: ArrowDownRight, color: "#E8E4D9", iconColor: "#8B7051" };
}

function DashboardPage({ user, onLogout, onProfileUpdate }) {
  const [activeItem, setActiveItem] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState("Year");
  const [realTransactions, setRealTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");
  const [dashboardBudgets, setDashboardBudgets] = useState([]);
  const [budgetsLoading, setBudgetsLoading] = useState(true);
  const [budgetsError, setBudgetsError] = useState("");
  const [dashboardMonthlyReport, setDashboardMonthlyReport] = useState(null);
  const [monthlyReportLoading, setMonthlyReportLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");

  const loadUnreadCount = async () => {
    try {
      const count = await getUnreadCount();
      setUnreadCount(Number(count) || 0);
    } catch (error) {
      console.error("Failed to fetch unread notification count:", error);
    }
  };

  const loadNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationsError("");
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
      await loadUnreadCount();
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotificationsError("Unable to load notifications.");
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    loadUnreadCount();
  }, []);

  const handleNotificationBell = async () => {
    const nextOpen = !notificationPanelOpen;
    setNotificationPanelOpen(nextOpen);
    if (nextOpen) await loadNotifications();
  };

  const handleMarkNotificationRead = async (notification) => {
    if (notification.read) return;
    try {
      const updated = await markNotificationAsRead(notification.id);
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item));
      await loadUnreadCount();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((current) => current.filter((item) => item.id !== id));
      await loadUnreadCount();
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const loadTransactions = async () => {
    try {
      setTransactionsError("");
      const data = await getTransactions();
      setRealTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      setTransactionsError("Unable to load transactions. Please try again.");
    } finally {
      setTransactionsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadDashboardBudgets = async () => {
    try {
      setBudgetsError("");
      const today = new Date();
      const data = await getBudgetsByMonth(today.getFullYear(), today.getMonth() + 1);
      setDashboardBudgets(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch dashboard budgets:", error);
      setBudgetsError("Unable to load budgets.");
    } finally {
      setBudgetsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardBudgets();
  }, []);

  useEffect(() => {
    const loadMonthlyReportSnapshot = async () => {
      try {
        const report = await getMonthlyFinancialReport();
        setDashboardMonthlyReport(report);
      } catch (error) {
        console.error("Failed to load dashboard monthly report:", error);
      } finally {
        setMonthlyReportLoading(false);
      }
    };
    loadMonthlyReportSnapshot();
  }, []);

  // Transaction modal state
  const [isTransactionModalOpen, setIsTransactionModalOpen] =
    useState(false);

  const [isTransactionSubmitting, setIsTransactionSubmitting] =
    useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionSearch, setTransactionSearch] = useState("");
  const [transactionTypeFilter, setTransactionTypeFilter] = useState("ALL");
  const [transactionCategoryFilter, setTransactionCategoryFilter] = useState("ALL");
  const [transactionSort, setTransactionSort] = useState("newest");

  // Add or update a transaction
  const handleAddTransaction = async (transactionData) => {
    try {
      setIsTransactionSubmitting(true);

      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, transactionData);
      } else {
        await createTransaction(transactionData);
      }

      await loadTransactions();
      setIsTransactionModalOpen(false);
      setEditingTransaction(null);

      alert(
        editingTransaction
          ? "Transaction updated successfully!"
          : "Transaction added successfully!"
      );
    } catch (error) {
      console.error("Failed to save transaction:", error);
      throw error;
    } finally {
      setIsTransactionSubmitting(false);
    }
  };

  // Delete a transaction
  const handleDeleteTransaction = async (transaction) => {
    const confirmed = window.confirm(
      `Delete "${transaction.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await deleteTransaction(transaction.id);
      await loadTransactions();
      alert("Transaction deleted successfully!");
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      alert(
        error.response?.data?.message ||
          "Failed to delete transaction. Please try again."
      );
    }
  };

  // Calculate financial totals from real transaction data
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTransactions = realTransactions.filter((transaction) => {
    if (!transaction.date) return false;
    const transactionDate = new Date(`${transaction.date}T00:00:00`);
    return transactionDate.getMonth() === currentMonth &&
      transactionDate.getFullYear() === currentYear;
  });

  const totalIncome = realTransactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "INCOME")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const totalExpenses = realTransactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "EXPENSE")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const monthlyIncome = monthlyTransactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "INCOME")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const monthlyExpenses = monthlyTransactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "EXPENSE")
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const netBalance = totalIncome - totalExpenses;

  // Build chart points from actual transactions (running net balance).
  const chartData = (() => {
    const year = now.getFullYear();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const validTransactions = realTransactions
      .filter((transaction) => transaction.date)
      .map((transaction) => ({
        ...transaction,
        parsedDate: new Date(`${transaction.date}T00:00:00`),
        amount: Number(transaction.amount || 0),
      }))
      .filter((transaction) => !Number.isNaN(transaction.parsedDate.getTime()))
      .sort((a, b) => a.parsedDate - b.parsedDate);

    if (chartPeriod === "Year") {
      return monthNames.map((month, monthIndex) => {
        const monthEnd = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
        const balance = validTransactions
          .filter((transaction) => transaction.parsedDate <= monthEnd)
          .reduce((sum, transaction) => {
            const type = String(transaction.type).toUpperCase();
            return sum + (type === "INCOME" ? transaction.amount : type === "EXPENSE" ? -transaction.amount : 0);
          }, 0);
        return { month, value: balance };
      });
    }

    const daysInMonth = new Date(year, currentMonth + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, dayIndex) => {
      const day = dayIndex + 1;
      const dayEnd = new Date(year, currentMonth, day, 23, 59, 59, 999);
      const balance = validTransactions
        .filter((transaction) => transaction.parsedDate <= dayEnd)
        .reduce((sum, transaction) => {
          const type = String(transaction.type).toUpperCase();
          return sum + (type === "INCOME" ? transaction.amount : type === "EXPENSE" ? -transaction.amount : 0);
        }, 0);
      return { month: String(day), value: balance };
    });
  })();

  if (activeItem === "Settings") {
    return (
      <SettingsPage
        user={user}
        onBack={() => setActiveItem("Overview")}
        onProfileUpdate={onProfileUpdate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#143D32] flex">
      <Sidebar
        activeItem={activeItem}
        setActiveItem={setActiveItem}
        user={user}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-[#F8F7F2]/90 backdrop-blur-md border-b border-[#143D32]/[0.06]">
          <div className="flex items-center justify-between px-5 sm:px-8 py-5">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-white"
              >
                <Menu size={20} />
              </button>

              <div>
                <p className="text-xs text-[#143D32]/40 mb-1">
                  Financial workspace
                </p>
                <h1 className="text-xl sm:text-2xl font-bold">
                  {activeItem}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <div className="hidden md:flex items-center bg-white border border-[#143D32]/10 rounded-xl px-3 py-2.5 w-56">
                <Search size={17} className="text-[#143D32]/35" />

                <input
                  placeholder="Search anything..."
                  className="bg-transparent outline-none border-none ml-2 w-full text-sm placeholder:text-[#143D32]/35"
                />
              </div>

              <div className="relative">
                <button
                  onClick={handleNotificationBell}
                  title="Notifications"
                  className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-[#143D32]/10 hover:bg-[#EDF0E7]"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B55B4C] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#F8F7F2]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {notificationPanelOpen && (
                  <div className="absolute right-0 top-12 z-50 w-[min(380px,calc(100vw-2rem))] bg-white rounded-2xl border border-[#143D32]/10 shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-4 border-b border-[#143D32]/[0.06]">
                      <div>
                        <h3 className="font-bold">Notifications</h3>
                        <p className="text-xs text-[#143D32]/45 mt-1">{unreadCount} unread</p>
                      </div>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllNotificationsRead} className="text-xs font-semibold text-[#357D52] hover:underline flex items-center gap-1">
                          <CheckCheck size={14}/> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[420px] overflow-y-auto">
                      {notificationsLoading ? (
                        <p className="py-10 text-center text-sm text-[#143D32]/45">Loading notifications...</p>
                      ) : notificationsError ? (
                        <div className="py-8 px-4 text-center"><p className="text-sm text-[#B55B4C]">{notificationsError}</p><button onClick={loadNotifications} className="mt-2 text-xs font-semibold underline">Retry</button></div>
                      ) : notifications.length === 0 ? (
                        <div className="py-10 px-4 text-center"><Bell size={26} className="mx-auto text-[#143D32]/20 mb-2"/><p className="font-semibold text-sm">You're all caught up</p><p className="text-xs text-[#143D32]/45 mt-1">No notifications yet.</p></div>
                      ) : notifications.map((notification) => (
                        <div key={notification.id} className={`px-4 py-4 border-b border-[#143D32]/[0.05] last:border-0 ${notification.read ? "" : "bg-[#F4F7EF]"}`}>
                          <div className="flex gap-3">
                            <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${notification.read ? "bg-transparent" : "bg-[#72A58B]"}`}/>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-sm">{notification.title}</p>
                              <p className="text-xs text-[#143D32]/60 mt-1 leading-relaxed break-words">{notification.message}</p>
                              <p className="text-[10px] uppercase tracking-wide text-[#143D32]/35 mt-2">{notification.type || "INFO"}{notification.createdAt ? ` · ${new Date(notification.createdAt).toLocaleString("en-IN")}` : ""}</p>
                              <div className="flex items-center gap-3 mt-2">
                                {!notification.read && <button onClick={() => handleMarkNotificationRead(notification)} className="text-xs font-semibold text-[#357D52] flex items-center gap-1 hover:underline"><Check size={13}/> Mark read</button>}
                                <button onClick={() => handleDeleteNotification(notification.id)} className="text-xs font-semibold text-[#B55B4C] flex items-center gap-1 hover:underline"><Trash2 size={13}/> Delete</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-[#D7F36A] flex items-center justify-center font-bold">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>

                <ChevronDown
                  size={16}
                  className="text-[#143D32]/40"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-5 sm:p-8 max-w-[1600px] mx-auto">
          {activeItem === "Monthly Report" ? (
            <MonthlyReportPage />
          ) : activeItem === "AI Insights" ? (
            <FinancialInsightsPage />
          ) : activeItem === "Smart Budget Planner" ? (
            <SmartBudgetPlannerPage />
          ) : activeItem === "Analytics" ? (
            <AnalyticsPage />
          ) : activeItem === "Budgets" ? (
            <BudgetPage />
          ) : activeItem === "Recurring" ? (
            <RecurringTransactionsPage />
          ) : activeItem === "Goals" ? (
            <SavingsGoalsPage />
          ) : activeItem === "Transactions" ? (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                <div>
                  <p className="text-[#143D32]/50 text-sm mb-2">Your financial activity</p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">All transactions</h2>
                  <p className="text-[#143D32]/50 mt-2">Search, filter, and manage every money movement.</p>
                </div>
                <button onClick={() => { setEditingTransaction(null); setIsTransactionModalOpen(true); }} className="flex items-center justify-center gap-2 px-5 py-3 bg-[#143D32] text-white rounded-xl font-medium hover:bg-[#1C5142] transition shadow-sm">
                  <Plus size={18}/> Add transaction
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5"><p className="text-sm text-[#143D32]/50 mb-2">Transactions</p><p className="text-2xl font-bold">{realTransactions.length}</p></div>
                <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5"><p className="text-sm text-[#143D32]/50 mb-2">Total income</p><p className="text-2xl font-bold text-[#357D52]">{formatCurrency(totalIncome)}</p></div>
                <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5"><p className="text-sm text-[#143D32]/50 mb-2">Total expenses</p><p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p></div>
              </div>

              <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-7">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
                  <div className="flex items-center gap-2 bg-[#F4F5EF] rounded-xl px-3 py-3"><Search size={17} className="text-[#143D32]/40"/><input value={transactionSearch} onChange={(e) => setTransactionSearch(e.target.value)} placeholder="Search transactions..." className="bg-transparent outline-none w-full text-sm"/></div>
                  <select value={transactionTypeFilter} onChange={(e) => setTransactionTypeFilter(e.target.value)} className="bg-[#F4F5EF] rounded-xl px-3 py-3 text-sm outline-none"><option value="ALL">All types</option><option value="INCOME">Income</option><option value="EXPENSE">Expense</option></select>
                  <select value={transactionCategoryFilter} onChange={(e) => setTransactionCategoryFilter(e.target.value)} className="bg-[#F4F5EF] rounded-xl px-3 py-3 text-sm outline-none"><option value="ALL">All categories</option>{Array.from(new Set(realTransactions.map(t => t.category).filter(Boolean))).sort().map(category => <option key={category} value={category}>{category}</option>)}</select>
                  <select value={transactionSort} onChange={(e) => setTransactionSort(e.target.value)} className="bg-[#F4F5EF] rounded-xl px-3 py-3 text-sm outline-none"><option value="newest">Date: newest first</option><option value="oldest">Date: oldest first</option><option value="highest">Amount: highest first</option><option value="lowest">Amount: lowest first</option></select>
                </div>

                {transactionsLoading ? <div className="py-12 text-center text-sm text-[#143D32]/45">Loading transactions...</div> : transactionsError ? <div className="py-8 text-center"><p className="text-sm text-[#B55B4C]">{transactionsError}</p><button onClick={loadTransactions} className="mt-3 text-sm font-semibold underline">Retry</button></div> : (() => {
                  const filteredTransactions = realTransactions.filter(t => {
                    const query = transactionSearch.trim().toLowerCase();
                    const matchesSearch = !query || [t.title, t.category, t.description].some(v => String(v || "").toLowerCase().includes(query));
                    const type = String(t.type || "EXPENSE").toUpperCase();
                    const matchesType = transactionTypeFilter === "ALL" || type === transactionTypeFilter;
                    const matchesCategory = transactionCategoryFilter === "ALL" || t.category === transactionCategoryFilter;
                    return matchesSearch && matchesType && matchesCategory;
                  }).sort((a,b) => {
                    if (transactionSort === "highest") return Number(b.amount || 0) - Number(a.amount || 0);
                    if (transactionSort === "lowest") return Number(a.amount || 0) - Number(b.amount || 0);
                    const dateA = new Date(`${a.date || "1970-01-01"}T00:00:00`).getTime();
                    const dateB = new Date(`${b.date || "1970-01-01"}T00:00:00`).getTime();
                    return transactionSort === "oldest" ? dateA - dateB : dateB - dateA;
                  });
                  return filteredTransactions.length === 0 ? <div className="py-12 text-center"><Wallet size={32} className="mx-auto text-[#143D32]/25 mb-3"/><p className="font-semibold">No matching transactions</p><p className="text-sm text-[#143D32]/45 mt-1">Try changing your search or filters.</p></div> : (
                    <div className="space-y-1">
                      {filteredTransactions.map((transaction, index) => {
                        const type = String(transaction.type || "EXPENSE").toUpperCase(); const visual = getTransactionVisual(type, transaction.category); const Icon = visual.icon;
                        return <motion.div key={transaction.id ?? `${transaction.title}-${index}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-[#143D32]/[0.06] last:border-none">
                          <div className="flex items-center gap-3 min-w-0"><div className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center" style={{backgroundColor:visual.color,color:visual.iconColor}}><Icon size={19}/></div><div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-sm truncate">{transaction.title}</p>{transaction.recurring === true && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F2E8] text-[#357D52] text-[10px] font-semibold"><Repeat size={11}/> Recurring</span>}</div><p className="text-xs text-[#143D32]/40 mt-1">{transaction.category || "Uncategorized"} · {formatTransactionDate(transaction.date)}</p>{transaction.description && <p className="text-xs text-[#143D32]/40 mt-1 truncate">{transaction.description}</p>}</div></div>
                          <div className="flex items-center justify-between sm:justify-end gap-3"><p className={`font-semibold ${type === "INCOME" ? "text-[#357D52]" : "text-[#143D32]"}`}>{formatTransactionAmount(transaction.amount,type)}</p><div className="flex items-center gap-1"><button type="button" title="Edit transaction" onClick={() => {setEditingTransaction(transaction);setIsTransactionModalOpen(true);}} className="p-2 rounded-lg text-[#143D32]/45 hover:text-[#143D32] hover:bg-[#F4F5EF] transition"><Pencil size={15}/></button><button type="button" title="Delete transaction" onClick={() => handleDeleteTransaction(transaction)} className="p-2 rounded-lg text-[#143D32]/35 hover:text-[#B55B4C] hover:bg-[#F5E8E5] transition"><Trash2 size={15}/></button></div></div>
                        </motion.div>;
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <>
          {/* Welcome */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <p className="text-[#143D32]/50 text-sm mb-2">
                Tuesday, November 26, 2026
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Good evening, {user?.name?.split(" ")[0] || "there"}.
              </h2>

              <p className="text-[#143D32]/50 mt-2">
                Here's how your money is looking today.
              </p>
            </div>

            <button
              onClick={() => setIsTransactionModalOpen(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-[#143D32] text-white rounded-xl font-medium hover:bg-[#1C5142] transition shadow-sm"
            >
              <Plus size={18} />
              Add transaction
            </button>
          </div>

          {/* Monthly Financial Report snapshot */}
          <div className="bg-[#143D32] text-white rounded-2xl p-5 sm:p-6 mb-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-[#D7F36A] text-xs font-semibold tracking-wider uppercase">Monthly Financial Summary</p>
                <h3 className="text-xl font-bold mt-1">Your month at a glance</h3>
                <p className="text-white/60 text-sm mt-1">A snapshot of your current month's financial activity.</p>
              </div>
              <button type="button" onClick={() => setActiveItem("Monthly Report")} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D7F36A] text-[#143D32] font-semibold text-sm hover:bg-[#e2fa86] transition">
                View full report <FileText size={16}/>
              </button>
            </div>
            {monthlyReportLoading ? (
              <div className="py-5 text-white/60 text-sm">Loading monthly summary...</div>
            ) : (() => {
              const overview = dashboardMonthlyReport?.overview || {};
              const income = Number(overview.totalIncome ?? overview.income ?? 0);
              const expenses = Number(overview.totalExpenses ?? overview.totalExpense ?? overview.expenses ?? 0);
              const savings = Number(overview.netSavings ?? overview.savings ?? (income - expenses));
              const rate = Number(overview.savingsRate ?? overview.savingsPercentage ?? (income ? savings / income * 100 : 0));
              const items = [{label:"Income",value:income},{label:"Expenses",value:expenses},{label:"Net Savings",value:savings},{label:"Savings Rate",value:rate,percent:true}];
              return <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {items.map((item) => <div key={item.label} className="rounded-xl bg-white/[0.08] border border-white/[0.08] p-4">
                  <p className="text-white/60 text-sm">{item.label}</p>
                  <p className={`text-xl sm:text-2xl font-bold mt-2 ${item.label === "Net Savings" ? "text-[#D7F36A]" : "text-white"}`}>{item.percent ? `${item.value.toFixed(1)}%` : formatCurrency(item.value)}</p>
                </div>)}
              </div>;
            })()}
          </div>

          {/* Stat cards - calculated from real transactions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
            <StatCard
              title="Net balance"
              amount={formatCurrency(netBalance)}
              change={`${realTransactions.length} transaction${realTransactions.length === 1 ? "" : "s"}`}
              positive={netBalance >= 0}
              description="overall net"
              icon={Wallet}
            />

            <StatCard
              title="Income this month"
              amount={formatCurrency(monthlyIncome)}
              change="This month"
              positive={true}
              description="recorded income"
              icon={ArrowUpRight}
            />

            <StatCard
              title="Expenses this month"
              amount={formatCurrency(monthlyExpenses)}
              change="This month"
              positive={monthlyExpenses <= monthlyIncome}
              description="recorded expenses"
              icon={ArrowDownRight}
            />
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            {/* Balance chart */}
            <div className="xl:col-span-2 bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
                <div>
                  <h3 className="text-lg font-bold">
                    Balance overview
                  </h3>

                  <p className="text-sm text-[#143D32]/45 mt-1">
                    Track how your wealth is evolving
                  </p>
                </div>

                <div className="flex gap-1 p-1 bg-[#F4F5EF] rounded-xl">
                  {["Month", "Year"].map((period) => (
                    <button
                      key={period}
                      onClick={() => setChartPeriod(period)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg transition ${
                        chartPeriod === period
                          ? "bg-[#143D32] text-white"
                          : "text-[#143D32]/50 hover:text-[#143D32]"
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="mintoraBalanceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#72A58B"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="100%"
                          stopColor="#72A58B"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#143D32",
                        opacity: 0.4,
                        fontSize: 12,
                      }}
                    />

                    <Tooltip
                      formatter={(value) => [
                        formatCurrency(value),
                        "Balance",
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E5E8DF",
                        backgroundColor: "#FFFFFF",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#143D32"
                      strokeWidth={2.5}
                      fill="url(#mintoraBalanceGradient)"
                      activeDot={{
                        r: 5,
                        fill: "#D7F36A",
                        stroke: "#143D32",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center gap-2 mt-5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#143D32]" />

                <span className="text-xs text-[#143D32]/45">
                  Total balance
                </span>
              </div>
            </div>

            {/* AI insight */}
            <div className="bg-[#143D32] rounded-2xl p-6 sm:p-7 text-white relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full border border-white/[0.07]" />
              <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full border border-white/[0.07]" />

              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-[#D7F36A] rounded-xl flex items-center justify-center">
                    <Sparkles size={20} className="text-[#143D32]" />
                  </div>

                  <div>
                    <p className="font-bold">Mintora Intelligence</p>
                    <p className="text-white/40 text-xs">
                      Your personal financial insight
                    </p>
                  </div>
                </div>

                <div className="inline-flex px-3 py-1.5 rounded-full bg-white/10 text-[#D7F36A] text-xs font-semibold mb-4">
                  Monthly insight
                </div>

                <h3 className="text-2xl font-bold leading-snug">
                  You're building momentum.
                </h3>

                <p className="text-white/60 text-sm leading-relaxed mt-4">
                  Your spending has decreased compared to last month.
                  Maintaining this pace could help you accelerate your
                  savings goals.
                </p>

                <div className="mt-7 p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-2">
                    Potential monthly savings
                  </p>

                  <p className="text-2xl font-bold text-[#D7F36A]">
                    ₹4,200
                  </p>

                  <p className="text-xs text-white/50 mt-2">
                    Based on your recent spending pattern
                  </p>
                </div>

                <button type="button" onClick={() => setActiveItem("AI Insights")} className="w-full mt-6 bg-[#D7F36A] text-[#143D32] rounded-xl py-3 font-semibold text-sm hover:bg-[#E3FA85] transition flex items-center justify-center gap-2">
                  Explore insight <ArrowUpRight size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Transactions */}
            <div className="xl:col-span-2 bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-7">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold">
                    Recent transactions
                  </h3>

                  <p className="text-sm text-[#143D32]/45 mt-1">
                    Your latest money movements
                  </p>
                </div>

                <button className="text-sm font-semibold text-[#143D32] hover:text-[#72A58B] transition">
                  View all
                </button>
              </div>

              <div className="space-y-1">
                {transactionsLoading ? (
                  <div className="py-10 text-center text-sm text-[#143D32]/45">
                    Loading transactions...
                  </div>
                ) : transactionsError ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-[#B55B4C]">{transactionsError}</p>
                    <button onClick={loadTransactions} className="mt-3 text-sm font-semibold text-[#143D32] underline">
                      Retry
                    </button>
                  </div>
                ) : realTransactions.length === 0 ? (
                  <div className="py-10 text-center">
                    <Wallet size={30} className="mx-auto text-[#143D32]/25 mb-3" />
                    <p className="font-semibold text-sm">No transactions yet</p>
                    <p className="text-xs text-[#143D32]/45 mt-1">Add your first transaction to get started.</p>
                  </div>
                ) : (
                  realTransactions.slice(0, 5).map((transaction, index) => {
                    const type = String(transaction.type || "EXPENSE").toUpperCase();
                    const visual = getTransactionVisual(type, transaction.category);
                    const Icon = visual.icon;

                    return (
                      <motion.div
                        key={transaction.id ?? `${transaction.title}-${index}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between py-4 border-b border-[#143D32]/[0.06] last:border-none"
                      >
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                          <div className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center" style={{ backgroundColor: visual.color, color: visual.iconColor }}>
                            <Icon size={19} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-sm truncate">{transaction.title}</p>{transaction.recurring === true && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F2E8] text-[#357D52] text-[10px] font-semibold"><Repeat size={11}/> Recurring</span>}</div>
                            <p className="text-xs text-[#143D32]/40 mt-1 truncate">
                              {transaction.category} · {formatTransactionDate(transaction.date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-3">
                          <p className={`font-semibold text-sm ${type === "INCOME" ? "text-[#357D52]" : "text-[#143D32]"}`}>
                            {formatTransactionAmount(transaction.amount, type)}
                          </p>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title="Edit transaction"
                              onClick={() => {
                                setEditingTransaction(transaction);
                                setIsTransactionModalOpen(true);
                              }}
                              className="p-2 rounded-lg text-[#143D32]/45 hover:text-[#143D32] hover:bg-[#F4F5EF] transition"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              title="Delete transaction"
                              onClick={() => handleDeleteTransaction(transaction)}
                              className="p-2 rounded-lg text-[#143D32]/35 hover:text-[#B55B4C] hover:bg-[#F5E8E5] transition"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Live Budget snapshot */}
            <div className="bg-white rounded-2xl border border-[#143D32]/[0.07] p-5 sm:p-7">
              {(() => {
                const budgetSpent = (budgetCategory) => monthlyTransactions
                  .filter((t) => String(t.type || "EXPENSE").toUpperCase() === "EXPENSE" && String(t.category || "").toLowerCase() === String(budgetCategory || "").toLowerCase())
                  .reduce((sum, t) => sum + Number(t.amount || 0), 0);
                const totalBudget = dashboardBudgets.reduce((sum, b) => sum + Number(b.limitAmount || 0), 0);
                const totalBudgetSpent = dashboardBudgets.reduce((sum, b) => sum + budgetSpent(b.category), 0);
                const usage = totalBudget > 0 ? Math.min(100, (totalBudgetSpent / totalBudget) * 100) : 0;
                const remaining = totalBudget - totalBudgetSpent;
                return (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <div><h3 className="text-lg font-bold">Budget snapshot</h3><p className="text-sm text-[#143D32]/45 mt-1">Monthly spending limits</p></div>
                      <button onClick={() => setActiveItem("Budgets")} className="p-2 rounded-lg hover:bg-[#F4F5EF]" title="Open budgets"><MoreHorizontal size={20} /></button>
                    </div>
                    {budgetsLoading ? <div className="py-8 text-center text-sm text-[#143D32]/45">Loading budgets...</div> : budgetsError ? <div className="py-6 text-center"><p className="text-sm text-[#B55B4C]">{budgetsError}</p><button onClick={loadDashboardBudgets} className="mt-3 text-sm font-semibold underline">Retry</button></div> : dashboardBudgets.length === 0 ? <div className="py-8 text-center"><p className="font-semibold">No budgets set for this month</p><p className="text-sm text-[#143D32]/45 mt-2">Create category budgets to track your spending here.</p></div> : (
                      <>
                        <div className="bg-[#F4F5EF] rounded-2xl p-5 mb-6">
                          <p className="text-xs text-[#143D32]/45">Total budget used</p>
                          <div className="flex items-end gap-2 mt-2"><h3 className="text-3xl font-bold">{Math.round(usage)}%</h3><p className="text-sm text-[#143D32]/45 mb-1">of monthly budget</p></div>
                          <div className="w-full h-2.5 bg-[#DDE3D8] rounded-full mt-4 overflow-hidden"><div className="h-full bg-[#143D32] rounded-full" style={{ width: `${usage}%` }} /></div>
                          <div className="flex flex-wrap justify-between gap-2 mt-3 text-xs"><span className="text-[#143D32]/55">{formatCurrency(totalBudgetSpent)} spent</span><span className="font-semibold">{formatCurrency(totalBudget)} limit</span></div>
                          <div className={`text-sm font-semibold mt-3 ${remaining < 0 ? "text-[#B55B4C]" : "text-[#357D52]"}`}>{remaining < 0 ? `${formatCurrency(Math.abs(remaining))} over budget` : `${formatCurrency(remaining)} remaining`}</div>
                        </div>
                        <div className="space-y-5">
                          {dashboardBudgets.slice(0, 5).map((budget) => {
                            const spent = budgetSpent(budget.category);
                            const limit = Number(budget.limitAmount || 0);
                            const pct = limit > 0 ? (spent / limit) * 100 : 0;
                            const barColor = pct >= 100 ? "#B55B4C" : pct >= 80 ? "#D4A64A" : "#72A58B";
                            return <div key={budget.id ?? budget.category}>
                              <div className="flex items-center justify-between gap-2 mb-2"><span className="text-sm font-medium truncate">{budget.category}</span><span className="text-xs text-[#143D32]/45 shrink-0">{formatCurrency(spent)} / {formatCurrency(limit)}</span></div>
                              <div className="w-full h-2 bg-[#F0F1EA] rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: barColor }} /></div>
                              {pct >= 80 && <p className={`text-xs mt-1 ${pct >= 100 ? "text-[#B55B4C]" : "text-[#B88728]"}`}>{pct >= 100 ? "Budget exceeded" : "80%+ of budget used"}</p>}
                            </div>;
                          })}
                        </div>
                      </>
                    )}
                    <button onClick={() => setActiveItem("Budgets")} className="w-full mt-7 border border-[#143D32]/10 rounded-xl py-3 text-sm font-semibold hover:bg-[#F4F5EF] transition">Manage budgets</button>
                  </>
                );
              })()}
            </div>
          </div>
            </>
          )}
          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-between gap-3 mt-10 pb-5 text-xs text-[#143D32]/35">
            <p>© 2026 Mintora. Clarity in every number.</p>
            <p>Designed for intentional financial living.</p>
          </div>
        </div>
      </main>

            {/* Transaction Modal */}
      {isTransactionModalOpen && (
        <TransactionModal
          initialData={editingTransaction}
          onClose={() => {
            setIsTransactionModalOpen(false);
            setEditingTransaction(null);
          }}
          onSubmit={handleAddTransaction}
          loading={isTransactionSubmitting}
        />
      )}
    </div>
  );
}


export default DashboardPage;
