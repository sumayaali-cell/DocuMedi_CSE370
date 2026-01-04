const db = require("../config/db");

const Medication = {
  create: async ({ name, dosage, frequency, times, user, weekDays }) => {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [res] = await conn.execute(
        `INSERT INTO medications (name, dosage, frequency, user_id) VALUES (?, ?, ?, ?)`,
        [name, dosage, frequency, user]
      );
      const medicationId = res.insertId;

      for (const t of times) {
        await conn.execute(
          `INSERT INTO medication_times (medication_id, time) VALUES (?, ?)`,
          [medicationId, t]
        );
      }

      for (const d of (weekDays || [])) {
        await conn.execute(
          `INSERT INTO medication_weekdays (medication_id, day) VALUES (?, ?)`,
          [medicationId, d]
        );
      }

      await conn.commit();
      return medicationId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  findByUser: async (userId) => {
    const [rows] = await db.execute(
      "SELECT * FROM medications WHERE user_id = ?",
      [userId]
    );
    return rows;
  },

  findAll: async () => {
    const [rows] = await db.execute("SELECT * FROM medications");
    return rows;
  },

  deleteById: async (id) => {
    await db.execute("DELETE FROM medications WHERE id = ?", [id]);
  }
};

module.exports = Medication;


