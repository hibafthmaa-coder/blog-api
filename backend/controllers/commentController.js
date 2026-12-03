import prisma from "../lib/prisma.js";

// Add a comment
export const createComment = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty.",
      });
    }

    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        published: true,
      },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: req.user.id,
      },
      include: {
        author: { select: { username: true } },
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: "Could not add comment." });
  }
};

// Delete a comment
export const deleteComment = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found." });
    }

    const isOwner = comment.authorId === req.user.id;
    const isAuthor = req.user.role === "AUTHOR";

    if (!isOwner && !isAuthor) {
      return res.status(403).json({
        message: "You cannot delete this comment.",
      });
    }

    await prisma.comment.delete({ where: { id } });

    res.json({ message: "Comment deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete comment." });
  }
};