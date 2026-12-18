const express = require( "express" );
const path = require("node:path");
const app = express();
require("dotenv").config()
const PORT = process.env.PORT || 3001
app.use("/api", require("./api"));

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
