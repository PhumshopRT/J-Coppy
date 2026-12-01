import React from 'react';
import { AppShell } from './components/AppShell';
import { LoginView } from './components/LoginView';
import {
  AdminDashboard,
  AlumniDashboard,
  GeneralStaffDashboard,
  HeadOfDeptDashboard,
  OfficerDashboard,
  ProgramDirectorDashboard,
  StudentDashboard,
  TeacherDashboard,
} from './components/dashboards/RoleDashboards';
import { AcademicMgmtView, AcademicView } from './components/views/AcademicViews';
import { AttendanceView, StudentScheduleView } from './components/views/AttendanceScheduleViews';
import { BehaviorMgmtView, BehaviorView } from './components/views/BehaviorViews';
import { BookingView, EquipmentView } from './components/views/LabResourcesViews';
import { LeaveFormView, LeaveHistoryView } from './components/views/LeaveViews';
import { Nm466AnalyticsView, Nm466SurveyView, NmSelfEvalView } from './components/views/Nm466Views';
import { AlumniDirectoryView, BlueprintView, FixedCostView, WorkloadView } from './components/views/OperationsViews';
import { OsldMgmtView, OsldView } from './components/views/OsldViews';
import {
  MyCoursesView,
  StandardsHubView,
  TqfDirectorView,
  TqfOverviewView,
  TqfStudentView,
  TqfView,
} from './components/views/TqfViews';
import { AppProvider, useAppStore } from './store/useAppStore';

const PortalRouter: React.FC = () => {
  const { currentUser, activeView } = useAppStore();

  if (!currentUser) {
    return <LoginView />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dash_student':
        return <StudentDashboard />;
      case 'dash_teacher':
        return <TeacherDashboard />;
      case 'dash_program_director':
        return <ProgramDirectorDashboard />;
      case 'dash_head_of_dept':
        return <HeadOfDeptDashboard />;
      case 'dash_officer':
        return <OfficerDashboard />;
      case 'dash_admin':
        return <AdminDashboard />;
      case 'dash_alumni':
        return <AlumniDashboard />;
      case 'dash_general_staff':
        return <GeneralStaffDashboard />;
      case 'academic_view':
        return <AcademicView />;
      case 'academic_mgmt_view':
        return <AcademicMgmtView />;
      case 'leave_form':
        return <LeaveFormView />;
      case 'leave_history_view':
        return <LeaveHistoryView />;
      case 'attendance_view':
        return <AttendanceView />;
      case 'student_schedule_view':
        return <StudentScheduleView />;
      case 'booking_view':
        return <BookingView />;
      case 'equipment_view':
        return <EquipmentView />;
      case 'behavior_view':
        return <BehaviorView />;
      case 'behavior_mgmt_view':
        return <BehaviorMgmtView />;
      case 'osld_view':
        return <OsldView />;
      case 'osld_mgmt_view':
        return <OsldMgmtView />;
      case 'standards_hub_view':
        return <StandardsHubView />;
      case 'my_courses_view':
        return <MyCoursesView />;
      case 'tqf_view':
        return <TqfView />;
      case 'tqf_director_view':
        return <TqfDirectorView />;
      case 'tqf_overview_view':
        return <TqfOverviewView />;
      case 'tqf_student_view':
        return <TqfStudentView />;
      case 'blueprint_view':
        return <BlueprintView />;
      case 'fixed_cost_view':
        return <FixedCostView />;
      case 'workload_view':
        return <WorkloadView />;
      case 'alumni_directory_view':
        return <AlumniDirectoryView />;
      case 'nm466_survey_view':
        return <Nm466SurveyView />;
      case 'nm466_analytics_view':
        return <Nm466AnalyticsView />;
      case 'nm_self_eval_view':
        return <NmSelfEvalView />;
      default:
        return <StudentDashboard />;
    }
  };

  return <AppShell>{renderView()}</AppShell>;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <PortalRouter />
    </AppProvider>
  );
};

export default App;
