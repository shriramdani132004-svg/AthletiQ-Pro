import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/apiClient";
import "./Verify.css";

export default function Verify() {
  const [token,setToken] = useState("");
  const [loading,setLoading] = useState(false);
  const [success,setSuccess] = useState(false);
  const [error,setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError("");
    try { await api.post("/v1/auth/verify", {token:token.trim()}); setSuccess(true); setToken(""); }
    catch {setError("Verification failed. Check that your token is valid and has not expired.");}
    finally {setLoading(false);}
  }
  return <main className="aqx-verify"><section><div className="aqx-verify-logo">AQ</div><h1>Verify your account</h1>
    {success ? <><p role="status">Email address verified successfully.</p><Link className="aqx-verify-action" to="/login">Continue to sign in</Link></> :
    <><p>Enter the verification token associated with your organizer account.</p><form onSubmit={submit}><label htmlFor="aqx-token">Verification token</label><input id="aqx-token" type="password" value={token} onChange={e=>setToken(e.target.value)} required autoComplete="off" placeholder="Paste token" /><button disabled={loading||!token.trim()}>{loading ? "Verifying…" : "Verify account"}</button></form>
    {error && <p className="aqx-verify-error" role="alert">{error}</p>}<details><summary>Local development setup</summary><p>The original backend writes verification tokens to its local development log. For your own newly registered demo account, use the corresponding token from the backend console. Do not share it.</p></details><Link to="/login">Back to sign in</Link></>}
    </section></main>;
}
