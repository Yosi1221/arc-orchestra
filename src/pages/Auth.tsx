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
      const redirectUrl = `${window.location.origin}/`;
      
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
        if (error.message.includes('User already registered')) {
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
      } else if (data.user && !data.user.email_confirmed_at) {
        // Send custom welcome email
        try {
          const confirmUrl = `${window.location.origin}/auth/confirm?token=${data.user.id}`;
          
          const { data: emailData, error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
            body: {
              name: fullName,
              email: email,
              role: selectedRole,
            }
          });

          if (emailError) {
            console.error('Email sending error:', emailError);
          }
          
          toast({
            title: "Account Created!",
            description: `Welcome to ARC! We've sent a confirmation email to ${email}. Please check your inbox to activate your account.`,
          });
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
          toast({
            title: "Account Created!",
            description: `Your account has been created successfully. Please check your email for confirmation instructions.`,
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
      }
    } catch (error: any) {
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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gradient">
            ARC Portal
          </h1>
          <p className="text-muted-foreground mt-2">
            Alpha Robotics Club
          </p>
          <p className="text-xs text-muted-foreground">
            Adama Science and Technology University
          </p>
        </div>

        <Card className="border-border/50 shadow-2xl backdrop-blur-sm bg-card/80">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Welcome</CardTitle>
            <CardDescription className="text-center">
              Choose your path to join the robotics revolution
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="signin" className="flex items-center space-x-2">
                  <span>Sign In</span>
                </TabsTrigger>
                <TabsTrigger value="signup" className="flex items-center space-x-2">
                  <span>Sign Up</span>
                </TabsTrigger>
              </TabsList>

              {/* Sign In Tab */}
              <TabsContent value="signin" className="space-y-4 mt-6">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold">Welcome Back</h3>
                  <p className="text-sm text-muted-foreground">Sign in to your ARC account</p>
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

                  <Button type="submit" className="w-full btn-tech" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign In
                  </Button>
                </form>
              </TabsContent>

              {/* Sign Up Tab */}
              <TabsContent value="signup" className="space-y-4 mt-6">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold">Join ARC</h3>
                  <p className="text-sm text-muted-foreground">Create your account to get started</p>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  {/* Role Selection */}
                  <div className="space-y-3">
                    <Label>Choose your role</Label>
                    <div className="grid grid-cols-1 gap-3">
                      <div 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedRole === 'admin' 
                            ? 'border-red-500 bg-red-50 dark:bg-red-950/20 ring-2 ring-red-500/20' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedRole('admin')}
                      >
                        <div className="flex items-center space-x-3">
                          <Shield className="w-6 h-6 text-red-600" />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">Administrator</h4>
                              <Badge className="bg-gradient-to-r from-red-600 to-pink-500 text-white text-xs">
                                Admin
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Full access to manage club operations, members, and projects
                            </p>
                          </div>
                        </div>
                      </div>

                      <div 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedRole === 'member' 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20 ring-2 ring-blue-500/20' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedRole('member')}
                      >
                        <div className="flex items-center space-x-3">
                          <Users className="w-6 h-6 text-blue-600" />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">Member</h4>
                              <Badge className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white text-xs">
                                Student
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Participate in projects, competitions, and club activities
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {selectedRole && (
                      <p className="text-xs text-muted-foreground">
                        Selected: <span className="font-medium">{selectedRole === 'admin' ? 'Administrator' : 'Member'}</span>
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

                  {/* Captcha */}
                  <div className="space-y-2">
                    <Label htmlFor="captcha">Security Check</Label>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1">
                        <div className="p-3 bg-muted rounded-lg text-center font-mono text-lg">
                          {captcha.num1} + {captcha.num2} = ?
                        </div>
                      </div>
                      <div className="w-20">
                        <Input
                          id="captcha"
                          type="number"
                          placeholder="Answer"
                          value={captchaInput}
                          onChange={(e) => setCaptchaInput(e.target.value)}
                          required
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setCaptcha(generateCaptcha());
                          setCaptchaInput('');
                        }}
                      >
                        New
                      </Button>
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="flex items-start space-x-2 pt-2">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-1"
                      required
                    />
                    <Label htmlFor="terms" className="text-sm leading-relaxed">
                      I agree to the{' '}
                      <button
                        type="button"
                        className="text-primary hover:underline"
                        onClick={() => {
                          toast({
                            title: "Terms and Conditions",
                            description: "By creating an account, you agree to follow club rules, respect other members, participate actively in projects, and maintain confidentiality of club activities and projects.",
                          });
                        }}
                      >
                        Terms and Conditions
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        className="text-primary hover:underline"
                        onClick={() => {
                          toast({
                            title: "Privacy Policy",
                            description: "We collect and protect your personal information in accordance with university policies. Your data is used only for club management and activities.",
                          });
                        }}
                      >
                        Privacy Policy
                      </button>
                    </Label>
                  </div>

                  <Button type="submit" className="w-full btn-tech" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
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