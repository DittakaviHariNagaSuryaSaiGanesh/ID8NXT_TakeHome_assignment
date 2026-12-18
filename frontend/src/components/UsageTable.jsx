import {
  formatNumber as number,
  formatMoney as money,
  formatDate,
} from "../utils/formatters";

export default function UsageTable({ rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Service / Region</th>
            <th>Date</th>
            <th className="numeric">Requests</th>
            <th className="numeric">Errors</th>
            <th className="numeric">P95 latency</th>
            <th className="numeric">Cost</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.date}-${row.service}-${row.region}`}>
              <td data-label="Service">
                <div className="service-cell">
                  <span className="service-icon" aria-hidden="true">
                    {row.service.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <strong>{row.service}</strong>
                    <small>
                      <span aria-hidden="true">◎ </span>
                      {row.region}
                    </small>
                  </div>
                </div>
              </td>
              <td data-label="Date">{formatDate(row.date)}</td>
              <td data-label="Requests" className="numeric">
                {number(row.requests)}
              </td>
              <td data-label="Errors" className="numeric">
                <span className="error-count">{number(row.errors)}</span>
              </td>
              <td data-label="P95 latency" className="numeric">
                {number(row.p95_ms)} <span className="unit">ms</span>
              </td>
              <td data-label="Cost" className="numeric cost">
                {money(row.cost_usd)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
