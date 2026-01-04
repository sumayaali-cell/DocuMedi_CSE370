const db = require("../config/db");

class Doctor {
  static async create({ name, specialist, contact }) {
    const [result] = await db.query(
      "INSERT INTO doctors (name, specialist, contact) VALUES (?, ?, ?)",
      [name, specialist, contact]
    );
    return result.insertId;
  }

  static async addSchedule(doctorId, schedule) {
    for (const s of schedule) {
      await db.query(
        `INSERT INTO doctor_schedule 
         (doctor_id, day, location, start_time, end_time, slots)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [doctorId, s.day, s.location, s.start_time, s.end_time, s.slots]
      );
    }
  }

  static async findAllWithSchedule() {
    // Fetch all doctors
    const [doctors] = await db.query("SELECT * FROM doctors");

    const doctorsWithSchedule = [];

    for (const doctor of doctors) {
      if (!doctor) continue;

      const [rows] = await db.query(
        `SELECT 
           day, 
           location, 
           start_time AS startTime, 
           end_time AS endTime, 
           slots 
         FROM doctor_schedule 
         WHERE doctor_id = ?`,
        [doctor.id]
      );

      const schedule = Array.isArray(rows)
        ? rows.map((s) => ({
            day: s.day || "-",
            location: s.location || "-",
            startTime: s.startTime || "-",
            endTime: s.endTime || "-",
            slots: s.slots ?? "-",
          }))
        : [];

      doctorsWithSchedule.push({
        id: doctor.id,
        name: doctor.name || "-",
        specialist: doctor.specialist || "-",
        contact: doctor.contact || "-",
        schedule,
      });
    }

    return doctorsWithSchedule;
  }
}

module.exports = Doctor;




