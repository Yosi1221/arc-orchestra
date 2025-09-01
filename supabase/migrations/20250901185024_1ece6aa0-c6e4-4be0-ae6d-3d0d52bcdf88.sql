-- Add missing columns to profiles table to match MemberProfileForm requirements
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS student_id TEXT,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact TEXT,
ADD COLUMN IF NOT EXISTS year_level TEXT,
ADD COLUMN IF NOT EXISTS campus TEXT,
ADD COLUMN IF NOT EXISTS gpa DECIMAL(3,2),
ADD COLUMN IF NOT EXISTS graduation_year INTEGER,
ADD COLUMN IF NOT EXISTS current_address TEXT,
ADD COLUMN IF NOT EXISTS permanent_address TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS region TEXT,
ADD COLUMN IF NOT EXISTS previous_robotics_experience TEXT,
ADD COLUMN IF NOT EXISTS programming_experience TEXT,
ADD COLUMN IF NOT EXISTS hardware_experience TEXT,
ADD COLUMN IF NOT EXISTS competition_experience TEXT,
ADD COLUMN IF NOT EXISTS project_interests JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS career_goals TEXT,
ADD COLUMN IF NOT EXISTS why_join_arc TEXT,
ADD COLUMN IF NOT EXISTS available_hours_per_week TEXT,
ADD COLUMN IF NOT EXISTS preferred_meeting_times TEXT,
ADD COLUMN IF NOT EXISTS can_attend_competitions BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS can_work_weekends BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS special_accommodations TEXT,
ADD COLUMN IF NOT EXISTS additional_info TEXT,
ADD COLUMN IF NOT EXISTS profile_complete BOOLEAN DEFAULT false;

-- Create unique constraint on student_id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'profiles_student_id_key'
    AND table_name = 'profiles'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_student_id_key UNIQUE (student_id);
  END IF;
END $$;