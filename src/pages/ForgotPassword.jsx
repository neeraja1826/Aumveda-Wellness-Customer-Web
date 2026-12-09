
import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabase";

import "../styles/auth.css";
import "../styles/discovery-pages.css";

const RESET_PASSWORD_URL =
  import.meta.env.PROD
    ? "https://www.aumvedawellness.in/reset-password"
    : `${window.location.origin}/reset-password`;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      console.log("Requesting password reset:", normalizedEmail);
      console.log("Password reset redirect:", RESET_PASSWORD_URL);

      const { data, error: requestError } =
        await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo: RESET_PASSWORD_URL,
          }
        );

      if (requestError) {
        throw requestError;
      }

      console.log("Password reset email request submitted:", data);

      setSuccess(
        "If an account exists for that email address, you will receive a password reset link."
      );

      setEmail("");
    } catch (requestError) {
      console.error(
        "Password reset request failed:",
        requestError
      );

      setError(
        requestError?.message ||
          "Unable to send the reset link. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <h1>AUMVEDA</h1>
            <p>Wellness begins with you.</p>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <Link to="/login" className="auth-forgot">
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="auth-heading">
              <div className="auth-icon">
                <Mail size={25} />
              </div>

              <h2>Forgot Password?</h2>

              <p>
                Enter your registered email address. We'll send you
                a link to reset your password.
              </p>
            </div>

            {error && (
              <div className="auth-message auth-error">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-message auth-success">
                {success}
              </div>
            )}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >
              <div className="auth-field">
                <label htmlFor="reset-email">
                  Email Address
                </label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="reset-email"
                    type="email"
                    className="auth-input"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

            <p className="auth-bottom-text">
              Remember your password?{" "}
              <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
