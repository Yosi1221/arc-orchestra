-- Create sessions table for project sessions management
CREATE TABLE public.sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  session_date TIMESTAMPTZ NOT NULL,
  duration_hours INTEGER DEFAULT 2,
  location TEXT,
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  session_type TEXT CHECK (session_type IN ('workshop', 'meeting', 'work', 'competition', 'training')) DEFAULT 'work',
  status TEXT CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')) DEFAULT 'scheduled',
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  requirements JSONB DEFAULT '[]'::jsonb,
  materials_needed JSONB DEFAULT '[]'::jsonb
);

-- Create session participants table
CREATE TABLE public.session_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  attendance_status TEXT CHECK (attendance_status IN ('registered', 'attended', 'missed', 'cancelled')) DEFAULT 'registered',
  UNIQUE(session_id, user_id)
);

-- Create announcements table
CREATE TABLE public.announcements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
  category TEXT CHECK (category IN ('general', 'project', 'event', 'deadline', 'achievement', 'maintenance')) DEFAULT 'general',
  author_id UUID NOT NULL,
  target_audience TEXT CHECK (target_audience IN ('all', 'members', 'admins', 'project_leads')) DEFAULT 'all',
  is_pinned BOOLEAN DEFAULT false,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_by JSONB DEFAULT '[]'::jsonb,
  attachments JSONB DEFAULT '[]'::jsonb
);

-- Enable RLS on sessions table
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for sessions
CREATE POLICY "Anyone can view sessions" 
ON public.sessions 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create sessions" 
ON public.sessions 
FOR INSERT 
WITH CHECK (auth.uid() = created_by AND auth.role() = 'authenticated'::text);

CREATE POLICY "Session creators can update their sessions" 
ON public.sessions 
FOR UPDATE 
USING (auth.uid() = created_by);

CREATE POLICY "Admins can manage all sessions" 
ON public.sessions 
FOR ALL 
USING (is_admin(auth.uid()));

-- Enable RLS on session_participants table
ALTER TABLE public.session_participants ENABLE ROW LEVEL SECURITY;

-- Create policies for session participants
CREATE POLICY "Anyone can view session participants" 
ON public.session_participants 
FOR SELECT 
USING (true);

CREATE POLICY "Users can join sessions" 
ON public.session_participants 
FOR INSERT 
WITH CHECK (auth.uid() = user_id AND auth.role() = 'authenticated'::text);

CREATE POLICY "Users can update their own participation" 
ON public.session_participants 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage session participants" 
ON public.session_participants 
FOR ALL 
USING (is_admin(auth.uid()));

-- Enable RLS on announcements table
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Create policies for announcements
CREATE POLICY "Everyone can view announcements" 
ON public.announcements 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can create announcements" 
ON public.announcements 
FOR INSERT 
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update announcements" 
ON public.announcements 
FOR UPDATE 
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete announcements" 
ON public.announcements 
FOR DELETE 
USING (is_admin(auth.uid()));

-- Create triggers for updated_at columns
CREATE TRIGGER update_sessions_updated_at
BEFORE UPDATE ON public.sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
BEFORE UPDATE ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_sessions_date ON public.sessions(session_date);
CREATE INDEX idx_sessions_project ON public.sessions(project_id);
CREATE INDEX idx_sessions_status ON public.sessions(status);
CREATE INDEX idx_announcements_priority ON public.announcements(priority);
CREATE INDEX idx_announcements_created_at ON public.announcements(created_at DESC);
CREATE INDEX idx_session_participants_session ON public.session_participants(session_id);
CREATE INDEX idx_session_participants_user ON public.session_participants(user_id);