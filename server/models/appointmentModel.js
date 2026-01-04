const db = require("../config/db");

class Appointment {
  // Create a new appointment
  static async create({ name, specialist, reason, date, time, uploaded_by }) {
    const sql = `
      INSERT INTO appointments (name, specialist, reason, date, time, uploaded_by, reminder_sent)
      VALUES (?, ?, ?, ?, ?, ?, false)
    `;
    const [result] = await db.query(sql, [name, specialist, reason, date, time, uploaded_by]);
    return result.insertId;
  }

  // Get all appointments
  static async findAll() {
    const sql = `
      SELECT id, name, specialist, reason, date, time, uploaded_by, reminder_sent
      FROM appointments
    `;
    const [rows] = await db.query(sql);
    return rows;
  }

  // Get appointment by ID
  static async findById(id) {
    const sql = `
      SELECT id, name, specialist, reason, date, time, uploaded_by, reminder_sent
      FROM appointments
      WHERE id = ?
    `;
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  }

  // Mark reminder as sent
  static async markReminderSent(id) {
    const sql = `
      UPDATE appointments
      SET reminder_sent = TRUE
      WHERE id = ?
    `;
    await db.query(sql, [id]);
  }
}

module.exports = Appointment;


