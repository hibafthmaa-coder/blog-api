import express from "express";

import {
  getPosts,
  getPostById,
  getMyPosts,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController.js";

import { createComment } from "../controllers/commentController.js";

import {
  authenticateToken,
  authorizeAuthor,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPosts);
router.get("/:id", getPostById);

// Author routes
router.get(
  "/manage/mine",
  authenticateToken,
  authorizeAuthor,
  getMyPosts
);

router.post(
  "/",
  authenticateToken,
  authorizeAuthor,
  createPost
);

router.put(
  "/:id",
  authenticateToken,
  authorizeAuthor,
  updatePost
);

router.delete(
  "/:id",
  authenticateToken,
  authorizeAuthor,
  deletePost
);

// Reader comment route
router.post(
  "/:id/comments",
  authenticateToken,
  createComment
);

export default router;