import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { z } from 'zod';
import supabase from '../integrations/supabase/client';
import vr from '../lib/toast';

// Zod validation schema matching original e9
const authSchema = z.object({
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(128)
});

export default function AuthPage() {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/app";

  async function handleSubmit(e) {
    e.preventDefault();
    
    // Validate email and password using Zod schema
    const validation = authSchema.safeParse({ email, password });
    if (!validation.success) {
      vr.error(validation.error.issues[0].message);
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password
        });
        if (error) throw error;
        vr.success("Workspace created.");
        navigate(redirectPath, { replace: true });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      vr.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-background">
      {/* Visual sidebar */}
      <div className="hidden md:flex flex-col justify-between bg-primary text-primary-foreground p-10">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="h-7 w-7 rounded bg-accent grid place-items-center">
            <Radar className="h-4 w-4 text-accent-foreground" />
          </span>
          RegRadar
        </Link>
        
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Free regulatory intelligence.</h2>
          <p className="text-primary-foreground/80 mt-3 max-w-sm text-sm">
            Monitor any regulator URL. Score risk. Ship briefs. No paid tiers.
          </p>
        </div>
        
        <div className="text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} RegRadar
        </div>
      </div>

      {/* Main Auth Form Container */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "signin" ? "Sign in to RegRadar" : "Create your free workspace"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "signin" ? "Welcome back." : "Free forever. No card required."}
          </p>
          
          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div>
              <label className="text-xs font-medium">Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="mt-1 w-full h-10 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
              />
            </div>
            
            <div>
              <label className="text-xs font-medium">Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="mt-1 w-full h-10 px-3 rounded border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" 
              />
            </div>
            
            <button 
              disabled={loading} 
              type="submit" 
              className="w-full h-10 rounded bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60 hover:opacity-90 transition-opacity"
            >
              {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create workspace"}
            </button>
          </form>
          
          <div className="text-sm text-muted-foreground mt-4">
            {mode === "signin" ? (
              <>
                No account?{" "}
                <button onClick={() => setMode("signup")} className="text-accent hover:underline">
                  Create one
                </button>
              </>
            ) : (
              <>
                Have an account?{" "}
                <button onClick={() => setMode("signin")} className="text-accent hover:underline">
                  Sign in
                </button>
              </>
            )}
          </div>
          
          <div className="mt-6 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              ← Back to site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
