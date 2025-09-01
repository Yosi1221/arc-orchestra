import * as React from 'react';
const { useState, useEffect } = React;
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface Session {
  id: string;
  title: string;
  description?: string;
  project_id?: string;
  session_date: string;
  duration_hours: number;
  location?: string;
  max_participants?: number;
  current_participants: number;
  session_type: 'workshop' | 'meeting' | 'work' | 'competition' | 'training';
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
  requirements?: any[];
  materials_needed?: any[];
}

export interface SessionParticipant {
  id: string;
  session_id: string;
  user_id: string;
  joined_at: string;
  attendance_status: 'registered' | 'attended' | 'missed' | 'cancelled';
}

export function useSessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .order('session_date', { ascending: true });

      if (error) throw error;
      setSessions((data || []) as Session[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createSession = async (sessionData: Omit<Session, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'current_participants'>) => {
    if (!user) throw new Error('User must be authenticated');

    try {
      const { data, error } = await supabase
        .from('sessions')
        .insert([
          {
            ...sessionData,
            created_by: user.id,
            current_participants: 0
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      // Refresh sessions list
      await fetchSessions();
      return data;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create session');
    }
  };

  const updateSession = async (id: string, updates: Partial<Session>) => {
    try {
      const { error } = await supabase
        .from('sessions')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      
      // Refresh sessions list
      await fetchSessions();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update session');
    }
  };

  const deleteSession = async (id: string) => {
    try {
      const { error } = await supabase
        .from('sessions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // Refresh sessions list
      await fetchSessions();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to delete session');
    }
  };

  const joinSession = async (sessionId: string) => {
    if (!user) throw new Error('User must be authenticated');

    try {
      // Add participant
      const { error: participantError } = await supabase
        .from('session_participants')
        .insert([
          {
            session_id: sessionId,
            user_id: user.id,
            attendance_status: 'registered'
          }
        ]);

      if (participantError) throw participantError;

      // Update participant count
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('current_participants')
        .eq('id', sessionId)
        .single();
      
      const { error: updateError } = await supabase
        .from('sessions')
        .update({ current_participants: (sessionData?.current_participants || 0) + 1 })
        .eq('id', sessionId);

      if (updateError) throw updateError;

      // Refresh sessions
      await fetchSessions();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to join session');
    }
  };

  const leaveSession = async (sessionId: string) => {
    if (!user) throw new Error('User must be authenticated');

    try {
      // Remove participant
      const { error: participantError } = await supabase
        .from('session_participants')
        .delete()
        .eq('session_id', sessionId)
        .eq('user_id', user.id);

      if (participantError) throw participantError;

      // Update participant count
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('current_participants')
        .eq('id', sessionId)
        .single();
      
      const { error: updateError } = await supabase
        .from('sessions')
        .update({ current_participants: Math.max(0, (sessionData?.current_participants || 0) - 1) })
        .eq('id', sessionId);

      if (updateError) throw updateError;

      // Refresh sessions
      await fetchSessions();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to leave session');
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return {
    sessions,
    loading,
    error,
    createSession,
    updateSession,
    deleteSession,
    joinSession,
    leaveSession,
    refetch: fetchSessions
  };
}