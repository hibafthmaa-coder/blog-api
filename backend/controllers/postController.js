
import prisma from "../lib/prisma.js";

// Get all published posts
export const getPosts = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      include: {
        author: {
          select: { username: true },
        },
        comments: {
          include: {
            author: {
              select: { username: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch posts." });
  }
};

// Get one published post
export const getPostById = async (req, res) => {
  try {
    const post = await prisma.post.findFirst({
      where: {
        id: Number(req.params.id),
        published: true,
      },
      include: {
        author: { select: { username: true } },
        comments: {
          include: {
            author: { select: { username: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch post." });
  }
};

// Get author's posts, including comments
export const getMyPosts = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      where: { authorId: req.user.id },
      include: {
        comments: {
          include: {
            author: {
              select: { username: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch your posts." });
  }
};

// Create a post
export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required.",
      });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        authorId: req.user.id,
      },
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Could not create post." });
  }
};

// Update a post
export const updatePost = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, content, published } = req.body;

    const existingPost = await prisma.post.findFirst({
      where: {
        id,
        authorId: req.user.id,
      },
    });

    if (!existingPost) {
      return res.status(404).json({ message: "Post not found." });
    }

    const post = await prisma.post.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(published !== undefined && { published }),
      },
    });

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Could not update post." });
  }
};

// Delete a post
export const deletePost = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existingPost = await prisma.post.findFirst({
      where: {
        id,
        authorId: req.user.id,
      },
    });

    if (!existingPost) {
      return res.status(404).json({ message: "Post not found." });
    }

    await prisma.post.delete({ where: { id } });

    res.json({ message: "Post deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete post." });
  }
};
