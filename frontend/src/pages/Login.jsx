// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

export default function Login() {
  const [mode,     setMode]     = useState("login"); // login | signup | reset
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [name,     setName]     = useState("");
  const [error,    setError]    = useState("");
  const [msg,      setMsg]      = useState("");
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();

  const clearMsgs = () => { setError(""); setMsg(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearMsgs(); setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        navigate("/predict");
      } else if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
        navigate("/predict");
      } else if (mode === "reset") {
        await sendPasswordResetEmail(auth, email);
        setMsg("Password reset email sent! Check your inbox.");
      }
    } catch (err) {
      const msgs = {
        "auth/user-not-found":      "No account found with this email.",
        "auth/wrong-password":      "Incorrect password.",
        "auth/email-already-in-use":"An account with this email already exists.",
        "auth/weak-password":       "Password must be at least 6 characters.",
        "auth/invalid-email":       "Please enter a valid email address.",
        "auth/too-many-requests":   "Too many attempts. Try again later.",
      };
      setError(msgs[err.code] || err.message);
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    clearMsgs(); setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/predict");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      fontFamily: "'DM Sans', sans-serif",
      background: "#f8fafc",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&family=DM+Mono:wght@400;500&display=swap');

        .auth-input {
          width: 100%;
          padding: 11px 14px;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          color: #1e293b;
          outline: none;
          transition: border-color 0.2s;
        }
        .auth-input:focus { border-color: #0ea5e9; }
        .auth-input::placeholder { color: #94a3b8; }

        .auth-btn-primary {
          width: 100%;
          padding: 12px;
          background: linear-gradient(135deg, #0ea5e9, #0284c7);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
          letter-spacing: 0.01em;
        }
        .auth-btn-primary:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
        .auth-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

        .auth-btn-google {
          width: 100%;
          padding: 11px;
          background: #fff;
          color: #1e293b;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .auth-btn-google:hover { border-color: #94a3b8; box-shadow: 0 2px 8px #0001; }

        .mode-tab {
          flex: 1; padding: 8px; border: none; background: transparent;
          font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif;
          color: #94a3b8; cursor: pointer; border-radius: 8px;
          transition: all 0.2s;
        }
        .mode-tab.active { background: #0ea5e9; color: #fff; }
        .mode-tab:hover:not(.active) { color: #1e293b; }

        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .auth-card { animation: fadeIn 0.4s ease; }
      `}</style>

      {/* ── Left Panel ── */}
      <div style={{
        flex: "0 0 480px",
        background: "linear-gradient(160deg, #0c1a2e 0%, #0f2744 50%, #0c3058 100%)",
        display: "flex", flexDirection: "column",
        padding: "48px 52px",
        position: "relative", overflow: "hidden",
      }}>
        {/* Background decoration */}
        <div style={{ position:"absolute", top:-80, right:-80, width:300, height:300, borderRadius:"50%", background:"#0ea5e911", pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:-60, left:-60, width:240, height:240, borderRadius:"50%", background:"#06b6d411", pointerEvents:"none" }} />

        {/* Logo */}
        <Link to="/" style={{ textDecoration:"none", display:"flex", alignItems:"center", gap:10, marginBottom:"auto" }}>
          <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#0ea5e9,#06b6d4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🧬</div>
          <span style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, color:"#f1f5f9", letterSpacing:"-0.02em" }}>MicroBio<span style={{color:"#0ea5e9"}}>Transform</span></span>
        </Link>

        {/* Hero text */}
        <div style={{ marginBottom:"auto", paddingTop:60 }}>
          <div style={{ fontSize:11, fontFamily:"'DM Mono',monospace", color:"#38bdf8", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:16 }}>
            AI-Powered · 6 Databases
          </div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:38, fontWeight:800, color:"#f1f5f9", lineHeight:1.15, marginBottom:20, letterSpacing:"-0.03em" }}>
            Predict Drug<br/>Biotransformation<br/>in the Gut
          </h1>
          <p style={{ color:"#94a3b8", fontSize:15, lineHeight:1.7, maxWidth:340 }}>
            Use our HeteroGNN model trained on 30,933 real drug–bacteria–enzyme interactions to predict biotransformation risk, toxicity, and clinical outcomes.
          </p>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:48 }}>
          {[["75.03%","Model Accuracy"],["30,933","Training Edges"],["5,794","Bacteria Nodes"],["12","Tox21 Endpoints"]].map(([n,l]) => (
            <div key={l} style={{ background:"#ffffff0d", borderRadius:10, padding:"14px 16px", border:"1px solid #ffffff12" }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:"#38bdf8" }}>{n}</div>
              <div style={{ fontSize:11, color:"#64748b", fontFamily:"'DM Mono',monospace", marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:40 }}>
        <div className="auth-card" style={{ width:"100%", maxWidth:420 }}>

          {/* Mode tabs */}
          {mode !== "reset" && (
            <div style={{ display:"flex", gap:6, background:"#f1f5f9", borderRadius:12, padding:4, marginBottom:32 }}>
              <button className={`mode-tab ${mode==="login"?"active":""}`} onClick={()=>{setMode("login");clearMsgs();}}>Sign In</button>
              <button className={`mode-tab ${mode==="signup"?"active":""}`} onClick={()=>{setMode("signup");clearMsgs();}}>Create Account</button>
            </div>
          )}

          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:"#0f172a", marginBottom:6, letterSpacing:"-0.02em" }}>
            {mode==="login" ? "Welcome back" : mode==="signup" ? "Create your account" : "Reset password"}
          </h2>
          <p style={{ color:"#64748b", fontSize:14, marginBottom:28 }}>
            {mode==="login" ? "Sign in to access the prediction dashboard" :
             mode==="signup" ? "Start predicting microbiome–drug interactions" :
             "Enter your email to receive a reset link"}
          </p>

          {/* Google button */}
          {mode !== "reset" && (
            <>
              <button className="auth-btn-google" onClick={handleGoogle} disabled={loading}>
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                  <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
                  <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                  <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
                </svg>
                Continue with Google
              </button>

              <div style={{ display:"flex", alignItems:"center", gap:12, margin:"20px 0" }}>
                <div style={{ flex:1, height:1, background:"#e2e8f0" }} />
                <span style={{ fontSize:12, color:"#94a3b8", fontFamily:"'DM Mono',monospace" }}>or</span>
                <div style={{ flex:1, height:1, background:"#e2e8f0" }} />
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {mode === "signup" && (
              <div>
                <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Full Name</label>
                <input className="auth-input" type="text" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} required />
              </div>
            )}
            <div>
              <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Email Address</label>
              <input className="auth-input" type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            {mode !== "reset" && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <label style={{ fontSize:13, fontWeight:600, color:"#374151" }}>Password</label>
                  {mode === "login" && (
                    <button type="button" onClick={()=>{setMode("reset");clearMsgs();}} style={{ fontSize:12, color:"#0ea5e9", background:"none", border:"none", cursor:"pointer", fontFamily:"'DM Sans',sans-serif" }}>
                      Forgot password?
                    </button>
                  )}
                </div>
                <input className="auth-input" type="password" placeholder={mode==="signup"?"Min. 6 characters":"Your password"} value={password} onChange={e=>setPassword(e.target.value)} required />
              </div>
            )}

            {error && (
              <div style={{ padding:"10px 14px", background:"#fef2f2", border:"1px solid #fecaca", borderRadius:8, fontSize:13, color:"#dc2626" }}>
                ⚠ {error}
              </div>
            )}
            {msg && (
              <div style={{ padding:"10px 14px", background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:8, fontSize:13, color:"#16a34a" }}>
                ✓ {msg}
              </div>
            )}

            <button className="auth-btn-primary" type="submit" disabled={loading} style={{ marginTop:4 }}>
              {loading ? "Please wait..." :
               mode==="login" ? "Sign In →" :
               mode==="signup" ? "Create Account →" :
               "Send Reset Link →"}
            </button>
          </form>

          {mode === "reset" && (
            <button onClick={()=>{setMode("login");clearMsgs();}} style={{ marginTop:16, width:"100%", padding:"11px", background:"none", border:"1.5px solid #e2e8f0", borderRadius:10, fontSize:14, color:"#64748b", cursor:"pointer", fontFamily:"'DM Sans',sans-serif" }}>
              ← Back to Sign In
            </button>
          )}

          {mode !== "reset" && (
            <p style={{ textAlign:"center", marginTop:24, fontSize:13, color:"#94a3b8" }}>
              {mode==="login" ? "Don't have an account? " : "Already have an account? "}
              <button onClick={()=>{setMode(mode==="login"?"signup":"login");clearMsgs();}}
                style={{ color:"#0ea5e9", background:"none", border:"none", cursor:"pointer", fontWeight:600, fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>
                {mode==="login" ? "Sign up free" : "Sign in"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}