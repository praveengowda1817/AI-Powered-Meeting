const jwt = require("jsonwebtoken");
const DEV_USER_ID = "000000000000000000000001";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    req.user = { id: DEV_USER_ID, email: "guest@cognitive.ai" };
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (error) {
    req.user = { id: DEV_USER_ID, email: "guest@cognitive.ai" };
    return next();
  }
};

module.exports = authMiddleware;
