
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Target,
  Plus,
  Wallet,
  TrendingUp,
  CalendarDays,
  Trophy,
  ArrowUpRight,
  PiggyBank,
  LoaderCircle,
  AlertCircle,
  Trash2,
} from "lucide-react";

import {
  getSavingsGoals,
  createSavingsGoal,
  depositToSavingsGoal,
  deleteSavingsGoal,
  withdrawFromSavingsGoal,
} from "../api/savingsGoalApi";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const SavingsGoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deletingGoalId, setDeletingGoalId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [savingGoalAction, setSavingGoalAction] = useState(null);
  const [savingAmount, setSavingAmount] = useState("");
  const [savingActionType, setSavingActionType] = useState("deposit");
  const [savingActionError, setSavingActionError] = useState("");
  const [savingActionLoading, setSavingActionLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [goalForm, setGoalForm] = useState({
    title: "",
    description: "",
    targetAmount: "",
    initialSaved: "",
    targetDate: "",
  });

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSavingsGoals();
      setGoals(data);
    } catch (err) {
      console.error("Failed to fetch savings goals:", err);
      setError("Unable to load your savings goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setCreateError("");

    const targetAmount = Number(goalForm.targetAmount);
    const initialSaved = Number(goalForm.initialSaved || 0);

    if (!goalForm.title.trim() || targetAmount <= 0 || initialSaved < 0) {
      setCreateError("Please enter a title and valid amounts.");
      return;
    }
    if (initialSaved > targetAmount) {
      setCreateError("Initial savings cannot exceed the target amount.");
      return;
    }

    try {
      setCreating(true);
      const created = await createSavingsGoal({
        title: goalForm.title.trim(),
        description: goalForm.description.trim(),
        targetAmount,
        targetDate: goalForm.targetDate || null,
      });

      if (initialSaved > 0) {
        await depositToSavingsGoal(created.id, initialSaved);
      }

      setShowCreateModal(false);
      setGoalForm({
        title: "",
        description: "",
        targetAmount: "",
        initialSaved: "",
        targetDate: "",
      });
      await fetchGoals();
    } catch (err) {
      console.error("Failed to create savings goal:", err);
      setCreateError(
        "Goal creation failed. Please check the details and try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCompletedGoal = async (goal) => {
    if (goal.status !== "COMPLETED") return;
    const confirmed = window.confirm(`Remove the completed goal "${goal.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      setDeletingGoalId(goal.id);
      setDeleteError("");
      await deleteSavingsGoal(goal.id);
      await fetchGoals();
    } catch (err) {
      console.error("Failed to delete savings goal:", err);
      setDeleteError(`Unable to remove "${goal.title}". Please try again.`);
    } finally {
      setDeletingGoalId(null);
    }
  };


  const openSavingsAction = (goal, type) => {
    setSavingGoalAction(goal);
    setSavingActionType(type);
    setSavingAmount("");
    setSavingActionError("");
  };

  const handleSavingsAction = async (e) => {
    e.preventDefault();
    const amount = Number(savingAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setSavingActionError("Enter an amount greater than zero.");
      return;
    }
    if (savingActionType === "withdraw" && amount > Number(savingGoalAction.savedAmount || 0)) {
      setSavingActionError("You cannot withdraw more than the amount saved.");
      return;
    }
    try {
      setSavingActionLoading(true);
      setSavingActionError("");
      if (savingActionType === "deposit") {
        await depositToSavingsGoal(savingGoalAction.id, amount);
      } else {
        await withdrawFromSavingsGoal(savingGoalAction.id, amount);
      }
      setSavingGoalAction(null);
      await fetchGoals();
    } catch (err) {
      console.error("Savings goal update failed:", err);
      setSavingActionError("Unable to update this goal. Please try again.");
    } finally {
      setSavingActionLoading(false);
    }
  };

  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.targetAmount || 0),
    0
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.savedAmount || 0),
    0
  );

  const totalRemaining = goals.reduce(
    (sum, goal) => sum + Number(goal.remainingAmount || 0),
    0
  );

  const completedGoals = goals.filter(
    (goal) => goal.status === "COMPLETED"
  ).length;

  const activeGoals = goals.filter(
    (goal) => goal.status === "ACTIVE"
  ).length;

  const overallProgress =
    totalTarget > 0
      ? Math.min((totalSaved / totalTarget) * 100, 100)
      : 0;

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return "bg-[#143D32]";
    if (percentage >= 75) return "bg-[#72A58B]";
    if (percentage >= 40) return "bg-[#A5C59A]";
    return "bg-[#D7F36A]";
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] p-4 sm:p-6 lg:p-8 text-[#143D32]">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-xl bg-[#143D32] p-2">
                <Target size={20} className="text-[#D7F36A]" />
              </div>

              <span className="text-sm font-semibold tracking-wide text-[#72A58B]">
                FINANCIAL PLANNING
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Savings Goals
            </h1>

            <p className="mt-2 text-sm text-[#6B8278]">
              Turn your financial dreams into achievable milestones.
            </p>
          </div>

          <button
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#143D32] px-5 py-3 font-semibold text-white transition hover:bg-[#205746]"
          >
            <Plus size={18} />
            Create Goal
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <LoaderCircle
                size={36}
                className="animate-spin text-[#143D32]"
              />
              <p className="text-sm text-[#6B8278]">
                Loading your savings goals...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-red-500" size={22} />

              <div>
                <p className="font-semibold text-red-700">
                  Something went wrong
                </p>
                <p className="mt-1 text-sm text-red-600">{error}</p>
              </div>
            </div>

            <button
              onClick={fetchGoals}
              className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {deleteError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {deleteError}
            <button onClick={() => setDeleteError("")} className="ml-3 font-semibold underline">Dismiss</button>
          </div>
        )}

        {/* Dashboard */}
        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {/* Total Saved */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-[#143D32] p-6 text-white shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-white/10 p-3">
                    <Wallet className="text-[#D7F36A]" size={22} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-[#D7F36A]"
                  />
                </div>

                <p className="mt-5 text-sm text-white/70">
                  Total Saved
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {formatCurrency(totalSaved)}
                </h2>

                <p className="mt-2 text-xs text-white/60">
                  Across all savings goals
                </p>
              </motion.div>

              {/* Total Target */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="rounded-3xl border border-[#E5E9DF] bg-white p-6 shadow-sm"
              >
                <div className="rounded-xl bg-[#F0F5E8] p-3 w-fit">
                  <Target className="text-[#143D32]" size={22} />
                </div>

                <p className="mt-5 text-sm text-[#6B8278]">
                  Total Target
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {formatCurrency(totalTarget)}
                </h2>

                <p className="mt-2 text-xs text-[#6B8278]">
                  Combined goal amounts
                </p>
              </motion.div>

              {/* Remaining */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-3xl border border-[#E5E9DF] bg-white p-6 shadow-sm"
              >
                <div className="rounded-xl bg-[#FFF6DF] p-3 w-fit">
                  <TrendingUp className="text-[#9B792C]" size={22} />
                </div>

                <p className="mt-5 text-sm text-[#6B8278]">
                  Remaining
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {formatCurrency(totalRemaining)}
                </h2>

                <p className="mt-2 text-xs text-[#6B8278]">
                  Amount left to achieve goals
                </p>
              </motion.div>

              {/* Completed */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-3xl border border-[#E5E9DF] bg-white p-6 shadow-sm"
              >
                <div className="rounded-xl bg-[#E9F5E9] p-3 w-fit">
                  <Trophy className="text-[#143D32]" size={22} />
                </div>

                <p className="mt-5 text-sm text-[#6B8278]">
                  Completed Goals
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {completedGoals}
                </h2>

                <p className="mt-2 text-xs text-[#6B8278]">
                  {activeGoals} active{" "}
                  {activeGoals === 1 ? "goal" : "goals"}
                </p>
              </motion.div>
            </div>

            {/* Overall Progress */}
            <div className="rounded-3xl border border-[#E5E9DF] bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Overall Savings Progress
                  </h2>

                  <p className="mt-1 text-sm text-[#6B8278]">
                    Your progress toward all financial goals
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-3xl font-bold">
                    {overallProgress.toFixed(1)}%
                  </p>

                  <p className="text-sm text-[#6B8278]">
                    {formatCurrency(totalSaved)} saved
                  </p>
                </div>
              </div>

              <div className="mt-6 h-4 overflow-hidden rounded-full bg-[#EDF0E8]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full bg-[#143D32]"
                />
              </div>

              <div className="mt-3 flex justify-between text-sm text-[#6B8278]">
                <span>{formatCurrency(totalSaved)}</span>
                <span>{formatCurrency(totalTarget)}</span>
              </div>
            </div>

            {/* Goals */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Your Goals
                  </h2>

                  <p className="mt-1 text-sm text-[#6B8278]">
                    Track every milestone along your journey.
                  </p>
                </div>

                <span className="rounded-full bg-[#E9EFE5] px-3 py-1.5 text-sm font-semibold">
                  {goals.length} {goals.length === 1 ? "Goal" : "Goals"}
                </span>
              </div>

              {goals.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#C8D5C7] bg-white p-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E9EFE5]">
                    <PiggyBank
                      size={30}
                      className="text-[#143D32]"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-bold">
                    No savings goals yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm text-[#6B8278]">
                    Start building your future by creating your
                    first savings goal.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {goals.map((goal, index) => {
                    const progress = Math.min(
                      Number(goal.progressPercentage || 0),
                      100
                    );

                    const completed =
                      goal.status === "COMPLETED";

                    return (
                      <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="rounded-3xl border border-[#E5E9DF] bg-white p-6 shadow-sm transition hover:shadow-md"
                      >
                        {/* Card Header */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div
                              className={`rounded-2xl p-3 ${
                                completed
                                  ? "bg-[#143D32]"
                                  : "bg-[#E9EFE5]"
                              }`}
                            >
                              {completed ? (
                                <Trophy
                                  size={23}
                                  className="text-[#D7F36A]"
                                />
                              ) : (
                                <Target
                                  size={23}
                                  className="text-[#143D32]"
                                />
                              )}
                            </div>

                            <div>
                              <h3 className="text-lg font-bold">
                                {goal.title}
                              </h3>

                              {goal.description && (
                                <p className="mt-1 text-sm text-[#6B8278]">
                                  {goal.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              completed
                                ? "bg-[#143D32] text-[#D7F36A]"
                                : "bg-[#EEF3E9] text-[#143D32]"
                            }`}
                          >
                            {goal.status}
                          </span>
                        </div>

                        {/* Amounts */}
                        <div className="mt-7 flex items-end justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#6B8278]">
                              Saved so far
                            </p>

                            <p className="mt-1 text-2xl font-bold">
                              {formatCurrency(goal.savedAmount)}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-[#6B8278]">
                              Target
                            </p>

                            <p className="mt-1 font-semibold">
                              {formatCurrency(goal.targetAmount)}
                            </p>
                          </div>
                        </div>

                        {/* Progress */}
                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-semibold">
                              Progress
                            </span>

                            <span className="text-sm font-bold">
                              {progress.toFixed(2)}%
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-[#EDF0E8]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 0.8 }}
                              className={`h-full rounded-full ${getProgressColor(
                                progress
                              )}`}
                            />
                          </div>
                        </div>

                        {/* Remaining */}
                        <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#F8F7F2] p-4">
                          <div>
                            <p className="text-xs text-[#6B8278]">
                              Remaining
                            </p>

                            <p className="mt-1 font-bold">
                              {formatCurrency(
                                goal.remainingAmount
                              )}
                            </p>
                          </div>

                          {goal.targetDate && (
                            <div className="text-right">
                              <div className="flex items-center justify-end gap-1.5 text-xs text-[#6B8278]">
                                <CalendarDays size={14} />
                                Target date
                              </div>

                              <p className="mt-1 text-sm font-semibold">
                                {new Date(
                                  `${goal.targetDate}T00:00:00`
                                ).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Savings Actions */}
                        {!completed && (
                          <div className="mt-5 grid grid-cols-2 gap-3">
                            <button type="button" onClick={() => openSavingsAction(goal, "deposit")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143D32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#205746]">
                              <Plus size={16} /> Add Savings
                            </button>
                            <button type="button" onClick={() => openSavingsAction(goal, "withdraw")} disabled={Number(goal.savedAmount || 0) <= 0} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE5D9] bg-[#F8F7F2] px-4 py-3 text-sm font-semibold text-[#143D32] transition hover:bg-[#EDF0E8] disabled:opacity-50">
                              <TrendingUp size={16} className="rotate-180" /> Withdraw
                            </button>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="mt-5 flex items-center justify-between">
                          <p className="text-xs text-[#6B8278]">
                            {completed
                              ? "Congratulations! Goal achieved."
                              : "Keep saving toward your goal."}
                          </p>

                          {completed && (
                            <div className="flex items-center gap-3">
                              <Trophy
                                size={20}
                                className="text-[#143D32]"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteCompletedGoal(goal)}
                                disabled={deletingGoalId === goal.id}
                                title="Remove completed goal"
                                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                              >
                                {deletingGoalId === goal.id ? (
                                  <LoaderCircle size={15} className="animate-spin" />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                                {deletingGoalId === goal.id ? "Removing..." : "Remove"}
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>


      {/* Add Savings / Withdraw Modal */}
      {savingGoalAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="w-full max-w-md rounded-3xl bg-[#F8F7F2] p-6 shadow-2xl sm:p-8">
            <div className="mb-6">
              <div className="mb-3 inline-flex rounded-xl bg-[#143D32] p-3"><Wallet size={22} className="text-[#D7F36A}" /></div>
              <h2 className="text-2xl font-bold">{savingActionType === "deposit" ? "Add Savings" : "Withdraw Savings"}</h2>
              <p className="mt-1 text-sm text-[#6B8278]">{savingGoalAction.title} · Currently saved {formatCurrency(savingGoalAction.savedAmount)}</p>
            </div>
            <form onSubmit={handleSavingsAction} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Amount (₹)</label>
                <input autoFocus required type="number" min="0.01" step="0.01" value={savingAmount} onChange={(e) => setSavingAmount(e.target.value)} placeholder="Enter amount" className="w-full rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]" />
              </div>
              {savingActionError && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{savingActionError}</div>}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setSavingGoalAction(null)} disabled={savingActionLoading} className="rounded-xl border border-[#DDE5D9] px-5 py-3 font-semibold text-[#143D32] hover:bg-white">Cancel</button>
                <button type="submit" disabled={savingActionLoading} className="flex items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 font-semibold text-white hover:bg-[#205746] disabled:opacity-60">
                  {savingActionLoading ? <LoaderCircle size={18} className="animate-spin" /> : <Plus size={18} />}
                  {savingActionLoading ? "Processing..." : savingActionType === "deposit" ? "Add Amount" : "Withdraw Amount"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-lg rounded-3xl bg-[#F8F7F2] p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex rounded-xl bg-[#143D32] p-3">
                  <Target size={22} className="text-[#D7F36A]" />
                </div>
                <h2 className="text-2xl font-bold">Create a Savings Goal</h2>
                <p className="mt-1 text-sm text-[#6B8278]">
                  Give your next milestone a name and a target.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl px-3 py-2 text-xl text-[#6B8278] hover:bg-white"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Goal name</label>
                <input
                  required
                  maxLength={100}
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  placeholder="e.g. Buy a new laptop"
                  className="w-full rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Description <span className="font-normal text-[#6B8278]">(optional)</span></label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={goalForm.description}
                  onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })}
                  placeholder="What are you saving for?"
                  className="w-full resize-none rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Target amount (₹)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={goalForm.targetAmount}
                    onChange={(e) => setGoalForm({ ...goalForm, targetAmount: e.target.value })}
                    placeholder="50000"
                    className="w-full rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Already saved (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={goalForm.initialSaved}
                    onChange={(e) => setGoalForm({ ...goalForm, initialSaved: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Target date <span className="font-normal text-[#6B8278]">(optional)</span></label>
                <input
                  type="date"
                  value={goalForm.targetDate}
                  onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5D9] bg-white px-4 py-3 outline-none focus:border-[#143D32]"
                />
              </div>

              {createError && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {createError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="rounded-xl border border-[#DDE5D9] px-5 py-3 font-semibold text-[#143D32] hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 font-semibold text-white hover:bg-[#205746] disabled:opacity-60"
                >
                  {creating ? <LoaderCircle size={18} className="animate-spin" /> : <Plus size={18} />}
                  {creating ? "Creating..." : "Create Goal"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoalsPage;
