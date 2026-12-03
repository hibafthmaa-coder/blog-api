
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("authorToken") || "");
  const [email, setEmail] = useState("hiba@example.com");
  const [password, setPassword] = useState("");
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    if (token) loadPosts();
  }, [token]);

  async function login(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      if (data.user.role !== "AUTHOR") {
        setMessage("This account is not an author account.");
        return;
      }

      localStorage.setItem("authorToken", data.token);
      setToken(data.token);
      setMessage("Login successful!");
    } catch {
      setMessage("Could not connect to the server.");
    }
  }

  async function loadPosts() {
    try {
      const response = await fetch(`${API}/posts/manage/mine`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not load posts.");
        return;
      }

      setPosts(data);
    } catch {
      setMessage("Could not load posts.");
    }
  }

  async function savePost(e) {
    e.preventDefault();

    const url = editingId
      ? `${API}/posts/${editingId}`
      : `${API}/posts`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify({ title, content }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not save post.");
        return;
      }

      setTitle("");
      setContent("");
      setEditingId(null);
      setMessage(editingId ? "Post updated!" : "Post created!");
      loadPosts();
    } catch {
      setMessage("Could not save post.");
    }
  }

  function editPost(post) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function togglePublish(post) {
    try {
      const response = await fetch(`${API}/posts/${post.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ published: !post.published }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not update post.");
        return;
      }

      setMessage(post.published ? "Post unpublished!" : "Post published!");
      loadPosts();
    } catch {
      setMessage("Could not update post.");
    }
  }

  async function deletePost(id) {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      const response = await fetch(`${API}/posts/${id}`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not delete post.");
        return;
      }

      setMessage("Post deleted!");
      loadPosts();
    } catch {
      setMessage("Could not delete post.");
    }
  }

  async function deleteComment(commentId) {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    try {
      const response = await fetch(`${API}/comments/${commentId}`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not delete comment.");
        return;
      }

      setMessage("Comment deleted!");
      loadPosts();
    } catch {
      setMessage("Could not delete comment.");
    }
  }

  function logout() {
    localStorage.removeItem("authorToken");
    setToken("");
    setPosts([]);
    setMessage("Logged out.");
  }

  if (!token) {
    return (
      <main className="container">
        <h1>Author Login</h1>

        <form onSubmit={login}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        {message && <p>{message}</p>}
      </main>
    );
  }

  return (
    <main className="container">
      <header className="dashboard-header">
        <h1>Author Dashboard</h1>
        <button onClick={logout}>Logout</button>
      </header>

      <h2>{editingId ? "Edit Post" : "Create New Post"}</h2>

      <form onSubmit={savePost}>
        <input
          type="text"
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Write your post..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        <button type="submit">
          {editingId ? "Update Post" : "Create Post"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setTitle("");
              setContent("");
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p>{message}</p>}

      <h2>My Posts</h2>

      {posts.length === 0 && <p>No posts yet.</p>}

      {posts.map((post) => (
        <article className="post-card" key={post.id}>
          <h3>{post.title}</h3>
          <p>{post.content}</p>

          <p>
            Status: <strong>{post.published ? "Published" : "Draft"}</strong>
          </p>

          <div className="post-actions">
            <button onClick={() => editPost(post)}>Edit</button>

            <button onClick={() => togglePublish(post)}>
              {post.published ? "Unpublish" : "Publish"}
            </button>

            <button onClick={() => deletePost(post.id)}>Delete Post</button>
          </div>

          <section className="comments-section">
            <h4>Comments ({post.comments?.length || 0})</h4>

            {post.comments?.length > 0 ? (
              post.comments.map((comment) => (
                <div className="comment-item" key={comment.id}>
                  <p>
                    <strong>
                      {comment.author?.username || "Anonymous"}
                    </strong>
                    : {comment.content}
                  </p>

                  <button onClick={() => deleteComment(comment.id)}>
                    Delete Comment
                  </button>
                </div>
              ))
            ) : (
              <p>No comments yet.</p>
            )}
          </section>
        </article>
      ))}
    </main>
  );
}

export default App;
