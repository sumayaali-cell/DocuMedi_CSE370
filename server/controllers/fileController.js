const Document = require("../models/documentModel");
const path = require("path");

exports.uploadFile = async (req, res) => {
  try {
    const { name, category, uploaded_by } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ message: "File is required" });
    if (!name || !category || !uploaded_by)
      return res.status(400).json({ message: "Name, category, and uploaded_by are required" });

    const fileUrl = `uploads/${file.filename}`; // relative path

    const docId = await Document.create({
      name,
      category,
      fileUrl,
      uploaded_by,
    });

    res.status(200).json({
      message: "File uploaded successfully",
      docId,
      fileUrl: `http://localhost:8080/${fileUrl}`, // full URL for frontend
    });
  } catch (error) {
    console.error("Upload failed:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getFiles = async (req, res) => {
  try {
    const { userId } = req.params;
    const files = await Document.findByUser(userId);

    const filesWithUrl = files.map((file) => ({
      ...file,
      fileUrl: `http://localhost:8080/${file.file_url}`, // full URL
    }));

    res.status(200).json(filesWithUrl);
  } catch (error) {
    console.error(error);
    res.status(500).json("Internal Server Error");
  }
};

exports.getSingleFile = async (req, res) => {
  try {
    const { id } = req.params;
    const file = await Document.findById(id);

    if (!file) return res.status(404).json({ message: "File not found" });

    file.fileUrl = `http://localhost:8080/${file.file_url}`;
    res.status(200).json(file);
  } catch (error) {
    console.error(error);
    res.status(500).json("Internal Server Error");
  }
};

