const numberFormatter = new Intl.NumberFormat("en-US");
const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export const formatNumber = (value) => numberFormatter.format(value);
export const formatMoney = (value) => moneyFormatter.format(value);
export const formatDate = (value) =>
  dateFormatter.format(new Date(`${value}T00:00:00Z`));
