import express from "express";
import { deleteComment } from "../controllers/commentController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.delete("/:id", authenticateToken, deleteComment);

export default router;