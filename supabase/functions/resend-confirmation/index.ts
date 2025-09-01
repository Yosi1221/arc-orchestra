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

interface ResendRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Received request to resend confirmation email");
    
    const { email }: ResendRequest = await req.json();
    
    console.log(`Resending confirmation email to: ${email}`);

    // Check if user exists and get their info
    const { data: userData, error: userError } = await supabase.auth.admin.getUserByEmail(email);
    
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ 
        error: "User not found",
        success: false 
      }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const user = userData.user;
    
    // Check if already confirmed
    if (user.email_confirmed_at) {
      return new Response(JSON.stringify({ 
        success: true,
        message: "Email is already confirmed. You can log in now.",
        alreadyConfirmed: true
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get user role from metadata
    const role = user.user_metadata?.role || 'member';
    const name = user.user_metadata?.display_name || user.email;

    // Generate a simple confirmation link
    const confirmationUrl = `${supabaseUrl}/auth/v1/verify?token=${user.id}&type=signup&redirect_to=${encodeURIComponent(`${supabaseUrl.replace('.supabase.co', '.supabase.app')}/auth/callback`)}`;

    const getEmailContent = (role: string, name: string, email: string, confirmationUrl: string) => {
      const isAdmin = role === 'admin';
      
      return {
        subject: isAdmin 
          ? "🔄 Resend: Confirm Your ARC Admin Account" 
          : "🔄 Resend: Confirm Your ARC Account",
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
              .header { background: linear-gradient(135deg, ${isAdmin ? '#dc2626, #be185d' : '#3b82f6, #1d4ed8'}); color: white; padding: 40px 30px; text-align: center; }
              .content { padding: 40px 30px; }
              .button { display: inline-block; background: linear-gradient(135deg, ${isAdmin ? '#dc2626, #be185d' : '#3b82f6, #1d4ed8'}); color: white; padding: 18px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 25px 0; font-size: 16px; }
              .badge { background: linear-gradient(135deg, ${isAdmin ? '#dc2626, #be185d' : '#2563eb, #3730a3'}); color: white; padding: 10px 20px; border-radius: 25px; font-size: 14px; font-weight: bold; display: inline-block; margin: 15px 0; }
              .footer { background: #f1f5f9; padding: 30px; text-align: center; color: #64748b; font-size: 14px; }
              .logo { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
              .resend-note { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">🤖 ARC Portal</div>
                <h1>${isAdmin ? 'Admin' : 'Member'} Confirmation Resent</h1>
                <p>Alpha Robotics Club - ASTU</p>
              </div>
              <div class="content">
                <div class="badge">${isAdmin ? '🛡️ ADMINISTRATOR' : '👥 MEMBER'}</div>
                
                <h2>Hi ${name}!</h2>
                
                <div class="resend-note">
                  <h4 style="margin-top: 0; color: #856404;">📨 Confirmation Email Resent</h4>
                  <p style="margin-bottom: 0;">We've resent your account confirmation email as requested.</p>
                </div>
                
                <p>Please click the button below to confirm your email address and activate your Alpha Robotics Club account:</p>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${confirmationUrl}" class="button">✅ Confirm My Account</a>
                </div>
                
                <p><strong>Important:</strong></p>
                <ul>
                  <li>This link will expire in 24 hours for security reasons</li>
                  <li>Each confirmation link can only be used once</li>
                  <li>If you're still having issues, contact our support team</li>
                </ul>
                
                <p>Once confirmed, you'll have access to ${isAdmin ? 'the full admin dashboard and management tools' : 'all club features and can complete your member profile'}.</p>
                
                <p style="margin-top: 30px;">Need help? Contact us at <a href="mailto:team.alpha492@gmail.com">team.alpha492@gmail.com</a></p>
              </div>
              <div class="footer">
                <p><strong>Alpha Robotics Club</strong><br>
                Adama Science and Technology University<br>
                Building the future with robotics and AI</p>
                
                <p style="margin-top: 20px; font-size: 12px;">
                  This email was sent to ${email} upon your request.
                </p>
              </div>
            </div>
          </body>
          </html>
        `
      };
    };

    const emailContent = getEmailContent(role, name, email, confirmationUrl);

    const emailResponse = await resend.emails.send({
      from: "Alpha Robotics Club <onboarding@resend.dev>",
      to: [email],
      subject: emailContent.subject,
      html: emailContent.html,
    });

    console.log("Resend confirmation email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: emailResponse.data?.id,
      message: "Confirmation email resent successfully"
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in resend-confirmation function:", error);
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