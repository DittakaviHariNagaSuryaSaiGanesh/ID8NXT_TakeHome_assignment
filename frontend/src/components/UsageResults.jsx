import UsageTable from "./UsageTable";

export default function UsageResults({
  rows,
  loading,
  error,
  onRetry,
  onReset,
}) {
  if (loading) {
    return (
      <div className="state" role="status">
        <span className="spinner" />
        Loading service usage…
      </div>
    );
  }

  if (error) {
    return (
      <div className="state error" role="alert">
        <span className="state-symbol">!</span>
        <h3>Couldn’t load your data</h3>
        <p>{error}</p>
        <button className="button secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="state">
        <span className="state-symbol">⌕</span>
        <h3>No records found</h3>
        <p>Try a different search or a wider date range.</p>
        <button className="button secondary" onClick={onReset}>
          Clear filters
        </button>
      </div>
    );
  }

  return <UsageTable rows={rows} />;
}
