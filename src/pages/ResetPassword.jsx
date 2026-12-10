
import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabase";
import { getPasswordPolicyError } from "../passwordPolicy";

import "../styles/auth.css";
import "../styles/discovery-pages.css";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    const passwordPolicyError =
      getPasswordPolicyError(password);

    if (passwordPolicyError) {
      setError(passwordPolicyError);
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
              <div className="auth-heading auth-recovery-heading">
                <div className="auth-icon auth-recovery-icon">
                  <CheckCircle2 size={30} />
                </div>

                <p className="auth-recovery-eyebrow">ACCOUNT SECURITY</p>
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
                Back to Login <ArrowLeft size={17} />
              </Link>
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
                <Lock size={25} />
              </div>

              <p className="auth-recovery-eyebrow">ACCOUNT SECURITY</p>

              <h2>Create a new password</h2>

              <p>
                Choose a strong password to secure your AUMVEDA account.
              </p>
            </div>

            {error && (
              <div className="auth-message auth-message--error" role="alert">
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

                <div className="auth-input auth-recovery-input">
                  <Lock size={18} />

                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((visible) => !visible)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <div className="auth-input auth-recovery-input">
                  <Lock size={18} />

                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    disabled={loading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <p className="auth-recovery-policy">
                At least 8 characters, including an uppercase letter, a number,
                and a special character.
              </p>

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

            <div className="auth-recovery-security">
              <ShieldCheck size={15} />
              <span>Use a password you haven’t used on another account.</span>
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