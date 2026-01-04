const db = require("../config/db");

const OTP = {
  create: async (data) => {
    const sql = `
      INSERT INTO otps
      (role, name, email, password, address, phone, company, website,
       otp, blood_group, health_condition, emergency_contact, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    const [res] = await db.execute(sql, [
      data.role,
      data.name,
      data.email,
      data.password,
      data.address,
      data.phone,
      data.company,
      data.website,
      data.otp,
      data.blood_group,
      data.health_condition,
      data.emergency_contact
    ]);
    return res.insertId;
  },

  findValidOTP: async (email) => {
    const sql = `
      SELECT * FROM otps
      WHERE email = ? AND created_at >= NOW() - INTERVAL 1 MINUTE
      ORDER BY created_at DESC LIMIT 1
    `;
    const [rows] = await db.execute(sql, [email]);
    return rows[0];
  },

  deleteByEmail: async (email) => {
    await db.execute("DELETE FROM otps WHERE email = ?", [email]);
  }
};

module.exports = OTP;


