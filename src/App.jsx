import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

function Layout({ children }) {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Dev Journal home">
          <span className="brand-mark">D</span>
          <span>Dev Journal</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Posts</NavLink>
          <NavLink to="/new">Write</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <span>Dev Journal</span>
        <span>Notes for curious minds.</span>
      </footer>
    </div>
  );
}

function LoadingState({ label = "Loading stories..." }) {
  return (
    <div className="state-card" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

function ErrorState({ message, retry }) {
  return (
    <div className="state-card error-state" role="alert">
      <h2>Could not load this page</h2>
      <p>{message}</p>
      {retry && <button className="button secondary" onClick={retry}>Try again</button>}
    </div>
  );
}

function PostList({ posts, createdPosts }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiPosts, setApiPosts] = useState([]);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function loadPosts() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}?_limit=12`);
        if (!response.ok) throw new Error("The story service returned an error.");
        const data = await response.json();
        if (!ignore) setApiPosts(data);
      } catch (requestError) {
        if (!ignore) setError(requestError.message || "Something went wrong.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadPosts();
    return () => {
      ignore = true;
    };
  }, [retryKey]);

  const allPosts = [...createdPosts, ...posts, ...apiPosts].filter(
    (post, index, list) => list.findIndex((item) => item.id === post.id) === index,
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} retry={() => setRetryKey((key) => key + 1)} />;
  if (!allPosts.length) {
    return (
      <div className="state-card">
        <h2>No posts yet</h2>
        <p>Write the first story for the journal.</p>
        <Link className="button" to="/new">Write a post</Link>
      </div>
    );
  }

  const featured = allPosts[0];

  return (
    <div className="post-page">
      <section className="page-heading">
        <p className="eyebrow">The latest from the team</p>
        <h1>Stories worth <em>sharing.</em></h1>
      </section>

      <article className="featured-card">
        <div className="featured-content">
          <p className="card-category">Featured story</p>
          <h2>{featured.title}</h2>
          <p>{featured.body}</p>
          <Link className="text-link" to={`/posts/${featured.id}`}>
            Read story <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="featured-art" aria-hidden="true">
          <span className="art-circle" />
          <span className="art-line art-line-one" />
          <span className="art-line art-line-two" />
        </div>
      </article>

      <section className="story-section" aria-labelledby="recent-stories">
        <div className="section-heading">
          <h2 id="recent-stories">Recent stories</h2>
          <span>{allPosts.length} articles</span>
        </div>
        <div className="post-grid">
          {allPosts.slice(1).map((post, index) => (
            <article className="post-card" key={post.id}>
              <div className={`post-accent accent-${(index % 4) + 1}`} aria-hidden="true" />
              <div className="post-card-body">
                <p className="card-category">{post.category || "Development"}</p>
                <h3>{post.title}</h3>
                <p>{post.body}</p>
                <Link className="text-link" to={`/posts/${post.id}`}>
                  Read more <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function PostDetail({ createdPosts }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const localPost = createdPosts.find((item) => String(item.id) === id);
    if (localPost) {
      setPost(localPost);
      setLoading(false);
      return undefined;
    }

    async function loadPost() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error("This post could not be found.");
        const data = await response.json();
        if (!ignore) setPost(data);
      } catch (requestError) {
        if (!ignore) setError(requestError.message || "Something went wrong.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadPost();
    return () => {
      ignore = true;
    };
  }, [id, createdPosts]);

  if (loading) return <LoadingState label="Opening story..." />;
  if (error) return <ErrorState message={error} />;
  if (!post) return <Navigate to="/404" replace />;

  return (
    <article className="detail-page">
      <Link className="back-link" to="/">← Back to all posts</Link>
      <header className="detail-header">
        <p className="eyebrow">{post.category || "Development"}</p>
        <h1>{post.title}</h1>
        <p className="detail-meta">Post #{post.id} · 5 min read</p>
      </header>
      <div className="detail-body">
        {post.body.split("\n").filter(Boolean).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}

function NewPost({ onCreate }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", author: "", category: "Development", body: "" });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};
    if (form.title.trim().length < 5) nextErrors.title = "Title must be at least 5 characters.";
    if (form.author.trim().length < 2) nextErrors.author = "Please enter your name.";
    if (form.body.trim().length < 20) nextErrors.body = "Post must be at least 20 characters.";
    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const post = {
      id: `local-${Date.now()}`,
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category,
      body: form.body.trim(),
    };
    onCreate(post);
    navigate("/", { replace: true });
  }

  return (
    <div className="form-page">
      <div className="form-heading">
        <p className="eyebrow">Create a new story</p>
        <h1>Share what you learned.</h1>
        <p>Turn a useful idea into a clear, thoughtful post.</p>
      </div>

      <form className="post-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Post title</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="What is your story about?"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
          {errors.title && <p className="field-error" id="title-error">{errors.title}</p>}
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="author">Author name</label>
            <input
              id="author"
              name="author"
              value={form.author}
              onChange={handleChange}
              placeholder="Your name"
              aria-invalid={Boolean(errors.author)}
              aria-describedby={errors.author ? "author-error" : undefined}
            />
            {errors.author && <p className="field-error" id="author-error">{errors.author}</p>}
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              <option>Development</option>
              <option>Design</option>
              <option>Career</option>
              <option>Learning</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="body">Story</label>
          <textarea
            id="body"
            name="body"
            rows="9"
            value={form.body}
            onChange={handleChange}
            placeholder="Start writing..."
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? "body-error" : undefined}
          />
          {errors.body && <p className="field-error" id="body-error">{errors.body}</p>}
        </div>

        <button className="button submit-button" type="submit">Publish post</button>
      </form>
    </div>
  );
}

function About() {
  return (
    <section className="about-page">
      <p className="eyebrow">About Dev Journal</p>
      <h1>A small place for <em>big ideas.</em></h1>
      <p>
        Dev Journal is a focused blog for practical lessons, design decisions,
        and honest reflections from people who build things.
      </p>
      <div className="about-grid">
        <article><span>01</span><h2>Learn openly</h2><p>Share the useful things you discover along the way.</p></article>
        <article><span>02</span><h2>Write clearly</h2><p>Make complex ideas approachable for someone just starting.</p></article>
        <article><span>03</span><h2>Stay curious</h2><p>Keep exploring, testing, and refining your craft.</p></article>
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <div className="state-card">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The story you were looking for does not exist.</p>
      <Link className="button" to="/">Return home</Link>
    </div>
  );
}

export default function App() {
  const [createdPosts, setCreatedPosts] = useState([]);
  const [fallbackPosts] = useState([]);

  function addPost(post) {
    setCreatedPosts((current) => [post, ...current]);
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<PostList posts={fallbackPosts} createdPosts={createdPosts} />} />
        <Route path="/posts/:id" element={<PostDetail createdPosts={createdPosts} />} />
        <Route path="/new" element={<NewPost onCreate={addPost} />} />
        <Route path="/about" element={<About />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Layout>
  );
}
