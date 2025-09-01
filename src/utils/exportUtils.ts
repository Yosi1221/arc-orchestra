import * as XLSX from 'xlsx';
import { UserProfile } from '@/hooks/useUsers';

export const exportStudentsToExcel = (students: UserProfile[]) => {
  // Prepare data for Excel export
  const exportData = students.map(student => ({
    'Full Name': student.full_name || 'N/A',
    'Student ID': student.student_id || 'N/A',
    'Display Name': student.display_name || 'N/A',
    'Email': student.email || 'N/A',
    'Department': student.department || 'N/A',
    'Year Level': student.year_level || 'N/A',
    'Campus': student.campus || 'N/A',
    'GPA': student.gpa || 'N/A',
    'Graduation Year': student.graduation_year || 'N/A',
    'Skills': Array.isArray(student.skills) ? student.skills.join(', ') : 'N/A',
    'Programming Experience': student.programming_experience || 'N/A',
    'Hardware Experience': student.hardware_experience || 'N/A',
    'Competition Experience': student.competition_experience || 'N/A',
    'Previous Robotics Experience': student.previous_robotics_experience || 'N/A',
    'Career Goals': student.career_goals || 'N/A',
    'Why Join ARC': student.why_join_arc || 'N/A',
    'Available Hours Per Week': student.available_hours_per_week || 'N/A',
    'Preferred Meeting Times': student.preferred_meeting_times || 'N/A',
    'Can Attend Competitions': student.can_attend_competitions ? 'Yes' : 'No',
    'Can Work Weekends': student.can_work_weekends ? 'Yes' : 'No',
    'GitHub Username': student.github_username || 'N/A',
    'LinkedIn Username': student.linkedin_username || 'N/A',
    'Join Date': student.join_date || 'N/A',
    'Profile Complete': student.profile_complete ? 'Yes' : 'No',
    'Role': Array.isArray(student.roles) ? student.roles.join(', ') : 'N/A'
  }));

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // Auto-width for columns
  const colWidths = exportData.length > 0 ? Object.keys(exportData[0]).map(key => ({
    wch: Math.max(key.length, 15) // Minimum width of 15 characters
  })) : [];
  
  worksheet['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

  // Generate filename with current date
  const today = new Date().toISOString().split('T')[0];
  const filename = `ARC_Students_${today}.xlsx`;

  // Save file
  XLSX.writeFile(workbook, filename);
};