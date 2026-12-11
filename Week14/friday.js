// Week 14 Friday · Node.js
// GitHub Pages can't run Node.js, so these two demos run the SAME rules
// as my Node files (server.js and grades.js) right here in the browser.

var useState = React.useState;
var useEffect = React.useEffect;

// ---------- Lab: try the server's routes ----------
async function answer(path) {
  // Same routes and answers as node-lab/server.js
  if (path === "/") return { status: 200, type: "text/plain; charset=utf-8", body: "Welcome" };
  if (path === "/time") return { status: 200, type: "application/json", body: JSON.stringify({ time: new Date().toISOString() }) };
  if (path === "/data") {
    // the real data.json from my node-lab folder
    const res = await fetch("node-projects/node-lab/data.json");
    return { status: 200, type: "application/json", body: await res.text() };
  }
  return { status: 404, type: "text/plain; charset=utf-8", body: "Not Found" };
}

function ServerTester() {
  const [path, setPath] = useState("/");
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);

  async function request(p) {
    const clean = p.startsWith("/") ? p : "/" + p;
    setPath(clean);
    setResult(await answer(clean));
    setLog((prev) => [...prev, "GET " + clean].slice(-5)); // like the server's terminal log
  }

  return html`
    <div className="stack">
      <div className="row">
        ${["/", "/time", "/data", "/other"].map((p) => html`
          <button key=${p} onClick=${() => request(p)}>GET ${p}</button>`)}
      </div>
      <form className="row" onSubmit=${(e) => { e.preventDefault(); request(path); }}>
        <label htmlFor="w14f-path" className="visually-hidden">Path</label>
        <input id="w14f-path" type="text" value=${path} onChange=${(e) => setPath(e.target.value)} />
        <button className="primary" type="submit">Send</button>
      </form>
      ${result && html`
        <pre className="terminal" role="status">${
          // built as one string, because htm removes line breaks typed in the markup
          "HTTP/1.1 " + result.status + " " + (result.status === 200 ? "OK" : "Not Found") + "\n" +
          "Content-Type: " + result.type + "\n\n" + result.body
        }</pre>`}
      ${log.length > 0 && html`<p className="muted small" style=${{ margin: 0 }}>Server terminal: ${log.join(" · ")}</p>`}
    </div>
  `;
}

// ---------- Practice Challenge: the grade calculator ----------
// Same rules as grade-calculator/grades.js
function letterGrade(average) {
  if (average >= 90) return "A";
  if (average >= 80) return "B";
  if (average >= 70) return "C";
  if (average >= 60) return "D";
  return "F";
}

function averageOf(scores) {
  const total = scores.reduce((sum, score) => sum + score, 0);
  return Math.round((total / scores.length) * 10) / 10;
}

function GradeCalculator() {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState(null);

  // Start with the real students.json from my grade-calculator folder
  useEffect(() => {
    fetch("node-projects/grade-calculator/students.json")
      .then((res) => { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(setStudents)
      .catch(() => setError("Couldn't load students.json, so start by adding a student."));
  }, []);

  function update(index, field, value, scoreIndex) {
    setStudents((prev) => prev.map((s, i) => {
      if (i !== index) return s;
      if (field === "name") return { ...s, name: value };
      const scores = [...s.scores];
      scores[scoreIndex] = Math.max(0, Math.min(100, Number(value) || 0)); // keep 0–100
      return { ...s, scores };
    }));
  }

  const results = students.map((s) => {
    const avg = averageOf(s.scores);
    return { name: s.name, scores: s.scores, average: avg, grade: letterGrade(avg) };
  });

  return html`
    <div className="stack">
      ${error && html`<p className="muted">${error}</p>`}
      <div className="table-scroll">
      <table className="cart grades">
        <thead><tr><th>Name</th><th>Score 1</th><th>Score 2</th><th>Score 3</th><th className="num">Avg</th><th className="num">Grade</th><th></th></tr></thead>
        <tbody>
          ${results.map((r, i) => html`
            <tr key=${i}>
              <td><input type="text" aria-label=${"Name " + (i + 1)} value=${r.name} onChange=${(e) => update(i, "name", e.target.value)} /></td>
              ${r.scores.map((score, j) => html`
                <td key=${j}><input type="number" min="0" max="100" aria-label=${r.name + " score " + (j + 1)} value=${score}
                  onChange=${(e) => update(i, "score", e.target.value, j)} /></td>`)}
              <td className="num">${r.average.toFixed(1)}</td>
              <td className="num"><span className=${"grade grade-" + r.grade}>${r.grade}</span></td>
              <td><button onClick=${() => setStudents((prev) => prev.filter((_, k) => k !== i))} aria-label=${"Remove " + r.name}>✕</button></td>
            </tr>`)}
        </tbody>
      </table>
      </div>
      <div className="row">
        <button onClick=${() => setStudents((prev) => [...prev, { name: "New student", scores: [70, 70, 70] }])}>+ Add a student</button>
        ${results.length > 0 && html`<span className="muted">Class average: <strong>${averageOf(results.map((r) => r.average)).toFixed(1)}</strong></span>`}
      </div>
      <details className="code">
        <summary>grades.json that this would write</summary>
        <pre><code>${JSON.stringify(results, null, 2)}</code></pre>
      </details>
    </div>
  `;
}

mountDemos({
  server: { component: ServerTester, show: [answer] },
  grades: { component: GradeCalculator, show: [letterGrade, averageOf] },
});
