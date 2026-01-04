const db = require("../config/db");

const Personalized = {
  create: async ({ userId, bloodSugar, systolic, diastolic, stepCount, burnedCalories, weight, date }) => {
    const [res] = await db.execute(
      `INSERT INTO personalized
      (user_id, blood_sugar, systolic, diastolic, step_count, burned_calories, weight, date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, bloodSugar, systolic, diastolic, stepCount, burnedCalories, weight, date || new Date()]
    );
    return res.insertId;
  },

  findByUser: async (userId) => {
    const [rows] = await db.execute(
      `SELECT * FROM personalized WHERE user_id = ? ORDER BY date ASC`,
      [userId]
    );
    return rows;
  },

  findRecentByUser: async (userId, days = 30) => {
    const [rows] = await db.execute(
      `SELECT * FROM personalized WHERE user_id = ? AND date >= NOW() - INTERVAL ? DAY ORDER BY date ASC`,
      [userId, days]
    );
    return rows;
  }
};

module.exports = Personalized;


