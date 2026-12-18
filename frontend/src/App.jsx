import { useEffect, useState } from 'react';

const initialFilters = { search: '', startDate: '', endDate: '' };
const number = value => new Intl.NumberFormat('en-US').format(value);
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const formatDate = value => new Date(`${value}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' });

export default function App() {
  const [draft, setDraft] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validation, setValidation] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    Object.entries(filters).forEach(([key, value]) => { if (value.trim()) query.set(key, value.trim()); });
    setLoading(true);
    setError('');
    fetch(`/api/filterdata?${query}`, { signal: controller.signal })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.message || 'Unable to load service usage.');
        return body;
      })
      .then(body => { if (!controller.signal.aborted) setPayload(body); })
      .catch(cause => { if (!controller.signal.aborted) setError(cause.message || 'Unable to connect to the server.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, page, limit, refresh]);

  function search(value) {
    setDraft(current => ({ ...current, search: value }));
    setFilters(current => ({ ...current, search: value }));
    setPage(1);
  }

  function apply(event) {
    event.preventDefault();
    if (draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
      setValidation('Start date must be on or before end date.');
      return;
    }
    setValidation('');
    setPage(1);
    setFilters({ ...draft });
  }

  function reset() {
    setDraft(initialFilters);
    setFilters(initialFilters);
    setPage(1);
    setValidation('');
  }

  const rows = payload?.result || [];
  const pagination = payload?.pagination;
  const totals = rows.reduce((sum, row) => ({ requests: sum.requests + row.requests, errors: sum.errors + row.errors, cost: sum.cost + row.cost_usd }), { requests: 0, errors: 0, cost: 0 });
  const available = !loading && !error;
  const activeFilters = Object.values(filters).some(Boolean);

  return <div className="app-shell">
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="#main"><span className="brand-icon">◉</span> orbit<span className="brand-divider" /> <span className="workspace">Cloud workspace</span></a><span className="environment"><i /> Usage analytics</span><span className="avatar" aria-label="Workspace avatar">O</span></div></header>
    <main id="main">
      <div className="breadcrumb">Workspace <span>/</span> Observability <span>/</span> <strong>Service usage</strong></div>
      <section className="page-heading"><div><div className="eyebrow">YOUR INFRASTRUCTURE, AT A GLANCE</div><h1>Service overview<span>.</span></h1><p>A clear view of your requests, reliability, and cloud spend.</p></div><button className="button secondary refresh" onClick={() => setRefresh(value => value + 1)} disabled={loading}><span aria-hidden="true">↻</span> Refresh data</button></section>
      <div className="section-caption"><span><i className="tiny-dot" /> CURRENT PAGE SNAPSHOT</span><span>Metrics reflect the records on this page</span></div>
      <section className="metrics" aria-label="Current page metrics" aria-busy={loading}>
        {[['Total requests', available ? number(totals.requests) : '—', 'Requests served', '↗', 'mint'], ['Total errors', available ? number(totals.errors) : '—', 'Failed requests', '!', 'peach'], ['Error rate', available ? `${(totals.requests ? totals.errors / totals.requests * 100 : 0).toFixed(2)}%` : '—', 'Errors / total requests', '≈', 'lavender'], ['Cloud spend', available ? money(totals.cost) : '—', 'Usage cost in USD', '$', 'blue']].map(([label, value, note, icon, color]) => <article className="metric" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon ${color}`} aria-hidden="true">{icon}</span></div><strong>{value}</strong><small>{note}</small></article>)}
      </section>
      <section className="data-panel" aria-labelledby="usage-heading">
        <div className="panel-heading"><div><h2 id="usage-heading">Usage explorer <span className="badge">{available ? number(pagination?.total || 0) : '—'} records</span></h2><p>Explore daily performance across your services and regions.</p></div><span className={`data-label ${error ? "disconnected" : ""}`}><i /> {loading ? "Connecting…" : error ? "Connection unavailable" : "API connected"}</span></div>
        <form onSubmit={apply} className="filters" aria-label="Filter service usage">
          <label className="search-field">Search services or regions<div className="input-wrap"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search by service or region…" value={draft.search} onChange={event => search(event.target.value)} /></div></label>
          <label>Start date<input type="date" value={draft.startDate} onChange={event => setDraft({ ...draft, startDate: event.target.value })} /></label>
          <label>End date<input type="date" value={draft.endDate} onChange={event => setDraft({ ...draft, endDate: event.target.value })} /></label>
          <button className="button primary" type="submit">Apply filters <span aria-hidden="true">→</span></button><button className="reset" type="button" onClick={reset}>Reset</button>
          {validation && <p role="alert" className="validation">{validation}</p>}
        </form>
        <div className="results-caption"><span>{activeFilters ? 'Filtered service activity' : 'All service activity'}</span><span>Daily usage · USD</span></div>
        {loading ? <div className="state" role="status"><span className="spinner" />Loading service usage…</div> : error ? <div className="state error" role="alert"><span className="state-symbol">!</span><h3>Couldn’t load your data</h3><p>{error}</p><button className="button secondary" onClick={() => setRefresh(value => value + 1)}>Try again</button></div> : rows.length === 0 ? <div className="state"><span className="state-symbol">⌕</span><h3>No records found</h3><p>Try a different search or a wider date range.</p><button className="button secondary" onClick={reset}>Clear filters</button></div> : <div className="table-wrap"><table><thead><tr><th>Service / Region</th><th>Date</th><th className="numeric">Requests</th><th className="numeric">Errors</th><th className="numeric">P95 latency</th><th className="numeric">Cost</th></tr></thead><tbody>{rows.map(row => <tr key={`${row.date}-${row.service}-${row.region}`}><td data-label="Service"><div className="service-cell"><span className="service-icon" aria-hidden="true">{row.service.slice(0, 2).toUpperCase()}</span><div><strong>{row.service}</strong><small><span aria-hidden="true">◎ </span>{row.region}</small></div></div></td><td data-label="Date">{formatDate(row.date)}</td><td data-label="Requests" className="numeric">{number(row.requests)}</td><td data-label="Errors" className="numeric"><span className="error-count">{number(row.errors)}</span></td><td data-label="P95 latency" className="numeric">{number(row.p95_ms)} <span className="unit">ms</span></td><td data-label="Cost" className="numeric cost">{money(row.cost_usd)}</td></tr>)}</tbody></table></div>}
        <div className="pagination"><div className="page-size"><label htmlFor="page-size">Rows per page</label><select id="page-size" value={limit} onChange={event => { setLimit(Number(event.target.value)); setPage(1); }}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select></div><span className="result-range">{available && pagination ? `${rows.length ? (page - 1) * limit + 1 : 0}–${rows.length ? (page - 1) * limit + rows.length : 0} of ${number(pagination.total)}` : '—'}</span><nav aria-label="Pagination"><button aria-label="Previous page" disabled={!available || page <= 1} onClick={() => setPage(value => value - 1)}>←</button><span>Page {page} of {available ? Math.max(1, pagination?.totalPages || 0) : '—'}</span><button aria-label="Next page" disabled={!available || page >= (pagination?.totalPages || 0)} onClick={() => setPage(value => value + 1)}>→</button></nav></div>
      </section>
      <footer><span><span className="footer-orbit">◉</span> Built for a clearer view.</span><span>Orbit / Service analytics</span></footer>
    </main>
  </div>;
}
