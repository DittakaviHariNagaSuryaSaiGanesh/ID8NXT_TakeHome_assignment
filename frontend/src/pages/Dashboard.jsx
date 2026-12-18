import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FilterBar from "../components/FilterBar";
import Pagination from "../components/Pagination";
import UsageMetrics from "../components/UsageMetrics";
import UsageResults from "../components/UsageResults";
import useServiceUsage from "../hooks/useServiceUsage";
import { formatNumber } from "../utils/formatters";

const EMPTY_DATES = { startDate: "", endDate: "" };
const INITIAL_QUERY = { ...EMPTY_DATES, search: "", page: 1, limit: 10 };

export default function Dashboard() {
  const [dates, setDates] = useState(EMPTY_DATES);
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [validation, setValidation] = useState("");
  const { rows, pagination, loading, error, refresh } = useServiceUsage(query);
  const available = !loading && !error;
  const activeFilters = Boolean(
    query.search || query.startDate || query.endDate,
  );

  function search(value) {
    setQuery((current) => ({ ...current, search: value, page: 1 }));
  }

  function applyDates() {
    if (dates.startDate && dates.endDate && dates.startDate > dates.endDate) {
      setValidation("Start date must be on or before end date.");
      return;
    }
    setValidation("");
    setQuery((current) => ({ ...current, ...dates, page: 1 }));
  }

  function reset() {
    setDates(EMPTY_DATES);
    setQuery((current) => ({ ...INITIAL_QUERY, limit: current.limit }));
    setValidation("");
  }

  return (
    <div className="app-shell">
      <Header />
      <main id="main">
        <div className="breadcrumb">
          Workspace <span>/</span> Observability <span>/</span>{" "}
          <strong>Service usage</strong>
        </div>
        <section className="page-heading">
          <div>
            <div className="eyebrow">YOUR INFRASTRUCTURE, AT A GLANCE</div>
            <h1>
              Service overview<span>.</span>
            </h1>
            <p>A clear view of your requests, reliability, and cloud spend.</p>
          </div>
          <button
            className="button secondary refresh"
            onClick={refresh}
            disabled={loading}
          >
            <span aria-hidden="true">↻</span> Refresh data
          </button>
        </section>
        <UsageMetrics rows={rows} loading={loading} error={error} />
        <section className="data-panel" aria-labelledby="usage-heading">
          <div className="panel-heading">
            <div>
              <h2 id="usage-heading">
                Usage explorer
                <span className="badge">
                  {available ? formatNumber(pagination?.total || 0) : "—"}{" "}
                  records
                </span>
              </h2>
              <p>Explore daily performance across your services and regions.</p>
            </div>
            <span className={`data-label ${error ? "disconnected" : ""}`}>
              <i />{" "}
              {loading
                ? "Connecting…"
                : error
                  ? "Connection unavailable"
                  : "API connected"}
            </span>
          </div>
          <FilterBar
            search={query.search}
            dates={dates}
            validation={validation}
            onSearchChange={search}
            onDatesChange={setDates}
            onApply={applyDates}
            onReset={reset}
          />
          <div className="results-caption">
            <span>
              {activeFilters
                ? "Filtered service activity"
                : "All service activity"}
            </span>
            <span>Daily usage · USD</span>
          </div>
          <UsageResults
            rows={rows}
            loading={loading}
            error={error}
            onRetry={refresh}
            onReset={reset}
          />
          <Pagination
            page={query.page}
            limit={query.limit}
            pagination={pagination}
            rowCount={rows.length}
            disabled={!available}
            onPageChange={(page) =>
              setQuery((current) => ({ ...current, page }))
            }
            onLimitChange={(limit) =>
              setQuery((current) => ({ ...current, limit, page: 1 }))
            }
          />
        </section>
        <Footer />
      </main>
    </div>
  );
}
