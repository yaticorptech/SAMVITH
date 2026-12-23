// src/pages/DonateNow.jsx
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink } from "lucide-react";
import GrowingPlant from "../components/GrowingPlant";
import { gifts, rupees } from "../components/gifts";
import upiQr from "../assets/images/donate/upi-qr.svg";
import "./DonateNow.css";

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyhRiBJskqD9n98LlAhSI9SLGwdpiKU2x-WSoZ2AdfpRF9ul1xHwYH4lOkzOvWLnAigMw/exec";

// Both match the details encoded in the foundation's own UPI QR code.
const UPI_ID = "77064701@ubin";
const BANK = [
  ["Account name", "Samvith Foundation"],
  ["Account number", "332201010033421"],
  ["IFSC code", "UBIN0533220"],
  ["Bank", "Union Bank"],
  ["Branch", "Kulur"],
];

const validators = {
  amount: v => (!v ? "Amount is required" : !(Number(v) >= 1) ? "Amount must be ₹1 or more" : ""),
  transactionId: v => (!v ? "Transaction ID is required" : ""),
  receiptUrl: v => (!v ? "Receipt link is required" : !v.includes("drive.google.com") ? "Paste a valid Google Drive link" : ""),
  name: v => (!v ? "Name is required" : ""),
  phone: v => (!v ? "Phone number is required" : !/^[0-9+\-\s]{8,15}$/.test(v) ? "Enter a valid phone number" : ""),
  email: v => (!v ? "Email is required" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Enter a valid email" : ""),
  address: v => (!v ? "Address is required" : ""),
};

const STEPS = [
  { title: "How much would you like to give?", fields: ["amount"] },
  { title: "Make your payment", fields: [] },
  { title: "Tell us about the payment", fields: ["transactionId", "receiptUrl"] },
  { title: "Who is this gift from?", fields: ["name", "phone", "email"] },
  { title: "Your address, then you’re done", fields: ["address"] },
];

const EMPTY = { name: "", phone: "", email: "", address: "", amount: "", transactionId: "", receiptUrl: "" };

// Paying often means leaving for a UPI app, so progress is kept for this browser tab only.
const DRAFT = "samvith-donation";
function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT)) || {};
  } catch {
    return {};
  }
}

function CopyButton({ text, label }) { // eslint-disable-line react/prop-types
  const [status, setStatus] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2000);
  }
  return (
    <button type="button" className="donate__copy" onClick={copy} aria-label={`Copy ${label}`}>
      {status === "Copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{status || "Copy"}</span>
    </button>
  );
}

export default function DonateNow() {
  const { state, key: visit } = useLocation(); // the home page passes the chosen amount along
  const [draft] = useState(readDraft);
  // A reload keeps the same visit key, so a donor returning from their UPI app carries on where they were.
  const [picked] = useState(() => (draft.visit === visit ? undefined : state?.amount));
  const [step, setStep] = useState(() => (picked ? 0 : draft.step || 0));
  const [form, setForm] = useState(() => ({
    ...EMPTY, ...draft.form, ...(picked && { amount: String(picked) }),
  }));
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const heading = useRef(null);
  const formRef = useRef(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!done) sessionStorage.setItem(DRAFT, JSON.stringify({ visit, step, form }));
  }, [visit, step, form, done]);

  // After a step change, bring the new question into view and to screen readers.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [step, done]);

  const last = step === STEPS.length - 1;
  const amount = Number(form.amount) || 0;
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent("SAMVITH FOUNDATION")}&am=${amount}&cu=INR`;

  function goTo(next) {
    moved.current = true;
    setErrors({});
    setFailed(false);
    setStep(next);
  }

  function change({ target: { name, value } }) {
    setForm(current => ({ ...current, [name]: value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: validators[name](value.trim()) }));
  }

  // Only check a field on leaving it once something has been typed.
  function leave({ target: { name, value } }) {
    if (value.trim()) setErrors(current => ({ ...current, [name]: validators[name](value.trim()) }));
  }

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const found = Object.fromEntries(STEPS[step].fields.map(name => [name, validators[name](form[name].trim())]));
    const firstBad = STEPS[step].fields.find(name => found[name]);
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
      data.append("formType", "donation");
      Object.entries(form).forEach(([key, value]) => data.append(key, value.trim()));
      const response = await fetch(GOOGLE_SCRIPT_URL, { method: "POST", body: data });
      const result = JSON.parse(await response.text());
      if (result.status !== "success") throw new Error(result.message);
      moved.current = true;
      sessionStorage.removeItem(DRAFT);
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

  const field = (name, label, props = {}, help) => {
    const Tag = "rows" in props ? "textarea" : "input";
    return (
      <div className="donate__field" key={name}>
        <label htmlFor={`donate-${name}`}>{label}</label>
        <Tag id={`donate-${name}`} name={name} value={form[name]} onChange={change} onBlur={leave}
          aria-invalid={Boolean(errors[name])} aria-describedby={`donate-${name}-note`} {...props} />
        <p id={`donate-${name}-note`} className={errors[name] ? "donate__error" : "donate__help"}>
          {errors[name] || help}
        </p>
      </div>
    );
  };

  return (
    <div className="donate">
      <div className="donate__inner">
        <aside className="donate__side">
          <h1>Donate Now</h1>
          <p>Your contribution helps us change lives. Watch it grow with every step.</p>
          <GrowingPlant className="donate__plant" stage={done ? 5 : step} coin={step > 1 ? 1 : 0} />
          {amount > 0 && <p className="donate__sum">Your gift <strong>{rupees(amount)}</strong></p>}
        </aside>

        {done ? (
          <section className="donate__main donate__thanks">
            <h2 ref={heading} tabIndex={-1}>Thank you, {form.name.trim()}!</h2>
            <p>
              Your donation details for {rupees(amount)} have been submitted.
              Your support makes a real difference.
            </p>
            <Link className="donate__next" to="/">Back to home <ArrowRight size={18} aria-hidden="true" /></Link>
          </section>
        ) : (
          <form ref={formRef} className="donate__main" onSubmit={submit} noValidate>
            <div className="donate__step" key={step}>
              <h2 ref={heading} tabIndex={-1}>{STEPS[step].title}</h2>

              {step === 0 && (
                <>
                  <div className="donate__amounts" role="group" aria-label="Suggested amounts">
                    {gifts.map(({ value }) => (
                      <button key={value} type="button" aria-pressed={amount === value}
                        onClick={() => change({ target: { name: "amount", value: String(value) } })}>
                        {rupees(value)}
                      </button>
                    ))}
                  </div>
                  {field("amount", "Or enter your own amount (₹)", { type: "number", min: 1, inputMode: "numeric", placeholder: "5000" },
                    gifts.find(({ value }) => value === amount)?.text)}
                </>
              )}

              {step === 1 && (
                <>
                  <p className="donate__lead">Send <strong>{rupees(amount)}</strong> by UPI or bank transfer, then come back here.</p>
                  <div className="donate__upi">
                    <img src={upiQr} width="200" height="200" alt="UPI QR code for Samvith Foundation" />
                    <div>
                      <h3>Scan with any UPI app</h3>
                      <p className="donate__id">{UPI_ID} <CopyButton text={UPI_ID} label="UPI ID" /></p>
                      <a className="donate__app" href={upiLink}>Open my UPI app <ExternalLink size={16} aria-hidden="true" /></a>
                    </div>
                  </div>
                  <details className="donate__bank">
                    <summary>Pay by bank transfer instead</summary>
                    <dl>
                      {BANK.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                          {/\d/.test(value) && <CopyButton text={value} label={label} />}
                        </div>
                      ))}
                    </dl>
                  </details>
                </>
              )}

              {step === 2 && (
                <>
                  {field("transactionId", "Transaction ID", { autoComplete: "off" }, "In your UPI or bank app, open the payment to find it. It may be called UTR or reference number.")}
                  <div className="donate__receipt">
                    <h3>Share your receipt</h3>
                    <ol>
                      <li><a href="https://drive.google.com" target="_blank" rel="noreferrer">Open Google Drive <ExternalLink size={14} aria-hidden="true" /></a> and upload a screenshot of the payment.</li>
                      <li>Set access to “Anyone with the link (Viewer)”.</li>
                      <li>Copy the link and paste it below.</li>
                    </ol>
                  </div>
                  {field("receiptUrl", "Google Drive receipt link", { type: "url", autoComplete: "off", placeholder: "https://drive.google.com/…" })}
                </>
              )}

              {step === 3 && (
                <>
                  {field("name", "Full name", { autoComplete: "name" })}
                  {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
                  {field("email", "Email address", { type: "email", autoComplete: "email" })}
                </>
              )}

              {step === 4 && (
                <>
                  {field("address", "Address", { rows: 3, autoComplete: "street-address" })}
                  <dl className="donate__review">
                    {[["Amount", rupees(amount), 0], ["Transaction ID", form.transactionId, 2], ["From", form.name, 3], ["Contact", `${form.phone}, ${form.email}`, 3]].map(([label, value, target]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                        <button type="button" onClick={() => goTo(target)} aria-label={`Change ${label.toLowerCase()}`}>Change</button>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </div>

            {failed && (
              <p className="donate__failed" role="alert">
                We couldn’t submit your details. Your payment isn’t affected and nothing you typed is lost. Check your connection and try again.
              </p>
            )}

            <div className="donate__nav">
              {step > 0 && (
                <button type="button" className="donate__back" onClick={() => goTo(step - 1)} disabled={sending}>
                  <ArrowLeft size={18} aria-hidden="true" /> Back
                </button>
              )}
              <button type="submit" className="donate__next" disabled={sending}>
                {last ? (sending ? "Submitting…" : "Submit donation") : step === 1 ? "I’ve paid" : "Continue"}
                {!sending && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
