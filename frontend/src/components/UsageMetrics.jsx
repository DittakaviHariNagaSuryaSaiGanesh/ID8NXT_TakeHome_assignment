import MetricCard from "./MetricCard";
import { formatNumber, formatMoney } from "../utils/formatters";

export default function UsageMetrics({ rows, loading, error }) {
  const totals = rows.reduce(
    (sum, row) => ({
      requests: sum.requests + row.requests,
      errors: sum.errors + row.errors,
      cost: sum.cost + row.cost_usd,
    }),
    { requests: 0, errors: 0, cost: 0 },
  );
  const available = !loading && !error;
  const errorRate = totals.requests
    ? (totals.errors / totals.requests) * 100
    : 0;
  const metrics = [
    {
      label: "Total requests",
      value: formatNumber(totals.requests),
      note: "Requests served",
      icon: "↗",
      color: "mint",
    },
    {
      label: "Total errors",
      value: formatNumber(totals.errors),
      note: "Failed requests",
      icon: "!",
      color: "peach",
    },
    {
      label: "Error rate",
      value: `${errorRate.toFixed(2)}%`,
      note: "Errors / total requests",
      icon: "≈",
      color: "lavender",
    },
    {
      label: "Cloud spend",
      value: formatMoney(totals.cost),
      note: "Usage cost in USD",
      icon: "$",
      color: "blue",
    },
  ];

  return (
    <>
      <div className="section-caption">
        <span>
          <i className="tiny-dot" /> CURRENT PAGE SNAPSHOT
        </span>
        <span>Metrics reflect the records on this page</span>
      </div>
      <section
        className="metrics"
        aria-label="Current page metrics"
        aria-busy={loading}
      >
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            {...metric}
            value={available ? metric.value : "—"}
          />
        ))}
      </section>
    </>
  );
}
