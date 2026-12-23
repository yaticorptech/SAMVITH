// src/pages/Login.jsx
import AccountBook from "../components/AccountBook";
import { logIn } from "../components/account";

const STEPS = [{ question: "Log in", fields: ["email", "password"] }];

export default function Login() {
  return (
    <AccountBook kind="login" title="Welcome Back" intro="Login to continue your journey."
      steps={STEPS} submitLabel="Login" send={logIn}
      after={{ title: "Welcome Back!", text: "Taking you to the home page…", to: "/" }}
      swap={{ text: "Don’t have an account?", label: "Sign Up", to: "/signup" }} />
  );
}
