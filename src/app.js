const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const methodOverride = require("method-override");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const contactRoutes = require("./routes/contact.routes");
const { attachUser } = require("./middleware/auth.middleware");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));
app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(cookieParser());
app.use(attachUser);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get("/", (req, res) => {
  if (req.user) {
    return res.redirect("/contacts");
  }

  return res.redirect("/login");
});

app.use("/", authLimiter, authRoutes);
app.use("/contacts", contactRoutes);

app.use((req, res) => {
  res.status(404).render("errors/404", {
    title: "Page Not Found",
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).render("errors/500", {
    title: "Server Error",
    message: process.env.NODE_ENV === "production" ? "Something went wrong." : err.message,
  });
});

module.exports = app;
