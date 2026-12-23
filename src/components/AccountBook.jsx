/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { accountsReady } from "./account";
import { email, required } from "./useGuidedForm";
import logo from "../assets/images/donate/samvith-logo.webp";
import "../pages/DonateNow.css"; // the donate__* form styles are shared with the donate page
import "./AccountBook.css";

const FIELDS = {
  name: { label: "Full name", autoComplete: "name" },
  email: { label: "Email address", type: "email", autoComplete: "username", inputMode: "email" },
  password: { label: "Password", type: "password" },
};
const CHECKS = { name: required("Your name is required"), email, password: required("Your password is required") };

// Login and Signup are two spreads of the same open book: a bookplate on the left takes the reader's name,
// the form is on the right, and moving between the two turns the page.
// `steps` lists the questions; `send` receives the answers, and `after` says what happens once it succeeds.
export default function AccountBook({ kind, title, intro, steps, submitLabel, passwordHint, send, after, swap }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: state?.email ?? "", password: "" });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [shown, setShown] = useState(false); // whether the password can be read
  const [status, setStatus] = useState("idle"); // idle, sending, done
  const [failed, setFailed] = useState("");
  const formRef = useRef(null);
  const thanks = useRef(null);
  const moved = useRef(false);
  const { fields, question } = steps[step];
  const last = step === steps.length - 1;
  const done = status === "done";
  const owner = accountsReady ? form.name.trim() || form.email.trim() : "You, soon";

  useEffect(() => {
    if (moved.current) formRef.current?.elements[steps[step].fields[0]]?.focus();
  }, [step, steps]);

  useEffect(() => {
    if (!done) return undefined;
    thanks.current?.focus();
    if (after.confetti) {
      confetti({
        particleCount: 140, spread: 85, origin: { y: .55 }, disableForReducedMotion: true,
        colors: ["#ffb347", "#ffd27a", "#8fb12c", "#1b2358"],
      });
    }
    const timer = setTimeout(() => navigate(after.to, { state: after.state?.(form) }), 2600);
    return () => clearTimeout(timer);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps -- leaves once, with the answers just sent

  const check = name => {
    const value = name === "password" ? form.password : form[name].trim();
    return CHECKS[name](value) || (name === "password" && passwordHint && value.length < 8 ? passwordHint : "");
  };

  function change({ target: { name, value } }) {
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
  }

  function goTo(next) {
    moved.current = true;
    setErrors({});
    setFailed("");
    setStep(next);
  }

  async function submit(event) {
    event.preventDefault();
    if (status !== "idle") return;
    const found = Object.fromEntries(fields.map(name => [name, check(name)]));
    const firstBad = fields.find(name => found[name]);
    if (firstBad) {
      setErrors(found);
      formRef.current.elements[firstBad].focus();
      return;
    }
    if (!last) {
      goTo(step + 1);
      return;
    }
    setStatus("sending");
    setFailed("");
    try {
      await send({ ...form, name: form.name.trim(), email: form.email.trim() });
      setStatus("done");
    } catch (error) {
      setFailed(error.message || "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  function input(name) {
    const { label, type = "text", ...rest } = FIELDS[name];
    const secret = name === "password";
    const hint = secret ? passwordHint : "";
    return (
      <div key={name} className="donate__field">
        <label htmlFor={`account-${name}`}>{label}</label>
        <div className="account__input">
          <input id={`account-${name}`} name={name} type={secret && shown ? "text" : type} value={form[name]} onChange={change}
            aria-invalid={Boolean(errors[name])} aria-describedby={`account-${name}-note`} {...rest}
            {...(secret && { autoComplete: kind === "signup" ? "new-password" : "current-password" })} />
          {secret && (
            <button type="button" onClick={() => setShown(!shown)} aria-label="Show password" aria-pressed={shown}>
              {shown ? <EyeOff size={21} aria-hidden="true" /> : <Eye size={21} aria-hidden="true" />}
            </button>
          )}
        </div>
        <p id={`account-${name}-note`} className={errors[name] ? "donate__error" : "donate__help"}>{errors[name] || hint}</p>
      </div>
    );
  }

  return (
    <div className="donate account" data-kind={kind} data-turned={Boolean(state?.turned)}>
      <div className="account__book">
        <div className="account__page account__page--left">
          <h1>{title}</h1>
          {accountsReady && <p>{intro}</p>}
          <div className="account__plate" data-done={done} aria-hidden="true">
            <img src={logo} width="900" height="261" alt="" />
            <span>This book belongs to</span>
            <b>{owner}</b>
          </div>
        </div>

        <div className="account__page account__page--right">
          {!accountsReady ? (
            <div className="account__soon">
              <h2>Accounts are coming soon</h2>
              <p>We’re still building this part of our website. You don’t need an account to take part today.</p>
              <Link className="donate__next" to="/volunteer">Become a volunteer <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link className="account__ask" to="/contact">Contact us</Link>
            </div>
          ) : done ? (
            <div className="account__done">
              <h2 ref={thanks} tabIndex={-1}>{after.title}</h2>
              <p>{after.text}</p>
            </div>
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate>
              <div className="donate__step" key={step}>
                <h2>{question}</h2>
                {/* Lets password managers save the new password with its email. */}
                {fields.includes("password") && !fields.includes("email") && (
                  <input type="email" name="username" autoComplete="username" value={form.email} readOnly hidden />
                )}
                {fields.map(input)}
              </div>
              {failed && <p className="donate__failed" role="alert">{failed}</p>}
              <div className="donate__nav">
                {step > 0 && (
                  <button type="button" className="donate__back" onClick={() => goTo(step - 1)} disabled={status === "sending"}>
                    <ArrowLeft size={18} aria-hidden="true" /> Back
                  </button>
                )}
                <button type="submit" className="donate__next" disabled={status === "sending"}>
                  {last ? (status === "sending" ? "Please wait…" : submitLabel) : "Continue"} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
          {accountsReady && !done && <p className="account__swap">{swap.text} <Link to={swap.to} state={{ turned: true }}>{swap.label}</Link></p>}
        </div>
        <span className="account__leaf" aria-hidden="true" />
      </div>
    </div>
  );
}
