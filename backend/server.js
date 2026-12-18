const express = require( "express" );
const path = require("node:path");
const app = express();
require("dotenv").config()
const PORT = process.env.PORT || 3001
const health = require( "./controllers/health" )
const { showFullData, filterData } = require("./controllers/dataservice");

app.get( "/api/health", health )
app.get("/api/showfulldata", showFullData);
app.get("/api/filterdata", filterData);

// Keep unknown API routes separate from the React page fallback.
app.use("/api", (req, res) => {
    return res.status(404).json({ status: "Error", message: "API route not found" });
});

const frontendPath = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendPath));
app.get("/{*path}", (req, res, next) => {
    res.sendFile(path.join(frontendPath, "index.html"), error => {
        if (error) next(error);
    });
});

if (require.main === module) {
    app.listen( PORT, () => {
        console.log("App is running on port: ", PORT)
    })
}

module.exports = app;
