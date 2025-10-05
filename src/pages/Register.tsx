import * as React from 'react';
const { useState, useEffect } = React;
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Shield, Users, GraduationCap, Bot,
  Mail, Lock, Eye, EyeOff, User
} from 'lucide-react';
import arcLogo from '@/assets/arc-logo.png';

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [assembled, setAssembled] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setAssembled(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = num1 + num2;
    setCaptchaAnswer(answer.toString());
    return { num1, num2, answer };
  };

  const [captcha, setCaptcha] = useState(() => generateCaptcha());

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate('/');
      }
    };
    checkUser();
  }, [navigate]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || !fullName) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Error", 
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    if (!selectedRole) {
      toast({
        title: "Error",
        description: "Please select your role",
        variant: "destructive",
      });
      return;
    }

    if (captchaInput !== captchaAnswer) {
      toast({
        title: "Error",
        description: "Please solve the captcha correctly",
        variant: "destructive",
      });
      setCaptcha(generateCaptcha());
      setCaptchaInput("");
      return;
    }

    if (!acceptTerms) {
      toast({
        title: "Error",
        description: "Please accept the terms and conditions",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/profile/setup`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            display_name: fullName,
            role: selectedRole,
          }
        }
      });

      if (error) {
        console.error("Signup error:", error);
        if (error.message.includes('User already registered') || error.message.includes('already been registered')) {
          toast({
            title: "Account exists",
            description: "An account with this email already exists. Please login instead.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Sign up failed",
            description: error.message,
            variant: "destructive",
          });
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        if (!data.session) {
          try {
            const { error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
              body: {
                email: email,
                name: fullName || email,
                role: selectedRole
              }
            });

            if (emailError) {
              console.error("Error sending confirmation email:", emailError);
              toast({
                title: "Account Created",
                description: "Your account was created, but there was an issue sending the confirmation email. Please check your email or contact support.",
                variant: "destructive",
              });
            } else {
              toast({
                title: "Check your email!",
                description: `We've sent a confirmation link to ${email}. Please check your inbox to complete registration.`,
                duration: 6000,
              });
            }
          } catch (emailError) {
            console.error("Exception sending confirmation email:", emailError);
            toast({
              title: "Account Created",
              description: "Your account was created. Please check your email for the confirmation link.",
            });
          }
          
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          setFullName("");
          setSelectedRole("");
          setCaptchaInput("");
          setAcceptTerms(false);
          setCaptcha(generateCaptcha());
        } else {
          toast({
            title: "Welcome to ARC!",
            description: "Your account has been created successfully.",
          });
          
          setTimeout(() => {
            navigate('/profile/setup');
          }, 1000);
        }
      }
    } catch (error: any) {
      console.error("Unexpected error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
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

      <div className="w-full max-w-lg space-y-4 sm:space-y-6 relative z-10">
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
                variant="outline"
                className="font-orbitron text-sm border-primary/30 hover:bg-primary/10"
                asChild
              >
                <Link to="/login">SIGN IN</Link>
              </Button>
              <Button
                className="font-orbitron text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon"
                asChild
              >
                <Link to="/register">REGISTER</Link>
              </Button>
            </div>

            {/* Sign Up Form */}
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h3 className="text-lg font-orbitron font-bold text-cyber-accent">
                  JOIN THE NETWORK
                </h3>
                <p className="text-sm text-muted-foreground font-jetbrains">
                  &gt; Register new user profile
                </p>
              </div>

              <form onSubmit={handleSignUp} className="space-y-4">
                {/* Role Selection */}
                <div className="space-y-3">
                  <Label className="font-orbitron font-semibold text-primary">SELECT ACCESS LEVEL</Label>
                  <div className="grid grid-cols-1 gap-3">
                    <div 
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-cyber card-cyber ${
                        selectedRole === 'admin' 
                          ? 'border-accent bg-accent/10 shadow-purple' 
                          : 'border-border/30 hover:border-accent/50'
                      }`}
                      onClick={() => setSelectedRole('admin')}
                    >
                      <div className="flex items-center space-x-3">
                        <Shield className="w-6 h-6 text-accent animate-glow-pulse" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-orbitron font-bold">ADMIN</span>
                          </div>
                          <p className="text-xs text-muted-foreground">Full system access</p>
                        </div>
                      </div>
                    </div>

                    <div 
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-cyber card-cyber ${
                        selectedRole === 'user' 
                          ? 'border-primary bg-primary/10 shadow-cyan' 
                          : 'border-border/30 hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedRole('user')}
                    >
                      <div className="flex items-center space-x-3">
                        <Users className="w-6 h-6 text-primary animate-glow-pulse" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-orbitron font-bold">MEMBER</span>
                          </div>
                          <p className="text-xs text-muted-foreground">Standard member access</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="fullname">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="fullname"
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password (min 6 chars)"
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

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="confirm-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Captcha */}
                <div className="space-y-2">
                  <Label htmlFor="captcha">Security Check</Label>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-muted p-3 rounded-md text-center font-mono text-lg">
                      {captcha.num1} + {captcha.num2} = ?
                    </div>
                    <Input
                      id="captcha"
                      type="text"
                      placeholder="Answer"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      className="w-24"
                      required
                    />
                  </div>
                </div>

                {/* Terms */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="terms"
                    checked={acceptTerms}
                    onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                  />
                  <Label htmlFor="terms" className="text-sm cursor-pointer">
                    I accept the terms and conditions
                  </Label>
                </div>

                <Button type="submit" className="w-full btn-cyber" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  CREATE ACCOUNT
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
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
