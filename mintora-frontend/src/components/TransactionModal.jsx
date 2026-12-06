import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Tag,
  FileText,
  Wallet,
} from "lucide-react";

const expenseCategories = [
  "Food & Dining",
  "Shopping",
  "Transport",
  "Housing",
  "Entertainment",
  "Healthcare",
  "Education",
  "Bills & Utilities",
  "Travel",
  "Other",
];

const incomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
];

function TransactionModal({ onClose, onSubmit, loading = false, initialData = null }) {
  const [type, setType] = useState(initialData?.type || "EXPENSE");
  const [title, setTitle] = useState(initialData?.title || "");
  const [amount, setAmount] = useState(
    initialData?.amount != null ? String(initialData.amount) : ""
  );
  const [category, setCategory] = useState(initialData?.category || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [date, setDate] = useState(
    initialData?.date || new Date().toISOString().split("T")[0]
  );
  const [error, setError] = useState("");

  // Refresh form values when switching between add/edit transactions.
  useEffect(() => {
    setType(initialData?.type || "EXPENSE");
    setTitle(initialData?.title || "");
    setAmount(initialData?.amount != null ? String(initialData.amount) : "");
    setCategory(initialData?.category || "");
    setDescription(initialData?.description || "");
    setDate(initialData?.date || new Date().toISOString().split("T")[0]);
    setError("");
  }, [initialData]);

  const categories =
    type === "EXPENSE" ? expenseCategories : incomeCategories;

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a transaction title.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    if (!date) {
      setError("Please select a date.");
      return;
    }

    const transactionData = {
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      description: description.trim(),
      date,
    };

    try {
      await onSubmit(transactionData);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to save transaction. Please try again."
      );
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center bg-[#143D32]/40 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !loading) {
            onClose();
          }
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-lg max-h-[calc(100vh-24px)] sm:max-h-[90vh] bg-[#F8F7F2] rounded-3xl shadow-2xl overflow-y-auto overscroll-contain"
        >
          {/* Header */}
          <div className="px-6 sm:px-8 pt-7 pb-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#D7F36A] flex items-center justify-center mb-4">
                  <Wallet size={21} className="text-[#143D32]" />
                </div>

                <h2 className="text-2xl font-bold text-[#143D32]">
                  {initialData ? "Edit transaction" : "Add transaction"}
                </h2>

                <p className="text-sm text-[#143D32]/50 mt-1">
                  {initialData ? "Update the details of this transaction." : "Record where your money moves."}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="p-2 rounded-xl hover:bg-[#143D32]/5 transition disabled:opacity-50"
              >
                <X size={20} className="text-[#143D32]/60" />
              </button>
            </div>
          </div>

          {/* Type Selector */}
          <div className="px-6 sm:px-8">
            <div className="grid grid-cols-2 p-1.5 bg-white rounded-2xl border border-[#143D32]/10">
              <button
                type="button"
                onClick={() => handleTypeChange("EXPENSE")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  type === "EXPENSE"
                    ? "bg-[#143D32] text-white shadow-sm"
                    : "text-[#143D32]/50 hover:bg-[#F4F5EF]"
                }`}
              >
                <ArrowDownLeft size={18} />
                Expense
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("INCOME")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  type === "INCOME"
                    ? "bg-[#D7F36A] text-[#143D32] shadow-sm"
                    : "text-[#143D32]/50 hover:bg-[#F4F5EF]"
                }`}
              >
                <ArrowUpRight size={18} />
                Income
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="px-6 sm:px-8 py-6 space-y-5">
              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-[#143D32]/60 mb-2">
                  Amount
                </label>

                <div className="flex items-center bg-white border border-[#143D32]/10 rounded-2xl px-4 py-3.5 focus-within:border-[#72A58B] transition">
                  <span className="text-xl font-semibold text-[#143D32]/40 mr-3">
                    ₹
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    required
                    className="w-full bg-transparent outline-none text-2xl font-bold text-[#143D32] placeholder:text-[#143D32]/20"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-[#143D32]/60 mb-2">
                  Transaction title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grocery shopping"
                  maxLength={100}
                  required
                  className="w-full bg-white border border-[#143D32]/10 rounded-2xl px-4 py-3.5 outline-none focus:border-[#72A58B] transition text-sm text-[#143D32] placeholder:text-[#143D32]/30"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-[#143D32]/60 mb-2">
                  Category
                </label>

                <div className="relative">
                  <Tag
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#143D32]/35"
                  />

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="w-full appearance-none bg-white border border-[#143D32]/10 rounded-2xl pl-11 pr-4 py-3.5 outline-none focus:border-[#72A58B] transition text-sm text-[#143D32]"
                  >
                    <option value="">Select category</option>

                    {category && !categories.includes(category) && (
                      <option value={category}>{category}</option>
                    )}
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-[#143D32]/60 mb-2">
                  Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#143D32]/35 pointer-events-none"
                  />

                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-white border border-[#143D32]/10 rounded-2xl pl-11 pr-4 py-3.5 outline-none focus:border-[#72A58B] transition text-sm text-[#143D32]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-[#143D32]/60 mb-2">
                  Description <span className="font-normal">(optional)</span>
                </label>

                <div className="relative">
                  <FileText
                    size={17}
                    className="absolute left-4 top-4 text-[#143D32]/35"
                  />

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add some details..."
                    maxLength={500}
                    rows={3}
                    className="w-full resize-none bg-white border border-[#143D32]/10 rounded-2xl pl-11 pr-4 py-3.5 outline-none focus:border-[#72A58B] transition text-sm text-[#143D32] placeholder:text-[#143D32]/30"
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="p-3 rounded-xl bg-[#F5E8E5] text-[#B55B4C] text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 sm:px-8 pb-7">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="flex-1 py-3.5 rounded-2xl border border-[#143D32]/10 bg-white text-[#143D32] font-semibold text-sm hover:bg-[#F4F5EF] transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 py-3.5 rounded-2xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60 ${
                    type === "EXPENSE"
                      ? "bg-[#143D32] text-white hover:bg-[#1C5142]"
                      : "bg-[#D7F36A] text-[#143D32] hover:bg-[#E3FA85]"
                  }`}
                >
                  {loading ? (initialData ? "Updating..." : "Saving...") : (initialData ? "Update transaction" : "Save transaction")}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default TransactionModal;
