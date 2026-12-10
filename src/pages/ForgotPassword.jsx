
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Leaf,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabase";

import "../styles/auth.css";
import "../styles/discovery-pages.css";

const RESET_PASSWORD_URL =
  import.meta.env.VITE_CUSTOMER_WEB_RESET_URL?.trim() ||
  (import.meta.env.DEV
    ? `${window.location.origin}/reset-password`
    : "");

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
      if (!RESET_PASSWORD_URL) {
        throw new Error(
          "VITE_CUSTOMER_WEB_RESET_URL is not configured."
        );
      }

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
    <main className="auth-page auth-page--recovery">
      <div className="auth-container auth-container--recovery">
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-brand-mark">
              <img
                src="/aumveda-auth-logo.jpg"
                alt="AUMVEDA"
                className="auth-brand-logo-img"
              />
            </div>

            <p className="auth-eyebrow">AUMVEDA WELLNESS</p>

            <h1>
              Rooted in Nature.
              <span>Refined by Ayurveda.</span>
            </h1>

            <p className="auth-brand-description">
              A simple, secure way to get back to your wellness journey.
            </p>

            <div className="auth-brand-points">
              <div><span>01</span>Secure password recovery</div>
              <div><span>02</span>Your account stays protected</div>
              <div><span>03</span>Back to wellness in moments</div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <Link to="/login" className="auth-forgot">
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="auth-heading auth-recovery-heading">
              <div className="auth-icon auth-recovery-icon">
                <Mail size={25} />
              </div>

              <p className="auth-recovery-eyebrow">ACCOUNT RECOVERY</p>

              <h2>Forgot your password?</h2>

              <p>
                Enter the email linked to your account and we’ll send you a
                secure link to choose a new password.
              </p>
            </div>

            {error && (
              <div className="auth-message auth-message--error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-message auth-message--success" role="status">
                <Check size={17} />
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

                <div className="auth-input auth-recovery-input">
                  <Mail size={18} />

                  <input
                    id="reset-email"
                    type="email"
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
                {loading ? "Sending reset link..." : "Send reset link"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="auth-bottom-text">
              Remember your password?{" "}
              <Link to="/login">Login</Link>
            </p>

            <div className="auth-recovery-security">
              <ShieldCheck size={15} />
              <span>Only someone with access to your email can reset your password.</span>
            </div>

            <div className="auth-recovery-footer">
              <Leaf size={14} />
              <span>Secure access to your AUMVEDA account</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
