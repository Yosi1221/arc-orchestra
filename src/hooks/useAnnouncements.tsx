import * as React from 'react';
const { useState, useEffect } = React;
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: 'general' | 'project' | 'event' | 'deadline' | 'achievement' | 'maintenance';
  author_id: string;
  target_audience: 'all' | 'members' | 'admins' | 'project_leads';
  is_pinned: boolean;
  expires_at?: string;
  created_at: string;
  updated_at: string;
  read_by: string[];
  attachments?: any[];
}

export function useAnnouncements() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnnouncements((data || []) as Announcement[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createAnnouncement = async (announcementData: Omit<Announcement, 'id' | 'created_at' | 'updated_at' | 'author_id' | 'read_by'>) => {
    if (!user) throw new Error('User must be authenticated');

    try {
      const { data, error } = await supabase
        .from('announcements')
        .insert([
          {
            ...announcementData,
            author_id: user.id,
            read_by: []
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      // Refresh announcements list
      await fetchAnnouncements();
      return data;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create announcement');
    }
  };

  const updateAnnouncement = async (id: string, updates: Partial<Announcement>) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      
      // Refresh announcements list
      await fetchAnnouncements();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update announcement');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // Refresh announcements list
      await fetchAnnouncements();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to delete announcement');
    }
  };

  const markAsRead = async (announcementId: string) => {
    if (!user) return;

    try {
      // Get current announcement
      const { data: announcement, error: fetchError } = await supabase
        .from('announcements')
        .select('read_by')
        .eq('id', announcementId)
        .single();

      if (fetchError) throw fetchError;

      const currentReadBy = (announcement.read_by as string[]) || [];
      
      // Only update if user hasn't read it yet
      if (!currentReadBy.includes(user.id)) {
        const updatedReadBy = [...currentReadBy, user.id];
        
        const { error } = await supabase
          .from('announcements')
          .update({ read_by: updatedReadBy })
          .eq('id', announcementId);

        if (error) throw error;
        
        // Refresh announcements
        await fetchAnnouncements();
      }
    } catch (err) {
      console.error('Failed to mark announcement as read:', err);
    }
  };

  const pinAnnouncement = async (id: string, isPinned: boolean) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .update({ is_pinned: isPinned })
        .eq('id', id);

      if (error) throw error;
      
      // Refresh announcements list
      await fetchAnnouncements();
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to pin/unpin announcement');
    }
  };

  const getUnreadCount = () => {
    if (!user) return 0;
    return announcements.filter(announcement => 
      !(announcement.read_by as string[]).includes(user.id)
    ).length;
  };

  const getUserAnnouncements = () => {
    if (!user) return [];
    // Filter announcements based on target audience
    return announcements.filter(announcement => {
      if (announcement.target_audience === 'all') return true;
      // Add logic here for different user roles
      return true;
    });
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  return {
    announcements,
    loading,
    error,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    markAsRead,
    pinAnnouncement,
    getUnreadCount,
    getUserAnnouncements,
    refetch: fetchAnnouncements
  };
}