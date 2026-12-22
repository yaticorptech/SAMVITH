/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "../pages/DonateNow.css"; // the donate__* form styles are shared with the donate page

// Progress, question, Back and Continue around the fields of the current step; `thanks` replaces it once sent.
export default function GuidedForm({ flow, submitLabel, failedText, thanks, children }) {
  const { steps, step, last, sending, failed, done, heading, formRef, goTo, submit } = flow;

  if (done) {
    return (
      <section className="donate__main donate__thanks">
        <h2 ref={heading} tabIndex={-1}>{thanks.title}</h2>
        <p>{thanks.text}</p>
        <Link className="donate__next" to="/">Back to home <ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
    );
  }

  return (
    <form ref={formRef} className="donate__main" onSubmit={submit} noValidate>
      <div className="donate__step" key={step}>
        <h2 ref={heading} tabIndex={-1}>{steps[step].title}</h2>
        {children}
      </div>

      {failed && <p className="donate__failed" role="alert">{failedText} Nothing you typed is lost. Check your connection and try again.</p>}

      <div className="donate__nav">
        {step > 0 && (
          <button type="button" className="donate__back" onClick={() => goTo(step - 1)} disabled={sending}>
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </button>
        )}
        <button type="submit" className="donate__next" disabled={sending}>
          {last ? (sending ? "Sending…" : submitLabel) : "Continue"}
          {!sending && <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
