import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyhRiBJskqD9n98LlAhSI9SLGwdpiKU2x-WSoZ2AdfpRF9ul1xHwYH4lOkzOvWLnAigMw/exec";

// Checks shared by the forms; each returns a message, or "" when the answer is fine.
export const required = message => value => (value ? "" : message);
export const phone = v => (!v ? "Phone number is required" : !/^[0-9+\-\s]{8,15}$/.test(v) ? "Enter a valid phone number" : "");
export const email = v => (!v ? "Email is required" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email" : "");

// A form asked one small step at a time, then sent to the foundation's Google Sheet.
// `initial` lists every field in the order the sheet receives it. Render it with <GuidedForm>.
export function useGuidedForm({ id, steps, validators, initial }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const heading = useRef(null);
  const formRef = useRef(null);
  const moved = useRef(false);
  const last = step === steps.length - 1;

  // After a step change, bring the new question into view and to screen readers.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [step, done]);

  function goTo(next) {
    moved.current = true;
    setErrors({});
    setFailed(false);
    setStep(next);
  }

  const check = (name, value) => setErrors(current => ({ ...current, [name]: validators[name](value.trim()) }));
  function change({ target: { name, value } }) {
    setForm(current => ({ ...current, [name]: value }));
    if (errors[name]) check(name, value);
  }
  // Only check a field on leaving it once something has been typed.
  function leave({ target: { name, value } }) {
    if (value.trim()) check(name, value);
  }

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const { fields } = steps[step];
    const found = Object.fromEntries(fields.map(name => [name, validators[name](form[name].trim())]));
    const firstBad = fields.find(name => found[name]);
    if (firstBad) {
      setErrors(found);
      formRef.current.elements[firstBad]?.focus();
      return;
    }
    if (!last) {
      goTo(step + 1);
      return;
    }

    setSending(true);
    setFailed(false);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value.trim()));
      const response = await fetch(GOOGLE_SCRIPT_URL, { method: "POST", body: data });
      const result = JSON.parse(await response.text());
      if (result.status !== "success") throw new Error(result.message);
      moved.current = true;
      setDone(true);
      confetti({
        particleCount: 160, spread: 90, origin: { y: .6 }, disableForReducedMotion: true,
        colors: ["#ffb347", "#ffd27a", "#8fb12c", "#1b2358"],
      });
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  // One labelled input, or a text area when `rows` is given.
  function field(name, label, props = {}) {
    const Tag = "rows" in props ? "textarea" : "input";
    return (
      <div className="donate__field">
        <label htmlFor={`${id}-${name}`}>{label}</label>
        <Tag id={`${id}-${name}`} name={name} value={form[name]} onChange={change} onBlur={leave}
          aria-invalid={Boolean(errors[name])} aria-describedby={`${id}-${name}-note`} {...props} />
        <p id={`${id}-${name}-note`} className="donate__error">{errors[name]}</p>
      </div>
    );
  }

  return { steps, step, last, form, sending, failed, done, heading, formRef, goTo, change, submit, field };
}
