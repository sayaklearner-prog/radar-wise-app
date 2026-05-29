import React, { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';

export default function NotFoundPage() {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted text-foreground p-6">
      <div className="text-center space-y-4 max-w-sm">
        <h1 className="text-5xl font-bold text-primary">404</h1>
        <p className="text-xl text-muted-foreground font-semibold">Oops! Page not found</p>
        <p className="text-sm text-muted-foreground font-medium leading-relaxed">
          The page you are trying to reach doesn't exist or has been moved.
        </p>
        <div className="pt-2">
          <Link 
            to="/" 
            className="inline-block bg-primary text-primary-foreground font-semibold text-sm px-4 py-2 rounded hover:opacity-90 transition-opacity"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
