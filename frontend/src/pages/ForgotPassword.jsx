import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateForgotPassword } from "../utils/validators";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setStatusMessage("");
    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    console.log("Valid Royal Jewelers password reset request:", { email });
    setStatusMessage(
      "If an account exists for that email, a reset link has been sent."
    );
  }

  return (
    <AuthCard
      title="Forgot password?"
      subtitle="Enter the email linked to your account and we'll send a reset link."
      showTabs={false}
      footer={
        <Link
          to="/login"
          className="text-xs font-semibold text-[#1a154b] hover:underline"
        >
          &larr; Back to sign in
        </Link>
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <Button type="submit" variant="gold" className="mt-1 w-full">
          Send reset link
        </Button>
      </form>
    </AuthCard>
  );
}
