import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, Bot, Cpu, Rocket, Users, ArrowRight } from 'lucide-react';
import arcLogo from '@/assets/arc-logo.png';

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      // Redirect authenticated users to dashboard
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show landing page for unauthenticated users
  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px] animate-cyber-scan opacity-20"></div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-glow-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-accent rounded-full animate-neon-flicker"></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-secondary rounded-full animate-matrix-rain"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="min-h-screen flex flex-col items-center justify-center text-center space-y-8">
          {/* Logo */}
          <div className="relative p-8 rounded-full bg-gradient-to-br from-amber-400/10 via-amber-500/5 to-amber-600/10 border-2 border-amber-500/30 shadow-[0_0_60px_rgba(251,191,36,0.5)] animate-glow-pulse">
            <img 
              src={arcLogo} 
              alt="Alpha Robotics Club" 
              className="h-32 w-32 object-contain drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]"
            />
            <div className="absolute inset-0 rounded-full bg-amber-400/10 animate-pulse"></div>
          </div>

          {/* Hero Text */}
          <div className="space-y-4 max-w-4xl">
            <h1 className="text-5xl md:text-7xl font-orbitron font-bold animate-neon-flicker">
              <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
                ALPHA ROBOTICS CLUB
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-cyber-accent font-rajdhani font-medium">
              Adama Science & Technology University
            </p>
            <p className="text-lg text-muted-foreground font-jetbrains max-w-2xl mx-auto">
              &gt; Join the future of robotics innovation. Build, compete, and collaborate with passionate engineers and developers.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Button 
              size="lg" 
              className="btn-cyber text-lg px-8 py-6 font-orbitron"
              onClick={() => navigate('/register')}
            >
              <Rocket className="mr-2 h-5 w-5" />
              JOIN THE TEAM
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6 font-orbitron border-primary/30 hover:bg-primary/10"
              onClick={() => navigate('/login')}
            >
              SIGN IN
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16 max-w-5xl">
            <Card className="card-cyber border-primary/20 shadow-neon p-6 backdrop-blur-xl hover:shadow-purple transition-all">
              <Bot className="h-12 w-12 text-primary mb-4 animate-glow-pulse" />
              <h3 className="text-xl font-orbitron font-bold mb-2 text-cyber-primary">AI Integration</h3>
              <p className="text-muted-foreground font-rajdhani">
                Work with cutting-edge AI and machine learning technologies
              </p>
            </Card>

            <Card className="card-cyber border-accent/20 shadow-purple p-6 backdrop-blur-xl hover:shadow-neon transition-all">
              <Cpu className="h-12 w-12 text-accent mb-4 animate-glow-pulse" />
              <h3 className="text-xl font-orbitron font-bold mb-2 text-cyber-accent">Robotics Projects</h3>
              <p className="text-muted-foreground font-rajdhani">
                Design and build autonomous robots for competitions
              </p>
            </Card>

            <Card className="card-cyber border-secondary/20 shadow-cyan p-6 backdrop-blur-xl hover:shadow-purple transition-all">
              <Users className="h-12 w-12 text-secondary mb-4 animate-glow-pulse" />
              <h3 className="text-xl font-orbitron font-bold mb-2 text-cyber-secondary">Team Collaboration</h3>
              <p className="text-muted-foreground font-rajdhani">
                Join a community of innovators and problem-solvers
              </p>
            </Card>
          </div>

          {/* Bottom CTA */}
          <div className="mt-12 p-6 border border-primary/20 rounded-lg bg-card/50 backdrop-blur-xl">
            <p className="text-muted-foreground font-jetbrains mb-4">
              &gt; Ready to start your robotics journey?
            </p>
            <Button 
              size="lg" 
              className="btn-cyber font-orbitron"
              onClick={() => navigate('/register')}
            >
              CREATE YOUR ACCOUNT
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
