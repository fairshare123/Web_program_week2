// Week 14 Monday · API Integration
// Every component below runs live on my task page.

var useState = React.useState;
var useEffect = React.useEffect;

// ---------- Study Guide Exercise 1: why the useEffect callback can't be async ----------
function AsyncEffectDemo() {
  const [result, setResult] = useState(null);

  // A normal effect callback returns a cleanup function
  function normalCallback() {
    return () => console.log("cleanup");
  }

  // An async callback always returns a Promise instead
  async function asyncCallback() {
    return () => console.log("cleanup");
  }

  function run(callback, name) {
    const returned = callback();
    setResult({
      name,
      type: returned instanceof Promise ? "a Promise" : typeof returned === "function" ? "a function" : String(returned),
      ok: typeof returned === "function",
    });
  }

  return html`
    <div className="stack">
      <div className="row">
        <button onClick=${() => run(normalCallback, "normal callback")}>Call a normal callback</button>
        <button onClick=${() => run(asyncCallback, "async callback")}>Call an async callback</button>
      </div>
      ${result && html`
        <p className=${result.ok ? "success" : "error-box"} role="status">
          The ${result.name} returned <strong>${result.type}</strong>.
          ${result.ok ? " ✓ React can call this as the cleanup." : " ✗ React can't call a Promise, so the cleanup would never run."}
        </p>`}
    </div>
  `;
}

// ---------- Study Guide Exercise 3: JSON.parse(text) vs response.json() ----------
function JsonDemo() {
  const [result, setResult] = useState(null);
  const [text, setText] = useState('{"name": "Dipika", "year": 2}');

  async function withResJson() {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts/1");
    const promise = res.json();   // returns a Promise…
    const data = await promise;   // …so we await it
    setResult({ way: "await res.json()", step: promise instanceof Promise ? "res.json() gave a Promise" : "", title: data.title });
  }

  async function withJsonParse() {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts/1");
    const body = await res.text(); // the raw body as a string
    const data = JSON.parse(body); // synchronous: string → object
    setResult({ way: "JSON.parse(await res.text())", step: "res.text() gave a " + typeof body + " (" + body.length + " characters)", title: data.title });
  }

  let parsed;
  try {
    parsed = { ok: true, value: JSON.stringify(JSON.parse(text)) };
  } catch (err) {
    parsed = { ok: false, value: err.message };
  }

  return html`
    <div className="stack">
      <div className="row">
        <button onClick=${withResJson}>Use res.json()</button>
        <button onClick=${withJsonParse}>Use res.text() + JSON.parse</button>
      </div>
      ${result && html`
        <dl className="summary" role="status">
          <dt>Way</dt><dd>${result.way}</dd>
          <dt>Step</dt><dd>${result.step}</dd>
          <dt>Title</dt><dd>${result.title}</dd>
        </dl>`}
      <div className="field">
        <label htmlFor="w14-json">Try JSON.parse on your own text</label>
        <textarea id="w14-json" rows="2" value=${text} onChange=${(e) => setText(e.target.value)}></textarea>
        <p className=${parsed.ok ? "muted small" : "error"} style=${{ margin: 0 }}>${parsed.ok ? "✓ Parsed: " + parsed.value : "✗ " + parsed.value}</p>
      </div>
    </div>
  `;
}

// ---------- Study Guide Exercise 2: Fetch post #1 when the component mounts ----------
function PostDetail() {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/posts/1", { signal: controller.signal });
        if (!res.ok) throw new Error("HTTP " + res.status);
        setPost(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  if (loading) return html`<p><span className="spinner" aria-hidden="true"></span>Loading post #1…</p>`;
  if (error) return html`<p className="error-box">Error: ${error}</p>`;
  return html`
    <div>
      <p className="muted small" style=${{ margin: 0 }}>Post #${post.id}</p>
      <h3 style=${{ margin: "2px 0 6px" }}>${post.title}</h3>
      <p style=${{ margin: 0 }}>${post.body}</p>
    </div>
  `;
}

// ---------- Study Guide Exercise 4: Check the status code and content type ----------
function ResponseChecker() {
  const [result, setResult] = useState(null);

  async function check(path) {
    setResult({ path, checking: true });
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com" + path);
      setResult({ path, status: res.status, ok: res.ok, type: res.headers.get("content-type") });
    } catch (err) {
      setResult({ path, failed: true });
    }
  }

  return html`
    <div className="stack">
      <div className="row">
        <button onClick=${() => check("/posts/1")}>Check /posts/1</button>
        <button onClick=${() => check("/posts/99999")}>Check /posts/99999</button>
      </div>
      ${result && html`
        <div className="summary" role="status">
          <dt>Request</dt><dd>${result.path}</dd>
          ${result.checking && html`<dt>Status</dt><dd>checking…</dd>`}
          ${result.failed && html`<dt>Result</dt><dd>Network error: the request never reached the server.</dd>`}
          ${result.status !== undefined && html`
            <dt>res.status</dt><dd>${result.status}</dd>
            <dt>res.ok</dt><dd>${String(result.ok)}</dd>
            <dt>content-type</dt><dd>${result.type}</dd>`}
        </div>`}
    </div>
  `;
}

// ---------- Practice Challenge (Video Lecture): GitHub Repository Explorer ----------
function RepoExplorer() {
  const [input, setInput] = useState("");
  const [username, setUsername] = useState(""); // changes only when the form is submitted
  const [repos, setRepos] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState("All");

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setRepos(null);
    setLanguage("All");

    const url = "https://api.github.com/users/" + encodeURIComponent(username) + "/repos?per_page=10&sort=updated";
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error('There is no GitHub user called "' + username + '". Check the spelling.');
        if (res.status === 403 || res.status === 429) throw new Error("GitHub's rate limit was reached (60 requests per hour). Try again later.");
        if (!res.ok) throw new Error("GitHub returned an error (HTTP " + res.status + ").");
        return res.json();
      })
      .then((data) => { setRepos(data); setLoading(false); })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err instanceof TypeError ? "Can't reach GitHub. Check your internet connection." : err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [username]);

  // Bonus: language filter built from the languages these repos actually use
  const languages = repos ? ["All", ...new Set(repos.map((r) => r.language).filter(Boolean))] : [];
  const shown = !repos ? [] : language === "All" ? repos : repos.filter((r) => r.language === language);

  return html`
    <div className="stack">
      <form className="row" onSubmit=${(e) => { e.preventDefault(); if (input.trim()) setUsername(input.trim()); }}>
        <label htmlFor="w14-user" className="visually-hidden">GitHub username</label>
        <input id="w14-user" type="text" placeholder="GitHub username" value=${input} autoComplete="off" spellCheck="false"
          onChange=${(e) => setInput(e.target.value)} />
        <button className="primary" type="submit">Search</button>
      </form>

      ${loading && html`<p role="status"><span className="spinner" aria-hidden="true"></span>Loading ${username}'s repos…</p>`}
      ${error && html`<p className="error-box" role="alert">${error}</p>`}

      ${repos && html`
        <div className="row" style=${{ justifyContent: "space-between" }}>
          <p className="muted" style=${{ margin: 0 }}>${repos.length === 0 ? username + " has no public repos." : shown.length + " repos from " + username}</p>
          ${repos.length > 0 && html`
            <label className="row">Language
              <select value=${language} onChange=${(e) => setLanguage(e.target.value)} style=${{ width: "auto" }}>
                ${languages.map((l) => html`<option key=${l} value=${l}>${l}</option>`)}
              </select>
            </label>`}
        </div>
        <ul className="repo-list">
          ${shown.map((repo) => html`
            <li key=${repo.id}>
              <a href=${repo.html_url} target="_blank" rel="noopener noreferrer">
                <strong>${repo.name} ↗</strong>
                <span className="muted">${repo.description || "No description."}</span>
                <span className="small">⭐ ${repo.stargazers_count} · ${repo.language || "No language"} · Updated ${new Date(repo.updated_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
              </a>
            </li>`)}
        </ul>`}
    </div>
  `;
}

mountDemos({
  async: { component: AsyncEffectDemo },
  json: { component: JsonDemo },
  post: { component: PostDetail },
  status: { component: ResponseChecker },
  explorer: { component: RepoExplorer },
});
