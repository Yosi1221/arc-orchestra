import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { MemberProfileForm } from "@/components/forms/MemberProfileForm";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { updateProfile, isProfileComplete, loading } = useProfile();

  useEffect(() => {
    // If profile is already complete, redirect to dashboard
    if (!loading && isProfileComplete()) {
      navigate("/");
    }
  }, [loading, isProfileComplete, navigate]);

  const handleProfileSubmit = async (profileData: any) => {
    const success = await updateProfile(profileData);
    if (success) {
      navigate("/");
    }
  };

  const handleSkip = () => {
    // Allow skipping for now, but they'll be prompted again
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <MemberProfileForm
      onSubmit={handleProfileSubmit}
      onSkip={handleSkip}
      isLoading={loading}
    />
  );
}