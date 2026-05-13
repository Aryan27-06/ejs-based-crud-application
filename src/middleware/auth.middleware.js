const jwt = require("jsonwebtoken");

const attachUser = (req, res, next) => {
  const token = req.cookies.token;

  req.user = null;
  res.locals.currentUser = null;

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    res.locals.currentUser = decoded;
  } catch (error) {
    res.clearCookie("token");
  }

  return next();
};

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.redirect("/login");
  }

  return next();
};

const redirectIfAuthenticated = (req, res, next) => {
  if (req.user) {
    return res.redirect("/contacts");
  }

  return next();
};

module.exports = {
  attachUser,
  requireAuth,
  redirectIfAuthenticated,
};
