const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const authRoutes = require("./routes/auth");

const AppDataSource = require("./config/db");
const swaggerSpec = require("./config/swagger");
const itemRoutes = require("./routes/items");

const path = require("path");
const uploadRoutes = require("./routes/upload");

const app = express();
const PORT = 5001;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Item routes
app.use("/api/items", itemRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to CampusFind Backend!");
});

app.get("/api", (req, res) => {
  res.json({
    message: "CampusFind API is working!",
    status: "success",
  });
});

AppDataSource.initialize()
  .then(() => {
    console.log("PostgreSQL connected successfully");

    app.listen(5001, () => {
      console.log("Server running on port 5001");
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
