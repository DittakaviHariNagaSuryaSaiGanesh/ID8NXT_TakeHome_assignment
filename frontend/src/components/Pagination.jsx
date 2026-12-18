import { useId } from "react";
import { formatNumber } from "../utils/formatters";

const PAGE_SIZES = [10, 25, 50, 100];

export default function Pagination({
  page,
  limit,
  pagination,
  rowCount,
  disabled,
  onPageChange,
  onLimitChange,
}) {
  const selectId = useId();
  const first = rowCount ? (page - 1) * limit + 1 : 0;
  const last = rowCount ? first + rowCount - 1 : 0;
  const totalPages = pagination?.totalPages || 0;

  return (
    <div className="pagination">
      <div className="page-size">
        <label htmlFor={selectId}>Rows per page</label>
        <select
          id={selectId}
          value={limit}
          onChange={(event) => onLimitChange(Number(event.target.value))}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>
      <span className="result-range">
        {!disabled && pagination
          ? `${first}–${last} of ${formatNumber(pagination.total)}`
          : "—"}
      </span>
      <nav aria-label="Pagination">
        <button
          aria-label="Previous page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ←
        </button>
        <span>
          Page {page} of {!disabled ? Math.max(1, totalPages) : "—"}
        </span>
        <button
          aria-label="Next page"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          →
        </button>
      </nav>
    </div>
  );
}
