import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  name: string;
  confirmationUrl?: string;
  role: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Received request to send welcome email");
    
    const { email, name, confirmationUrl, role }: WelcomeEmailRequest = await req.json();
    
    console.log(`Preparing to send welcome email to: ${email}, role: ${role}`);

    const getEmailContent = (role: string) => {
      if (role === 'admin') {
        return {
          subject: "🎯 Welcome to ARC Admin Portal - Alpha Robotics Club",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Welcome to ARC</title>
              <style>
                body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; }
                .container { max-width: 600px; margin: 0 auto; background: white; }
                .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 40px 30px; text-align: center; }
                .content { padding: 40px 30px; }
                .button { display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
                .admin-badge { background: linear-gradient(135deg, #dc2626, #be185d); color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: bold; display: inline-block; margin: 10px 0; }
                .footer { background: #f1f5f9; padding: 30px; text-align: center; color: #64748b; font-size: 14px; }
                .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">🤖 ARC Portal</div>
                  <h1>Administrator Access Granted!</h1>
                  <p>Alpha Robotics Club - ASTU</p>
                </div>
                <div class="content">
                  <div class="admin-badge">🛡️ ADMINISTRATOR</div>
                  
                  <h2>Welcome ${name}!</h2>
                  
                  <p>Congratulations! You've been granted administrator access to the Alpha Robotics Club management system at Adama Science and Technology University.</p>
                  
                  <h3>🚀 Your Admin Powers Include:</h3>
                  <ul>
                    <li><strong>User Management</strong> - Invite members, assign roles, manage permissions</li>
                    <li><strong>Project Oversight</strong> - Create projects, assign teams, track progress</li>
                    <li><strong>Club Operations</strong> - Send announcements, manage events, view analytics</li>
                    <li><strong>System Administration</strong> - Configure settings, export data, security management</li>
                  </ul>
                  
                  ${confirmationUrl ? `
                    <div style="background: #f0f9ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
                      <h4 style="color: #1d4ed8; margin-top: 0;">🔐 Verify Your Account</h4>
                      <p>Click the button below to verify your email and activate your admin account:</p>
                      <a href="${confirmationUrl}" class="button">Verify Admin Account</a>
                    </div>
                  ` : ''}
                  
                  <h3>🎯 Next Steps:</h3>
                  <ol>
                    <li>Verify your email address (if needed)</li>
                    <li>Complete your admin profile</li>
                    <li>Explore the admin dashboard</li>
                    <li>Start inviting team members</li>
                  </ol>
                  
                  <p><strong>Need help?</strong> Contact us at <a href="mailto:team.alpha492@gmail.com">team.alpha492@gmail.com</a></p>
                </div>
                <div class="footer">
                  <p><strong>Alpha Robotics Club</strong><br>
                  Adama Science and Technology University<br>
                  Building the future with robotics and AI</p>
                  
                  <p style="margin-top: 20px; font-size: 12px;">
                    This email was sent to ${email}. If you didn't create this account, please ignore this email.
                  </p>
                </div>
              </div>
            </body>
            </html>
          `
        };
      } else {
        return {
          subject: "🎉 Welcome to Alpha Robotics Club - Your Journey Begins!",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Welcome to ARC</title>
              <style>
                body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; }
                .container { max-width: 600px; margin: 0 auto; background: white; }
                .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 40px 30px; text-align: center; }
                .content { padding: 40px 30px; }
                .button { display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
                .member-badge { background: linear-gradient(135deg, #2563eb, #3730a3); color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: bold; display: inline-block; margin: 10px 0; }
                .footer { background: #f1f5f9; padding: 30px; text-align: center; color: #64748b; font-size: 14px; }
                .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
                .highlight { background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">🤖 ARC Portal</div>
                  <h1>Welcome to the Team!</h1>
                  <p>Alpha Robotics Club - ASTU</p>
                </div>
                <div class="content">
                  <div class="member-badge">👥 MEMBER</div>
                  
                  <h2>Hello ${name}!</h2>
                  
                  <p>Welcome to the <strong>Alpha Robotics Club</strong> at Adama Science and Technology University! We're excited to have you join our community of innovators, engineers, and robotics enthusiasts.</p>
                  
                  ${confirmationUrl ? `
                    <div style="background: #f0f9ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
                      <h4 style="color: #1d4ed8; margin-top: 0;">🔐 Verify Your Account</h4>
                      <p>Click the button below to verify your email and activate your account:</p>
                      <a href="${confirmationUrl}" class="button">Verify My Account</a>
                    </div>
                  ` : ''}
                  
                  <div class="highlight">
                    <h4 style="margin-top: 0; color: #92400e;">📋 Complete Your Profile</h4>
                    <p style="margin-bottom: 0;">After verifying your account, you'll be guided through a comprehensive profile setup including your academic info, skills, project interests, and availability.</p>
                  </div>
                  
                  <h3>🚀 What's Next?</h3>
                  <ol>
                    <li><strong>Verify your email</strong> - Click the verification link above</li>
                    <li><strong>Complete your profile</strong> - Tell us about your background and interests</li>
                    <li><strong>Explore projects</strong> - See what the club is working on</li>
                    <li><strong>Join a team</strong> - Get matched with projects that fit your skills</li>
                    <li><strong>Start building</strong> - Participate in competitions and innovation challenges</li>
                  </ol>
                  
                  <h3>🤖 What We Do:</h3>
                  <ul>
                    <li>Design and build autonomous robots</li>
                    <li>Participate in national and international competitions</li>
                    <li>Work on AI and machine learning projects</li>
                    <li>Collaborate on innovative engineering solutions</li>
                    <li>Learn from industry professionals and mentors</li>
                  </ul>
                  
                  <p><strong>Questions?</strong> Reach out to our team at <a href="mailto:team.alpha492@gmail.com">team.alpha492@gmail.com</a></p>
                  
                  <p style="margin-top: 30px;"><em>Ready to build the future? Let's get started! 🚀</em></p>
                </div>
                <div class="footer">
                  <p><strong>Alpha Robotics Club</strong><br>
                  Adama Science and Technology University<br>
                  Building the future with robotics and AI</p>
                  
                  <p style="margin-top: 20px;">
                    Follow us: <a href="#" style="color: #3b82f6;">Website</a> | <a href="#" style="color: #3b82f6;">LinkedIn</a> | <a href="#" style="color: #3b82f6;">GitHub</a>
                  </p>
                  
                  <p style="margin-top: 20px; font-size: 12px;">
                    This email was sent to ${email}. If you didn't create this account, please ignore this email.
                  </p>
                </div>
              </div>
            </body>
            </html>
          `
        };
      }
    };

    const emailContent = getEmailContent(role);

    const emailResponse = await resend.emails.send({
      from: "Alpha Robotics Club <onboarding@resend.dev>", // Change this to your verified domain
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: emailResponse.data?.id,
      message: "Welcome email sent successfully" 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-welcome-email function:", error);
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