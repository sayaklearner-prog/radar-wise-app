import React, { createContext, useContext, useState, useEffect } from 'react';
import supabase from '../integrations/supabase/client';

export const sN = createContext({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {}
});

export function sW({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <sN.Provider value={{ session, user: session?.user ?? null, loading, signOut }}>
      {children}
    </sN.Provider>
  );
}

export const _x = () => useContext(sN);
export default sW;
