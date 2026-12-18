const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");
const data = require("../data/service-usage.json");

let server;
let baseUrl;

before(async () => {
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

async function get(path) {
    const response = await fetch(baseUrl + path);
    return { status: response.status, body: await response.json() };
}

test("health returns ok", async () => {
    assert.deepEqual(await get("/api/health"), { status: 200, body: { status: "ok" } });
});

test("unknown API routes return JSON instead of the React page", async () => {
    const { status, body } = await get("/api/not-found");
    assert.equal(status, 404);
    assert.equal(body.message, "API route not found");
});

test("serves the built frontend and client-side routes when a build exists", {
    skip: !require("node:fs").existsSync(require("node:path").join(__dirname, "../../frontend/dist/index.html"))
}, async () => {
    for (const path of ["/", "/dashboard"]) {
        const response = await fetch(baseUrl + path);
        assert.equal(response.status, 200);
        assert.match(response.headers.get("content-type"), /text\/html/);
        assert.match(await response.text(), /<div id="root"><\/div>/);
    }
});

test("showfulldata returns the entire original dataset", async () => {
    const { status, body } = await get("/api/showfulldata");
    assert.equal(status, 200);
    assert.equal(body.status, "Ok");
    assert.deepEqual(body.result, data);
});

const cases = [
    ["default pagination", "", data, 1, 10],
    ["inclusive date range", "startDate=2026-10-02&endDate=2026-10-03", data.filter(row => row.date >= "2026-10-02" && row.date <= "2026-10-03"), 1, 10],
    ["single date", "date=2026-10-01", data.filter(row => row.date === "2026-10-01"), 1, 10],
    ["start date only", "startDate=2026-10-03", data.filter(row => row.date >= "2026-10-03"), 1, 10],
    ["end date only", "endDate=2026-10-02", data.filter(row => row.date <= "2026-10-02"), 1, 10],
    ["service search ignores case and spaces", "search=%20AUTH%20", data.filter(row => row.service.includes("auth")), 1, 10],
    ["region search", "search=AP-SOUTH-1", data.filter(row => row.region === "ap-south-1"), 1, 10],
    ["combined filters and pagination", "startDate=2026-10-01&endDate=2026-10-03&search=api&page=2&limit=2", data.filter(row => row.date >= "2026-10-01" && row.date <= "2026-10-03" && row.service.includes("api")), 2, 2],
    ["second page", "page=2&limit=3", data, 2, 3],
    ["empty search", "search=%20%20", data, 1, 10],
    ["no search matches", "search=nonexistent-service", [], 1, 10],
    ["no date matches", "date=2000-01-01", [], 1, 10],
    ["page beyond results", "page=999999", data, 999999, 10],
    ["maximum page size", "limit=100", data, 1, 100]
];

for (const [name, query, expected, page, limit] of cases) {
    test(`filterdata: ${name}`, async () => {
        const { status, body } = await get(`/api/filterdata?${query}`);
        assert.equal(status, 200);
        assert.equal(body.status, "Ok");
        assert.deepEqual(body.result, expected.slice((page - 1) * limit, page * limit));
        assert.deepEqual(body.pagination, { page, limit, total: expected.length, totalPages: Math.ceil(expected.length / limit) });
    });
}

for (const query of [
    "date=invalid", "startDate=2026-02-30", "endDate=2026-13-01",
    "date=2026-1-01", "date=", "date=2026-10-01&date=2026-10-02",
    "startDate=2026-10-03&endDate=2026-10-01",
    "date=2026-10-01&startDate=2026-10-01",
    "date=2026-10-01&endDate=2026-10-02",
    "search=auth&search=search", "page=0", "page=-1", "page=1.5",
    "page=abc", "page=", "page=9007199254740992", "page=1&page=2",
    "limit=0", "limit=-1", "limit=1.5", "limit=abc", "limit=101", "limit="
]) {
    test(`filterdata rejects ${query}`, async () => {
        const { status, body } = await get(`/api/filterdata?${query}`);
        assert.equal(status, 400);
        assert.equal(body.status, "Error");
        assert.equal(typeof body.message, "string");
    });
}

test("filtering does not change the original dataset", async () => {
    await get("/api/filterdata?search=auth&limit=1");
    assert.deepEqual((await get("/api/showfulldata")).body.result, data);
});
