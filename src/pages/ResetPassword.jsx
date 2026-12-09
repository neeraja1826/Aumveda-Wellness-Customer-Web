
import { useState } from "react";
import { CheckCircle2, Lock, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabase";

import "../styles/auth.css";
import "../styles/discovery-pages.css";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      // Verify that Supabase has established a recovery session.
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!sessionData?.session) {
        throw new Error(
          "Your reset link is invalid or expired. Please request a new one."
        );
      }

      // Update the customer's password.
      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        throw updateError;
      }

      // End the recovery session so the customer can log in again.
      const { error: signOutError } =
        await supabase.auth.signOut();

      if (signOutError) {
        console.error(
          "Recovery session sign-out failed:",
          signOutError
        );
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (updateError) {
      console.error("Password update failed:", updateError);

      setError(
        updateError?.message ||
          "Unable to update your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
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
              <div className="auth-heading">
                <div className="auth-icon">
                  <CheckCircle2 size={30} />
                </div>

                <h2>Password Updated!</h2>

                <p>
                  Your password has been changed successfully.
                  You can now log in using your new password.
                </p>
              </div>

              <Link
                to="/login"
                className="auth-submit"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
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
                <Lock size={25} />
              </div>

              <h2>Reset Password</h2>

              <p>
                Create a new password for your Aumveda account.
              </p>
            </div>

            {error && (
              <div className="auth-message auth-error">
                {error}
              </div>
            )}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >
              <div className="auth-field">
                <label htmlFor="new-password">
                  New Password
                </label>

                <div className="auth-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="new-password"
                    type="password"
                    className="auth-input"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={6}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <div className="auth-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="confirm-password"
                    type="password"
                    className="auth-input"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={6}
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
                {loading
                  ? "Updating Password..."
                  : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}