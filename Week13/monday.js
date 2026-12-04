// Week 13 Monday · React Forms (controlled components)
// Every component below runs live on my task page.

var useState = React.useState;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- Study Guide Exercise 1: Live character counter ----------
function BioCounter() {
  const MAX = 200;
  const [bio, setBio] = useState("");
  const atLimit = bio.length >= MAX;

  return html`
    <div className="field">
      <div className="row" style=${{ justifyContent: "space-between" }}>
        <label htmlFor="w13-bio">Your bio</label>
        <span className=${atLimit ? "counter over" : "counter"} id="w13-bio-count">${bio.length} / ${MAX}</span>
      </div>
      <textarea id="w13-bio" rows="3" value=${bio} disabled=${atLimit} aria-describedby="w13-bio-count"
        placeholder="Type until you reach 200 characters" onChange=${(e) => setBio(e.target.value.slice(0, MAX))}></textarea>
      ${atLimit && html`
        <p className="error">Limit reached, so the box is locked.
          <button onClick=${() => setBio(bio.slice(0, MAX - 1))} style=${{ marginLeft: "8px" }}>Unlock</button>
        </p>`}
    </div>
  `;
}

// ---------- Study Guide Exercise 2: Contact form with validation ----------
function ContactForm() {
  const EMPTY = { name: "", email: "", message: "" };
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [thanks, setThanks] = useState("");

  // One handler for every field, using the input's name
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required.";
    if (!form.email.trim()) errs.email = "Email is required.";
    else if (!EMAIL_PATTERN.test(form.email)) errs.email = "Enter a valid email address.";
    if (!form.message.trim()) errs.message = "Message is required.";
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setThanks(form.name.trim());
    setForm(EMPTY); // reset the form
  }

  return html`
    <form className="stack" onSubmit=${handleSubmit} noValidate>
      ${thanks && html`<p className="success" role="status">Thank you, ${thanks}! I'll be in touch.</p>`}
      <div className="field">
        <label htmlFor="w13-name">Name</label>
        <input id="w13-name" name="name" type="text" value=${form.name} onChange=${handleChange} aria-invalid=${!!errors.name} />
        <p className="error">${errors.name}</p>
      </div>
      <div className="field">
        <label htmlFor="w13-email">Email</label>
        <input id="w13-email" name="email" type="email" value=${form.email} onChange=${handleChange} aria-invalid=${!!errors.email} />
        <p className="error">${errors.email}</p>
      </div>
      <div className="field">
        <label htmlFor="w13-message">Message</label>
        <textarea id="w13-message" name="message" rows="3" value=${form.message} onChange=${handleChange} aria-invalid=${!!errors.message}></textarea>
        <p className="error">${errors.message}</p>
      </div>
      <div><button className="primary" type="submit">Send</button></div>
    </form>
  `;
}

// ---------- Study Guide Exercise 3: Skills checklist with counter ----------
function SkillPicker() {
  const SKILLS = ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL"];
  const [selected, setSelected] = useState([]);

  function toggle(skill, checked) {
    setSelected((prev) => (checked ? [...prev, skill] : prev.filter((s) => s !== skill)));
  }

  return html`
    <fieldset className="stack">
      <legend>Pick your top skills</legend>
      <p className=${selected.length > 3 ? "counter over" : "counter"} style=${{ margin: 0 }}>Selected: ${selected.length} / 3</p>
      <div className="check-grid">
        ${SKILLS.map((skill) => html`
          <label key=${skill} className="check">
            <input type="checkbox" checked=${selected.includes(skill)} onChange=${(e) => toggle(skill, e.target.checked)} />
            ${skill}
          </label>`)}
      </div>
      ${selected.length > 3 && html`<p className="error" role="alert">Please select at most 3 skills.</p>`}
    </fieldset>
  `;
}

// ---------- Practice Challenge (Video Lecture): Course Feedback Form ----------
function CourseFeedback() {
  const EMPTY = { name: "", studentId: "", rating: "", topics: [], comments: "" };
  const TOPICS = ["HTML", "CSS", "JavaScript", "Git", "React"];
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [doneName, setDoneName] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === "comments" ? value.slice(0, 300) : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function toggleTopic(topic, checked) {
    setForm((prev) => ({ ...prev, topics: checked ? [...prev.topics, topic] : prev.topics.filter((t) => t !== topic) }));
  }

  // Bonus: Submit stays disabled while a required field is empty
  const requiredEmpty = !form.name.trim() || !form.studentId || !form.rating;

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Student name is required.";
    if (!/^\d{8}$/.test(form.studentId)) errs.studentId = "Student ID must be exactly 8 digits.";
    if (!form.rating) errs.rating = "Please choose a rating.";
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    console.log("Feedback submitted:", form);
    setDoneName(form.name.trim());
  }

  if (doneName) {
    return html`
      <div className="stack">
        <p className="success" role="status">Thank you, ${doneName}! Your feedback was sent.</p>
        <div><button onClick=${() => { setForm(EMPTY); setDoneName(""); }}>Send another</button></div>
      </div>`;
  }

  return html`
    <form className="stack" onSubmit=${handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="w13-fb-name">Student name</label>
        <input id="w13-fb-name" name="name" type="text" value=${form.name} onChange=${handleChange} aria-invalid=${!!errors.name} />
        <p className="error">${errors.name}</p>
      </div>
      <div className="field">
        <label htmlFor="w13-fb-id">Student ID (8 digits)</label>
        <input id="w13-fb-id" name="studentId" type="number" value=${form.studentId} onChange=${handleChange} aria-invalid=${!!errors.studentId} />
        <p className="error">${errors.studentId}</p>
      </div>
      <fieldset className="field">
        <legend>Rating</legend>
        <div className="row">
          ${["5", "4", "3"].map((r) => html`
            <label key=${r} className="check">
              <input type="radio" name="rating" value=${r} checked=${form.rating === r} onChange=${handleChange} />
              <span aria-label=${r + " stars"}>${"⭐".repeat(Number(r))}</span>
            </label>`)}
        </div>
        <p className="error">${errors.rating}</p>
      </fieldset>
      <fieldset className="field">
        <legend>Topics covered well <span className="muted">(optional)</span></legend>
        <div className="check-grid">
          ${TOPICS.map((t) => html`
            <label key=${t} className="check">
              <input type="checkbox" checked=${form.topics.includes(t)} onChange=${(e) => toggleTopic(t, e.target.checked)} />
              ${t}
            </label>`)}
        </div>
      </fieldset>
      <div className="field">
        <div className="row" style=${{ justifyContent: "space-between" }}>
          <label htmlFor="w13-fb-comments">Comments <span className="muted">(optional)</span></label>
          <span className="counter">${form.comments.length} / 300</span>
        </div>
        <textarea id="w13-fb-comments" name="comments" rows="3" value=${form.comments} onChange=${handleChange}></textarea>
      </div>
      <div><button className="primary" type="submit" disabled=${requiredEmpty}>Submit feedback</button></div>
      ${requiredEmpty && html`<p className="muted small" style=${{ margin: 0 }}>Fill in name, ID and rating to enable Submit.</p>`}
    </form>
  `;
}

// ---------- Code Challenge (slide 29): Multi-step registration ----------
function stepErrors(step, f) {
  const e = {};
  if (step === 1) {
    if (f.name.trim().length < 2) e.name = "Name must be at least 2 characters.";
    if (!EMAIL_PATTERN.test(f.email)) e.email = "Enter a valid email address.";
  }
  if (step === 2) {
    if (f.username.length < 3) e.username = "Username must be at least 3 characters.";
    else if (/\s/.test(f.username)) e.username = "Username can't contain spaces.";
    if (f.password.length < 8) e.password = "Password must be at least 8 characters.";
    if (!f.confirm || f.confirm !== f.password) e.confirm = "Passwords must match.";
  }
  return e;
}

function RegistrationWizard() {
  const EMPTY = { name: "", email: "", username: "", password: "", confirm: "", role: "Student", newsletter: false };
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [finished, setFinished] = useState(false);

  const errors = stepErrors(step, form);
  const stepValid = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function input(name, label, type) {
    const message = touched[name] && errors[name];
    return html`
      <div className="field" key=${name}>
        <label htmlFor=${"w13-rw-" + name}>${label}</label>
        <input id=${"w13-rw-" + name} name=${name} type=${type || "text"} value=${form[name]} onChange=${handleChange}
          onBlur=${() => setTouched((t) => ({ ...t, [name]: true }))} aria-invalid=${!!message} />
        <p className="error">${message || ""}</p>
      </div>`;
  }

  // Note: the Next and Register buttons below have different keys. That makes React
  // create a new button, so the click on Next can't turn into a click on Register.
  if (finished) {
    return html`
      <div className="stack">
        <p className="success" role="status">Registered! The full form object was logged to the console (press F12).</p>
        <div><button onClick=${() => { setForm(EMPTY); setStep(1); setTouched({}); setFinished(false); }}>Start again</button></div>
      </div>`;
  }

  return html`
    <form className="stack" onSubmit=${(e) => { e.preventDefault(); console.log(form); setFinished(true); }} noValidate>
      <p style=${{ margin: 0, fontWeight: 700 }}>Step ${step} of 3</p>
      <div className="progress" aria-hidden="true"><span style=${{ width: (step / 3) * 100 + "%" }}></span></div>

      ${step === 1 && [input("name", "Name"), input("email", "Email", "email")]}
      ${step === 2 && [input("username", "Username"), input("password", "Password", "password"), input("confirm", "Confirm password", "password")]}
      ${step === 3 && html`
        <fieldset className="field">
          <legend>Role</legend>
          <div className="row">
            ${["Student", "TA", "Instructor"].map((role) => html`
              <label key=${role} className="check">
                <input type="radio" name="role" value=${role} checked=${form.role === role} onChange=${handleChange} /> ${role}
              </label>`)}
          </div>
        </fieldset>
        <label className="check" style=${{ width: "fit-content" }}>
          <input type="checkbox" name="newsletter" checked=${form.newsletter} onChange=${handleChange} /> Subscribe to the newsletter
        </label>
        <dl className="summary">
          <dt>Name</dt><dd>${form.name}</dd>
          <dt>Email</dt><dd>${form.email}</dd>
          <dt>Username</dt><dd>${form.username}</dd>
          <dt>Password</dt><dd>${"•".repeat(form.password.length)}</dd>
          <dt>Role</dt><dd>${form.role}</dd>
          <dt>Newsletter</dt><dd>${form.newsletter ? "Yes" : "No"}</dd>
        </dl>`}

      <div className="row" style=${{ justifyContent: "space-between" }}>
        ${step > 1 ? html`<button type="button" onClick=${() => setStep(step - 1)}>Previous</button>` : html`<span></span>`}
        ${step < 3
          ? html`<button key="next" type="button" className="primary" disabled=${!stepValid} onClick=${() => setStep(step + 1)}>Next</button>`
          : html`<button key="register" type="submit" className="primary">Register</button>`}
      </div>
    </form>
  `;
}

mountDemos({
  bio: { component: BioCounter },
  contact: { component: ContactForm },
  skills: { component: SkillPicker },
  feedback: { component: CourseFeedback },
  wizard: { component: RegistrationWizard, show: [stepErrors] },
});
