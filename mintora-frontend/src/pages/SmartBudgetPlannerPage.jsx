
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Wallet,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  CalendarDays,
  Lightbulb,
  PiggyBank,
  Target,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import { getSmartBudgetPlan, applySmartBudgetRecommendations } from "../api/smartBudgetPlannerApi";

const formatCurrency = (value) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatMonth = (month) => {
  if (!month) return "";

  return new Date(`${month}-01T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
};

const trendConfig = {
  INCREASING: {
    label: "Spending Increased",
    color: "text-amber-600",
    bg: "bg-amber-50",
    icon: TrendingUp,
  },
  DECREASING: {
    label: "Spending Decreased",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    icon: TrendingDown,
  },
  STABLE: {
    label: "Stable Spending",
    color: "text-slate-600",
    bg: "bg-slate-100",
    icon: Minus,
  },
  NO_DATA: {
    label: "No Historical Data",
    color: "text-slate-500",
    bg: "bg-slate-100",
    icon: Minus,
  },
};

const recommendationConfig = {
  REDUCE: {
    label: "Reduce",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  INCREASE: {
    label: "Increase",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  MAINTAIN: {
    label: "Maintain",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  CREATE: {
    label: "Create Budget",
    color: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
  },
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  delay = 0,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="rounded-2xl border border-[#E6EAE4] bg-white p-5 shadow-sm"
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#143D32]">
          {value}
        </h3>

        {subtitle && (
          <p className="mt-2 text-xs text-gray-500">{subtitle}</p>
        )}
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}
      >
        <Icon size={22} />
      </div>
    </div>
  </motion.div>
);

const RecommendationCard = ({ recommendation, index, selected, onToggle }) => {
  const trend =
    trendConfig[recommendation.spendingTrend] ||
    trendConfig.NO_DATA;

  const action =
    recommendationConfig[recommendation.recommendationType] ||
    recommendationConfig.MAINTAIN;

  const TrendIcon = trend.icon;

  const currentBudget = Number(recommendation.currentBudget || 0);
  const recommendedBudget = Number(
    recommendation.recommendedBudget || 0
  );
  const average = Number(
    recommendation.averageMonthlyExpense || 0
  );

  const comparisonMax = Math.max(
    currentBudget,
    recommendedBudget,
    average,
    1
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`overflow-hidden rounded-2xl border ${selected ? "border-[#143D32] ring-2 ring-[#143D32]/10" : "border-[#E6EAE4]"} bg-white shadow-sm transition hover:shadow-md`}
    >
      <div className="p-5">
        <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-[#143D32]">
          <input type="checkbox" checked={selected} onChange={onToggle}
            className="h-4 w-4 accent-[#143D32]" />
          Select recommendation
        </label>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#143D32]">
              {recommendation.category}
            </h3>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${trend.bg} ${trend.color}`}
              >
                <TrendIcon size={13} />
                {trend.label}
              </span>

              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${action.bg} ${action.color} ${action.border}`}
              >
                {action.label}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5F8F2] px-3 py-2 text-right">
            <p className="text-xs text-gray-500">Recommended</p>
            <p className="text-lg font-bold text-[#143D32]">
              {formatCurrency(recommendedBudget)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F8F9F6] p-3">
            <p className="text-xs text-gray-500">Monthly average</p>
            <p className="mt-1 font-semibold text-gray-800">
              {formatCurrency(average)}
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F9F6] p-3">
            <p className="text-xs text-gray-500">Current budget</p>
            <p className="mt-1 font-semibold text-gray-800">
              {recommendation.existingBudget
                ? formatCurrency(currentBudget)
                : "Not set"}
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F9F6] p-3">
            <p className="text-xs text-gray-500">Previous month</p>
            <p className="mt-1 font-semibold text-gray-800">
              {formatCurrency(recommendation.previousMonthExpense)}
            </p>
          </div>
        </div>

        {/* Visual comparison */}
        <div className="mt-5 space-y-3">
          {[
            {
              label: "Average spending",
              value: average,
              color: "bg-[#72A58B]",
            },
            {
              label: "Current budget",
              value: currentBudget,
              color: "bg-gray-400",
            },
            {
              label: "Recommended",
              value: recommendedBudget,
              color: "bg-[#143D32]",
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex justify-between gap-3 text-xs">
                <span className="text-gray-500">{item.label}</span>
                <span className="font-medium text-gray-700">
                  {formatCurrency(item.value)}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min(
                      (item.value / comparisonMax) * 100,
                      100
                    )}%`,
                  }}
                  transition={{ duration: 0.6 }}
                  className={`h-full rounded-full ${item.color}`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Potential savings */}
        {Number(recommendation.potentialSavings || 0) > 0 && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#EFF8E9] px-4 py-3">
            <div className="flex items-center gap-2">
              <PiggyBank size={18} className="text-emerald-700" />
              <span className="text-sm font-medium text-emerald-800">
                Potential monthly savings
              </span>
            </div>

            <span className="font-bold text-emerald-700">
              {formatCurrency(recommendation.potentialSavings)}
            </span>
          </div>
        )}

        {/* Reason */}
        <div className="mt-4 rounded-xl border border-[#E8ECE4] bg-[#FAFBF8] p-4">
          <div className="mb-2 flex items-center gap-2">
            <Lightbulb size={17} className="text-[#7B8D43]" />
            <span className="text-sm font-semibold text-[#143D32]">
              Recommendation insight
            </span>
          </div>

          <p className="text-sm leading-6 text-gray-600">
            {recommendation.recommendationReason}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default function SmartBudgetPlannerPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState("");
  const [applyError, setApplyError] = useState("");

  const fetchPlan = useCallback(
    async (isRefresh = false) => {
      try {
        setError("");

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await getSmartBudgetPlan(month);
        setPlan(data);
        setSelectedCategories([]);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "Unable to generate your budget plan. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [month]
  );

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  const recommendations = plan?.recommendations || [];

  const reduceCount = recommendations.filter(
    (r) => r.recommendationType === "REDUCE"
  ).length;

  const createCount = recommendations.filter(
    (r) => r.recommendationType === "CREATE"
  ).length;

  const increaseCount = recommendations.filter(
    (r) => r.recommendationType === "INCREASE"
  ).length;

  const maintainCount = recommendations.filter(
    (r) => r.recommendationType === "MAINTAIN"
  ).length;

  const selectedRecommendations = recommendations.filter((r) =>
    selectedCategories.includes(r.category)
  );

  const selectedTotal = selectedRecommendations.reduce(
    (sum, r) => sum + Number(r.recommendedBudget || 0), 0
  );

  const selectedSavings = selectedRecommendations.reduce(
    (sum, r) => sum + Number(r.potentialSavings || 0), 0
  );

  const toggleCategory = (category) => {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  };

  const toggleAll = () => {
    setSelectedCategories((previous) =>
      previous.length === recommendations.length
        ? []
        : recommendations.map((r) => r.category)
    );
  };

  const handleApply = async () => {
    if (!selectedRecommendations.length) return;
    setApplying(true);
    setApplyError("");
    setApplyMessage("");
    try {
      const payload = {
        month: `${month}-01`,
        recommendations: selectedRecommendations.map((r) => ({
          category: r.category,
          recommendedBudget: Number(r.recommendedBudget),
        })),
      };
      const result = await applySmartBudgetRecommendations(payload);
      setApplyMessage(result?.message || "Recommendations applied successfully.");
      setShowConfirm(false);
      setSelectedCategories([]);
      await fetchPlan(true);
    } catch (err) {
      setApplyError(err?.response?.data?.message || "Failed to apply recommendations.");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-full space-y-6 bg-[#F8F7F2] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#E8F1E5] px-3 py-1 text-sm font-medium text-[#143D32]">
            <Sparkles size={15} />
            Intelligent budgeting
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#143D32] sm:text-3xl">
            Smart Budget Planner
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            Discover spending patterns and create smarter monthly
            budgets based on your financial history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-[#E6EAE4] bg-white px-3 py-2.5">
            <CalendarDays size={18} className="text-[#143D32]" />

            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-sm font-medium text-gray-700 outline-none"
            />
          </div>

          <button
            onClick={() => fetchPlan(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#205646] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 text-red-600" size={20} />

          <div>
            <p className="font-semibold text-red-800">
              Budget planner unavailable
            </p>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-white"
            />
          ))}
        </div>
      )}

      {applyMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 size={18} /> {applyMessage}
        </div>
      )}
      {applyError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} /> {applyError}
        </div>
      )}

      {/* Summary */}
      {!loading && plan && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Historical Monthly Expense"
              value={formatCurrency(
                plan.totalHistoricalMonthlyExpense
              )}
              subtitle="Based on analyzed category averages"
              icon={Wallet}
              accent="bg-[#E8F1E5] text-[#143D32]"
              delay={0}
            />

            <StatCard
              title="Current Budget"
              value={formatCurrency(plan.totalCurrentBudget)}
              subtitle="Existing budgets for the selected month"
              icon={Target}
              accent="bg-[#EEF0F8] text-indigo-700"
              delay={0.05}
            />

            <StatCard
              title="Recommended Budget"
              value={formatCurrency(plan.totalRecommendedBudget)}
              subtitle="Calculated category-wise budget"
              icon={Sparkles}
              accent="bg-[#E9F5D7] text-[#4C702B]"
              delay={0.1}
            />

            <StatCard
              title="Estimated Savings"
              value={formatCurrency(plan.estimatedMonthlySavings)}
              subtitle="Historical expense minus recommended budget"
              icon={PiggyBank}
              accent="bg-[#DFF5E9] text-emerald-700"
              delay={0.15}
            />
          </div>

          {/* Summary banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl bg-[#143D32] p-5 text-white sm:p-6"
          >
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D7F36A]/10 blur-2xl" />
            <div className="absolute -bottom-16 right-32 h-40 w-40 rounded-full bg-[#72A58B]/20 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D7F36A] text-[#143D32]">
                <Sparkles size={24} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  Your budgeting overview
                </h2>

                <p className="mt-2 text-sm leading-7 text-[#D4E4DB]">
                  {plan.overallSummary}
                </p>

                <p className="mt-3 text-xs text-[#A9C3B6]">
                  Planning for {formatMonth(month)} ·{" "}
                  {plan.monthsAnalyzed} months of historical
                  analysis
                </p>
              </div>
            </div>
          </motion.div>

          {/* Recommendation counts */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Reduce",
                count: reduceCount,
                color: "bg-emerald-50 text-emerald-700",
                icon: ArrowDownRight,
              },
              {
                label: "Increase",
                count: increaseCount,
                color: "bg-amber-50 text-amber-700",
                icon: ArrowUpRight,
              },
              {
                label: "Maintain",
                count: maintainCount,
                color: "bg-blue-50 text-blue-700",
                icon: CheckCircle2,
              },
              {
                label: "Create",
                count: createCount,
                color: "bg-violet-50 text-violet-700",
                icon: Target,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#E6EAE4] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={19} />
                    </div>

                    <span className="text-2xl font-bold text-[#143D32]">
                      {item.count}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-medium text-gray-600">
                    {item.label} recommendations
                  </p>
                </div>
              );
            })}
          </div>

          {/* Category Recommendations */}
          <div>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#143D32]">
                  Category recommendations
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Review your calculated monthly budgets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={toggleAll} className="rounded-xl border border-[#E6EAE4] bg-white px-3 py-2 text-sm font-medium text-[#143D32] hover:bg-[#F5F8F2]">
                  {selectedCategories.length === recommendations.length && recommendations.length ? "Deselect all" : "Select all"}
                </button>
                <span className="rounded-full bg-white px-3 py-1.5 text-sm text-gray-500 ring-1 ring-[#E6EAE4]">
                  {recommendations.length} categories
                </span>
              </div>
            </div>

            {recommendations.length === 0 ? (
              <div className="rounded-2xl border border-[#E6EAE4] bg-white p-10 text-center">
                <Wallet
                  size={40}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-4 font-semibold text-[#143D32]">
                  No spending data available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Add expense transactions to generate budget
                  recommendations.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {recommendations.map((recommendation, index) => (
                  <RecommendationCard
                    key={`${recommendation.category}-${index}`}
                    recommendation={recommendation}
                    index={index}
                    selected={selectedCategories.includes(recommendation.category)}
                    onToggle={() => toggleCategory(recommendation.category)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Selected recommendations action */}
          {selectedRecommendations.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="sticky bottom-4 z-20 rounded-2xl border border-[#DCE5D8] bg-white/95 p-4 shadow-xl backdrop-blur sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-[#143D32]">{selectedRecommendations.length} categories selected</p>
                  <p className="mt-1 text-sm text-gray-500">Total recommended budgets: <span className="font-semibold text-[#143D32]">{formatCurrency(selectedTotal)}</span></p>
                  <p className="text-sm text-emerald-700">Estimated potential savings: {formatCurrency(selectedSavings)}</p>
                </div>
                <button onClick={() => { setApplyError(""); setShowConfirm(true); }}
                  className="rounded-xl bg-[#143D32] px-5 py-3 font-semibold text-white transition hover:bg-[#205646]">
                  Apply selected budgets
                </button>
              </div>
            </motion.div>
          )}

          {/* Footer disclaimer */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#E6EAE4] bg-white p-4">
            <Lightbulb
              size={20}
              className="mt-0.5 text-[#7B8D43]"
            />

            <div>
              <p className="text-sm font-semibold text-[#143D32]">
                Budget recommendations are suggestions
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                These recommendations are calculated from historical
                transaction patterns. Review them before changing your
                budgets. This planner does not automatically modify
                your existing budgets.
              </p>
            </div>
          </div>

          {/* Confirmation modal */}
          {showConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F1E5] text-[#143D32]"><PiggyBank size={22}/></div>
                  <div>
                    <h3 className="text-lg font-bold text-[#143D32]">Apply budget recommendations?</h3>
                    <p className="text-sm text-gray-500">{formatMonth(month)}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-gray-600">This will save the recommended amounts for the selected categories. Existing budgets for these categories and month will be updated.</p>
                <div className="mt-4 max-h-52 space-y-2 overflow-y-auto rounded-xl bg-[#F8F9F6] p-3">
                  {selectedRecommendations.map((r) => (
                    <div key={r.category} className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-700">{r.category}</span>
                      <span className="font-semibold text-[#143D32]">{formatCurrency(r.recommendedBudget)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between border-t border-gray-100 pt-3 font-semibold text-[#143D32]">
                  <span>Total</span><span>{formatCurrency(selectedTotal)}</span>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button disabled={applying} onClick={() => setShowConfirm(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700">Cancel</button>
                  <button disabled={applying} onClick={handleApply} className="rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                    {applying ? "Applying..." : "Confirm and apply"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
