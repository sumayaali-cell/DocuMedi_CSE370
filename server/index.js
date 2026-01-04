require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const cookieParser = require("cookie-parser");
const path = require("path");

const authRoute = require("./routes/userRoute");
const fileRoute = require("./routes/fileRoute");
const appointmentRoute = require("./routes/appointmentRoute");
const personalRoute = require("./routes/personalRoute");
const doctorRoute = require("./routes/doctorRoute");

(async () => {
  try {
    await db.query("SELECT 1");
    console.log("Connected to MySQL database");
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }

  const app = express();
  app.use(cookieParser());
  app.use(express.json());

  app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
  }));

  app.use("/api/auth", authRoute);
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));
  app.use("/api/files", fileRoute);
  app.use("/api/appointment", appointmentRoute);
  app.use("/api/personalized", personalRoute);
  app.use("/api/doctors", doctorRoute);
  

  app.listen(8080, () => {
    console.log("Server running on port 8080");
  });
})();

