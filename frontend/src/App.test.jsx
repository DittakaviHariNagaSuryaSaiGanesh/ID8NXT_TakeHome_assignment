import React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "./App";
const row = {
  date: "2026-10-01",
  service: "auth-api",
  region: "ap-south-1",
  requests: 1000,
  errors: 10,
  p95_ms: 89,
  cost_usd: 39.13,
};
const response = (rows = [row], total = 21) => ({
  ok: true,
  json: async () => ({
    result: rows,
    pagination: { total, totalPages: Math.ceil(total / 10) },
  }),
});
const query = () =>
  new URL(fetch.mock.calls.at(-1)[0], "http://localhost").searchParams;
beforeEach(() => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response())));
afterEach(() => vi.unstubAllGlobals());
async function ready() {
  render(<App />);
  await screen.findByText("auth-api");
}
it("loads records, metrics and pagination", async () => {
  await ready();
  expect(query().get("page")).toBe("1");
  expect(query().get("limit")).toBe("10");
  expect(screen.getByText("ap-south-1")).toBeInTheDocument();
  expect(screen.getByText("1.00%")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
});
it("shows loading", () => {
  fetch.mockImplementation(() => new Promise(() => {}));
  render(<App />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
});
it("combines search and date range", async () => {
  const user = userEvent.setup();
  await ready();
  await user.type(screen.getByRole("searchbox"), "auth");
  await user.type(screen.getByLabelText("Start date"), "2026-10-01");
  await user.type(screen.getByLabelText("End date"), "2026-10-10");
  await user.click(screen.getByRole("button", { name: /Apply filters/ }));
  await waitFor(() => expect(query().get("endDate")).toBe("2026-10-10"));
  expect(query().get("startDate")).toBe("2026-10-01");
  expect(query().get("search")).toBe("auth");
});
it("rejects reversed dates", async () => {
  const user = userEvent.setup();
  await ready();
  await user.type(screen.getByLabelText("Start date"), "2026-10-10");
  await user.type(screen.getByLabelText("End date"), "2026-10-01");
  const calls = fetch.mock.calls.length;
  await user.click(screen.getByRole("button", { name: /Apply filters/ }));
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Start date must be on or before end date",
  );
  expect(fetch).toHaveBeenCalledTimes(calls);
});
it("navigates and resets page on page size change", async () => {
  const user = userEvent.setup();
  await ready();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Page 2 of 3");
  expect(query().get("page")).toBe("2");
  await user.click(screen.getByRole("button", { name: "Previous page" }));
  await screen.findByText("Page 1 of 3");
  await user.selectOptions(screen.getByLabelText("Rows per page"), "25");
  await waitFor(() => expect(query().get("limit")).toBe("25"));
  expect(query().get("page")).toBe("1");
});
it("resets page on filtering and clears filters", async () => {
  const user = userEvent.setup();
  await ready();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Page 2 of 3");
  await user.type(screen.getByRole("searchbox"), "auth");
  await user.click(screen.getByRole("button", { name: /Apply filters/ }));
  await waitFor(() => expect(query().get("search")).toBe("auth"));
  expect(query().get("page")).toBe("1");
  await user.click(screen.getByRole("button", { name: "Reset" }));
  await waitFor(() => expect(query().has("search")).toBe(false));
  expect(screen.getByRole("searchbox")).toHaveValue("");
});
it("shows empty state", async () => {
  fetch.mockResolvedValue(response([], 0));
  render(<App />);
  expect(await screen.findByText("No records found")).toBeInTheDocument();
  expect(screen.getByText("0–0 of 0")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
});
it("retries API errors", async () => {
  const user = userEvent.setup();
  fetch.mockResolvedValueOnce({
    ok: false,
    json: async () => ({ message: "Service unavailable" }),
  });
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Service unavailable",
  );
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("auth-api")).toBeInTheDocument();
});
it("handles network errors", async () => {
  fetch.mockRejectedValue(new Error("Network unavailable"));
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Network unavailable",
  );
});
it("refreshes data", async () => {
  const user = userEvent.setup();
  await ready();
  const calls = fetch.mock.calls.length;
  await user.click(screen.getByRole("button", { name: /Refresh data/ }));
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(calls + 1));
});
it("aborts requests on unmount", () => {
  fetch.mockImplementation(() => new Promise(() => {}));
  const view = render(<App />);
  const signal = fetch.mock.calls[0][1].signal;
  view.unmount();
  expect(signal.aborted).toBe(true);
});

it("updates visible records while typing and clearing search without Apply", async () => {
  const user = userEvent.setup();
  const payment = { ...row, service: "payments-api" };
  fetch.mockImplementation(async (url) => {
    const search =
      new URL(url, "http://localhost").searchParams.get("search") || "";
    const rows = [row, payment].filter((item) => item.service.includes(search));
    return response(rows, rows.length);
  });
  await ready();
  expect(screen.getByText("payments-api")).toBeInTheDocument();
  await user.type(screen.getByRole("searchbox"), "auth");
  await waitFor(() =>
    expect(screen.queryByText("payments-api")).not.toBeInTheDocument(),
  );
  expect(await screen.findByText("auth-api")).toBeInTheDocument();
  expect(query().get("search")).toBe("auth");
  await user.clear(screen.getByRole("searchbox"));
  expect(await screen.findByText("payments-api")).toBeInTheDocument();
  expect(query().has("search")).toBe(false);
});

it("live search resets pagination and keeps only the applied date range", async () => {
  const user = userEvent.setup();
  await ready();
  await user.type(screen.getByLabelText("Start date"), "2026-10-01");
  await user.type(screen.getByLabelText("End date"), "2026-10-10");
  await user.click(screen.getByRole("button", { name: /Apply filters/ }));
  await screen.findByText("auth-api");
  await user.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Page 2 of 3");
  await user.clear(screen.getByLabelText("End date"));
  await user.type(screen.getByLabelText("End date"), "2026-10-20");
  await user.type(screen.getByRole("searchbox"), "auth");
  await waitFor(() => expect(query().get("search")).toBe("auth"));
  expect(query().get("page")).toBe("1");
  expect(query().get("startDate")).toBe("2026-10-01");
  expect(query().get("endDate")).toBe("2026-10-10");
  await user.click(screen.getByRole("button", { name: /Apply filters/ }));
  await waitFor(() => expect(query().get("endDate")).toBe("2026-10-20"));
  expect(query().get("search")).toBe("auth");
});

it("ignores late search responses so older results cannot replace newer matches", async () => {
  const user = userEvent.setup();
  await ready();
  let resolveOld;
  let oldSignal;
  fetch.mockImplementation((url, options) => {
    const search = new URL(url, "http://localhost").searchParams.get("search");
    if (search === "a") {
      oldSignal = options.signal;
      return new Promise((resolve) => {
        resolveOld = resolve;
      });
    }
    return Promise.resolve(response([{ ...row, service: "latest-match" }], 1));
  });
  await user.type(screen.getByRole("searchbox"), "au");
  expect(await screen.findByText("latest-match")).toBeInTheDocument();
  expect(oldSignal.aborted).toBe(true);
  await act(async () => {
    resolveOld(response([{ ...row, service: "outdated-match" }], 1));
  });
  await waitFor(() =>
    expect(screen.queryByText("outdated-match")).not.toBeInTheDocument(),
  );
  expect(screen.getByText("latest-match")).toBeInTheDocument();
});
