export default function FilterBar({
  search,
  dates,
  validation,
  onSearchChange,
  onDatesChange,
  onApply,
  onReset,
}) {
  function submit(event) {
    event.preventDefault();
    onApply();
  }

  return (
    <form
      onSubmit={submit}
      className="filters"
      aria-label="Filter service usage"
    >
      <label className="search-field">
        Search services or regions
        <div className="input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by service or region…"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </label>
      <label>
        Start date
        <input
          type="date"
          value={dates.startDate}
          onChange={(event) =>
            onDatesChange({ ...dates, startDate: event.target.value })
          }
        />
      </label>
      <label>
        End date
        <input
          type="date"
          value={dates.endDate}
          onChange={(event) =>
            onDatesChange({ ...dates, endDate: event.target.value })
          }
        />
      </label>
      <button className="button primary" type="submit">
        Apply filters <span aria-hidden="true">→</span>
      </button>
      <button className="reset" type="button" onClick={onReset}>
        Reset
      </button>
      {validation && (
        <p role="alert" className="validation">
          {validation}
        </p>
      )}
    </form>
  );
}
