
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

function App() {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  // Load all published posts
  const loadPosts = async () => {
    try {
      const response = await fetch(`${API}/posts`);
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not load posts.");
        return;
      }

      setPosts(data);
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  // Load one post
  const loadPost = async (id) => {
    try {
      const response = await fetch(`${API}/posts/${id}`);
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not load post.");
        return;
      }

      setSelectedPost(data);
    } catch {
      setMessage("Could not load post.");
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Register reader
  const register = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful! You can now log in.");
        setUsername("");
        setPassword("");
      } else {
        setMessage(data.message || "Registration failed.");
      }
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  // Login reader
  const login = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setToken(data.token);
        localStorage.setItem("token", data.token);
        setPassword("");
        setMessage("Login successful!");
      } else {
        setMessage(data.message || "Login failed.");
      }
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  // Logout reader
  const logout = () => {
    setToken("");
    localStorage.removeItem("token");
    setMessage("Logged out.");
  };

  // Add comment
  const addComment = async (e) => {
    e.preventDefault();

    if (!selectedPost || !token) return;

    try {
      const response = await fetch(
        `${API}/posts/${selectedPost.id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: comment }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setComment("");
        setMessage("Comment added!");
        await loadPost(selectedPost.id);
      } else {
        setMessage(data.message || "Could not add comment.");
      }
    } catch {
      setMessage("Could not connect to the server.");
    }
  };

  return (
    <div className="app">
      <header>
        <h1>My Blog</h1>
        <p>Stories, thoughts and ideas.</p>
      </header>

      <main>
        {selectedPost ? (
          <article className="full-post">
            <button onClick={() => setSelectedPost(null)}>
              ← Back to posts
            </button>

            <h2>{selectedPost.title}</h2>

            <p className="author">
              By {selectedPost.author?.username || "Unknown"}
            </p>

            <p>{selectedPost.content}</p>

            <h3>Comments</h3>

            {selectedPost.comments?.length > 0 ? (
              selectedPost.comments.map((item) => (
                <div className="comment" key={item.id}>
                  <strong>
                    {item.author?.username || "Anonymous"}
                  </strong>
                  <p>{item.content}</p>
                </div>
              ))
            ) : (
              <p>No comments yet.</p>
            )}

            {token ? (
              <form onSubmit={addComment}>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  required
                />
                <button type="submit">Add comment</button>
              </form>
            ) : (
              <p>Please log in to add a comment.</p>
            )}
          </article>
        ) : (
          <section>
            <h2>Latest Posts</h2>

            {posts.length === 0 ? (
              <p>No posts published yet.</p>
            ) : (
              posts.map((post) => (
                <article className="post-card" key={post.id}>
                  <h3>{post.title}</h3>

                  <p>{post.content.slice(0, 150)}...</p>

                  <p className="author">
                    By {post.author?.username || "Unknown"}
                  </p>

                  <button onClick={() => loadPost(post.id)}>
                    Read more
                  </button>
                </article>
              ))
            )}
          </section>
        )}

        <section className="auth-section">
          <h2>Reader Account</h2>

          {token ? (
            <button onClick={logout}>Logout</button>
          ) : (
            <div className="auth-forms">
              <form onSubmit={login}>
                <h3>Login</h3>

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

              <form onSubmit={register}>
                <h3>Register</h3>

                <input
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />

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

                <button type="submit">Register</button>
              </form>
            </div>
          )}

          {message && <p>{message}</p>}
        </section>
      </main>
    </div>
  );
}

export default App;
