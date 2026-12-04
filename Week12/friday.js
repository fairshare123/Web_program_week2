// Week 12 Friday · React Effects (useEffect)
// Every component below runs live on my task page.

var useState = React.useState;
var useEffect = React.useEffect;

// ---------- Study Guide Exercise 1: Page title sync (with unmount cleanup) ----------
function TitleEditor() {
  const [text, setText] = useState("");

  useEffect(() => {
    document.title = text || "WebPro";
    return () => { document.title = "WebPro"; }; // cleanup when it unmounts
  }, [text]);

  return html`
    <div className="field">
      <label htmlFor="w12-title">Tab title</label>
      <input id="w12-title" type="text" value=${text} placeholder="Type to change the browser tab title…"
        onChange=${(e) => setText(e.target.value)} />
    </div>
  `;
}

function TitleDemo() {
  // A parent switch, so you can see the cleanup run when the editor disappears
  const [show, setShow] = useState(true);
  return html`
    <div className="stack">
      ${show && html`<${TitleEditor} />`}
      <div>
        <button onClick=${() => setShow((s) => !s)}>
          ${show ? "Remove the editor (runs cleanup)" : "Show the editor again"}
        </button>
      </div>
      <p className="muted small">Look at this browser tab's title while you type.</p>
    </div>
  `;
}

// ---------- Study Guide Exercise 2: Fetch a user from an API ----------
function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchUser() {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/users/1", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to fetch (HTTP " + res.status + ")");
        setUser(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchUser();
    return () => controller.abort();
  }, []); // empty array: run once when it first appears

  if (loading) return html`<p><span className="spinner" aria-hidden="true"></span>Loading…</p>`;
  if (error) return html`<p className="error-box">Error: ${error}</p>`;
  return html`
    <div>
      <h3 style=${{ margin: 0 }}>${user.name}</h3>
      <p style=${{ margin: 0 }} className="muted">${user.email}</p>
    </div>
  `;
}

// ---------- Study Guide Exercise 3: Stopwatch with cleanup ----------
function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return; // nothing to do while stopped
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id); // stop the old timer
  }, [running]);

  return html`
    <div className="stack">
      <p className="big-number">${seconds}s</p>
      <div className="row">
        <button className="primary" onClick=${() => setRunning(true)} disabled=${running}>Start</button>
        <button onClick=${() => setRunning(false)} disabled=${!running}>Stop</button>
        <button onClick=${() => { setRunning(false); setSeconds(0); }}>Reset</button>
      </div>
    </div>
  `;
}

// ---------- Code Challenge + Practice Challenge: GitHub User Lookup ----------
function GitHubLookup() {
  const [text, setText] = useState("");          // what is typed
  const [username, setUsername] = useState("");  // what we actually fetch
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Bonus: debounce. Wait 500 ms after the last key press before searching.
  useEffect(() => {
    const name = text.trim();
    if (!name) return;
    const timer = setTimeout(() => setUsername(name), 500);
    return () => clearTimeout(timer);
  }, [text]);

  // Fetch whenever the username changes.
  // Bonus: the cleanup aborts the previous request if a new name comes in.
  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setUser(null);

    fetch("https://api.github.com/users/" + encodeURIComponent(username), { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error('There is no GitHub user called "' + username + '".');
        if (res.status === 403 || res.status === 429) throw new Error("GitHub's rate limit was reached (60 requests per hour). Try again later.");
        if (!res.ok) throw new Error("GitHub returned an error (HTTP " + res.status + ").");
        return res.json();
      })
      .then((data) => { setUser(data); setLoading(false); })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err instanceof TypeError ? "Can't reach GitHub. Check your internet connection." : err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [username]);

  function search(e) {
    e.preventDefault();
    if (text.trim()) setUsername(text.trim()); // Search button: no need to wait
  }

  return html`
    <div className="stack">
      <form className="row" onSubmit=${search}>
        <label htmlFor="w12-gh" className="visually-hidden">GitHub username</label>
        <input id="w12-gh" type="text" placeholder="GitHub username, e.g. muxiddin19" value=${text}
          autoComplete="off" spellCheck="false" onChange=${(e) => setText(e.target.value)} />
        <button className="primary" type="submit">Search</button>
      </form>

      ${loading && html`<p role="status"><span className="spinner" aria-hidden="true"></span>Loading…</p>`}
      ${error && html`<p className="error-box" role="alert">${error}</p>`}
      ${user && html`
        <div className="profile-card">
          <img src=${user.avatar_url} alt=${user.login + "'s avatar"} width="80" height="80" />
          <div>
            <h3>${user.name || user.login}</h3>
            <p className="muted">@${user.login}</p>
            <p>${user.bio || "No bio."}</p>
            <p><strong>${user.followers}</strong> followers · <strong>${user.public_repos}</strong> public repos</p>
            <a href=${user.html_url} target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a>
          </div>
        </div>`}
    </div>
  `;
}

mountDemos({
  title: { component: TitleDemo, show: [TitleEditor] },
  user: { component: UserProfile },
  stopwatch: { component: Stopwatch },
  github: { component: GitHubLookup },
});
