import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface DashboardStats {
  activeProjects: number;
  totalMembers: number;
  upcomingSessions: number;
  recentAnnouncements: number;
}

export interface DashboardProject {
  id: string;
  name: string;
  status: string;
  category: string;
  deadline: string | null;
  created_at: string;
}

export interface DashboardSession {
  id: string;
  title: string;
  session_date: string;
  session_type: string;
  location: string | null;
}

export interface DashboardAnnouncement {
  id: string;
  title: string;
  content: string;
  priority: string;
  created_at: string;
}

export function useDashboardData() {
  const { user } = useAuth();

  // Fetch statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [projectsRes, membersRes, sessionsRes, announcementsRes] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('sessions').select('id', { count: 'exact', head: true }).gte('session_date', new Date().toISOString()),
        supabase.from('announcements').select('id', { count: 'exact', head: true }).order('created_at', { ascending: false }).limit(5),
      ]);

      return {
        activeProjects: projectsRes.count || 0,
        totalMembers: membersRes.count || 0,
        upcomingSessions: sessionsRes.count || 0,
        recentAnnouncements: announcementsRes.count || 0,
      } as DashboardStats;
    },
    enabled: !!user,
  });

  // Fetch recent projects
  const { data: recentProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['dashboard-projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, status, category, deadline, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      return data as DashboardProject[];
    },
    enabled: !!user,
  });

  // Fetch upcoming sessions
  const { data: upcomingSessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ['dashboard-sessions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select('id, title, session_date, session_type, location')
        .gte('session_date', new Date().toISOString())
        .order('session_date', { ascending: true })
        .limit(3);

      if (error) throw error;
      return data as DashboardSession[];
    },
    enabled: !!user,
  });

  // Fetch recent announcements
  const { data: recentAnnouncements = [], isLoading: announcementsLoading } = useQuery({
    queryKey: ['dashboard-announcements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('announcements')
        .select('id, title, content, priority, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      return data as DashboardAnnouncement[];
    },
    enabled: !!user,
  });

  return {
    stats,
    recentProjects,
    upcomingSessions,
    recentAnnouncements,
    isLoading: statsLoading || projectsLoading || sessionsLoading || announcementsLoading,
  };
}
