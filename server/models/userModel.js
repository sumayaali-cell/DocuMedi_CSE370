const db = require("../config/db");

const User = {
  create: async (data) => {
    const sql = `
      INSERT INTO users
      (role, name, email, password, address, phone, company, website,
       blood_group, health_condition, emergency_contact)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      data.blood_group,
      data.health_condition,
      data.emergency_contact
    ]);
    return res.insertId;
  },

  findById: async (id) => {
    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0];
  },

  findByEmail: async (email) => {
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0];
  }
};

module.exports = User;

