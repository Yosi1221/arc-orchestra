import * as React from 'react';
const { useState, useEffect } = React;
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Bot, Shield, Users, GraduationCap,
  Mail, Lock, Eye, EyeOff, User
} from 'lucide-react';
import arcLogo from '@/assets/arc-logo.png';

const Auth = () => {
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
  const navigate = useNavigate();
  const { toast } = useToast();

  // Generate simple math captcha
  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = num1 + num2;
    setCaptchaAnswer(answer.toString());
    return { num1, num2, answer };
  };

  const [captcha, setCaptcha] = useState(() => generateCaptcha());

  useEffect(() => {
    // Check if user is already logged in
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
        // Check if email confirmation is required
        if (!data.session) {
          // Email confirmation required - send confirmation email via edge function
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
          
          // Reset form
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          setFullName("");
          setSelectedRole("");
          setCaptchaInput("");
          setAcceptTerms(false);
          setCaptcha(generateCaptcha());
        } else {
          // Auto-login successful (confirmation disabled)
          toast({
            title: "Welcome to ARC!",
            description: "Your account has been created successfully.",
          });
          
          // Small delay to ensure profile is created by trigger
          setTimeout(() => {
            navigate('/profile/setup');
          }, 500);
        }
      }
    } catch (error: any) {
      console.error("Signup exception:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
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
    } else {
      toast({
        title: "Welcome back!",
        description: "You've been signed in successfully.",
      });
      navigate('/');
    }
    setLoading(false);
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
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative p-4 sm:p-6 rounded-full bg-gradient-to-br from-amber-400/10 via-amber-500/5 to-amber-600/10 border-2 border-amber-500/30 shadow-[0_0_40px_rgba(251,191,36,0.4)] animate-glow-pulse">
              <img 
                src={arcLogo} 
                alt="Alpha Robotics Club" 
                className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"
              />
              <div className="absolute inset-0 rounded-full bg-amber-400/10 animate-pulse"></div>
            </div>
          </div>
          <h1 className="text-2xl sm:text-4xl font-orbitron font-bold mb-2 animate-neon-flicker">
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
              ARC PORTAL
            </span>
          </h1>
          <p className="text-cyber-accent font-rajdhani font-medium text-base sm:text-lg">
            ALPHA ROBOTICS CLUB
          </p>
          <p className="text-muted-foreground font-jetbrains text-xs sm:text-sm mt-2">
            &gt; ADAMA SCIENCE & TECHNOLOGY UNIVERSITY
          </p>
        </div>

        <Card className="card-cyber border-primary/20 shadow-neon backdrop-blur-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-orbitron text-cyber-primary">
              SYSTEM ACCESS
            </CardTitle>
            <CardDescription className="text-center font-rajdhani text-muted-foreground">
              &gt; Initialize connection to the robotics network
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 border border-primary/20">
                <TabsTrigger value="signin" className="font-orbitron text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  SIGN IN
                </TabsTrigger>
                <TabsTrigger value="signup" className="font-orbitron text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  REGISTER
                </TabsTrigger>
              </TabsList>

              {/* Sign In Tab */}
              <TabsContent value="signin" className="space-y-4 mt-6">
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
              </TabsContent>

              {/* Sign Up Tab */}
              <TabsContent value="signup" className="space-y-4 mt-6">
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
                              <h4 className="font-orbitron font-bold text-cyber-accent">ADMINISTRATOR</h4>
                              <Badge className="bg-gradient-accent text-accent-foreground text-xs font-jetbrains">
                                ROOT
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 font-rajdhani">
                              Full system access - manage operations, members, and projects
                            </p>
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
                              <h4 className="font-orbitron font-bold text-cyber-primary">MEMBER</h4>
                              <Badge className="bg-gradient-primary text-primary-foreground text-xs font-jetbrains">
                                USER
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 font-rajdhani">
                              Standard access - participate in projects and activities
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {selectedRole && (
                      <p className="text-xs text-muted-foreground font-jetbrains">
                        &gt; Selected: <span className="font-orbitron text-primary">{selectedRole === 'admin' ? 'ADMINISTRATOR' : 'MEMBER'}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="signup-email"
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
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-10"
                        required
                        minLength={6}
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

                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        id="signup-confirm"
                        type="password"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {/* Enhanced Captcha - Mobile Responsive */}
                  <div className="space-y-3">
                    <Label htmlFor="captcha" className="font-orbitron font-semibold text-primary flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      SECURITY VERIFICATION
                    </Label>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="p-4 sm:p-5 bg-gradient-to-br from-card/80 to-card/40 border-2 border-primary/30 rounded-lg text-center font-jetbrains text-xl sm:text-2xl backdrop-blur-sm shadow-cyan hover:shadow-neon transition-all duration-300 hover:border-primary/50">
                          <span className="text-cyber-primary font-bold drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]">{captcha.num1}</span>
                          <span className="text-muted-foreground mx-2 sm:mx-3">+</span>
                          <span className="text-cyber-primary font-bold drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]">{captcha.num2}</span>
                          <span className="text-muted-foreground mx-2 sm:mx-3">=</span>
                          <span className="text-accent text-2xl sm:text-3xl animate-pulse">?</span>
                        </div>
                      </div>
                      <div className="flex gap-2 sm:gap-3">
                        <div className="flex-1 sm:w-24">
                          <Input
                            id="captcha"
                            type="number"
                            placeholder="?"
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value)}
                            className="text-center font-jetbrains text-lg sm:text-xl border-2 border-primary/30 focus:border-primary h-12 sm:h-auto bg-input/50 backdrop-blur-sm"
                            required
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="btn-neon text-xs sm:text-sm px-3 sm:px-4 h-12 sm:h-auto min-w-[60px] whitespace-nowrap"
                          onClick={() => {
                            setCaptcha(generateCaptcha());
                            setCaptchaInput('');
                          }}
                        >
                          NEW
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground font-jetbrains">
                      &gt; Solve the equation to verify you're human
                    </p>
                  </div>

                  {/* Enhanced Terms and Conditions - Mobile Responsive */}
                  <div className="space-y-3 pt-2">
                    <div className="relative p-4 sm:p-5 border-2 border-primary/30 rounded-lg bg-gradient-to-br from-card/50 to-card/20 backdrop-blur-sm hover:border-primary/50 transition-all duration-300">
                      {/* Glow effect on focus */}
                      <div className="absolute inset-0 bg-primary/5 rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="relative flex items-start gap-3 sm:gap-4">
                        {/* Custom Styled Checkbox for Better Mobile UX */}
                        <label htmlFor="terms" className="relative flex items-start cursor-pointer group">
                          <input
                            type="checkbox"
                            id="terms"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            className="sr-only peer"
                            required
                          />
                          <div className="w-6 h-6 sm:w-7 sm:h-7 min-w-[24px] sm:min-w-[28px] border-2 border-primary/50 rounded bg-input/50 peer-checked:bg-gradient-primary peer-checked:border-primary flex items-center justify-center transition-all duration-300 group-hover:border-primary group-hover:shadow-cyan peer-focus:ring-2 peer-focus:ring-primary/50 peer-focus:ring-offset-2 peer-focus:ring-offset-background">
                            {acceptTerms && (
                              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground animate-scale-in" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </label>
                        
                        <div className="flex-1 min-w-0">
                          <Label htmlFor="terms" className="text-sm sm:text-base leading-relaxed font-rajdhani cursor-pointer block">
                            <span className="text-foreground">I agree to the </span>
                            <button
                              type="button"
                              className="text-primary hover:text-primary-glow hover:underline font-orbitron font-semibold transition-all duration-300 inline-flex items-center gap-1 group/link"
                              onClick={(e) => {
                                e.preventDefault();
                                toast({
                                  title: "⚡ TERMS & CONDITIONS",
                                  description: "By creating an account, you agree to follow club protocols, respect members, participate in projects, and maintain confidentiality of all robotics operations.",
                                  duration: 6000,
                                });
                              }}
                            >
                              TERMS & CONDITIONS
                              <span className="text-xs opacity-0 group-hover/link:opacity-100 transition-opacity">→</span>
                            </button>
                            <span className="text-foreground"> and </span>
                            <button
                              type="button"
                              className="text-accent hover:text-accent/80 hover:underline font-orbitron font-semibold transition-all duration-300 inline-flex items-center gap-1 group/link"
                              onClick={(e) => {
                                e.preventDefault();
                                toast({
                                  title: "🔒 PRIVACY PROTOCOL",
                                  description: "Your data is encrypted and secured according to university protocols. Information used solely for robotics operations and club management.",
                                  duration: 6000,
                                });
                              }}
                            >
                              PRIVACY PROTOCOL
                              <span className="text-xs opacity-0 group-hover/link:opacity-100 transition-opacity">→</span>
                            </button>
                          </Label>
                          <p className="text-xs text-muted-foreground font-jetbrains mt-2 hidden sm:block">
                            &gt; Click the links above to read full details
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full btn-cyber" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    INITIALIZE USER PROFILE
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            {/* Footer */}
            <div className="mt-6 text-center text-xs text-muted-foreground space-y-1">
              <p>By continuing, you agree to ARC's terms and policies</p>
              <p>Need help? Contact: <span className="text-primary">team.alpha492@gmail.com</span></p>
              <div className="pt-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleResendConfirmation}
                  disabled={loading}
                  className="text-xs"
                >
                  Didn't receive confirmation email? Click to resend
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;