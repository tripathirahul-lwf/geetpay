import express from "express";
import multer from "multer";
import { applyLoan, updateApp } from "../controllers/application.controller.js";

const router = express.Router();

// Multer Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

router.post("/apply", applyLoan);
router.put("/update", updateApp);

// Multi-file upload for docs
router.post("/upload-docs", upload.array("files", 5), (req, res, next) => {
  // Add file paths to req.body so updateApp can save them
  if (req.files) {
    req.body.documents = JSON.stringify(req.files.map(f => f.path));
  }
  next();
}, updateApp);

export default router;