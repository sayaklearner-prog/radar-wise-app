const API_URL = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:3001/api'
  : '/api';


class SupabaseMockClient {
  constructor() {
    this.authListeners = [];
    this.currentSession = null;
    
    // Initialize session from localStorage
    const savedSession = localStorage.getItem('regradar_session');
    if (savedSession) {
      try {
        this.currentSession = JSON.parse(savedSession);
      } catch (e) {}
    }
  }

  getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.currentSession && this.currentSession.user) {
      headers['Authorization'] = `Bearer ${this.currentSession.user.email}`;
    }
    return headers;
  }

  from(table) {
    const headers = this.getHeaders();
    return {
      select: () => {
        return {
          order: (field, { ascending = true } = {}) => {
            return {
              then: async (resolve) => {
                try {
                  const res = await fetch(`${API_URL}/${table}`, { headers });
                  let data = await res.json();
                  // simple sorting
                  if (data && Array.isArray(data)) {
                    data.sort((a, b) => {
                      const valA = a[field];
                      const valB = b[field];
                      if (valA < valB) return ascending ? -1 : 1;
                      if (valA > valB) return ascending ? 1 : -1;
                      return 0;
                    });
                  }
                  resolve({ data, error: null });
                } catch (err) {
                  resolve({ data: null, error: err });
                }
              }
            };
          },
          then: async (resolve) => {
            try {
              const res = await fetch(`${API_URL}/${table}`, { headers });
              const data = await res.json();
              resolve({ data, error: null });
            } catch (err) {
              resolve({ data: null, error: err });
            }
          }
        };
      },
      insert: async (data) => {
        try {
          const res = await fetch(`${API_URL}/${table}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data)
          });
          const result = await res.json();
          return { data: result.data, error: result.error };
        } catch (err) {
          return { data: null, error: err };
        }
      },
      update: (updateData) => {
        return {
          eq: (field, value) => {
            return {
              then: async (resolve) => {
                try {
                  const res = await fetch(`${API_URL}/${table}`, {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: value, ...updateData })
                  });
                  const result = await res.json();
                  resolve({ data: result, error: result.error });
                } catch (err) {
                  resolve({ data: null, error: err });
                }
              }
            };
          }
        };
      }
    };
  }

  functions = {
    invoke: async (name, options) => {
      const headers = this.getHeaders();
      try {
        const res = await fetch(`${API_URL}/functions/${name}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(options.body)
        });
        const data = await res.json();
        return { data, error: data.error ? { message: data.error } : null };
      } catch (err) {
        return { data: null, error: err };
      }
    }
  }

  auth = {
    signUp: async ({ email, password }) => {
      try {
        const res = await fetch(`${API_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const result = await res.json();
        if (result.error) return { data: { session: null, user: null }, error: result.error };
        
        this.currentSession = result.session;
        localStorage.setItem('regradar_session', JSON.stringify(this.currentSession));
        this.notifyListeners('SIGNED_IN', this.currentSession);
        
        return { data: { session: this.currentSession, user: this.currentSession.user }, error: null };
      } catch (err) {
        return { data: { session: null, user: null }, error: err };
      }
    },
    signInWithPassword: async ({ email, password }) => {
      try {
        const res = await fetch(`${API_URL}/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const result = await res.json();
        if (result.error) return { data: { session: null, user: null }, error: result.error };
        
        this.currentSession = result.session;
        localStorage.setItem('regradar_session', JSON.stringify(this.currentSession));
        this.notifyListeners('SIGNED_IN', this.currentSession);
        
        return { data: { session: this.currentSession, user: this.currentSession.user }, error: null };
      } catch (err) {
        return { data: { session: null, user: null }, error: err };
      }
    },
    signOut: async () => {
      try {
        await fetch(`${API_URL}/auth/signout`, {
          method: 'POST',
          headers: this.getHeaders()
        });
      } catch (e) {}
      this.currentSession = null;
      localStorage.removeItem('regradar_session');
      this.notifyListeners('SIGNED_OUT', null);
      return { error: null };
    },
    getSession: async () => {
      if (this.currentSession) {
        return { data: { session: this.currentSession }, error: null };
      }
      return { data: { session: null }, error: null };
    },
    onAuthStateChange: (callback) => {
      const listener = { callback };
      this.authListeners.push(listener);
      
      // Immediately call with current session
      setTimeout(() => {
        callback(this.currentSession ? 'SIGNED_IN' : 'SIGNED_OUT', this.currentSession);
      }, 0);

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              this.authListeners = this.authListeners.filter(l => l !== listener);
            }
          }
        }
      };
    }
  }

  notifyListeners(event, session) {
    this.authListeners.forEach(l => l.callback(event, session));
  }
}

export const supabase = new SupabaseMockClient();
export default supabase;
