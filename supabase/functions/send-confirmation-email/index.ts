import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { Resend } from "npm:resend@2.0.0";

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseKey)

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ConfirmationEmailRequest {
  email: string;
  name: string;
  role: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Received request to send confirmation email");
    
    const { email, name, role }: ConfirmationEmailRequest = await req.json();
    
    console.log(`Sending confirmation email to: ${email}, role: ${role}`);

    // Generate confirmation link based on user status
    let confirmationUrl;
    
    // First check if user already exists
    const { data: existingUser, error: userError } = await supabase.auth.admin.getUserByEmail(email);
    
    if (existingUser && !existingUser.user?.email_confirmed_at) {
      // User exists but email not confirmed - generate email confirmation link
      const { data, error } = await supabase.auth.admin.generateLink({
        type: 'email_change_confirm_status',
        email: email,
        options: {
          redirectTo: `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.supabase.app')}/auth/v1/verify`
        }
      });
      
      if (error) {
        console.error('Error generating email confirmation link:', error);
        // Fallback: create a simple confirmation URL
        confirmationUrl = `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.supabase.app')}/auth/v1/verify?type=signup&email=${encodeURIComponent(email)}`;
      } else {
        confirmationUrl = data.properties?.action_link;
      }
    } else if (!existingUser) {
      // New user - generate signup link  
      const { data, error } = await supabase.auth.admin.generateLink({
        type: 'signup',
        email: email,
        options: {
          redirectTo: `${Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.supabase.app')}/auth/v1/verify`
        }
      });

      if (error) {
        console.error('Error generating signup link:', error);
        throw error;
      }
      
      confirmationUrl = data.properties?.action_link;
    } else {
      // User exists and already confirmed - create login link
      confirmationUrl = `${window?.location?.origin || 'https://your-app.com'}/auth?message=already-confirmed`;
    }

    const getEmailContent = (role: string, confirmationUrl: string) => {
      if (role === 'admin') {
        return {
          subject: "🛡️ Confirm Your ARC Admin Account - Action Required",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Confirm Your ARC Admin Account</title>
              <style>
                body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; }
                .container { max-width: 600px; margin: 0 auto; background: white; }
                .header { background: linear-gradient(135deg, #dc2626, #be185d); color: white; padding: 40px 30px; text-align: center; }
                .content { padding: 40px 30px; }
                .button { display: inline-block; background: linear-gradient(135deg, #dc2626, #be185d); color: white; padding: 18px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 25px 0; font-size: 16px; }
                .admin-badge { background: linear-gradient(135deg, #dc2626, #be185d); color: white; padding: 10px 20px; border-radius: 25px; font-size: 14px; font-weight: bold; display: inline-block; margin: 15px 0; }
                .footer { background: #f1f5f9; padding: 30px; text-align: center; color: #64748b; font-size: 14px; }
                .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
                .urgent { background: #fef2f2; border: 2px solid #dc2626; border-radius: 8px; padding: 20px; margin: 25px 0; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">🤖 ARC Portal</div>
                  <h1>Confirm Admin Access</h1>
                  <p>Alpha Robotics Club - ASTU</p>
                </div>
                <div class="content">
                  <div class="admin-badge">🛡️ ADMINISTRATOR VERIFICATION</div>
                  
                  <h2>Hi ${name},</h2>
                  
                  <div class="urgent">
                    <h3 style="color: #dc2626; margin-top: 0;">⚡ Action Required</h3>
                    <p><strong>Your administrator account needs to be verified before you can access the ARC management system.</strong></p>
                  </div>
                  
                  <p>You've been granted administrator privileges for the Alpha Robotics Club portal. To complete your account setup and access admin features, please confirm your email address.</p>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${confirmationUrl}" class="button">🔓 Confirm Admin Account</a>
                  </div>
                  
                  <h3>🚀 After Confirmation, You'll Have Access To:</h3>
                  <ul>
                    <li><strong>User Management</strong> - Invite and manage club members</li>
                    <li><strong>Project Oversight</strong> - Create and manage robotics projects</li>
                    <li><strong>System Administration</strong> - Configure club settings and policies</li>
                    <li><strong>Analytics Dashboard</strong> - View club performance metrics</li>
                  </ul>
                  
                  <p><strong>Security Note:</strong> This link will expire in 24 hours for security reasons.</p>
                  
                  <p style="margin-top: 30px;">If you didn't request administrator access or have questions, contact us immediately at <a href="mailto:team.alpha492@gmail.com">team.alpha492@gmail.com</a></p>
                </div>
                <div class="footer">
                  <p><strong>Alpha Robotics Club</strong><br>
                  Adama Science and Technology University<br>
                  Securing the future of robotics</p>
                  
                  <p style="margin-top: 20px; font-size: 12px;">
                    This email was sent to ${email}. This link is unique to your account.
                  </p>
                </div>
              </div>
            </body>
            </html>
          `
        };
      } else {
        return {
          subject: "📧 Confirm Your Email - Welcome to Alpha Robotics Club!",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Confirm Your ARC Account</title>
              <style>
                body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; }
                .container { max-width: 600px; margin: 0 auto; background: white; }
                .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 40px 30px; text-align: center; }
                .content { padding: 40px 30px; }
                .button { display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 18px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 25px 0; font-size: 16px; }
                .member-badge { background: linear-gradient(135deg, #2563eb, #3730a3); color: white; padding: 10px 20px; border-radius: 25px; font-size: 14px; font-weight: bold; display: inline-block; margin: 15px 0; }
                .footer { background: #f1f5f9; padding: 30px; text-align: center; color: #64748b; font-size: 14px; }
                .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
                .highlight { background: #f0f9ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 20px; margin: 25px 0; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">🤖 ARC Portal</div>
                  <h1>Almost There!</h1>
                  <p>Alpha Robotics Club - ASTU</p>
                </div>
                <div class="content">
                  <div class="member-badge">👥 MEMBER VERIFICATION</div>
                  
                  <h2>Hi ${name}!</h2>
                  
                  <p>Welcome to the <strong>Alpha Robotics Club</strong>! We're thrilled to have you join our community of innovators at Adama Science and Technology University.</p>
                  
                  <div class="highlight">
                    <h3 style="color: #1d4ed8; margin-top: 0;">📧 Verify Your Email Address</h3>
                    <p>To complete your registration and start your robotics journey, please confirm your email address by clicking the button below:</p>
                  </div>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${confirmationUrl}" class="button">✅ Confirm My Email</a>
                  </div>
                  
                  <h3>🚀 After Confirmation:</h3>
                  <ul>
                    <li><strong>Complete Your Profile</strong> - Tell us about your skills and interests</li>
                    <li><strong>Explore Projects</strong> - See what amazing things we're building</li>
                    <li><strong>Join Teams</strong> - Get matched with projects that fit your passion</li>
                    <li><strong>Start Building</strong> - Begin your journey in robotics and AI</li>
                  </ul>
                  
                  <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 25px 0;">
                    <p style="margin: 0;"><strong>💡 Pro Tip:</strong> After confirming, you'll be guided through a comprehensive profile setup to help us match you with the perfect projects and teams!</p>
                  </div>
                  
                  <p><strong>This link expires in 24 hours</strong> for security reasons.</p>
                  
                  <p>Excited to see what you'll build with us! If you have any questions, reach out to <a href="mailto:team.alpha492@gmail.com">team.alpha492@gmail.com</a></p>
                </div>
                <div class="footer">
                  <p><strong>Alpha Robotics Club</strong><br>
                  Adama Science and Technology University<br>
                  Building the future with robotics and AI</p>
                  
                  <p style="margin-top: 20px; font-size: 12px;">
                    This email was sent to ${email}. If you didn't sign up for ARC, you can safely ignore this email.
                  </p>
                </div>
              </div>
            </body>
            </html>
          `
        };
      }
    };

    const emailContent = getEmailContent(role, confirmationUrl!);

    const emailResponse = await resend.emails.send({
      from: "Alpha Robotics Club <onboarding@resend.dev>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Confirmation email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: emailResponse.data?.id,
      message: "Confirmation email sent successfully",
      confirmationUrl: confirmationUrl 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-confirmation-email function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);