import React, { useEffect, useState } from "react";
import { api } from "../api";
import { SalesReport } from "../types";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
export const SalesAnalytics: React.FC = () => {
  const [from, setFrom] = useState(today()); const [to, setTo] = useState(today());
  const [report, setReport] = useState<SalesReport | null>(null); const [error, setError] = useState("");
  const load = async () => { setError(""); try { setReport(await api.getSalesReport(from, to)); } catch (e) { setError(e instanceof Error ? e.message : "Could not load report"); } };
  useEffect(() => { void load(); }, []);
  return <section style={{ maxWidth: 1000, margin: "2rem auto", padding: "0 1rem" }}>
    <h1>Sales Analytics</h1><p>Completed orders only · dates use Asia/Bangkok business days</p>
    <form onSubmit={(e) => { e.preventDefault(); void load(); }} style={{ display: "flex", flexWrap: "wrap", alignItems: "end", gap: 12, padding: 16, background: "white", border: "1px solid #e2e8f0", borderRadius: 10 }}>
      <label>From (Bangkok)<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} required /></label><label>To (Bangkok)<input type="date" value={to} onChange={(e) => setTo(e.target.value)} required /></label><button>Run report</button>
    </form>
    {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
    {report && <><div style={{ display: "flex", gap: 12, margin: "16px 0" }}><div style={{ padding: 18, background: "white", borderRadius: 10 }}>Completed orders <strong>{report.orderCount}</strong></div><div style={{ padding: 18, background: "white", borderRadius: 10 }}>Revenue <strong>฿{report.revenue.toFixed(2)}</strong></div></div>
      <h2>Top 5 items</h2><div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}><thead><tr><th align="left">Item</th><th>Quantity</th><th>Snapshot revenue</th></tr></thead><tbody>{report.topItems.map((item) => <tr key={item.menuItemId}><td>{item.name}</td><td align="center">{item.quantity}</td><td align="right">฿{item.revenue.toFixed(2)}</td></tr>)}</tbody></table></div>
      <h2>Daily totals</h2><div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}><thead><tr><th align="left">Bangkok date</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>{report.dailyTotals.map((day) => <tr key={day.date}><td>{day.date}</td><td align="center">{day.orderCount}</td><td align="right">฿{day.revenue.toFixed(2)}</td></tr>)}</tbody></table></div>
    </>}
  </section>;
};
