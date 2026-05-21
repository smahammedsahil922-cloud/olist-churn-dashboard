import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie, Legend
} from "recharts";

// ── Real data from olist_orders_dataset.csv ──────────────────────────────────
const KPI = {
  totalOrders: 99441,
  uniqueCustomers: 99441,
  deliveredRate: 97.0,
  cancelledRate: 0.6,
  onTimeRate: 93.2,
  atRisk: 1722,
  avgDelayDays: -11.9, // negative = delivered early on avg
  lateDeliveryRate: 6.8,
};

const monthlyOrders = [
  { month: "Mar '17", orders: 2682 },
  { month: "Apr '17", orders: 2404 },
  { month: "May '17", orders: 3700 },
  { month: "Jun '17", orders: 3245 },
  { month: "Jul '17", orders: 4026 },
  { month: "Aug '17", orders: 4331 },
  { month: "Sep '17", orders: 4285 },
  { month: "Oct '17", orders: 4631 },
  { month: "Nov '17", orders: 7544 },
  { month: "Dec '17", orders: 5673 },
  { month: "Jan '18", orders: 7269 },
  { month: "Feb '18", orders: 6728 },
  { month: "Mar '18", orders: 7211 },
  { month: "Apr '18", orders: 6939 },
  { month: "May '18", orders: 6873 },
  { month: "Jun '18", orders: 6167 },
  { month: "Jul '18", orders: 6292 },
  { month: "Aug '18", orders: 6512 },
];

const quarterlyOrders = [
  { q: "Q4 '16", orders: 325 },
  { q: "Q1 '17", orders: 5262 },
  { q: "Q2 '17", orders: 9349 },
  { q: "Q3 '17", orders: 12642 },
  { q: "Q4 '17", orders: 17848 },
  { q: "Q1 '18", orders: 21208 },
  { q: "Q2 '18", orders: 19979 },
  { q: "Q3 '18", orders: 12820 },
];

const cancelRateByMonth = [
  { month: "Jan '17", rate: 0.4 },
  { month: "Feb '17", rate: 1.0 },
  { month: "Mar '17", rate: 1.2 },
  { month: "Apr '17", rate: 0.7 },
  { month: "May '17", rate: 0.8 },
  { month: "Jun '17", rate: 0.5 },
  { month: "Jul '17", rate: 0.7 },
  { month: "Aug '17", rate: 0.6 },
  { month: "Sep '17", rate: 0.5 },
  { month: "Oct '17", rate: 0.6 },
  { month: "Nov '17", rate: 0.5 },
  { month: "Dec '17", rate: 0.2 },
  { month: "Jan '18", rate: 0.5 },
  { month: "Feb '18", rate: 1.1 },
  { month: "Mar '18", rate: 0.4 },
  { month: "Apr '18", rate: 0.2 },
  { month: "May '18", rate: 0.3 },
  { month: "Jun '18", rate: 0.3 },
  { month: "Jul '18", rate: 0.7 },
  { month: "Aug '18", rate: 1.3 },
];

const orderStatusData = [
  { name: "Delivered", value: 96478, color: "#22c55e" },
  { name: "Shipped", value: 1107, color: "#3b82f6" },
  { name: "Cancelled", value: 625, color: "#ef4444" },
  { name: "Unavailable", value: 609, color: "#f97316" },
  { name: "Invoiced", value: 314, color: "#a855f7" },
  { name: "Processing", value: 301, color: "#eab308" },
];

const dowOrders = [
  { day: "Mon", orders: 16196 },
  { day: "Tue", orders: 15963 },
  { day: "Wed", orders: 15552 },
  { day: "Thu", orders: 14761 },
  { day: "Fri", orders: 14122 },
  { day: "Sun", orders: 11960 },
  { day: "Sat", orders: 10887 },
];

const deliveryPerf = [
  { name: "On-time", value: 89936, color: "#22c55e" },
  { name: "Late", value: 6534, color: "#ef4444" },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function fmt(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n.toString();
}

const ACCENT = "#f97316";
const ACCENT2 = "#3b82f6";
const MUTED = "#64748b";
const BORDER = "#1e293b";
const CARD = "#0f172a";
const BG = "#020617";
const GREEN = "#22c55e";
const RED = "#ef4444";

const tt = {
  contentStyle: { background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12, color: "#e2e8f0" },
  labelStyle: { color: "#94a3b8", fontWeight: 500 },
  itemStyle: { color: "#e2e8f0" },
  cursor: { fill: "rgba(255,255,255,0.04)" },
};

// ── Sub-components ────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, color = "#e2e8f0", flag }) {
  return (
    <div style={{
      background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12,
      padding: "18px 20px", display: "flex", flexDirection: "column", gap: 6,
    }}>
      <span style={{ fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 28, fontWeight: 700, color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{value}</span>
      {sub && <span style={{ fontSize: 12, color: flag === "bad" ? RED : flag === "good" ? GREEN : MUTED }}>{sub}</span>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 3, height: 16, background: ACCENT, borderRadius: 2 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em" }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function ChartCard({ title, height = 220, children }) {
  return (
    <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "18px 20px" }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#cbd5e1", marginBottom: 16 }}>{title}</div>
      <div style={{ height }}>{children}</div>
    </div>
  );
}

// ── Custom Tooltip ─────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label, unit = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={tt.contentStyle}>
      <div style={{ ...tt.labelStyle, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || "#e2e8f0" }}>
          {p.name}: <strong>{typeof p.value === "number" ? p.value.toLocaleString() : p.value}{unit}</strong>
        </div>
      ))}
    </div>
  );
}

// ── Risk Badge ─────────────────────────────────────────────────────────────
function RiskBadge({ label, count, pct, color, bg }) {
  return (
    <div style={{ background: bg, border: `1px solid ${color}30`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0", fontFamily: "'DM Mono', monospace" }}>{count.toLocaleString()}</div>
      <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{pct}% of orders</div>
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const [view, setView] = useState("monthly");

  return (
    <div style={{
      background: BG, minHeight: "100vh", fontFamily: "'Inter', 'DM Sans', sans-serif",
      color: "#e2e8f0", padding: "24px 20px", boxSizing: "border-box",
    }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#f8fafc" }}>
            Olist E-Commerce
          </h1>
          <span style={{
            fontSize: 11, fontWeight: 600, padding: "3px 10px",
            background: "#f97316" + "20", color: ACCENT, borderRadius: 20,
            border: `1px solid ${ACCENT}40`, letterSpacing: "0.06em"
          }}>CHURN &amp; RETENTION DASHBOARD</span>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>
          99,441 orders · Sep 2016 – Aug 2018 · Dataset: olist_orders_dataset.csv
        </p>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 24 }}>
        <KpiCard label="Total Orders" value="99.4k" sub="Sep 2016 – Aug 2018" />
        <KpiCard label="Delivered Rate" value="97.0%" sub="96,478 orders" color={GREEN} flag="good" />
        <KpiCard label="Cancellation Rate" value="0.6%" sub="625 cancelled" color={RED} flag="bad" />
        <KpiCard label="On-Time Delivery" value="93.2%" sub="89,936 on-time" color={GREEN} flag="good" />
        <KpiCard label="Late Deliveries" value="6.8%" sub="6,534 late orders" color={RED} flag="bad" />
        <KpiCard label="At-Risk Orders" value="1,722" sub="In transit / processing" color="#f97316" flag="bad" />
      </div>

      {/* Risk segmentation */}
      <div style={{ marginBottom: 24 }}>
        <Section title="Churn Risk Segmentation">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
            <RiskBadge label="High Risk — Cancelled" count={625} pct={0.6} color="#ef4444" bg="#1a0a0a" />
            <RiskBadge label="High Risk — Unavailable" count={609} pct={0.6} color="#f97316" bg="#1a100a" />
            <RiskBadge label="Medium Risk — In Transit" count={1107} pct={1.1} color="#eab308" bg="#141200" />
            <RiskBadge label="Medium — Late Delivery" count={6534} pct={6.6} color="#a78bfa" bg="#0f0a1a" />
            <RiskBadge label="Low Risk — On-Time" count={89936} pct={90.5} color="#22c55e" bg="#0a1a0e" />
          </div>
        </Section>
      </div>

      {/* Order Volume Chart */}
      <div style={{ marginBottom: 24 }}>
        <Section title="Order Volume Trend">
          <ChartCard
            title={
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{view === "monthly" ? "Monthly Orders" : "Quarterly Orders"}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  {["monthly", "quarterly"].map(v => (
                    <button key={v} onClick={() => setView(v)} style={{
                      fontSize: 11, padding: "4px 10px", borderRadius: 6, cursor: "pointer",
                      border: `1px solid ${view === v ? ACCENT : BORDER}`,
                      background: view === v ? ACCENT + "20" : "transparent",
                      color: view === v ? ACCENT : MUTED, fontWeight: 600,
                    }}>{v.charAt(0).toUpperCase() + v.slice(1)}</button>
                  ))}
                </div>
              </div>
            }
            height={230}
          >
            <ResponsiveContainer width="100%" height="100%">
              {view === "monthly" ? (
                <LineChart data={monthlyOrders} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} tickFormatter={fmt} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="orders" stroke={ACCENT} strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: ACCENT }} name="Orders" />
                </LineChart>
              ) : (
                <BarChart data={quarterlyOrders} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="q" tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} tickFormatter={fmt} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" radius={[4, 4, 0, 0]} name="Orders">
                    {quarterlyOrders.map((_, i) => (
                      <Cell key={i} fill={i === 5 ? ACCENT : ACCENT2} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </ChartCard>
        </Section>
      </div>

      {/* Row: Cancellation Rate + Order Status + Delivery */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <Section title="Cancellation Rate (%)">
          <ChartCard title="Monthly Cancellation Rate" height={200}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cancelRateByMonth} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: MUTED }} tickLine={false} axisLine={false} interval={3} />
                <YAxis tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} domain={[0, 1.6]} tickFormatter={v => v + "%"} />
                <Tooltip content={<CustomTooltip unit="%" />} />
                <Bar dataKey="rate" name="Cancel Rate" radius={[3, 3, 0, 0]}>
                  {cancelRateByMonth.map((d, i) => (
                    <Cell key={i} fill={d.rate > 1.0 ? RED : d.rate > 0.6 ? "#f97316" : "#3b82f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Section>

        <Section title="Order Status Breakdown">
          <ChartCard title="Order Status Distribution" height={200}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={orderStatusData} cx="50%" cy="50%" outerRadius={75} innerRadius={40}
                  dataKey="value" nameKey="name" paddingAngle={2}>
                  {orderStatusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip
                  contentStyle={tt.contentStyle}
                  formatter={(v) => [v.toLocaleString(), ""]}
                />
                <Legend
                  iconSize={8} iconType="circle"
                  formatter={(v) => <span style={{ fontSize: 11, color: "#94a3b8" }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Section>
      </div>

      {/* Row: Day of Week + Delivery Performance */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <Section title="Orders by Day of Week">
          <ChartCard title="Peak Order Days" height={200}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dowOrders} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: MUTED }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: MUTED }} tickLine={false} axisLine={false} tickFormatter={fmt} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="orders" name="Orders" radius={[4, 4, 0, 0]}>
                  {dowOrders.map((d, i) => (
                    <Cell key={i} fill={i === 0 ? ACCENT : ACCENT2 + "cc"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Section>

        <Section title="Delivery Performance">
          <ChartCard title="On-Time vs Late Deliveries" height={200}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deliveryPerf} cx="50%" cy="50%" outerRadius={75} innerRadius={40}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {deliveryPerf.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={tt.contentStyle} formatter={v => [v.toLocaleString(), ""]} />
                <Legend iconSize={8} iconType="circle"
                  formatter={v => <span style={{ fontSize: 11, color: "#94a3b8" }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Section>
      </div>

      {/* Insight panel */}
      <Section title="Key Insights">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {[
            { icon: "📈", title: "Peak in Nov 2017", body: "7,544 orders — highest month, likely Black Friday. Seasonal spike of 63% above the October baseline." },
            { icon: "⚠️", title: "Aug 2018 cancellation spike", body: "1.3% cancel rate — highest in the dataset. Signals a potential fulfilment or supply issue worth investigating." },
            { icon: "🚚", title: "93.2% on-time delivery", body: "6.8% late rate (6,534 orders). Late deliveries are the top churn risk signal for e-commerce customers." },
            { icon: "📅", title: "Weekday-heavy ordering", body: "Monday is peak (16,196 orders). Saturday is lowest (10,887). Retention campaigns perform better Mon–Wed." },
            { icon: "🔴", title: "1,722 at-risk orders", body: "Orders in 'shipped', 'processing', or 'invoiced' state — unresolved orders are the most immediate churn risk." },
            { icon: "📉", title: "Growth plateau in 2018", body: "Q1 2018 peaked at 21,208 orders. Q2 dropped 5.8%. Early signs of market saturation or competitive pressure." },
          ].map((ins, i) => (
            <div key={i} style={{
              background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10,
              padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{ins.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{ins.title}</span>
              </div>
              <p style={{ fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.6 }}>{ins.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Footer */}
      <div style={{ marginTop: 28, paddingTop: 16, borderTop: `1px solid ${BORDER}`, fontSize: 11, color: "#475569", textAlign: "center" }}>
        Data source: olist_orders_dataset.csv · 99,441 rows · Olist Brazilian E-Commerce
      </div>
    </div>
  );
}
