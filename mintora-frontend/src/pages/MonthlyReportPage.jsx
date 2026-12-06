
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Receipt,
  Target,
  Lightbulb,
  RefreshCw,
  CalendarDays,
  FileDown,
} from "lucide-react";
import { getMonthlyFinancialReport } from "../api/monthlyReportApi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatMonth = (month) =>
  new Date(`${month}-01`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

const getMonthString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const getValue = (obj, keys, fallback = 0) => {
  if (!obj) return fallback;

  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key];
  }

  return fallback;
};

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all monthly-report-print-card">
    <div className="flex items-center justify-between mb-4">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={21} />
      </div>
    </div>

    <h2 className="text-2xl font-bold text-[#143D32]">
      {value}
    </h2>

    {subtitle && (
      <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
    )}
  </div>
);

const MonthlyReportPage = () => {
  const [selectedMonth, setSelectedMonth] = useState(getMonthString(new Date()));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async (month) => {
    setLoading(true);
    setError("");

    try {
      const data = await getMonthlyFinancialReport(month);
      setReport(data);
    } catch (err) {
      console.error("Monthly report error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load your monthly report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(selectedMonth);
  }, [selectedMonth]);

  const changeMonth = (offset) => {
    const [year, month] = selectedMonth.split("-").map(Number);

    const date = new Date(year, month - 1 + offset, 1);

    setSelectedMonth(getMonthString(date));
  };

  const overview = report?.overview || {};
  const comparison = report?.comparison || {};
  const categories = report?.categoryExpenses || [];
  const budgets = report?.budgetPerformance || [];
  const savings = report?.savingsPerformance || {};
  const recommendations = report?.recommendations || [];

  const income = Number(
    getValue(overview, ["totalIncome", "income"], 0)
  );

  const expenses = Number(
    getValue(overview, ["totalExpenses", "totalExpense", "expenses"], 0)
  );

  const netSavings = Number(
    getValue(overview, ["netSavings", "savings"], income - expenses)
  );

  const savingsRate = Number(
    getValue(overview, ["savingsRate", "savingsPercentage"], 0)
  );

  const totalBudget = budgets.reduce(
    (sum, item) =>
      sum + Number(getValue(item, ["budgetLimit", "budgetAmount", "limitAmount"], 0)),
    0
  );

  const totalBudgetSpent = budgets.reduce(
    (sum, item) =>
      sum + Number(getValue(item, ["spentAmount", "spent", "actualExpense"], 0)),
    0
  );

  const getRecommendationText = (item) =>
    typeof item === "string"
      ? item
      : getValue(item, ["message", "recommendation", "description", "title"], "Financial recommendation");

  const getRecommendationTitle = (item) =>
    typeof item === "string"
      ? ""
      : getValue(item, ["title"], "");

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#143D32] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 mt-4">Generating your financial report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-red-700">
            Unable to generate report
          </h2>
          <p className="text-red-600 mt-2">{error}</p>

          <button
            onClick={() => fetchReport(selectedMonth)}
            className="mt-4 px-4 py-2 bg-[#143D32] text-white rounded-xl"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="monthly-report-print-root" className="space-y-7 pb-10">
      <style>{`
        .mintora-print-header, .mintora-print-footer, .mintora-static-chart { display: none; }
        @media print {
          @page { size: A4 portrait; margin: 13mm 12mm 15mm; }
          html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body * { visibility: hidden !important; }
          #monthly-report-print-root, #monthly-report-print-root * { visibility: visible !important; }
          #monthly-report-print-root { position: static !important; left: auto !important; top: auto !important; width: 100% !important; padding: 0 !important; margin: 0 !important; background: white !important; }
          .monthly-report-print-hide { display: none !important; }
          #monthly-report-print-root.space-y-7 { display: block !important; }
          #monthly-report-print-root > * { margin-top: 0 !important; margin-bottom: 12mm !important; }
          .monthly-report-print-card { break-inside: avoid !important; page-break-inside: avoid !important; box-shadow: none !important; border-color: #d9e2dc !important; border-radius: 10px !important; }
          #monthly-report-print-root { color: #143D32 !important; }
          .mintora-print-header { display: block !important; margin-bottom: 12mm !important; break-inside: avoid !important; page-break-inside: avoid !important; }
          .mintora-print-footer { display: block !important; border-top: 1px solid #d9e2dc; padding-top: 8px; margin-top: 10mm; color: #547267; font-size: 8pt; }
          .mintora-print-cover { background: #143D32 !important; color: white !important; padding: 18px !important; border-radius: 12px !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .mintora-print-cover * { color: inherit !important; }
          h1, h2, h3 { break-after: avoid !important; page-break-after: avoid !important; }
          svg { max-width: 100% !important; overflow: visible !important; }
          /* Print uses static CSS charts; hide Recharts and collapse its reserved space. */
          #monthly-report-print-root .recharts-responsive-container,
          #monthly-report-print-root .recharts-wrapper { display: none !important; }
          #monthly-report-print-root .mintora-static-chart { display: block !important; visibility: visible !important; }
          #monthly-report-print-root .mintora-static-chart * { visibility: visible !important; }
          #monthly-report-print-root .monthly-report-income-chart { height: auto !important; min-height: 0 !important; }
          #monthly-report-print-root .monthly-report-expense-chart { height: auto !important; min-height: 0 !important; width: 100% !important; margin: 0 0 5mm 0 !important; }
          #monthly-report-print-root .grid.grid-cols-1.lg\:grid-cols-2 { display: block !important; }
          #monthly-report-print-root .grid.grid-cols-1.lg\:grid-cols-2 > div { height: auto !important; min-height: 0 !important; width: 100% !important; margin-bottom: 5mm !important; }
          #monthly-report-print-root .space-y-5 > div { break-inside: avoid !important; page-break-inside: avoid !important; }
          /* Avoid forcing a large section onto a page when it cannot fit */
          .monthly-report-print-card { break-inside: auto !important; page-break-inside: auto !important; }
          .monthly-report-print-card > .flex.items-center { break-after: avoid !important; page-break-after: avoid !important; }
        }
      `}</style>

      {/* PREMIUM PDF BRAND HEADER — PRINT ONLY */}
      <div className="mintora-print-header">
        <div className="mintora-print-cover">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
            <div style={{ background: "#D7F36A", color: "#143D32", width: "46px", height: "46px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "22px" }}>M</div>
            <div>
              <div style={{ fontSize: "23px", fontWeight: 900, letterSpacing: "2px" }}>MINTORA</div>
              <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#D7F36A" }}>PERSONAL FINANCE</div>
            </div>
          </div>
          <div style={{ fontSize: "11px", letterSpacing: "2px", color: "#D7F36A", fontWeight: 700, marginBottom: "8px" }}>PRIVATE FINANCIAL SUMMARY</div>
          <div style={{ fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>Monthly Financial Report</div>
          <div style={{ fontSize: "15px", opacity: 0.9 }}>{formatMonth(report?.reportMonth || selectedMonth)}</div>
          <div style={{ marginTop: "18px", fontSize: "11px", lineHeight: 1.6, color: "#E5EEE8" }}>A structured overview of income, spending, budgets, savings and financial habits for the selected period.</div>
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
          {[ ["INCOME", income], ["EXPENSES", expenses], ["NET SAVINGS", netSavings] ].map(([label, value]) => (
            <div key={label} style={{ flex: "1", minWidth: "120px", border: "1px solid #d9e2dc", borderRadius: "12px", padding: "12px" }}>
              <div style={{ fontSize: "9px", letterSpacing: "1px", color: "#547267", fontWeight: 700 }}>{label}</div>
              <div style={{ fontSize: "18px", fontWeight: 800, color: "#143D32", marginTop: "5px" }}>{formatCurrency(value)}</div>
            </div>
          ))}
          <div style={{ flex: "1", minWidth: "120px", border: "1px solid #d9e2dc", borderRadius: "12px", padding: "12px" }}>
            <div style={{ fontSize: "9px", letterSpacing: "1px", color: "#547267", fontWeight: 700 }}>SAVINGS RATE</div>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#143D32", marginTop: "5px" }}>{savingsRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#72A58B] mb-2">
            <CalendarDays size={18} />
            <span className="text-sm font-medium">Financial Reports</span>
          </div>

          <h1 className="text-3xl font-bold text-[#143D32]">
            Monthly Report
          </h1>

          <p className="text-gray-500 mt-2">
            Your monthly financial performance at a glance.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 monthly-report-print-hide">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-3 bg-[#143D32] text-white rounded-xl hover:bg-[#1b5142] transition shadow-sm"
          >
            <FileDown size={16} />
            Download PDF Report
          </button>
          <button
            onClick={() => fetchReport(selectedMonth)}
            className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
          >
            <RefreshCw size={16} />
            Refresh Report
          </button>
        </div>
      </div>

      {/* MONTH SELECTOR */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-4 flex items-center justify-between monthly-report-print-card">
        <button
          onClick={() => changeMonth(-1)}
          className="p-2 rounded-xl hover:bg-gray-100 transition"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center">
          <p className="text-xs text-gray-400 uppercase tracking-wider">
            Report period
          </p>

          <h2 className="text-lg font-bold text-[#143D32]">
            {report?.reportMonth
              ? formatMonth(report.reportMonth)
              : formatMonth(selectedMonth)}
          </h2>
        </div>

        <button
          onClick={() => changeMonth(1)}
          disabled={selectedMonth >= getMonthString(new Date())}
          className="p-2 rounded-xl hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ArrowRight size={20} />
        </button>
      </div>

      {/* OVERVIEW */}
      <div>
        <h2 className="text-xl font-bold text-[#143D32] mb-4">
          Financial Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <StatCard
            title="Total Income"
            value={formatCurrency(income)}
            subtitle="Income received this month"
            icon={Wallet}
            color="bg-green-100 text-green-700"
          />

          <StatCard
            title="Total Expenses"
            value={formatCurrency(expenses)}
            subtitle="Money spent this month"
            icon={Receipt}
            color="bg-red-100 text-red-700"
          />

          <StatCard
            title="Net Savings"
            value={formatCurrency(netSavings)}
            subtitle="Income minus expenses"
            icon={PiggyBank}
            color="bg-blue-100 text-blue-700"
          />

          <StatCard
            title="Savings Rate"
            value={`${savingsRate.toFixed(1)}%`}
            subtitle="Percentage of income saved"
            icon={TrendingUp}
            color="bg-lime-100 text-[#143D32]"
          />
        </div>
      </div>

      {/* INCOME VS EXPENSES CHART */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 monthly-report-print-card">
        <h2 className="text-xl font-bold text-[#143D32] mb-5">Income vs Expenses</h2>
        <div className="h-72 monthly-report-income-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[{ name: "This Month", Income: income, Expenses: expenses }]} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="Income" fill="#72A58B" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Expenses" fill="#E88989" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mintora-static-chart" style={{ padding: "12px 4px" }}>
            {[{ label: "Income", value: income, color: "#72A58B" }, { label: "Expenses", value: expenses, color: "#E88989" }].map((item) => (
              <div key={item.label} style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "5px", color: "#143D32" }}><strong>{item.label}</strong><span>{formatCurrency(item.value)}</span></div>
                <div style={{ height: "18px", background: "#edf1ee", borderRadius: "5px", overflow: "hidden" }}><div style={{ height: "100%", width: `${Math.max((item.value / Math.max(income, expenses, 1)) * 100, 1)}%`, background: item.color, borderRadius: "5px" }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MONTHLY COMPARISON */}
      <div className="bg-[#143D32] rounded-3xl p-6 md:p-8 text-white monthly-report-print-card">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp size={22} className="text-[#D7F36A]" />
          <h2 className="text-xl font-bold">Month-to-Month Comparison</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div>
            <p className="text-sm text-green-200 mb-2">Income Change</p>
            <p className="text-2xl font-bold">
              {getValue(comparison, ["incomeChangePercentage", "incomeChange", "incomePercentageChange"], 0)}%
            </p>
          </div>

          <div>
            <p className="text-sm text-green-200 mb-2">Expense Change</p>
            <p className="text-2xl font-bold">
              {getValue(comparison, ["expenseChangePercentage", "expensesChange", "expenseChange"], 0)}%
            </p>
          </div>

          <div>
            <p className="text-sm text-green-200 mb-2">Savings Change</p>
            <p className="text-2xl font-bold">
              {getValue(comparison, ["savingsChangePercentage", "netSavingsChange", "savingsChange"], 0)}%
            </p>
          </div>

        </div>

        <p className="text-green-100 text-sm mt-6">
          Comparison with your previous month's financial activity.
        </p>
      </div>

      {/* EXPENSE CATEGORY */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 monthly-report-print-card">
        <div className="flex items-center gap-3 mb-6">
          <Receipt className="text-[#143D32]" size={22} />
          <h2 className="text-xl font-bold text-[#143D32]">
            Expense Breakdown
          </h2>
        </div>

        {categories.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="h-72 min-w-0 monthly-report-expense-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categories.map((item) => ({ name: getValue(item, ["category", "categoryName"], "Other"), value: Number(getValue(item, ["amount", "totalAmount", "totalExpenses"], 0)) }))} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3}>
                    {categories.map((item, index) => <Cell key={`slice-${index}`} fill={["#143D32", "#72A58B", "#D7F36A", "#E88989", "#7BA7D7", "#B49AD8", "#F0B77A", "#8BC6C1"][index % 8]} />)}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="h-72 min-w-0 monthly-report-expense-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories.map((item) => ({ category: getValue(item, ["category", "categoryName"], "Other"), amount: Number(getValue(item, ["amount", "totalAmount", "totalExpenses"], 0)) }))} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" tickFormatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} />
                  <YAxis type="category" dataKey="category" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar dataKey="amount" name="Expenses" fill="#72A58B" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        <div className="mintora-static-chart" style={{ marginBottom: "22px" }}>
          {categories.length > 0 && (() => {
            const pieColors = ["#143D32", "#72A58B", "#D7F36A", "#E88989", "#7BA7D7", "#B49AD8", "#F0B77A", "#8BC6C1"];
            let running = 0;
            const segments = categories.map((item, index) => {
              const amount = Number(getValue(item, ["amount", "totalAmount", "totalExpenses"], 0));
              const pct = expenses > 0 ? (amount / expenses) * 100 : 0;
              const start = running;
              running += pct;
              return `${pieColors[index % pieColors.length]} ${start}% ${running}%`;
            });
            return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "22px", margin: "0 0 18px", flexWrap: "wrap" }}>
              <div style={{ width: "150px", height: "150px", borderRadius: "50%", background: `conic-gradient(${segments.join(",")})`, position: "relative", flexShrink: 0 }}>
                <div style={{ position: "absolute", inset: "38px", borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#143D32", fontSize: "10px", fontWeight: 700 }}>TOTAL<br/>{formatCurrency(expenses)}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "10px", color: "#143D32" }}>
                {categories.map((item, index) => <div key={`pie-legend-${index}`} style={{ display: "flex", alignItems: "center", gap: "7px" }}><span style={{ width: "9px", height: "9px", background: pieColors[index % pieColors.length], display: "inline-block", borderRadius: "2px" }} /><span>{getValue(item, ["category", "categoryName"], "Other")}</span><strong style={{ marginLeft: "5px" }}>{(expenses > 0 ? Number(getValue(item, ["amount", "totalAmount", "totalExpenses"], 0)) / expenses * 100 : 0).toFixed(1)}%</strong></div>)}
              </div>
            </div>;
          })()}
          <h3 style={{ fontSize: "12px", fontWeight: 700, color: "#143D32", marginBottom: "12px" }}>Expenses by category</h3>
          {categories.map((item, index) => {
            const category = getValue(item, ["category", "categoryName"], "Other");
            const amount = Number(getValue(item, ["amount", "totalAmount", "totalExpenses"], 0));
            const colors = ["#143D32", "#72A58B", "#D7F36A", "#E88989", "#7BA7D7", "#B49AD8", "#F0B77A", "#8BC6C1"];
            return <div key={`${category}-print-${index}`} style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", marginBottom: "4px", color: "#143D32" }}><span>{category}</span><strong>{formatCurrency(amount)}</strong></div>
              <div style={{ height: "13px", background: "#edf1ee", borderRadius: "4px", overflow: "hidden" }}><div style={{ width: `${Math.max(expenses > 0 ? amount / expenses * 100 : 0, 1)}%`, height: "100%", background: colors[index % colors.length] }} /></div>
            </div>;
          })}
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            No category expenses recorded for this month.
          </div>
        ) : (
          <div className="space-y-5">
            {categories.map((item, index) => {
              const category = getValue(item, ["category", "categoryName"], "Other");
              const amount = Number(
                getValue(item, ["amount", "totalAmount", "totalExpenses"], 0)
              );

              const percentage = Number(
                getValue(item, ["percentage", "expensePercentage"], expenses > 0 ? (amount / expenses) * 100 : 0)
              );

              return (
                <div key={`${category}-${index}`}>
                  <div className="flex justify-between gap-4 mb-2">
                    <div>
                      <p className="font-medium text-gray-800">{category}</p>
                      <p className="text-xs text-gray-500">
                        {percentage.toFixed(1)}% of expenses
                      </p>
                    </div>

                    <p className="font-semibold text-[#143D32]">
                      {formatCurrency(amount)}
                    </p>
                  </div>

                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#72A58B] rounded-full transition-all"
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BUDGET PERFORMANCE */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 monthly-report-print-card">
        <div className="flex items-center gap-3 mb-6">
          <Target className="text-[#143D32]" size={22} />
          <h2 className="text-xl font-bold text-[#143D32]">
            Budget Performance
          </h2>
        </div>

        {budgets.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            No budgets available for this month.
          </div>
        ) : (
          <div className="space-y-5">
            {budgets.map((item, index) => {
              const category = getValue(item, ["category"], "Other");
              const budget = Number(
                getValue(item, ["budgetLimit", "budgetAmount", "limitAmount"], 0)
              );
              const spent = Number(
                getValue(item, ["spentAmount", "spent", "actualExpense"], 0)
              );

              const percentage = budget > 0 ? (spent / budget) * 100 : 0;

              return (
                <div key={`${category}-${index}`}>
                  <div className="flex justify-between gap-4 mb-2">
                    <div>
                      <p className="font-medium text-gray-800">{category}</p>
                      <p className="text-xs text-gray-500">
                        Spent {formatCurrency(spent)} of {formatCurrency(budget)}
                      </p>
                    </div>

                    <p
                      className={`font-semibold ${
                        percentage > 100
                          ? "text-red-600"
                          : "text-[#143D32]"
                      }`}
                    >
                      {percentage.toFixed(1)}%
                    </p>
                  </div>

                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        percentage > 100 ? "bg-red-500" : "bg-[#D7F36A]"
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    {percentage > 100
                      ? `Over budget by ${formatCurrency(spent - budget)}`
                      : `Remaining ${formatCurrency(budget - spent)}`}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {budgets.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Total Budget</p>
              <p className="text-xl font-bold text-[#143D32] mt-1">
                {formatCurrency(totalBudget)}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Total Budget Spent</p>
              <p className="text-xl font-bold text-[#143D32] mt-1">
                {formatCurrency(totalBudgetSpent)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SAVINGS GOALS */}
      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 monthly-report-print-card">
        <div className="flex items-center gap-3 mb-6">
          <PiggyBank className="text-[#143D32]" size={22} />
          <h2 className="text-xl font-bold text-[#143D32]">
            Savings Performance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Active Goals</p>
            <p className="text-2xl font-bold text-[#143D32] mt-2">
              {getValue(savings, ["activeGoals", "activeGoalCount"], 0)}
            </p>
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Completed Goals</p>
            <p className="text-2xl font-bold text-[#143D32] mt-2">
              {getValue(savings, ["completedGoals", "completedGoalCount"], 0)}
            </p>
          </div>

          <div className="bg-lime-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Total Saved</p>
            <p className="text-2xl font-bold text-[#143D32] mt-2">
              {formatCurrency(
                getValue(savings, ["totalSaved", "totalSavedAmount"], 0)
              )}
            </p>
          </div>
        </div>

        <div className="mt-4 bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-500">Total Goal Target</p>
          <p className="text-xl font-bold text-[#143D32] mt-1">
            {formatCurrency(
              getValue(savings, ["totalTarget", "totalTargetAmount", "totalTargets"], 0)
            )}
          </p>
        </div>
      </div>

      {/* RECOMMENDATIONS */}
      <div className="bg-gradient-to-br from-[#F8F7F2] to-white border border-gray-100 rounded-2xl p-6 monthly-report-print-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-[#D7F36A] text-[#143D32]">
            <Lightbulb size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#143D32]">
              Financial Recommendations
            </h2>
            <p className="text-sm text-gray-500">
              Suggestions based on your financial activity.
            </p>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No recommendations available for this month.
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((item, index) => (
              <div
                key={index}
                className="flex gap-4 bg-white border border-gray-100 rounded-xl p-4"
              >
                <div className="w-8 h-8 rounded-full bg-[#D7F36A] text-[#143D32] flex items-center justify-center shrink-0 font-bold">
                  {index + 1}
                </div>

                <div>
                  {getRecommendationTitle(item) && (
                    <h3 className="font-semibold text-[#143D32] mb-1">
                      {getRecommendationTitle(item)}
                    </h3>
                  )}

                  <p className="text-sm text-gray-600">
                    {getRecommendationText(item)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mintora-print-footer">
        <strong style={{ color: "#143D32", letterSpacing: "1px" }}>MINTORA</strong> · Personal Finance Report · {formatMonth(report?.reportMonth || selectedMonth)}<br />
        This report is generated from the financial information recorded in Mintora for the selected period. Please review entries for accuracy.
      </div>

    </div>
  );
};

export default MonthlyReportPage;
