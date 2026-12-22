// src/pages/Volunteer.jsx
import { Check, Plus } from "lucide-react";
import GuidedForm from "../components/GuidedForm";
import { email, phone, required, useGuidedForm } from "../components/useGuidedForm";
import handLeft from "../assets/images/hero/samvith-logo-hand-left.webp";
import handRight from "../assets/images/hero/samvith-logo-hand-right.webp";
import "./Volunteer.css";

const validators = {
  skills: required("Please tell us how you can help"),
  name: required("Name is required"),
  phone,
  email,
};

const STEPS = [
  { title: "How would you like to help?", fields: ["skills"] },
  { title: "What’s your name?", fields: ["name"] },
  { title: "How can we reach you?", fields: ["phone", "email"] },
];

// Quick picks that write into the answer, which stays free to edit.
const IDEAS = ["Teaching", "Mentoring students", "AI and computer skills", "Events", "Photography and social media", "Fundraising"];
const listOf = text => text.split(",").map(part => part.trim()).filter(Boolean);

export default function Volunteer() {
  const flow = useGuidedForm({
    id: "volunteer", steps: STEPS, validators, initial: { name: "", email: "", phone: "", skills: "" },
  });
  const { step, form, done, change, field } = flow;
  const picked = listOf(form.skills);

  function toggle(idea) {
    const next = picked.includes(idea) ? picked.filter(item => item !== idea) : [...picked, idea];
    change({ target: { name: "skills", value: next.join(", ") } });
  }

  return (
    <div className="donate volunteer">
      <div className="donate__inner">
        <aside className="volunteer__side">
          <h1>Volunteer With Us</h1>
          <p>Your time and skills can change lives.</p>

          {/* The hands from the Samvith logo close in, step by step, to hold the volunteer's name. */}
          <div className="volunteer__hold" data-named={Boolean(form.name.trim())} style={{ "--open": done ? 0 : STEPS.length - step }} aria-hidden="true">
            <i style={{ "--hand": `url("${handLeft}")` }} />
            <i style={{ "--hand": `url("${handRight}")` }} />
            <strong>{form.name.trim() || "Your name"}</strong>
            <span>{done ? "Samvith volunteer" : "Future Samvith volunteer"}</span>
          </div>
          {picked.length > 0 && <p className="volunteer__skills"><b>Helping with</b> {form.skills.trim()}</p>}
        </aside>

        <GuidedForm flow={flow} submitLabel="Submit application" failedText="We couldn’t submit your application."
          thanks={{ title: `Thank you, ${form.name.trim()}!`, text: "Your volunteer application has been submitted. We truly appreciate your support." }}>
          {step === 0 && (
            <>
              <div className="volunteer__ideas" role="group" aria-label="Ways to help">
                {IDEAS.map(idea => {
                  const on = picked.includes(idea);
                  const Icon = on ? Check : Plus;
                  return (
                    <button key={idea} type="button" aria-pressed={on} onClick={() => toggle(idea)}>
                      <Icon size={17} aria-hidden="true" /> {idea}
                    </button>
                  );
                })}
              </div>
              {field("skills", "Or tell us in your own words", { rows: 3 })}
            </>
          )}
          {step === 1 && field("name", "Full name", { autoComplete: "name" })}
          {step === 2 && (
            <>
              {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
              {field("email", "Email address", { type: "email", autoComplete: "email" })}
            </>
          )}
        </GuidedForm>
      </div>
    </div>
  );
}
