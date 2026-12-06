
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  X,
  Target,
} from "lucide-react";

import {
  getBudgetsByMonth,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../api/budgetApi";

import { getTransactions } from "../api/transactionApi";

const categories = [
  "Food",
  "Shopping",
  "Transport",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Travel",
  "Rent",
  "Groceries",
  "Other",
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const getMonthName = (date) =>
  date.toLocaleString("en-IN", { month: "long" });

const getBudgetStatus = (spent, limit) => {
  if (limit <= 0) return "normal";
  if (spent >= limit) return "exceeded";
  if (spent >= limit * 0.8) return "warning";
  return "normal";
};

const getStatusStyles = (status) => {
  if (status === "exceeded") {
    return {
      color: "text-red-500",
      bg: "bg-red-500/10",
      bar: "bg-red-500",
      border: "border-red-500/20",
    };
  }

  if (status === "warning") {
    return {
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      bar: "bg-amber-400",
      border: "border-amber-400/20",
    };
  }

  return {
    color: "text-emerald-600",
    bg: "bg-emerald-500/10",
    bar: "bg-emerald-500",
    border: "border-emerald-500/20",
  };
};

const BudgetPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [formData, setFormData] = useState({
    category: "",
    limitAmount: "",
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const budgetMonth = `${year}-${String(month).padStart(2, "0")}-01`;

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [budgetData, transactionData] = await Promise.all([
        getBudgetsByMonth(year, month),
        getTransactions(),
      ]);

      setBudgets(Array.isArray(budgetData) ? budgetData : []);
      setTransactions(
        Array.isArray(transactionData) ? transactionData : []
      );
    } catch (err) {
      console.error("Failed to load budget data:", err);
      setError(
        "Unable to load budget data. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [year, month]);

  const monthlyExpenses = useMemo(() => {
    return transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);

      const isCorrectMonth =
        transactionDate.getFullYear() === year &&
        transactionDate.getMonth() + 1 === month;

      const isExpense =
        String(transaction.type || "").toLowerCase() === "expense";

      return isCorrectMonth && isExpense;
    });
  }, [transactions, year, month]);

  const budgetDetails = useMemo(() => {
    return budgets.map((budget) => {
      const categoryTransactions = monthlyExpenses.filter(
        (transaction) =>
          String(transaction.category || "").toLowerCase() ===
          String(budget.category || "").toLowerCase()
      );

      const spent = categoryTransactions.reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );

      const limit = Number(budget.limitAmount || 0);
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;
      const status = getBudgetStatus(spent, limit);

      return {
        ...budget,
        spent,
        remaining: limit - spent,
        percentage,
        status,
      };
    });
  }, [budgets, monthlyExpenses]);

  const totalBudget = budgetDetails.reduce(
    (total, budget) => total + Number(budget.limitAmount || 0),
    0
  );

  const totalSpent = budgetDetails.reduce(
    (total, budget) => total + budget.spent,
    0
  );

  const totalRemaining = totalBudget - totalSpent;

  const overallPercentage =
    totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const exceededCount = budgetDetails.filter(
    (budget) => budget.status === "exceeded"
  ).length;

  const warningCount = budgetDetails.filter(
    (budget) => budget.status === "warning"
  ).length;

  const unbudgetedExpenses = useMemo(() => {
    const budgetedCategories = budgets.map((budget) =>
      String(budget.category || "").toLowerCase()
    );

    return monthlyExpenses
      .filter(
        (transaction) =>
          !budgetedCategories.includes(
            String(transaction.category || "").toLowerCase()
          )
      )
      .reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );
  }, [monthlyExpenses, budgets]);

  const goToPreviousMonth = () => {
    setCurrentDate((prev) => {
      return new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
    });
  };

  const goToNextMonth = () => {
    setCurrentDate((prev) => {
      return new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
    });
  };

  const openAddModal = () => {
    setEditingBudget(null);
    setFormData({
      category: "",
      limitAmount: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category,
      limitAmount: String(budget.limitAmount),
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingBudget(null);
    setFormData({
      category: "",
      limitAmount: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const amount = Number(formData.limitAmount);

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a valid budget amount.");
      return;
    }

    const payload = {
      category: formData.category,
      limitAmount: amount,
      budgetMonth,
    };

    setSaving(true);

    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, payload);
      } else {
        await createBudget(payload);
      }

      closeModal();
      await loadData();
    } catch (err) {
      console.error("Budget save failed:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save budget. A budget for this category and month may already exist."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (budget) => {
    const confirmed = window.confirm(
      `Delete the ${budget.category} budget for ${getMonthName(currentDate)} ${year}?`
    );

    if (!confirmed) return;

    try {
      await deleteBudget(budget.id);
      await loadData();
    } catch (err) {
      console.error("Budget delete failed:", err);
      window.alert("Unable to delete this budget.");
    }
  };

  const availableCategories = categories.filter((category) => {
    return !budgets.some(
      (budget) =>
        String(budget.category).toLowerCase() ===
          category.toLowerCase() &&
        (!editingBudget || budget.id !== editingBudget.id)
    );
  });

  return (
    <div className="min-h-full space-y-7 text-[#143D32]">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#72A58B] font-medium">
            Personal Finance
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Budget Management
          </h1>

          <p className="mt-1 text-sm text-[#143D32]/60">
            Set limits, track spending and stay on target.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 font-semibold text-white transition hover:bg-[#1b5243]"
        >
          <Plus size={18} />
          Create Budget
        </button>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-between rounded-2xl border border-[#143D32]/10 bg-white p-4 shadow-sm">
        <button
          onClick={goToPreviousMonth}
          className="rounded-xl p-2 transition hover:bg-[#143D32]/5"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="text-center">
          <h2 className="text-lg font-bold">
            {getMonthName(currentDate)} {year}
          </h2>
          <p className="text-xs text-[#143D32]/50">
            Monthly budgets
          </p>
        </div>

        <button
          onClick={goToNextMonth}
          className="rounded-xl p-2 transition hover:bg-[#143D32]/5"
          aria-label="Next month"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Total Budget */}
        <div className="rounded-2xl border border-[#143D32]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#143D32]/60">Total Budget</p>

            <div className="rounded-xl bg-[#143D32]/5 p-2">
              <Target size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold">
            {formatCurrency(totalBudget)}
          </h3>

          <p className="mt-2 text-xs text-[#143D32]/50">
            Allocated for this month
          </p>
        </div>

        {/* Total Spent */}
        <div className="rounded-2xl border border-[#143D32]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#143D32]/60">Total Spent</p>

            <div className="rounded-xl bg-red-500/10 p-2 text-red-500">
              <Wallet size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold">
            {formatCurrency(totalSpent)}
          </h3>

          <p className="mt-2 text-xs text-[#143D32]/50">
            Across budgeted categories
          </p>
        </div>

        {/* Remaining */}
        <div className="rounded-2xl border border-[#143D32]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#143D32]/60">Remaining</p>

            <div
              className={`rounded-xl p-2 ${
                totalRemaining < 0
                  ? "bg-red-500/10 text-red-500"
                  : "bg-emerald-500/10 text-emerald-600"
              }`}
            >
              <CheckCircle2 size={19} />
            </div>
          </div>

          <h3
            className={`mt-4 text-2xl font-bold ${
              totalRemaining < 0 ? "text-red-500" : ""
            }`}
          >
            {formatCurrency(totalRemaining)}
          </h3>

          <p className="mt-2 text-xs text-[#143D32]/50">
            Budget minus spending
          </p>
        </div>

        {/* Overall Progress */}
        <div className="rounded-2xl border border-[#143D32]/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#143D32]/60">Overall Usage</p>

            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-500">
              <AlertTriangle size={19} />
            </div>
          </div>

          <h3 className="mt-4 text-2xl font-bold">
            {overallPercentage.toFixed(1)}%
          </h3>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#143D32]/10">
            <div
              className={`h-full rounded-full transition-all ${
                overallPercentage >= 100
                  ? "bg-red-500"
                  : overallPercentage >= 80
                  ? "bg-amber-400"
                  : "bg-emerald-500"
              }`}
              style={{
                width: `${Math.min(overallPercentage, 100)}%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-[#143D32]/50">
            {formatCurrency(totalSpent)} of {formatCurrency(totalBudget)}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {(exceededCount > 0 || warningCount > 0) && (
        <div className="space-y-3">

          {exceededCount > 0 && (
            <div className="flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
              <AlertTriangle
                className="mt-0.5 shrink-0 text-red-500"
                size={20}
              />

              <div>
                <h3 className="font-semibold text-red-600">
                  Budget exceeded
                </h3>

                <p className="text-sm text-red-600/80">
                  {exceededCount}{" "}
                  {exceededCount === 1
                    ? "category has"
                    : "categories have"}{" "}
                  exceeded their monthly budget.
                </p>
              </div>
            </div>
          )}

          {warningCount > 0 && (
            <div className="flex gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
              <AlertTriangle
                className="mt-0.5 shrink-0 text-amber-500"
                size={20}
              />

              <div>
                <h3 className="font-semibold text-amber-600">
                  Spending approaching limit
                </h3>

                <p className="text-sm text-amber-600/80">
                  {warningCount}{" "}
                  {warningCount === 1
                    ? "category has"
                    : "categories have"}{" "}
                  used at least 80% of their budget.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Budget List */}
      <div className="rounded-2xl border border-[#143D32]/10 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Category Budgets</h2>

            <p className="mt-1 text-sm text-[#143D32]/50">
              Track each category's spending against its limit.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#143D32]/10 border-t-[#143D32]" />

            <p className="mt-4 text-sm text-[#143D32]/50">
              Loading budgets...
            </p>
          </div>
        ) : error && !modalOpen ? (
          <div className="rounded-xl bg-red-500/5 p-5 text-center text-red-500">
            {error}

            <button
              onClick={loadData}
              className="mt-3 block mx-auto rounded-lg bg-[#143D32] px-4 py-2 text-sm text-white"
            >
              Retry
            </button>
          </div>
        ) : budgets.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#143D32]/5">
              <Target size={28} className="text-[#143D32]/50" />
            </div>

            <h3 className="mt-4 text-lg font-semibold">
              No budgets yet
            </h3>

            <p className="mt-2 text-sm text-[#143D32]/50">
              Start by creating a budget for a spending category.
            </p>

            <button
              onClick={openAddModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 font-semibold text-white"
            >
              <Plus size={18} />
              Create your first budget
            </button>
          </div>
        ) : (
          <div className="space-y-5">

            {budgetDetails.map((budget) => {
              const styles = getStatusStyles(budget.status);

              return (
                <div
                  key={budget.id}
                  className={`rounded-2xl border ${styles.border} p-4 sm:p-5`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="flex-1">

                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold">
                          {budget.category}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${styles.bg} ${styles.color}`}
                        >
                          {budget.status === "exceeded"
                            ? "Exceeded"
                            : budget.status === "warning"
                            ? "Near Limit"
                            : "On Track"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">

                        <span className="font-semibold">
                          {formatCurrency(budget.spent)}
                        </span>

                        <span className="text-[#143D32]/50">
                          of {formatCurrency(budget.limitAmount)}
                        </span>
                      </div>

                      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#143D32]/10">
                        <div
                          className={`h-full rounded-full transition-all ${styles.bar}`}
                          style={{
                            width: `${Math.min(
                              Math.max(budget.percentage, 0),
                              100
                            )}%`,
                          }}
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">

                        <span className={`${styles.color} font-medium`}>
                          {budget.percentage.toFixed(1)}% used
                        </span>

                        <span
                          className={
                            budget.remaining < 0
                              ? "font-medium text-red-500"
                              : "text-[#143D32]/60"
                          }
                        >
                          {budget.remaining < 0
                            ? `${formatCurrency(
                                Math.abs(budget.remaining)
                              )} over budget`
                            : `${formatCurrency(
                                budget.remaining
                              )} remaining`}
                        </span>
                      </div>

                    </div>

                    <div className="flex shrink-0 items-center gap-2">

                      <button
                        onClick={() => openEditModal(budget)}
                        className="rounded-xl border border-[#143D32]/10 p-2.5 transition hover:bg-[#143D32]/5"
                        title="Edit budget"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(budget)}
                        className="rounded-xl border border-red-500/10 p-2.5 text-red-500 transition hover:bg-red-500/5"
                        title="Delete budget"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Unbudgeted Spending */}
      {!loading && unbudgetedExpenses > 0 && (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-1 shrink-0 text-amber-500"
              size={20}
            />

            <div>
              <h3 className="font-semibold text-amber-600">
                Expenses outside your budgets
              </h3>

              <p className="mt-1 text-sm text-[#143D32]/60">
                You have spent{" "}
                <span className="font-semibold text-amber-600">
                  {formatCurrency(unbudgetedExpenses)}
                </span>{" "}
                in categories without a budget for this month.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-[#F8F7F2] shadow-2xl">

            <div className="flex items-center justify-between border-b border-[#143D32]/10 p-5">

              <div>
                <h2 className="text-xl font-bold">
                  {editingBudget
                    ? "Edit Budget"
                    : "Create Budget"}
                </h2>

                <p className="mt-1 text-sm text-[#143D32]/50">
                  {getMonthName(currentDate)} {year}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-xl p-2 transition hover:bg-[#143D32]/5"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-5"
            >

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category
                </label>

                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  disabled={Boolean(editingBudget)}
                  className="w-full rounded-xl border border-[#143D32]/10 bg-white px-4 py-3 outline-none transition focus:border-[#143D32]/40 disabled:opacity-70"
                >
                  <option value="">
                    Select a category
                  </option>

                  {(editingBudget
                    ? [editingBudget.category]
                    : availableCategories
                  ).map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                {editingBudget && (
                  <p className="mt-2 text-xs text-[#143D32]/50">
                    Category cannot be changed when editing.
                  </p>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Monthly Limit (₹)
                </label>

                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter budget amount"
                  value={formData.limitAmount}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      limitAmount: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#143D32]/10 bg-white px-4 py-3 outline-none transition focus:border-[#143D32]/40"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-[#143D32]/10 px-4 py-3 font-semibold transition hover:bg-[#143D32]/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#143D32] px-4 py-3 font-semibold text-white transition hover:bg-[#1b5243] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingBudget
                    ? "Update Budget"
                    : "Create Budget"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BudgetPage;
