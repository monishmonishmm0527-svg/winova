import React, { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:4000" : "https://winova-wbul.onrender.com");
const API = `${API_URL}/api/auth`;

export default function AuthModal({
  onClose,
  onLoginSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function doLogin() {
    if (!email || !password) {
      setMsg("Please enter email and password.");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      console.log("LOGIN RESPONSE:", data);

      if (!res.ok) {
        setMsg(data.message || "Login failed");
        return;
      }

      // Save login session
      localStorage.setItem("winova_token", data.token);
      localStorage.setItem(
        "winova_user",
        JSON.stringify(data.user)
      );

      console.log("LOGIN SUCCESS USER:", data.user);
      console.log(
        "onLoginSuccess type:",
        typeof onLoginSuccess
      );

      // Update App state
      if (typeof onLoginSuccess === "function") {
        onLoginSuccess(data.user);
      } else {
        console.error(
          "onLoginSuccess is not a function!"
        );
      }

      // Close modal
      if (typeof onClose === "function") {
        onClose();
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setMsg("Server connection failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        .modal-overlay{
          position:fixed;
          inset:0;
          background:rgba(0,0,0,.45);
          display:flex;
          justify-content:center;
          align-items:center;
          z-index:9999;
        }

        .modal{
          width:100%;
          max-width:420px;
          background:white;
          border-radius:16px;
          overflow:hidden;
          box-shadow:0 20px 60px rgba(0,0,0,.2);
          font-family:sans-serif;
        }

        .header{
          background:#0f4a32;
          color:white;
          padding:24px;
          display:flex;
          justify-content:space-between;
          align-items:center;
        }

        .close-btn{
          background:none;
          border:none;
          color:white;
          font-size:20px;
          cursor:pointer;
        }

        .body{
          padding:24px;
        }

        .field{
          margin-bottom:16px;
        }

        .field label{
          display:block;
          margin-bottom:6px;
          font-size:14px;
          font-weight:600;
        }

        .field input{
          width:100%;
          padding:12px;
          border:1px solid #ccc;
          border-radius:8px;
          font-size:14px;
        }

        .login-btn{
          width:100%;
          padding:12px;
          background:#1a6b4a;
          color:white;
          border:none;
          border-radius:8px;
          font-size:15px;
          font-weight:600;
          cursor:pointer;
        }

        .login-btn:hover{
          background:#0f4a32;
        }

        .login-btn:disabled{
          opacity:.6;
          cursor:not-allowed;
        }

        .error{
          margin-top:12px;
          padding:10px;
          background:#ffe5e5;
          border:1px solid #ffb3b3;
          color:#b00020;
          border-radius:8px;
          font-size:13px;
        }
      `}</style>

      <div
        className="modal-overlay"
        onClick={(e) => {
          if (
            e.target.classList.contains(
              "modal-overlay"
            )
          ) {
            onClose();
          }
        }}
      >
        <div className="modal">
          <div className="header">
            <h2>Staff Login</h2>

            <button
              className="close-btn"
              onClick={onClose}
            >
              ✕
            </button>
          </div>

          <div className="body">
            <div className="field">
              <label>Email</label>

              <input
                type="email"
                placeholder="staff@winova.co.in"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
              />
            </div>

            <div className="field">
              <label>Password</label>

              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    doLogin();
                  }
                }}
              />
            </div>

            <button
              className="login-btn"
              onClick={doLogin}
              disabled={loading}
            >
              {loading
                ? "Signing In..."
                : "Login"}
            </button>

            {msg && (
              <div className="error">
                {msg}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}