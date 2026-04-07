const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(express.json());
app.use(cors());

const SECRET = "mysecretkey";

// Dummy user (for assignment)
const users = [
  { id: 1, email: "prashant@gmail.com", password: "Password@123", name: "Prashant" }
];

// 🔐 LOGIN API
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1h" });

  res.json({
    access_token: token,
    user: { id: user.id, name: user.name }
  });
});

// 🔒 PROTECTED USERS API
app.get("/users", async (req, res) => {
    const authHeader = req.headers.authorization;
  
    if (!authHeader) {
      return res.status(401).json({ message: "Token missing" });
    }
  
    const token = authHeader.split(" ")[1];
  
    try {
      // ✅ Verify token
      jwt.verify(token, SECRET);
  
      // ✅ Call external API
      const response = await axios.get(
        "https://jsonplaceholder.typicode.com/users"
      );
  
      // ✅ Return same response
      res.json(response.data);
  
    } catch (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
  });

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port", PORT));