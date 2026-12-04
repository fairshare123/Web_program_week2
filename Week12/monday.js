// Week 12 Monday · React State (useState)
// Every component below runs live on my task page.

var useState = React.useState;

// ---------- Code Challenge (slides): Counter with History ----------
function CounterWithHistory() {
  const [count, setCount] = useState(0);
  const [history, setHistory] = useState([0]); // the last 5 values

  function change(newCount) {
    setCount(newCount);
    setHistory((prev) => [...prev, newCount].slice(-5));
  }

  function undo() {
    if (history.length < 2) return;
    setCount(history[history.length - 2]);
    setHistory((prev) => prev.slice(0, -1));
  }

  return html`
    <div className="stack">
      <p className="big-number" aria-live="polite">${count}</p>
      <div className="row">
        <button className="primary" onClick=${() => change(count + 1)}>+1</button>
        <button onClick=${() => change(count - 1)}>-1</button>
        <button onClick=${() => change(0)}>Reset</button>
        <button onClick=${undo} disabled=${history.length < 2}>Undo</button>
      </div>
      <p className="muted">History: [${history.join(", ")}]</p>
    </div>
  `;
}

// ---------- Study Guide Exercise 1: Toggle visibility ----------
function ToggleDetail() {
  const [isVisible, setIsVisible] = useState(false);

  return html`
    <div className="stack">
      <div>
        <button onClick=${() => setIsVisible((prev) => !prev)} aria-expanded=${isVisible}>
          ${isVisible ? "Hide details" : "Show details"}
        </button>
      </div>
      ${isVisible && html`<p>React state lets the page change without reloading. This text appears because isVisible is true.</p>`}
    </div>
  `;
}

// ---------- Study Guide Exercise 2: Add & remove items ----------
function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");

  function addTask() {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [...prev, { id: Date.now(), text }]);
    setInput("");
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return html`
    <div className="stack">
      <div className="row">
        <label htmlFor="w12-task" className="visually-hidden">New task</label>
        <input id="w12-task" type="text" placeholder="New task" value=${input}
          onChange=${(e) => setInput(e.target.value)}
          onKeyDown=${(e) => { if (e.key === "Enter") addTask(); }} />
        <button className="primary" onClick=${addTask}>Add</button>
      </div>
      ${tasks.length === 0
        ? html`<p className="muted">No tasks yet. Add one above.</p>`
        : html`<ul className="item-list">
            ${tasks.map((task) => html`
              <li key=${task.id}>
                <span>${task.text}</span>
                <button onClick=${() => removeTask(task.id)} aria-label=${"Remove " + task.text}>✕</button>
              </li>`)}
          </ul>`}
    </div>
  `;
}

// ---------- Study Guide Exercise 3: Lifting state up ----------
function PlayerScore({ name, score, onIncrement, onDecrement }) {
  return html`
    <div className="row">
      <strong style=${{ minWidth: "110px" }}>${name}: ${score}</strong>
      <button onClick=${onDecrement} aria-label=${name + " minus one"}>−</button>
      <button onClick=${onIncrement} aria-label=${name + " plus one"}>+</button>
    </div>
  `;
}

function ScoreBoard() {
  // The parent owns both scores, so it can show the total
  const [p1, setP1] = useState(0);
  const [p2, setP2] = useState(0);

  return html`
    <div className="stack">
      <${PlayerScore} name="Player 1" score=${p1}
        onIncrement=${() => setP1((p) => p + 1)} onDecrement=${() => setP1((p) => p - 1)} />
      <${PlayerScore} name="Player 2" score=${p2}
        onIncrement=${() => setP2((p) => p + 1)} onDecrement=${() => setP2((p) => p - 1)} />
      <p className="big-number" style=${{ fontSize: "1.8rem" }}>Total: ${p1 + p2}</p>
    </div>
  `;
}

// ---------- Practice Challenge (Video Lecture): Shopping Cart Counter ----------
const ITEMS = [
  { id: 1, name: "커피 (coffee)", price: 4500 },
  { id: 2, name: "샌드위치 (sandwich)", price: 7000 },
  { id: 3, name: "물 (water)", price: 1000 },
];

function ShoppingCartCounter() {
  // An object that maps item id → quantity, e.g. { 1: 2, 2: 0, 3: 1 }
  const [quantities, setQuantities] = useState({ 1: 0, 2: 0, 3: 0 });

  function change(id, amount) {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(0, prev[id] + amount) })); // never below 0
  }

  const total = ITEMS.reduce((sum, item) => sum + item.price * quantities[item.id], 0);
  const won = (n) => "₩" + n.toLocaleString("ko-KR");

  return html`
    <table className="cart">
      <thead><tr><th>Item</th><th className="num">Price</th><th className="num">Quantity</th></tr></thead>
      <tbody>
        ${ITEMS.map((item) => html`
          <tr key=${item.id}>
            <td>${item.name}</td>
            <td className="num">${won(item.price)}</td>
            <td className="num">
              <span className="qty">
                <button onClick=${() => change(item.id, -1)} disabled=${quantities[item.id] === 0}
                  aria-label=${"Remove one " + item.name}>−</button>
                <span aria-live="polite">${quantities[item.id]}</span>
                <button onClick=${() => change(item.id, 1)} aria-label=${"Add one " + item.name}>+</button>
              </span>
            </td>
          </tr>`)}
      </tbody>
      <tfoot><tr><td colSpan="2">Total</td><td className="num">${won(total)}</td></tr></tfoot>
    </table>
  `;
}

mountDemos({
  counter: { component: CounterWithHistory },
  toggle: { component: ToggleDetail },
  tasks: { component: TaskList },
  score: { component: ScoreBoard, show: [PlayerScore] },
  cart: { component: ShoppingCartCounter },
});
