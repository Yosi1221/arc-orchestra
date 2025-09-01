-- Create profiles table for member information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Basic Information
  full_name TEXT,
  student_id TEXT UNIQUE,
  phone_number TEXT,
  emergency_contact TEXT,
  
  -- Academic Information
  department TEXT,
  year_level TEXT,
  campus TEXT,
  gpa DECIMAL(3,2),
  graduation_year INTEGER,
  
  -- Address Information
  current_address TEXT,
  permanent_address TEXT,
  city TEXT,
  region TEXT,
  
  -- Experience Information
  previous_robotics_experience TEXT,
  programming_experience TEXT,
  hardware_experience TEXT,
  competition_experience TEXT,
  
  -- Skills and Interests (stored as JSON arrays)
  skills JSONB DEFAULT '[]'::jsonb,
  project_interests JSONB DEFAULT '[]'::jsonb,
  career_goals TEXT,
  why_join_arc TEXT,
  
  -- Availability
  available_hours_per_week TEXT,
  preferred_meeting_times TEXT,
  can_attend_competitions BOOLEAN DEFAULT false,
  can_work_weekends BOOLEAN DEFAULT false,
  
  -- Additional Information  
  special_accommodations TEXT,
  additional_info TEXT,
  
  -- Status tracking
  profile_complete BOOLEAN DEFAULT false,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  )
);

-- Create projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium',
  deadline DATE,
  budget TEXT,
  estimated_members INTEGER DEFAULT 1,
  
  -- Goals and requirements as JSON arrays
  goals JSONB DEFAULT '[]'::jsonb,
  requirements JSONB DEFAULT '[]'::jsonb,
  
  -- Project status
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'completed', 'on-hold')),
  
  -- Creator and team info
  created_by UUID NOT NULL REFERENCES auth.users(id),
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Projects policies
CREATE POLICY "Anyone can view projects"
ON public.projects
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can create projects"
ON public.projects
FOR INSERT
WITH CHECK (auth.uid() = created_by AND auth.role() = 'authenticated');

CREATE POLICY "Project creators can update their projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = created_by);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    user_id, 
    full_name,
    profile_complete
  ) VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'display_name',
    false
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for auto-creating profiles
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();