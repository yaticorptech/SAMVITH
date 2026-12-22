// src/pages/Contact.jsx
import { useLocation } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import GuidedForm from "../components/GuidedForm";
import { email, phone, required, useGuidedForm } from "../components/useGuidedForm";
import logo from "../assets/images/donate/samvith-logo.webp";
import "./Contact.css";

const validators = {
  feedback: required("Please write your message"),
  firstName: required("First name is required"),
  lastName: required("Last name is required"),
  email,
  phone,
  address: required("Address is required"),
};

const STEPS = [
  { title: "What would you like to tell us?", fields: ["feedback"] },
  { title: "Who is it from?", fields: ["firstName", "lastName"] },
  { title: "How can we reach you?", fields: ["email", "phone"] },
  { title: "Where are you writing from?", fields: ["address"] },
];

export default function Contact() {
  const { state } = useLocation(); // other pages can start the message, e.g. asking about a scholarship
  const flow = useGuidedForm({
    id: "contact", steps: STEPS, validators,
    initial: { firstName: "", lastName: "", email: "", phone: "", address: "", feedback: state?.message ?? "" },
  });
  const { step, form, done, field } = flow;
  const sender = `${form.firstName} ${form.lastName}`.trim();

  return (
    <div className="donate contact">
      <header className="contact__head">
        <div>
          <h1>Contact Us</h1>
          <p>We’d love to hear from you. Share your thoughts below, your feedback matters.</p>
        </div>
        <ul>
          <li><a href="tel:+918951355158"><Phone size={20} aria-hidden="true" /> +91 89513 55158</a></li>
          <li><a href="mailto:contact@samvithfoundation.com"><Mail size={20} aria-hidden="true" /> contact@samvithfoundation.com</a></li>
        </ul>
      </header>

      <div className="donate__inner">
        {/* A postcard to the foundation that fills in as the visitor answers, and is postmarked once sent. */}
        <div className="contact__desk" aria-hidden="true">
          <div className="contact__card" data-sent={done} style={{ "--left": done ? 0 : STEPS.length - step }}>
            <div className="contact__paper">
              <p className="contact__message" data-empty={!form.feedback.trim()}>{form.feedback.trim() || "Dear Samvith,"}</p>
              <div className="contact__address">
                <span className="contact__stamp"><img src={logo} width="900" height="261" alt="" /></span>
                <p><small>To</small>Samvith Foundation</p>
                <p><small>From</small>{sender}</p>
                <p>{form.address.trim()}</p>
              </div>
              <span className="contact__postmark">Sent</span>
            </div>
          </div>
        </div>

        <GuidedForm flow={flow} submitLabel="Send message" failedText="We couldn’t send your message."
          thanks={{ title: `Thank you, ${form.firstName.trim()}!`, text: "Your message has been sent. We truly value your input." }}>
          {step === 0 && field("feedback", "Your message", { rows: 6 })}
          {step === 1 && (
            <>
              {field("firstName", "First name", { autoComplete: "given-name" })}
              {field("lastName", "Last name", { autoComplete: "family-name" })}
            </>
          )}
          {step === 2 && (
            <>
              {field("email", "Email address", { type: "email", autoComplete: "email" })}
              {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
            </>
          )}
          {step === 3 && field("address", "Your address", { rows: 3, autoComplete: "street-address" })}
        </GuidedForm>
      </div>
    </div>
  );
}
