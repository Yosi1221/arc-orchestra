import * as React from 'react';
const { useState, useEffect } = React;
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Mail, Lock, Eye, EyeOff
} from 'lucide-react';
import arcLogo from '@/assets/arc-logo.png';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setAssembled(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate('/');
      }
    };
    checkUser();
  }, [navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        toast({
          title: "Invalid credentials",
          description: "Please check your email and password and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sign in failed",
          description: error.message,
          variant: "destructive",
        });
      }
    }
    
    setLoading(false);
  };

  const handleResendConfirmation = async () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address to resend confirmation",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('resend-confirmation', {
        body: { email }
      });

      if (error) {
        throw error;
      }

      if (data?.alreadyConfirmed) {
        toast({
          title: "Already Confirmed",
          description: "Your email is already confirmed. You can sign in now!",
        });
      } else {
        toast({
          title: "Email Sent!",
          description: "We've resent the confirmation email. Please check your inbox.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to resend confirmation email",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)] bg-[size:30px_30px] sm:bg-[size:50px_50px] animate-cyber-scan opacity-20"></div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-glow-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-accent rounded-full animate-neon-flicker"></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-secondary rounded-full animate-matrix-rain"></div>
      </div>

      <div className="w-full max-w-md space-y-4 sm:space-y-6 relative z-10">
        {/* Header with Iron Man Assembly */}
        <div className="text-center relative">
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className={`relative p-4 sm:p-6 rounded-full bg-gradient-to-br from-amber-400/10 via-amber-500/5 to-amber-600/10 border-2 border-amber-500/30 shadow-[0_0_40px_rgba(251,191,36,0.4)] ${
              assembled ? 'animate-glow-pulse mask-assembled' : 'animate-ironman-center'
            }`}>
              <img 
                src={arcLogo} 
                alt="Alpha Robotics Club" 
                className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"
              />
              <div className="absolute inset-0 rounded-full bg-amber-400/10 animate-pulse"></div>
              {/* Scan line effect */}
              {assembled && (
                <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
                  <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent animate-[scan-line_2s_ease-in-out_infinite]"></div>
                </div>
              )}
            </div>
          </div>
          
          {/* Top Panel */}
          <div className={assembled ? 'animate-ironman-panel-top' : 'opacity-0'} style={{ animationDelay: '0.1s' }}>
            <h1 className="text-2xl sm:text-4xl font-orbitron font-bold mb-2">
              <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
                ARC PORTAL
              </span>
            </h1>
          </div>
          
          {/* Center Panels */}
          <div className={assembled ? 'animate-ironman-panel-left' : 'opacity-0'} style={{ animationDelay: '0.2s' }}>
            <p className="text-cyber-accent font-rajdhani font-medium text-base sm:text-lg">
              ALPHA ROBOTICS CLUB
            </p>
          </div>
          
          {/* Bottom Panel */}
          <div className={assembled ? 'animate-ironman-panel-bottom' : 'opacity-0'} style={{ animationDelay: '0.3s' }}>
            <p className="text-muted-foreground font-jetbrains text-xs sm:text-sm mt-2">
              &gt; ADAMA SCIENCE & TECHNOLOGY UNIVERSITY
            </p>
          </div>
        </div>

        <Card className={`card-cyber border-primary/20 shadow-neon backdrop-blur-xl relative overflow-hidden ${
          assembled ? 'animate-ironman-panel-right mask-assembled' : 'opacity-0'
        }`} style={{ animationDelay: '0.4s' }}>
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-orbitron text-cyber-primary">
              SYSTEM ACCESS
            </CardTitle>
            <CardDescription className="text-center font-rajdhani text-muted-foreground">
              &gt; Initialize connection to the robotics network
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {/* Navigation Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <Button
                className="font-orbitron text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon"
                asChild
              >
                <Link to="/login">SIGN IN</Link>
              </Button>
              <Button
                variant="outline"
                className="font-orbitron text-sm border-primary/30 hover:bg-primary/10"
                asChild
              >
                <Link to="/register">REGISTER</Link>
              </Button>
            </div>

            {/* Sign In Form */}
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h3 className="text-lg font-orbitron font-bold text-cyber-primary">
                  ACCESS GRANTED
                </h3>
                <p className="text-sm text-muted-foreground font-jetbrains">
                  &gt; Authenticate your credentials
                </p>
              </div>

              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signin-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-auto p-1"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full btn-cyber" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  INITIATE CONNECTION
                </Button>
              </form>

              <div className="text-center space-y-2 mt-4">
                <p className="text-xs text-muted-foreground font-jetbrains">
                  By continuing, you agree to ARC's terms and policies
                </p>
                <p className="text-xs text-muted-foreground">
                  Need help? Contact:{' '}
                  <a href="mailto:team.alpha492@gmail.com" className="text-primary hover:underline">
                    team.alpha492@gmail.com
                  </a>
                </p>
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  className="text-xs text-primary hover:underline font-jetbrains"
                  disabled={loading}
                >
                  Didn't receive confirmation email? Click to resend
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
