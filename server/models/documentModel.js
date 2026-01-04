const db = require("../config/db");

const Document = {
  create: async ({ name, category, fileUrl, uploaded_by }) => {
    const [res] = await db.execute(
      `INSERT INTO documents (name, category, file_url, uploaded_by)
       VALUES (?, ?, ?, ?)`,
      [name, category, fileUrl, uploaded_by]
    );
    return res.insertId;
  },

  findByUser: async (userId) => {
    const [rows] = await db.execute(
      "SELECT * FROM documents WHERE uploaded_by = ?",
      [userId]
    );
    return rows;
  },

  findById: async (id) => {
    const [rows] = await db.execute(
      "SELECT * FROM documents WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  findAll: async () => {
    const [rows] = await db.execute("SELECT * FROM documents");
    return rows;
  }
};

module.exports = Document;



