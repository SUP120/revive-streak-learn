import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 p-8">
        <div className="gradient-genz bg-clip-text text-transparent text-8xl font-bold text-glow">
          404
        </div>
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-primary text-glow">Page Not Found</h1>
          <p className="text-muted-foreground">The page you're looking for doesn't exist</p>
        </div>
        <a 
          href="/" 
          className="inline-block gradient-primary text-primary-foreground px-6 py-3 rounded-lg hover-lift transition-all shadow-neon"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
