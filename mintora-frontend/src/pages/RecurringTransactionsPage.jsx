import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Repeat, Plus, Search, CalendarDays, Wallet, PauseCircle, PlayCircle,
  Pencil, Trash2, X, RefreshCw, AlertCircle, CheckCircle2, ArrowUpRight,
  ArrowDownRight, Clock3
} from "lucide-react";
import {
  getRecurringTransactions, createRecurringTransaction,
  updateRecurringTransaction, toggleRecurringTransaction,
  deleteRecurringTransaction
} from "../api/recurringTransactionApi";

const CATEGORIES = ["Food", "Shopping", "Transport", "Bills", "Entertainment", "Health", "Education", "Travel", "Rent", "Groceries", "Salary", "Investment", "Other"];
const FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];
const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value || 0));
const niceFrequency = (value) => value ? value.charAt(0) + value.slice(1).toLowerCase() : "—";
const dateLabel = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No date";
const monthlyEquivalent = (item) => {
  const amount = Number(item.amount || 0);
  switch (item.frequency) {
    case "DAILY": return amount * 30.4375;
    case "WEEKLY": return amount * 4.345;
    case "YEARLY": return amount / 12;
    default: return amount;
  }
};

const blankForm = () => ({ title: "", amount: "", type: "EXPENSE", category: "Bills", description: "", frequency: "MONTHLY", startDate: new Date().toISOString().slice(0, 10), endDate: "" });

export default function RecurringTransactionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm());
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try { setItems(await getRecurringTransactions()); }
    catch (e) { setError(e?.response?.data?.message || "Couldn't load recurring transactions. Please try again."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => items.filter((item) => {
    const matchesSearch = `${item.title} ${item.category} ${item.description || ""}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "ALL" || (filter === "ACTIVE" && item.active) || (filter === "PAUSED" && !item.active) || (filter === "EXPENSE" && item.type === "EXPENSE") || (filter === "INCOME" && item.type === "INCOME");
    return matchesSearch && matchesFilter;
  }), [items, search, filter]);

  const activeItems = items.filter((i) => i.active);
  const activeExpenses = activeItems.filter((i) => i.type === "EXPENSE");
  const monthlyCommitments = activeExpenses.reduce((sum, item) => sum + monthlyEquivalent(item), 0);
  const upcoming = activeItems.filter((i) => i.nextRunDate).sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate)).slice(0, 4);
  const pausedCount = items.filter((i) => !i.active).length;

  const openCreate = () => { setEditing(null); setForm(blankForm()); setModalOpen(true); };
  const openEdit = (item) => { setEditing(item); setForm({ title: item.title || "", amount: item.amount ?? "", type: item.type || "EXPENSE", category: item.category || "Other", description: item.description || "", frequency: item.frequency || "MONTHLY", startDate: item.startDate || "", endDate: item.endDate || "" }); setModalOpen(true); };
  const closeModal = () => { if (!saving) { setModalOpen(false); setEditing(null); } };
  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleSave = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    const payload = { ...form, amount: Number(form.amount), startDate: form.startDate, endDate: form.endDate || null };
    try {
      if (editing) await updateRecurringTransaction(editing.id, payload);
      else await createRecurringTransaction(payload);
      setModalOpen(false); setEditing(null); setNotice(editing ? "Recurring schedule updated." : "Recurring schedule created."); await load();
    } catch (e) { setError(e?.response?.data?.message || "Unable to save recurring schedule."); }
    finally { setSaving(false); }
  };

  const handleToggle = async (item) => {
    try { await toggleRecurringTransaction(item.id); setNotice(item.active ? "Schedule paused." : "Schedule resumed."); await load(); }
    catch (e) { setError(e?.response?.data?.message || "Unable to change schedule status."); }
  };
  const handleDelete = async (item) => {
    if (!window.confirm(`Delete recurring schedule “${item.title}”?`)) return;
    try { await deleteRecurringTransaction(item.id); setNotice("Recurring schedule deleted."); await load(); }
    catch (e) { setError(e?.response?.data?.message || "Unable to delete schedule."); }
  };

  return (
    <div className="min-h-full bg-[#F8F7F2] text-[#143D32] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#E8EFE8] px-3 py-1 text-xs font-semibold text-[#47745F]"><Repeat size={14}/> MONEY ON AUTOPILOT</div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Recurring transactions</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#6D8177]">Manage subscriptions, bills, regular income and scheduled payments in one place.</p>
          </div>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#143D32] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#205443]"><Plus size={18}/> Add recurring</button>
        </div>

        {notice && <div className="flex items-center gap-2 rounded-xl border border-[#C9DDCE] bg-[#EDF5EE] p-3 text-sm text-[#32634D]"><CheckCircle2 size={17}/>{notice}<button className="ml-auto" onClick={() => setNotice("")}><X size={16}/></button></div>}
        {error && <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span><button className="ml-auto" onClick={() => setError("")}><X size={16}/></button></div>}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Monthly commitments" value={currency(monthlyCommitments)} detail="Active expense schedules" icon={<Wallet size={20}/>} />
          <SummaryCard label="Active schedules" value={activeItems.length} detail="Currently running" icon={<Repeat size={20}/>} />
          <SummaryCard label="Upcoming" value={upcoming.length} detail="Next scheduled items" icon={<CalendarDays size={20}/>} />
          <SummaryCard label="Paused" value={pausedCount} detail="Temporarily stopped" icon={<PauseCircle size={20}/>} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <section className="rounded-3xl border border-[#E6E8DF] bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Your schedules</h2><p className="mt-1 text-sm text-[#819188]">Manage and monitor each recurring item.</p></div><button onClick={load} title="Refresh" className="rounded-xl border border-[#E5E9E1] p-2.5 hover:bg-[#F4F5EF]"><RefreshCw size={17}/></button></div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9AA89F]"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search recurring transactions..." className="w-full rounded-xl border border-[#E6E8DF] bg-[#FBFCFA] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#72A58B]"/></div>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-[#E6E8DF] bg-[#FBFCFA] px-3 py-3 text-sm outline-none"><option value="ALL">All</option><option value="ACTIVE">Active</option><option value="PAUSED">Paused</option><option value="EXPENSE">Expenses</option><option value="INCOME">Income</option></select>
            </div>
            {loading ? <div className="space-y-3">{[1,2,3].map((n) => <div key={n} className="h-24 animate-pulse rounded-2xl bg-[#F2F4EF]"/> )}</div> : filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-[#DCE3DB] py-14 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1E9]"><Repeat/></div><p className="font-semibold">No recurring transactions found</p><p className="mt-1 text-sm text-[#829188]">Create a schedule or adjust your search.</p><button onClick={openCreate} className="mt-4 rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white">Add recurring</button></div> : <div className="space-y-3">
              {filtered.map((item, index) => <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }} className="rounded-2xl border border-[#E8EBE4] p-4 transition hover:border-[#C9D8CB] hover:shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className="flex min-w-0 flex-1 items-center gap-3"><div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.type === "INCOME" ? "bg-[#E8F4EB] text-[#43815C]" : "bg-[#F1F0E9] text-[#68796D]"}`}>{item.type === "INCOME" ? <ArrowDownRight size={21}/> : <ArrowUpRight size={21}/>}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate font-semibold">{item.title}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.active ? "bg-[#E9F4EB] text-[#43815C]" : "bg-[#F0F1EF] text-[#78857D]"}`}>{item.active ? "Active" : "Paused"}</span></div><div className="mt-1 flex flex-wrap gap-x-2 text-xs text-[#829188]"><span>{item.category}</span><span>·</span><span>{niceFrequency(item.frequency)}</span><span>·</span><span>Next: {dateLabel(item.nextRunDate)}</span></div>{item.description && <p className="mt-1 truncate text-xs text-[#9AA69F]">{item.description}</p>}</div></div><div className="flex items-center justify-between gap-3 sm:justify-end"><div className="text-right"><div className={`text-lg font-bold ${item.type === "INCOME" ? "text-[#43815C]" : "text-[#143D32]"}`}>{item.type === "INCOME" ? "+" : "−"}{currency(item.amount)}</div><div className="text-xs text-[#829188]">{niceFrequency(item.frequency)}</div></div><div className="flex items-center gap-1"><button onClick={() => handleToggle(item)} title={item.active ? "Pause" : "Resume"} className="rounded-xl p-2.5 text-[#658272] hover:bg-[#F0F4EF]">{item.active ? <PauseCircle size={18}/> : <PlayCircle size={18}/>}</button><button onClick={() => openEdit(item)} title="Edit" className="rounded-xl p-2.5 text-[#658272] hover:bg-[#F0F4EF]"><Pencil size={17}/></button><button onClick={() => handleDelete(item)} title="Delete" className="rounded-xl p-2.5 text-red-500 hover:bg-red-50"><Trash2 size={17}/></button></div></div></div>
              </motion.div>)}
            </div>}
          </section>

          <section className="rounded-3xl bg-[#143D32] p-5 text-white sm:p-6">
            <div className="flex items-center gap-2 text-[#D7F36A]"><Clock3 size={19}/><span className="text-sm font-semibold">Coming up</span></div><h2 className="mt-2 text-xl font-bold">Next scheduled</h2><p className="mt-1 text-sm text-white/60">Your next active recurring items.</p>
            <div className="mt-5 space-y-3">{loading ? <div className="h-24 animate-pulse rounded-2xl bg-white/10"/> : upcoming.length === 0 ? <div className="rounded-2xl border border-white/15 p-4 text-sm text-white/60">No upcoming active schedules.</div> : upcoming.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.08] p-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><CalendarDays size={18}/></div><div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.title}</p><p className="text-xs text-white/55">{dateLabel(item.nextRunDate)} · {niceFrequency(item.frequency)}</p></div><p className="text-sm font-semibold whitespace-nowrap">{item.type === "INCOME" ? "+" : "−"}{currency(item.amount)}</p></div>)}</div>
            <div className="mt-6 rounded-2xl border border-[#D7F36A]/20 bg-[#D7F36A]/10 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-[#D7F36A]">Monthly estimate</p><p className="mt-1 text-2xl font-bold">{currency(monthlyCommitments)}</p><p className="mt-1 text-xs text-white/55">Estimated monthly expense commitment from active schedules.</p></div>
          </section>
        </div>
      </div>

      {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"><div className="my-auto w-full max-w-xl rounded-3xl bg-[#FBFCFA] p-5 shadow-2xl sm:p-7"><div className="mb-5 flex items-start justify-between"><div><h2 className="text-xl font-bold">{editing ? "Edit schedule" : "New recurring transaction"}</h2><p className="mt-1 text-sm text-[#819188]">Set up a payment or income that repeats.</p></div><button onClick={closeModal} className="rounded-xl p-2 hover:bg-[#EEF1EA]"><X size={18}/></button></div>
        <form onSubmit={handleSave} className="space-y-4"><div><label className="mb-1.5 block text-sm font-medium">Title</label><input required maxLength={120} value={form.title} onChange={(e) => updateForm("title", e.target.value)} placeholder="e.g. Monthly rent" className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#72A58B]"/></div><div className="grid grid-cols-2 gap-3"><div><label className="mb-1.5 block text-sm font-medium">Amount (₹)</label><input required min="0.01" step="0.01" type="number" value={form.amount} onChange={(e) => updateForm("amount", e.target.value)} placeholder="0.00" className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#72A58B]"/></div><div><label className="mb-1.5 block text-sm font-medium">Type</label><select value={form.type} onChange={(e) => updateForm("type", e.target.value)} className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none"><option value="EXPENSE">Expense</option><option value="INCOME">Income</option></select></div></div><div className="grid grid-cols-2 gap-3"><div><label className="mb-1.5 block text-sm font-medium">Category</label><select value={form.category} onChange={(e) => updateForm("category", e.target.value)} className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none">{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div><div><label className="mb-1.5 block text-sm font-medium">Frequency</label><select value={form.frequency} onChange={(e) => updateForm("frequency", e.target.value)} className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none">{FREQUENCIES.map((frequency) => <option key={frequency} value={frequency}>{niceFrequency(frequency)}</option>)}</select></div></div><div><label className="mb-1.5 block text-sm font-medium">Description <span className="font-normal text-[#9AA69F]">(optional)</span></label><textarea rows={2} maxLength={500} value={form.description} onChange={(e) => updateForm("description", e.target.value)} className="w-full resize-none rounded-xl border border-[#E2E7DF] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#72A58B]"/></div><div className="grid grid-cols-2 gap-3"><div><label className="mb-1.5 block text-sm font-medium">Start date</label><input required type="date" value={form.startDate} onChange={(e) => updateForm("startDate", e.target.value)} className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3 py-3 text-sm outline-none"/></div><div><label className="mb-1.5 block text-sm font-medium">End date <span className="font-normal text-[#9AA69F]">(optional)</span></label><input type="date" min={form.startDate || undefined} value={form.endDate} onChange={(e) => updateForm("endDate", e.target.value)} className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3 py-3 text-sm outline-none"/></div></div><div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" disabled={saving} onClick={closeModal} className="rounded-xl border border-[#E2E7DF] px-4 py-3 text-sm font-semibold hover:bg-[#F0F2EC]">Cancel</button><button type="submit" disabled={saving} className="rounded-xl bg-[#143D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#205443] disabled:opacity-60">{saving ? "Saving..." : editing ? "Save changes" : "Create schedule"}</button></div></form></div></div>}
    </div>
  );
}

function SummaryCard({ label, value, detail, icon }) {
  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-[#E6E8DF] bg-white p-5"><div className="flex items-center justify-between"><span className="text-sm text-[#819188]">{label}</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1E9] text-[#47745F]">{icon}</span></div><p className="mt-3 text-2xl font-bold tracking-tight">{value}</p><p className="mt-1 text-xs text-[#9AA69F]">{detail}</p></motion.div>;
}
