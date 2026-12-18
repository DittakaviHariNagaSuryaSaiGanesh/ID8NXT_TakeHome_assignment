const express = require("express");
const health = require("./controllers/health");
const { showFullData, filterData } = require("./controllers/dataservice");

const api = express.Router();
api.get("/health", health);
api.get("/showfulldata", showFullData);
api.get("/filterdata", filterData);
api.use((req, res) => {
    return res.status(404).json({ status: "Error", message: "API route not found" });
});

module.exports = api;
