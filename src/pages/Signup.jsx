// src/pages/Signup.jsx
import AccountBook from "../components/AccountBook";
import { signUp } from "../components/account";

const STEPS = [
  { question: "What is your name?", fields: ["name"] },
  { question: "What is your email?", fields: ["email"] },
  { question: "Choose a password", fields: ["password"] },
];

export default function Signup() {
  return (
    <AccountBook kind="signup" title="Join the Movement"
      intro="Sign up for our upcoming workshop and be part of the change."
      steps={STEPS} submitLabel="Sign Up" passwordHint="Use at least 8 characters" send={signUp}
      after={{
        title: "Account Created!", text: "Taking you to login…", to: "/login", confetti: true,
        state: ({ email }) => ({ turned: true, email: email.trim() }),
      }}
      swap={{ text: "Already have an account?", label: "Login", to: "/login" }} />
  );
}
