const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fileController = require("../controllers/fileController");

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Routes
router.post("/upload-file", upload.single("file"), fileController.uploadFile);
router.get("/get-files/:userId", fileController.getFiles);
router.get("/get-single-file/:id", fileController.getSingleFile);

module.exports = router;
