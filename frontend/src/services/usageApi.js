export async function getServiceUsage(
  { page, limit, search, startDate, endDate },
  signal,
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  for (const [name, value] of Object.entries({ search, startDate, endDate })) {
    if (value?.trim()) query.set(name, value.trim());
  }

  const response = await fetch(`/api/filterdata?${query}`, { signal });
  const body = await response.json();
  if (!response.ok)
    throw new Error(body.message || "Unable to load service usage.");
  return body;
}
