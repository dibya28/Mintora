
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CalendarDays,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Wallet,
  Target,
  Search,
} from "lucide-react";

import { getFinancialInsights } from "../api/financialInsightsApi";

const insightConfig = {
  TREND: {
    label: "Trend",
    icon: TrendingUp,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  WARNING: {
    label: "Warning",
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
  },
  OPPORTUNITY: {
    label: "Opportunity",
    icon: Lightbulb,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  ANOMALY: {
    label: "Unusual activity",
    icon: Search,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
  SAVINGS: {
    label: "Savings",
    icon: Target,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
  },
};

const priorityConfig = {
  HIGH: {
    label: "High priority",
    className: "bg-rose-100 text-rose-700",
  },
  MEDIUM: {
    label: "Medium priority",
    className: "bg-amber-100 text-amber-700",
  },
  LOW: {
    label: "Low priority",
    className: "bg-emerald-100 text-emerald-700",
  },
};

const formatMonth = (month) => {
  if (!month) return "";

  const [year, monthNumber] = month.split("-");

  return new Date(Number(year), Number(monthNumber) - 1)
    .toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
};

const FinancialInsightsPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getFinancialInsights(selectedMonth);
      setData(result);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to generate financial insights. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, refreshKey]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const insights = data?.insights || [];

  return (
    <div className="min-h-screen bg-[#F8F7F2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D7F36A]/60 bg-[#D7F36A]/20 px-3 py-1.5 text-xs font-semibold text-[#143D32]">
              <Sparkles size={14} />
              AI-Powered Financial Intelligence
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#143D32] sm:text-4xl">
              Financial Insights
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
              Understand your spending patterns, uncover opportunities
              and make smarter financial decisions with AI.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D5243] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}
            {loading ? "Analyzing..." : "Refresh insights"}
          </button>
        </div>

        {/* AI Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-[#143D32] p-6 text-white sm:p-8">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#D7F36A]/10 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-[#72A58B]/20 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D7F36A] text-[#143D32]">
              <BrainCircuit size={28} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-[#D7F36A]">
                Mintora Intelligence
              </p>

              <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                Your financial behavior, analyzed.
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70">
                Mintora analyzes your transactions, budgets and savings
                activity to identify meaningful trends and actionable
                recommendations based on your real financial data.
              </p>
            </div>
          </div>
        </div>

        {/* Month Selector */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#143D32]">
              Your analysis
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review insights for a specific month.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
            <CalendarDays size={18} className="text-[#143D32]" />

            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border-none bg-transparent text-sm font-medium text-[#143D32] outline-none"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="rounded-3xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D7F36A]/30">
              <BrainCircuit
                size={30}
                className="text-[#143D32]"
              />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#143D32]">
              Analyzing your finances
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              AI is examining your spending patterns and looking for
              meaningful financial opportunities.
            </p>

            <Loader2
              size={22}
              className="mx-auto mt-5 animate-spin text-[#143D32]"
            />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-white p-3 text-rose-600">
                <AlertTriangle size={24} />
              </div>

              <div className="flex-1">
                <h3 className="font-bold text-rose-800">
                  Insights unavailable
                </h3>

                <p className="mt-2 text-sm leading-6 text-rose-700">
                  {error}
                </p>

                <button
                  onClick={handleRefresh}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {!loading && !error && data && (
          <>
            {/* Summary */}
            <div className="rounded-3xl border border-[#E5E7DF] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D7F36A]/30 text-[#143D32]">
                  <Wallet size={23} />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-[#143D32]">
                      Financial overview
                    </h3>

                    <span className="rounded-full bg-[#F3F4EF] px-3 py-1 text-xs font-medium text-gray-500">
                      {formatMonth(data.month || selectedMonth)}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
                    {data.overallSummary ||
                      "Your financial analysis is ready."}
                  </p>
                </div>
              </div>
            </div>

            {/* Insight count */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-xl font-bold text-[#143D32]">
                Personalized insights
              </h3>

              <span className="text-sm text-gray-500">
                {insights.length} insight
                {insights.length !== 1 ? "s" : ""} generated
              </span>
            </div>

            {/* Insight Cards */}
            {insights.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {insights.map((insight, index) => {
                  const config =
                    insightConfig[insight.type] ||
                    insightConfig.OPPORTUNITY;

                  const Icon = config.icon;

                  const priority =
                    priorityConfig[insight.priority] ||
                    priorityConfig.LOW;

                  return (
                    <div
                      key={`${insight.title}-${index}`}
                      className="group rounded-3xl border border-[#E5E7DF] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.bg} ${config.color}`}
                        >
                          <Icon size={23} />
                        </div>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priority.className}`}
                        >
                          {priority.label}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${config.bg} ${config.color} ${config.border}`}
                        >
                          {config.label}
                        </span>

                        {insight.category &&
                          insight.category !== "null" && (
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                              {insight.category}
                            </span>
                          )}
                      </div>

                      <h4 className="mt-4 text-lg font-bold leading-7 text-[#143D32]">
                        {insight.title}
                      </h4>

                      <p className="mt-3 text-sm leading-7 text-gray-600">
                        {insight.description}
                      </p>

                      {/* Recommendation */}
                      <div className="mt-5 rounded-2xl bg-[#F8F7F2] p-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 text-[#143D32]">
                            <Lightbulb size={18} />
                          </div>

                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-[#143D32]">
                              Recommendation
                            </p>

                            <p className="mt-2 text-sm leading-6 text-gray-700">
                              {insight.recommendation}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Potential Impact */}
                      {insight.potentialImpact && (
                        <div className="mt-4 flex items-start gap-3">
                          <div className="mt-0.5 text-emerald-600">
                            <ArrowUpRight size={18} />
                          </div>

                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                              Potential impact
                            </p>

                            <p className="mt-1 text-sm leading-6 text-gray-600">
                              {insight.potentialImpact}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D7F36A]/30 text-[#143D32]">
                  <Sparkles size={26} />
                </div>

                <h3 className="mt-4 font-bold text-[#143D32]">
                  No insights available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  There isn't enough financial activity for this month
                  to generate meaningful insights.
                </p>
              </div>
            )}
          </>
        )}

        {/* Initial Empty State */}
        {!loading && !error && !data && (
          <div className="rounded-3xl border border-gray-200 bg-white p-10 text-center">
            <Sparkles
              size={28}
              className="mx-auto text-[#143D32]"
            />

            <p className="mt-4 text-sm text-gray-500">
              Select a month to generate your financial insights.
            </p>
          </div>
        )}

        {/* Footer */}
        {!loading && data && (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4">
            <p className="text-xs leading-6 text-gray-500">
              AI-generated financial insights are based on the financial
              data available in Mintora. They are informational and
              should not be considered professional financial advice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancialInsightsPage;
