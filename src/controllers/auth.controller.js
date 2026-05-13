const jwt = require("jsonwebtoken");

const User = require("../models/user.model");
const { getAuthCookieOptions } = require("../utils/auth-cookie");

const createToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const showRegister = (req, res) => {
  res.render("auth/register", {
    title: "Create Account",
    error: null,
    form: {},
  });
};

const register = async (req, res) => {
  const { name = "", email = "", password = "" } = req.body;
  const form = { name, email };

  if (!name.trim() || !email.trim() || password.length < 8) {
    return res.status(400).render("auth/register", {
      title: "Create Account",
      error: "Name, valid email, and an 8 character password are required.",
      form,
    });
  }

  try {
    const user = await User.create({
      name,
      email,
      password,
    });

    res.cookie("token", createToken(user), getAuthCookieOptions());
    return res.redirect("/contacts");
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render("auth/register", {
        title: "Create Account",
        error: "An account with this email already exists.",
        form,
      });
    }

    throw error;
  }
};

const showLogin = (req, res) => {
  res.render("auth/login", {
    title: "Login",
    error: null,
    form: {},
  });
};

const login = async (req, res) => {
  const { email = "", password = "" } = req.body;
  const form = { email };

  if (!email.trim() || !password) {
    return res.status(400).render("auth/login", {
      title: "Login",
      error: "Email and password are required.",
      form,
    });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).render("auth/login", {
      title: "Login",
      error: "Invalid email or password.",
      form,
    });
  }

  res.cookie("token", createToken(user), getAuthCookieOptions());
  return res.redirect("/contacts");
};

const logout = (req, res) => {
  res.clearCookie("token", getAuthCookieOptions());
  return res.redirect("/login");
};

module.exports = {
  showRegister,
  register,
  showLogin,
  login,
  logout,
};
