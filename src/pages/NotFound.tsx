import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center bg-cream py-20">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            {/* 404 Visual */}
            <div className="relative mb-12">
              <h1 className="text-[12rem] md:text-[16rem] font-display font-bold text-foreground leading-none">
                4
                <span className="inline-block animate-bounce-subtle">0</span>
                4
              </h1>
              {/* Decorative Elements */}
              <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-primary rounded-full opacity-60 animate-float" />
              <div className="absolute top-1/4 right-1/4 w-12 h-12 bg-hot-pink rounded-xl rotate-12 opacity-50 animate-float-reverse" />
            </div>

            {/* Message */}
            <div className="brutal-card-pink mb-8 text-left">
              <h2 className="text-display-3 font-display mb-4">
                Oops! Page Not Found
              </h2>
              <p className="text-lg text-muted-foreground">
                Looks like you've wandered off the campus map. Don't worry, even the best 
                explorers get lost sometimes. Let's get you back on track!
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button variant="hero" size="lg" asChild>
                <Link to="/">
                  <Home size={20} />
                  Back to Home
                </Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link to="/">
                  <ArrowLeft size={20} />
                  Go Back
                </Link>
              </Button>
            </div>

            {/* Helpful Links */}
            <div className="mt-12 pt-8 border-t-3 border-foreground/10">
              <p className="text-muted-foreground mb-4">Looking for something specific?</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/" className="brutal-link font-display font-semibold">
                  Find a Mentor
                </Link>
                <Link to="/" className="brutal-link font-display font-semibold">
                  AI Chatbot
                </Link>
                <Link to="/" className="brutal-link font-display font-semibold">
                  Campus Resources
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
