const express = require("express");
const path = require("path");

const app = express();
const PORT = 5500;

// 1️⃣ Serve ALL static files from this "frontend" folder
app.use(express.static(__dirname));

// 2️⃣ When someone opens "/", send index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// (Optional) just to see which folder it's using
console.log("Serving static from:", __dirname);

app.listen(PORT, () => {
  console.log(`Frontend running at http://localhost:${PORT}`);
});