import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setStatusMessage("");
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    console.log("Valid Royal Jewelers login:", form);
    setStatusMessage("Form validated (backend sign-in ready to connect).");
  }

  return (
    <AuthCard
      title="Welcome back"
      activeTab="login"
      footer={
        <>
          <p className="text-xs text-slate-500">
            Create an account to track orders and save favorites.
          </p>
          <Button as={Link} to="/register" className="mt-3.5 w-full">
            Create account
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type="success">{statusMessage}</Alert>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button type="submit" variant="gold" className="mt-1 w-full">
          Sign in
        </Button>

        <div className="text-center">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-slate-500 hover:text-[#1a154b]"
          >
            Forgot password?
          </Link>
        </div>
      </form>
    </AuthCard>
  );
}
