import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { auth } from "../config/firebase";
import { showNotification } from "@mantine/notifications";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get("oobCode");
  const mode = searchParams.get("mode");

  const [newPassword, setNewPassword] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyCode() {
      try {
        if (mode !== "resetPassword" || !oobCode) {
          throw new Error("Invalid or missing reset code.");
        }

        await verifyPasswordResetCode(auth, oobCode);
        setVerified(true);
      } catch (error) {
        showNotification({
          title: "Error",
          message: "Reset link is invalid or expired.",
          color: "red",
        });
      } finally {
        setLoading(false);
      }
    }

    verifyCode();
  }, [mode, oobCode]);

  async function handleReset() {
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);

      showNotification({
        title: "Success",
        message: "Password reset successfully!",
        color: "green",
      });

      window.location.href = "/login";
    } catch (error) {
      showNotification({
        title: "Error resetting password",
        message: error.message,
        color: "red",
      });
    }
  }

  if (loading) return <p>Validating reset link...</p>;

  if (!verified) return <p>Invalid or expired reset link.</p>;

  return (
    <div style={{ maxWidth: 400, margin: "50px auto" }}>
      <h2>Reset Password</h2>

      <input
        type="password"
        placeholder="Enter new password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      />

      <button
        onClick={handleReset}
        style={{
          width: "100%",
          padding: "10px",
          background: "#007bff",
          color: "white",
          border: "none",
        }}
      >
        Reset Password
      </button>
    </div>
  );
};

export default ResetPassword;
