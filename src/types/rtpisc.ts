export type RoleKey =
  | 'student'
  | 'teacher'
  | 'program_director'
  | 'head_of_dept'
  | 'officer'
  | 'alumni'
  | 'admin'
  | 'teacher_ge'
  | 'officer_ge'
  | 'staff_ge';

export type ViewKey =
  | 'dash_student'
  | 'dash_teacher'
  | 'dash_program_director'
  | 'dash_head_of_dept'
  | 'dash_officer'
  | 'dash_alumni'
  | 'dash_admin'
  | 'dash_general_staff'
  | 'academic_view'
  | 'academic_mgmt_view'
  | 'workload_view'
  | 'student_schedule_view'
  | 'leave_form'
  | 'leave_history_view'
  | 'attendance_view'
  | 'booking_view'
  | 'equipment_view'
  | 'behavior_view'
  | 'behavior_mgmt_view'
  | 'osld_view'
  | 'osld_mgmt_view'
  | 'standards_hub_view'
  | 'my_courses_view'
  | 'tqf_view'
  | 'tqf_director_view'
  | 'tqf_overview_view'
  | 'tqf_student_view'
  | 'blueprint_view'
  | 'fixed_cost_view'
  | 'alumni_directory_view'
  | 'nm466_survey_view'
  | 'nm466_analytics_view'
  | 'nm_self_eval_view';

export interface UserAccount {
  id: string;
  username: string;
  password?: string;
  name: string;
  title?: string;
  role: RoleKey;
  student_id?: string;
  year?: string;
  academic_year?: string;
  curriculum_id?: string;
  email?: string;
  phone?: string;
  address?: string;
  scholarship_hospital?: string;
  scholarship_province?: string;
  avatar_url?: string;
  advisor_name?: string;
  _isSirorat?: boolean;
}

export interface Course {
  curriculum_id: 'CURR-2563' | 'CURR-2568' | string;
  curriculum_name: string;
  course_code: string;
  course_name_th: string;
  course_name_en?: string;
  credits: number;
  recommended_year: string;
  recommended_term: string;
  category: string;
  coordinator_name?: string;
  is_ge?: boolean;
}

export interface CourseGradeEntry {
  course_code: string;
  course_name_th: string;
  credits: number;
  grade: string; // A, B+, B, C+, C, D+, D, F, W
}

export interface TermGradeRecord {
  id: string;
  student_username: string;
  student_id: string;
  student_name: string;
  year_level: string;
  academic_year: string;
  semester: string;
  term_title: string;
  courses: CourseGradeEntry[];
  gpa: number;
  total_credits: number;
  status: 'pending' | 'verified' | 'rejected';
  verified_by?: string;
  reject_reason?: string;
  submitted_at: string;
}

export interface LeaveSubjectEntry {
  course_code: string;
  course_name: string;
  instructor_name: string;
}

export interface LeaveRequest {
  id: string;
  student_username: string;
  student_id: string;
  student_name: string;
  year: string;
  leave_type: 'ลาป่วย' | 'ลากิจ';
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
  has_attachment: boolean;
  attachment_name?: string;
  subjects: LeaveSubjectEntry[];
  advisor_name: string;
  advisor_status: 'pending' | 'approved' | 'rejected';
  advisor_comment?: string;
  head_status: 'pending' | 'approved' | 'rejected';
  head_comment?: string;
  created_at: string;
}

export interface ClassSchedule {
  id: string;
  course_code: string;
  course_name: string;
  curriculum_id: string;
  year: string;
  day_of_week: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  start_time: string;
  end_time: string;
  room: string;
  instructor: string;
}

export interface AttendanceLog {
  id: string;
  student_username: string;
  student_id: string;
  student_name: string;
  course_code: string;
  course_name: string;
  date: string;
  check_in_time: string;
  check_out_time?: string;
  lat: number;
  lng: number;
  distance_m: number;
  status: 'ตรงเวลา' | 'สาย' | 'เช็คเอาท์แล้ว';
}

export interface RoomBooking {
  id: string;
  room_name: string;
  date: string;
  slot: string;
  is_off_hours: boolean;
  computer_number?: number | null;
  student_username: string;
  student_id: string;
  student_name: string;
  purpose: string;
  members: string[];
  status: 'pending' | 'approved' | 'rejected';
  checked_in_gps?: boolean;
  approved_by?: string;
  created_at: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  code: string;
  category: string;
  total_qty: number;
  available_qty: number;
  location: string;
  condition: 'พร้อมใช้งาน' | 'ซ่อมบำรุง';
}

export interface EquipmentLoan {
  id: string;
  equipment_id: string;
  equipment_name: string;
  borrower_username: string;
  borrower_name: string;
  qty: number;
  borrow_date: string;
  expected_return_date: string;
  purpose: string;
  status: 'pending' | 'borrowed' | 'returned' | 'rejected';
  actual_return_date?: string;
  handled_by?: string;
}

export interface BehaviorLog {
  id: string;
  student_username: string;
  student_id: string;
  student_name: string;
  points_delta: number;
  category: 'ความดี/จิตอาสา' | 'ผิดระเบียบ' | 'ปรับปรุงคะแนน';
  reason: string;
  recorded_by: string;
  date: string;
}

export interface OSLDReading {
  id: string;
  student_username: string;
  student_id: string;
  student_name: string;
  year: string;
  period_label: string;
  academic_year: string;
  hp10_usv: number;
  hp007_usv: number;
  note?: string;
  recorded_by: string;
  recorded_at: string;
}

export interface OSLDBadge {
  id: string;
  student_id: string;
  student_name: string;
  year: string;
  badge_code: string;
  dosimeter_type: string;
  status: 'ใช้งานปกติ' | 'รอรับอุปกรณ์' | 'แจ้งสูญหาย/ชำรุด';
  registered_at: string;
  photo_preview_label?: string;
}

export interface OSLDIncident {
  id: string;
  student_id: string;
  student_name: string;
  badge_code: string;
  incident_type: 'สูญหาย' | 'ชำรุดเสียหาย' | 'เปื้อนสารรังสี';
  description: string;
  status: 'pending' | 'resolved';
  resolution_note?: string;
  reported_at: string;
}

export interface OSLDApplication {
  id: string;
  student_id: string;
  prefix_th: string;
  first_th: string;
  last_th: string;
  prefix_en: string;
  first_en: string;
  last_en: string;
  citizen_id: string;
  gender: string;
  birth_date: string;
  phone: string;
  email: string;
  dosimeter_type: string;
  id_card_address: string;
  current_address: string;
  academic_year: string;
  status: 'pending' | 'approved' | 'rejected';
  staff_note?: string;
  submitted_at: string;
}

export interface TQFCLOItem {
  code: string;
  description: string;
  domain: string;
  plo_refs: string[];
}

export interface TQFWeekPlan {
  week: number;
  topic: string;
  teach_type: string;
  lec_hours: number;
  lab_hours: number;
  clo_codes: string[];
}

export interface TQFAssessmentItem {
  name: string;
  clos: string[];
  week: string;
  weight: number;
}

export interface TQFDocument {
  id: string;
  tqf_type: 'มคอ.3' | 'มคอ.4' | 'มคอ.5';
  course_code: string;
  course_name_th: string;
  course_name_en: string;
  credits: string;
  curriculum_id: string;
  academic_year: string;
  semester: string;
  instructor_responsible: string;
  co_instructors: string[];
  level: string;
  study_location: string;
  aims: string;
  description_th: string;
  clos: TQFCLOItem[];
  weeks: TQFWeekPlan[];
  assessments: TQFAssessmentItem[];
  fixed_cost_total: number;
  status: 'draft' | 'peer_review' | 'revision_needed' | 'director_review' | 'approved';
  reviewer_name?: string;
  review_comment?: string;
  review_verdict?: 'pass' | 'revise';
  updated_at: string;
}

export interface ExamBlueprintTopic {
  topic: string;
  hours: number;
  mcq_remember: number;
  mcq_understand: number;
  mcq_apply: number;
  essay_count: number;
  practical_count: number;
}

export interface ExamBlueprint {
  id: string;
  course_code: string;
  course_name: string;
  curriculum_id: string;
  academic_year: string;
  semester: string;
  exam_type: 'Midterm' | 'Final' | 'Comprehensive';
  lec_pct: number;
  lab_pct: number;
  topics: ExamBlueprintTopic[];
  created_by: string;
  updated_at: string;
}

export interface FixedCostBudget {
  id: string;
  course_code: string;
  course_name: string;
  fiscal_year: string;
  allocated_amount: number;
  owner_name: string;
}

export interface FixedCostExpense {
  id: string;
  budget_id: string;
  course_code: string;
  course_name: string;
  title: string;
  category: 'ค่าตอบแทน/ค่าสอน' | 'วัสดุฝึกปฏิบัติการ' | 'ค่าเดินทาง/ดูงาน' | 'อื่นๆ';
  amount: number;
  expense_date: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  requester: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface WorkloadItem {
  id: string;
  course_code: string;
  course_name: string;
  title: string;
  description: string;
  target_year: string;
  assigned_date: string;
  due_date: string;
  estimated_hours: number;
  instructor: string;
  type: 'งานเดี่ยว' | 'งานกลุ่ม' | 'รายงาน/วิจัย' | 'สอบปฏิบัติ';
  completed_by_student?: boolean;
}

export interface AlumniRecord {
  id: string;
  student_id: string;
  name: string;
  batch: string;
  grad_year: string;
  workplace: string;
  province: string;
  position: string;
  email: string;
  phone: string;
  expertise: string;
}

export interface NM466Submission {
  id: string;
  student_id: string;
  student_name: string;
  hospital_no: number;
  hospital_name: string;
  pre: Record<string, 'often' | 'some' | 'none'>;
  ans: Record<string, 'often' | 'some' | 'none'>;
  feedback: string;
  submitted_at: string;
}

export interface NMSelfEvalSubmission {
  id: string;
  student_id: string;
  student_name: string;
  hospital_name: string;
  scores: number[]; // 12 items 1-5
  ref_q1: string;
  ref_q2: string;
  teacher_feedback?: string;
  reviewed_by?: string;
  submitted_at: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  category: 'leave' | 'tqf' | 'osld' | 'booking' | 'system';
  target_roles: RoleKey[];
  target_view?: ViewKey;
  created_at: string;
  read: boolean;
}
