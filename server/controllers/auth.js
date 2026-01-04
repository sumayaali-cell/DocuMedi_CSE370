const db = require("../config/db");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");

exports.registration = async (req, res) => {
  try {
    console.log("Registration request received");
    const { name, email, password, address, phone, company, website, role, blood_group, health_condition, emergency_contact } = req.body;
    console.log("my object: %o", req.body);
    const insertOtpQuery = `INSERT INTO otps
        (name,email,password,address,phone,company,website,role,otp,blood_group,health_condition,emergency_contact) 
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
    const emailSearchQuery = `SELECT * FROM users WHERE email = ?`

    try {
      const [searchResults] = await db.execute(emailSearchQuery, [email]);
      if (searchResults.length > 0) return res.status(401).json("User already exists!");
      const otp = Math.floor(1000 + Math.random() * 9000);
      await db.execute(insertOtpQuery,
        [name, email, password, address, phone, company, website, role, otp, blood_group, health_condition, emergency_contact]
      );

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "yourdocumedi@gmail.com",
          pass: "vclb exof xkwg bsrp",
        },
      });
      const mailOptions = {
        from: '"Documedi" <yourdocumedi@gmail.com>',
        to: email,
        subject: "Your OTP Code",
        html: `<p>Your OTP code is: <b>${otp}</b></p><p>This OTP is valid for 1 minute.</p>`,
      };
      try {
        await transporter.sendMail(mailOptions);
        res.status(200).json("OTP sent to your email. Please verify to complete registration.");
      } catch (mailErr) {
        res.status(500).json("Error sending OTP email");
      }
    } catch (err) {
      return res.status(500).json("Database error");
    }
  } catch (err) {
    console.error(err);
    res.status(500).json("Internal server error");
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    console.log("OTP verification request received");
    console.log("my otp object: %o", req.body);
    const { email, otp } = req.body;

    const [results] = await db.execute(
      "SELECT * FROM otps WHERE email = ?",
      [email]
    );

    if (results.length === 0) return res.status(400).json("OTP expired or not found");

    const record = results[0];
    if (record.otp != otp) return res.status(400).json("Invalid OTP");

    await db.execute(
      `INSERT INTO users 
(name,email,password,address,phone,company,website,role,blood_group,health_condition,emergency_contact)
VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [
        record.name,
        record.email,
        record.password,
        record.address,
        record.phone,
        record.company,
        record.website,
        record.role,
        record.blood_group,
        record.health_condition,
        record.emergency_contact
      ]
    );

    await db.execute("DELETE FROM otps WHERE email = ?", [email]);

    res.status(200).json("Account created successfully");
  } catch (err) {
    console.error(err);
    res.status(500).json("Internal server error");
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const JWT_SECRET = process.env.JWT_SECRET;

    const [results] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (results.length === 0) return res.status(400).json("User not found");

    const user = results[0];
    if (user.password !== password) return res.status(400).json("Invalid credentials");

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: "production",
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ message: "Login successful", user });
  } catch (err) {
    console.error(err);
    res.status(500).json("Internal server error");
  }
};

exports.verifyUser = async (req, res) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Access denied. No token provided." });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.status(200).json({ message: "User verified", user: decoded });
  } catch (err) {
    res.status(402).json({ message: "Invalid or expired token", error: err.message });
  }
};

exports.logout = async (req, res) => {
  try {
    res.clearCookie("token", { httpOnly: true, secure: "production", sameSite: "None" });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [results] = await db.execute(
      "SELECT * FROM users WHERE id = ?",
      [id]
    );

    if (results.length === 0) return res.status(404).json("User not found");

    res.status(200).json(results[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json("Internal server error");
  }
};



