import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, Wallet, TrendingUp, Lightbulb, RefreshCw } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { getTransactions } from "../api/transactionApi";

const GREEN = "#143D32";
const LIME = "#D7F36A";
const COLORS = ["#143D32", "#72A58B", "#D7F36A", "#8CA6A0", "#B6C7BE", "#6B8E7A", "#E5B86B", "#9CA3AF", "#C58B8B", "#A78BFA"];
const money = (v) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(v || 0));
const dateOf = (t) => { const d = new Date(t?.date); return Number.isNaN(d.getTime()) ? null : d; };
const isExpense = (t) => String(t?.type || "").toLowerCase().includes("expense");
const isIncome = (t) => String(t?.type || "").toLowerCase().includes("income");

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState([]);
  const [period, setPeriod] = useState("6M");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try { const data = await getTransactions(); setTransactions(Array.isArray(data) ? data : []); }
    catch (e) { setError(e?.response?.data?.message || "Couldn't load transaction analytics. Please try again."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - (period === "3M" ? 2 : period === "6M" ? 5 : 11), 1);
    return transactions.filter(t => { const d = dateOf(t); return d && d <= now && d >= cutoff; });
  }, [transactions, period]);

  const stats = useMemo(() => {
    const income = filtered.filter(isIncome).reduce((s,t)=>s+Number(t.amount||0),0);
    const expenses = filtered.filter(isExpense).reduce((s,t)=>s+Number(t.amount||0),0);
    return { income, expenses, net: income-expenses, savingsRate: income > 0 ? ((income-expenses)/income)*100 : 0 };
  }, [filtered]);

  const monthly = useMemo(() => {
    const count = period === "3M" ? 3 : period === "6M" ? 6 : 12;
    const now = new Date();
    const buckets = Array.from({length:count}, (_,i)=> { const d = new Date(now.getFullYear(),now.getMonth()-count+1+i,1); return {key:`${d.getFullYear()}-${d.getMonth()}`, month:d.toLocaleString("en-IN",{month:"short"}), income:0, expenses:0, net:0}; });
    filtered.forEach(t=> { const d=dateOf(t); if(!d)return; const b=buckets.find(x=>x.key===`${d.getFullYear()}-${d.getMonth()}`); if(b){if(isIncome(t))b.income+=Number(t.amount||0); if(isExpense(t))b.expenses+=Number(t.amount||0);} });
    buckets.forEach(b=>b.net=b.income-b.expenses); return buckets;
  }, [filtered, period]);

  const categories = useMemo(() => {
    const map = {}; filtered.filter(isExpense).forEach(t=> { const c=t.category||"Other"; map[c]=(map[c]||0)+Number(t.amount||0); });
    return Object.entries(map).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value);
  }, [filtered]);

  const insights = useMemo(() => {
    const items=[];
    if(stats.income>0) items.push({title: stats.savingsRate>=20 ? "Healthy savings pace" : stats.savingsRate>=0 ? "Savings could improve" : "Spending exceeds income", text: stats.savingsRate>=20 ? `You're retaining about ${Math.round(stats.savingsRate)}% of your income in this period.` : stats.savingsRate>=0 ? `Your current net savings rate is ${Math.round(stats.savingsRate)}%. Try setting a savings target of 20%.` : `Expenses are ${money(Math.abs(stats.net))} higher than income during this period.`, icon:Lightbulb});
    if(categories.length) items.push({title:"Largest spending category", text:`${categories[0].name} is your biggest expense at ${money(categories[0].value)} (${stats.expenses ? Math.round(categories[0].value/stats.expenses*100):0}% of tracked expenses).`, icon:TrendingUp});
    const prev=monthly.length>1?monthly[monthly.length-2]:null, cur=monthly[monthly.length-1];
    if(prev && cur && prev.expenses>0) { const delta=((cur.expenses-prev.expenses)/prev.expenses)*100; items.push({title:"Monthly spending trend",text:delta>0?`Spending is up ${Math.round(delta)}% compared with last month.`:`Spending is down ${Math.round(Math.abs(delta))}% compared with last month.`,icon:ChartNoAxesCombined}); }
    if(!items.length) items.push({title:"Insights will appear here",text:"Add income and expense transactions to unlock your personal financial insights.",icon:Lightbulb});
    return items;
  }, [stats, categories, monthly]);

  const card = (title,value,subtitle,Icon,accent=false) => <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className={`rounded-2xl p-5 border ${accent?"border-transparent":"border-[#143D32]/10"} ${accent?"bg-[#143D32] text-white":"bg-white"}`}><div className="flex justify-between items-start"><p className={`text-sm ${accent?"text-white/70":"text-[#143D32]/60"}`}>{title}</p><div className={`p-2 rounded-xl ${accent?"bg-white/10":"bg-[#F4F5EF"}`}><Icon size={18} className={accent?"text-[#D7F36A]":"text-[#143D32]"}/></div></div><p className="text-2xl font-bold mt-4">{value}</p><p className={`text-xs mt-2 ${accent?"text-white/60":"text-[#143D32]/50"}`}>{subtitle}</p></motion.div>;

  return <div className="min-h-full bg-[#F8F7F2] p-4 md:p-7 text-[#143D32]">
    <div className="flex flex-wrap justify-between items-center gap-4 mb-7"><div><p className="text-xs uppercase tracking-[0.18em] text-[#72A58B] font-semibold">Financial intelligence</p><h1 className="text-2xl md:text-3xl font-bold mt-1">Analytics</h1><p className="text-sm text-[#143D32]/55 mt-1">Understand your money, month by month.</p></div><div className="flex items-center gap-2"><div className="flex bg-white border border-[#143D32]/10 rounded-xl p-1">{["3M","6M","12M"].map(p=><button key={p} onClick={()=>setPeriod(p)} className={`px-3 py-2 rounded-lg text-xs font-semibold ${period===p?"bg-[#143D32] text-white":"text-[#143D32]/60 hover:bg-[#F4F5EF]"}`}>{p}</button>)}</div><button onClick={load} title="Refresh" className="p-3 rounded-xl border border-[#143D32]/10 bg-white hover:bg-[#F4F5EF]"><RefreshCw size={16}/></button></div></div>
    {loading ? <div className="rounded-2xl bg-white border border-[#143D32]/10 p-12 text-center text-[#143D32]/60">Loading your analytics…</div> : error ? <div className="rounded-2xl bg-white border border-red-200 p-6 text-red-700"><p>{error}</p><button onClick={load} className="mt-3 underline">Retry</button></div> : <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">{card("Income",money(stats.income),"Income transactions in selected period",ArrowUpRight)}{card("Expenses",money(stats.expenses),"Expense transactions in selected period",ArrowDownRight)}{card("Net cash flow",money(stats.net),stats.net>=0?"Positive cash flow":"Negative cash flow",Wallet,true)}{card("Savings rate",`${Math.round(stats.savingsRate)}%`,"Net income as a share of income",TrendingUp)}</div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5"><section className="xl:col-span-2 bg-white border border-[#143D32]/10 rounded-2xl p-5"><h2 className="font-bold">Income vs expenses</h2><p className="text-xs text-[#143D32]/50 mt-1">Monthly comparison</p><div className="h-72 mt-5"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthly}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis tickFormatter={v=>`₹${v>=1000?`${v/1000}k`:v}`}/><Tooltip formatter={v=>money(v)}/><Bar dataKey="income" name="Income" fill="#72A58B" radius={[6,6,0,0]}/><Bar dataKey="expenses" name="Expenses" fill={GREEN} radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section>
      <section className="bg-white border border-[#143D32]/10 rounded-2xl p-5"><h2 className="font-bold">Expense breakdown</h2><p className="text-xs text-[#143D32]/50 mt-1">By category</p>{categories.length?<><div className="h-56 mt-3"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>{categories.map((c,i)=><Cell key={c.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>money(v)}/></PieChart></ResponsiveContainer></div><div className="space-y-2 max-h-40 overflow-y-auto">{categories.map((c,i)=><div key={c.name} className="flex items-center justify-between text-sm"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{background:COLORS[i%COLORS.length]}}/>{c.name}</div><span className="font-semibold">{money(c.value)}</span></div>)}</div></>:<div className="h-64 flex items-center justify-center text-sm text-[#143D32]/45">No expense data yet.</div>}</section></div>
      <section className="bg-white border border-[#143D32]/10 rounded-2xl p-5 mb-5"><h2 className="font-bold">Net cash flow trend</h2><p className="text-xs text-[#143D32]/50 mt-1">Income minus expenses</p><div className="h-64 mt-5"><ResponsiveContainer width="100%" height="100%"><LineChart data={monthly}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis tickFormatter={v=>`₹${v>=1000?`${v/1000}k`:v}`}/><Tooltip formatter={v=>money(v)}/><Line type="monotone" dataKey="net" name="Net cash flow" stroke={GREEN} strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer></div></section>
      <section className="bg-white border border-[#143D32]/10 rounded-2xl p-5"><div className="flex items-center gap-2 mb-4"><Lightbulb size={18} className="text-[#72A58B]"/><h2 className="font-bold">Financial insights</h2></div><div className="grid grid-cols-1 md:grid-cols-3 gap-3">{insights.map((item,i)=><div key={i} className="rounded-xl bg-[#F8F7F2] p-4"><div className="flex items-center gap-2 mb-2"><item.icon size={17}/><h3 className="text-sm font-semibold">{item.title}</h3></div><p className="text-sm text-[#143D32]/65 leading-relaxed">{item.text}</p></div>)}</div></section>
    </>}
  </div>;
}
