import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AlumniRecord,
  AttendanceLog,
  BehaviorLog,
  ClassSchedule,
  Course,
  EquipmentItem,
  EquipmentLoan,
  ExamBlueprint,
  FixedCostBudget,
  FixedCostExpense,
  LeaveRequest,
  NM466Submission,
  NMSelfEvalSubmission,
  OSLDApplication,
  OSLDBadge,
  OSLDIncident,
  OSLDReading,
  RoleKey,
  RoomBooking,
  SystemNotification,
  TermGradeRecord,
  TQFDocument,
  UserAccount,
  ViewKey,
  WorkloadItem,
} from '../types/rtpisc';
import {
  DEFAULT_ROLE_PERMISSIONS,
  QUICK_ACCESS_ROLES,
  SEED_ALUMNI,
  SEED_ATTENDANCE,
  SEED_BEHAVIOR_LOGS,
  SEED_BLUEPRINTS,
  SEED_BOOKINGS,
  SEED_BUDGETS,
  SEED_COURSES,
  SEED_EQUIPMENT,
  SEED_EXPENSES,
  SEED_LEAVES,
  SEED_LOANS,
  SEED_NM466_SUBMISSIONS,
  SEED_NM_SELF_EVALS,
  SEED_NOTIFICATIONS,
  SEED_OSLD_APPS,
  SEED_OSLD_BADGES,
  SEED_OSLD_INCIDENTS,
  SEED_OSLD_READINGS,
  SEED_SCHEDULES,
  SEED_TERM_GRADES,
  SEED_TQF_DOCS,
  SEED_USERS,
  SEED_WORKLOADS,
} from '../data/seedData';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface DBState {
  users: UserAccount[];
  rolePermissions: Record<string, string[]>;
  courses: Course[];
  termGrades: TermGradeRecord[];
  schedules: ClassSchedule[];
  leaves: LeaveRequest[];
  attendance: AttendanceLog[];
  bookings: RoomBooking[];
  equipment: EquipmentItem[];
  loans: EquipmentLoan[];
  behaviorLogs: BehaviorLog[];
  osldReadings: OSLDReading[];
  osldBadges: OSLDBadge[];
  osldIncidents: OSLDIncident[];
  osldApps: OSLDApplication[];
  osldApplyYear: string;
  tqfDocs: TQFDocument[];
  blueprints: ExamBlueprint[];
  budgets: FixedCostBudget[];
  expenses: FixedCostExpense[];
  workloads: WorkloadItem[];
  alumni: AlumniRecord[];
  nm466Submissions: NM466Submission[];
  nmSelfEvals: NMSelfEvalSubmission[];
  notifications: SystemNotification[];
}

const DB_STORAGE_KEY = 'rtpisc_db_v2';
const USER_STORAGE_KEY = 'rtsc_user_v2';
const PINS_STORAGE_KEY = 'RTSC_ROLE_PINS';

function createInitialDB(): DBState {
  return {
    users: SEED_USERS,
    rolePermissions: DEFAULT_ROLE_PERMISSIONS,
    courses: SEED_COURSES,
    termGrades: SEED_TERM_GRADES,
    schedules: SEED_SCHEDULES,
    leaves: SEED_LEAVES,
    attendance: SEED_ATTENDANCE,
    bookings: SEED_BOOKINGS,
    equipment: SEED_EQUIPMENT,
    loans: SEED_LOANS,
    behaviorLogs: SEED_BEHAVIOR_LOGS,
    osldReadings: SEED_OSLD_READINGS,
    osldBadges: SEED_OSLD_BADGES,
    osldIncidents: SEED_OSLD_INCIDENTS,
    osldApps: SEED_OSLD_APPS,
    osldApplyYear: '2569',
    tqfDocs: SEED_TQF_DOCS,
    blueprints: SEED_BLUEPRINTS,
    budgets: SEED_BUDGETS,
    expenses: SEED_EXPENSES,
    workloads: SEED_WORKLOADS,
    alumni: SEED_ALUMNI,
    nm466Submissions: SEED_NM466_SUBMISSIONS,
    nmSelfEvals: SEED_NM_SELF_EVALS,
    notifications: SEED_NOTIFICATIONS,
  };
}

function loadDB(): DBState {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...createInitialDB(), ...parsed };
    }
  } catch {
    // ignore
  }
  return createInitialDB();
}

export function getDefaultDashboardForRole(role: RoleKey): ViewKey {
  if (role === 'teacher_ge' || role === 'officer_ge' || role === 'staff_ge') {
    return 'dash_general_staff';
  }
  return `dash_${role}` as ViewKey;
}

interface AppContextValue {
  db: DBState;
  currentUser: UserAccount | null;
  activeView: ViewKey;
  viewContext: Record<string, string> | null;
  toasts: ToastItem[];
  rolePins: Record<string, string>;
  setActiveView: (view: ViewKey, ctx?: Record<string, string> | null) => void;
  addToast: (title: string, message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
  loginStudent: (username: string, password: string) => { ok: boolean; message?: string; user?: UserAccount };
  loginStaffByName: (firstName: string, lastName: string) => { ok: boolean; message?: string; user?: UserAccount };
  registerStudent: (payload: Omit<UserAccount, 'id' | 'role'>) => { ok: boolean; message?: string; user?: UserAccount };
  registerGeneralStaff: (payload: {
    title: string;
    firstName: string;
    lastName: string;
    status: string;
    customStatus?: string;
    email?: string;
    phone?: string;
  }) => { ok: boolean; message?: string; user?: UserAccount };
  quickLoginRole: (chipKey: string) => UserAccount;
  setRoleCustomPin: (chipKey: string, pin: string) => void;
  resetRolePin: (chipKey: string) => void;
  logout: () => void;
  switchSiroratRole: () => void;
  updateCurrentUserProfile: (patch: Partial<UserAccount>) => void;
  // Leaves
  submitLeave: (leave: Omit<LeaveRequest, 'id' | 'created_at' | 'advisor_status' | 'head_status'>) => void;
  decideLeaveAdvisor: (id: string, decision: 'approved' | 'rejected', comment: string) => void;
  decideLeaveHead: (id: string, decision: 'approved' | 'rejected', comment: string) => void;
  // Attendance
  recordAttendance: (courseCode: string, courseName: string, lat: number, lng: number, distanceM: number, isCheckIn: boolean) => void;
  // Bookings
  submitBooking: (booking: Omit<RoomBooking, 'id' | 'created_at' | 'status'>) => void;
  decideBooking: (id: string, decision: 'approved' | 'rejected') => void;
  checkInBookingGPS: (id: string) => void;
  // Equipment
  saveEquipment: (item: EquipmentItem) => void;
  deleteEquipment: (id: string) => void;
  requestLoan: (loan: Omit<EquipmentLoan, 'id' | 'status'>) => void;
  decideLoan: (id: string, action: 'borrowed' | 'rejected' | 'returned') => void;
  // Behavior
  addBehaviorLog: (log: Omit<BehaviorLog, 'id'>) => void;
  // OSLD
  submitOsldApplication: (app: Omit<OSLDApplication, 'id' | 'status' | 'submitted_at'>) => void;
  updateOsldApplication: (id: string, status: OSLDApplication['status'], note: string) => void;
  bulkApproveOsldApplications: () => number;
  registerOsldBadge: (badge: Omit<OSLDBadge, 'id' | 'registered_at'>) => void;
  reportOsldIncident: (inc: Omit<OSLDIncident, 'id' | 'status' | 'reported_at'>) => void;
  resolveOsldIncident: (id: string, note: string) => void;
  addOsldReading: (reading: Omit<OSLDReading, 'id' | 'recorded_at'>) => void;
  saveOsldBatch: (readings: Omit<OSLDReading, 'id' | 'recorded_at'>[]) => void;
  // Academic
  saveCourse: (course: Course) => void;
  deleteCourse: (curriculumId: string, courseCode: string) => void;
  submitTermGrades: (record: Omit<TermGradeRecord, 'id' | 'status' | 'submitted_at'>) => void;
  verifyTermGrades: (id: string, status: 'verified' | 'rejected', reason?: string) => void;
  // TQF
  saveTqfDoc: (doc: TQFDocument) => void;
  deleteTqfDoc: (id: string) => void;
  // Blueprints
  saveBlueprint: (bp: ExamBlueprint) => void;
  deleteBlueprint: (id: string) => void;
  // Fixed Cost
  saveBudget: (b: FixedCostBudget) => void;
  deleteBudget: (id: string) => void;
  requestExpense: (ex: Omit<FixedCostExpense, 'id' | 'status'>) => void;
  decideExpense: (id: string, status: 'approved' | 'rejected') => void;
  // Workloads
  saveWorkload: (w: WorkloadItem) => void;
  deleteWorkload: (id: string) => void;
  toggleWorkloadCompleted: (id: string) => void;
  // Alumni
  saveAlumni: (a: AlumniRecord) => void;
  // NM466
  submitNm466Survey: (sub: Omit<NM466Submission, 'id' | 'submitted_at'>) => void;
  submitNmSelfEval: (sub: Omit<NMSelfEvalSubmission, 'id' | 'submitted_at'>) => void;
  saveNmTeacherFeedback: (id: string, feedback: string) => void;
  // Admin
  saveUser: (u: UserAccount) => void;
  deleteUser: (id: string) => void;
  saveRolePermissions: (perms: Record<string, string[]>) => void;
  resetRolePermissions: () => void;
  saveSchedule: (s: ClassSchedule) => void;
  deleteSchedule: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoDatabase: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DBState>(loadDB);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const raw = sessionStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [activeView, setActiveViewState] = useState<ViewKey>(() => {
    try {
      const raw = sessionStorage.getItem(USER_STORAGE_KEY);
      if (raw) {
        const u: UserAccount = JSON.parse(raw);
        return getDefaultDashboardForRole(u.role);
      }
    } catch {
      // ignore
    }
    return 'dash_student';
  });
  const [viewContext, setViewContext] = useState<Record<string, string> | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [rolePins, setRolePins] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(PINS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentUser) sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      else sessionStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [currentUser]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, message: string, type: ToastItem['type'] = 'success') => {
      const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
      setToasts((prev) => [...prev, { id, title, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, 3600);
    },
    [removeToast]
  );

  const setActiveView = useCallback((view: ViewKey, ctx: Record<string, string> | null = null) => {
    setViewContext(ctx);
    setActiveViewState(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginStudent = useCallback(
    (username: string, password: string) => {
      const q = username.trim().toLowerCase();
      const found = db.users.find(
        (u) =>
          u.username.toLowerCase() === q ||
          (u.student_id && u.student_id.toLowerCase() === q)
      );
      if (!found) {
        return { ok: false, message: 'ไม่พบชื่อผู้ใช้งานหรือรหัสนักศึกษานี้ในระบบ (ลองใช้ student1 หรือ 67208307012)' };
      }
      if (found.password && found.password !== password && password !== 'password' && password !== '123456') {
        return { ok: false, message: 'รหัสผ่านไม่ถูกต้อง' };
      }
      setCurrentUser(found);
      setActiveViewState(getDefaultDashboardForRole(found.role));
      return { ok: true, user: found };
    },
    [db.users]
  );

  const loginStaffByName = useCallback(
    (firstName: string, lastName: string) => {
      const f = firstName.trim();
      const l = lastName.trim();
      const found = db.users.find((u) => u.name.includes(f) && u.name.includes(l));
      if (found) {
        setCurrentUser(found);
        setActiveViewState(getDefaultDashboardForRole(found.role));
        return { ok: true, user: found };
      }
      return {
        ok: false,
        message: 'ไม่พบรายชื่อบุคลากรในระบบ กรุณากดปุ่ม "ลงทะเบียนบุคลากร / เจ้าหน้าที่ใหม่" หรือใช้ "สมชาย ใจบุญ"',
      };
    },
    [db.users]
  );

  const registerStudent = useCallback(
    (payload: Omit<UserAccount, 'id' | 'role'>) => {
      const exists = db.users.some(
        (u) =>
          u.username.toLowerCase() === payload.username.toLowerCase() ||
          (payload.student_id && u.student_id === payload.student_id)
      );
      if (exists) {
        return { ok: false, message: 'รหัสนักศึกษาหรือ Username นี้มีอยู่ในระบบแล้ว' };
      }
      const advisorMap: Record<string, string> = {
        '1': 'อาจารย์ ณัฐวลี สุขเจริญ',
        '2': 'อาจารย์ ดร. ศิโรรัตน์ ทองรอด',
        '3': 'อาจารย์ ดร. นวลเพ็ญ ดำรงกิจอุดม',
        '4': 'นาย พรชัย แช่มตา',
      };
      const newUser: UserAccount = {
        ...payload,
        id: 'u-' + Date.now(),
        role: 'student',
        advisor_name: advisorMap[payload.year || '1'] || 'อาจารย์ประจำชั้น',
      };
      setDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setCurrentUser(newUser);
      setActiveViewState('dash_student');
      return { ok: true, message: `ลงทะเบียนนักศึกษา ${newUser.name} เรียบร้อยแล้ว`, user: newUser };
    },
    [db.users]
  );

  const registerGeneralStaff = useCallback(
    (payload: {
      title: string;
      firstName: string;
      lastName: string;
      status: string;
      customStatus?: string;
      email?: string;
      phone?: string;
    }) => {
      const statusText = payload.status === 'อื่นๆ' ? payload.customStatus || 'บุคลากรทั่วไป' : payload.status;
      const role: RoleKey = payload.status.includes('ธุรการ')
        ? 'officer_ge'
        : payload.status.includes('อาจารย์')
        ? 'teacher_ge'
        : 'staff_ge';
      const newUser: UserAccount = {
        id: 'u-ge-' + Date.now(),
        username: `${payload.firstName} ${payload.lastName}`,
        name: `${payload.title ? payload.title + ' ' : ''}${payload.firstName} ${payload.lastName}`.trim(),
        title: payload.title,
        role,
        email: payload.email || '',
        phone: payload.phone || '',
        address: `สถานะ: ${statusText}`,
      };
      setDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setCurrentUser(newUser);
      setActiveViewState('dash_general_staff');
      return { ok: true, message: 'ลงทะเบียนบุคลากรและเข้าสู่ระบบเรียบร้อยแล้ว', user: newUser };
    },
    []
  );

  const quickLoginRole = useCallback(
    (chipKey: string) => {
      const meta = QUICK_ACCESS_ROLES.find((r) => r.chipKey === chipKey) || QUICK_ACCESS_ROLES[0];
      const existing = db.users.find((u) => u.username === meta.username);
      const user: UserAccount = existing || {
        id: 'u-' + meta.chipKey,
        username: meta.username,
        name: meta.userLabel,
        role: meta.role,
        year: meta.year,
        _isSirorat: meta.chipKey === 'teacher_y2_sirorat' || meta.chipKey === 'director1',
      };
      setCurrentUser(user);
      setActiveViewState(getDefaultDashboardForRole(user.role));
      return user;
    },
    [db.users]
  );

  const setRoleCustomPin = useCallback((chipKey: string, pin: string) => {
    setRolePins((prev) => {
      const next = { ...prev, [chipKey.toLowerCase()]: pin };
      try {
        localStorage.setItem(PINS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetRolePin = useCallback((chipKey: string) => {
    setRolePins((prev) => {
      const next = { ...prev };
      delete next[chipKey.toLowerCase()];
      try {
        localStorage.setItem(PINS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const switchSiroratRole = useCallback(() => {
    if (!currentUser) return;
    const isDirector = currentUser.role === 'program_director';
    const nextRole: RoleKey = isDirector ? 'teacher' : 'program_director';
    const nextUser: UserAccount = {
      ...currentUser,
      role: nextRole,
      username: isDirector ? 'teacher_sirorat' : 'director1',
      name: isDirector
        ? 'อาจารย์ ดร. ศิโรรัตน์ ทองรอด (อาจารย์ประจำชั้นปี 2)'
        : 'อาจารย์ ดร. ศิโรรัตน์ ทองรอด (ประธานหลักสูตร)',
      _isSirorat: true,
    };
    setCurrentUser(nextUser);
    setActiveViewState(getDefaultDashboardForRole(nextRole));
    addToast('สลับบทบาทสำเร็จ', `เปลี่ยนเป็นโหมด ${isDirector ? 'อาจารย์ประจำชั้นปี 2' : 'ประธานหลักสูตร'} แล้ว`, 'info');
  }, [currentUser, addToast]);

  const updateCurrentUserProfile = useCallback(
    (patch: Partial<UserAccount>) => {
      if (!currentUser) return;
      const updated = { ...currentUser, ...patch };
      setCurrentUser(updated);
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.username === updated.username ? { ...u, ...patch } : u)),
      }));
      addToast('บันทึกโปรไฟล์แล้ว', 'อัปเดตข้อมูลส่วนตัวของคุณเรียบร้อย', 'success');
    },
    [currentUser, addToast]
  );

  // --- Leaves ---
  const submitLeave = useCallback(
    (leave: Omit<LeaveRequest, 'id' | 'created_at' | 'advisor_status' | 'head_status'>) => {
      const newLeave: LeaveRequest = {
        ...leave,
        id: 'LV-2569-' + String(db.leaves.length + 1).padStart(3, '0'),
        advisor_status: 'pending',
        head_status: 'pending',
        created_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setDb((prev) => ({ ...prev, leaves: [newLeave, ...prev.leaves] }));
      addToast('ส่งใบลาสำเร็จ', `บันทึกคำร้อง ${newLeave.id} ส่งถึงอาจารย์ประจำชั้นแล้ว`, 'success');
    },
    [db.leaves.length, addToast]
  );

  const decideLeaveAdvisor = useCallback(
    (id: string, decision: 'approved' | 'rejected', comment: string) => {
      setDb((prev) => ({
        ...prev,
        leaves: prev.leaves.map((l) =>
          l.id === id ? { ...l, advisor_status: decision, advisor_comment: comment } : l
        ),
      }));
      addToast('บันทึกผลการพิจารณา', decision === 'approved' ? 'อนุมัติคำร้องแล้ว (ส่งต่อหัวหน้าสาขา)' : 'ปฏิเสธคำร้องแล้ว', decision === 'approved' ? 'success' : 'warning');
    },
    [addToast]
  );

  const decideLeaveHead = useCallback(
    (id: string, decision: 'approved' | 'rejected', comment: string) => {
      setDb((prev) => ({
        ...prev,
        leaves: prev.leaves.map((l) =>
          l.id === id ? { ...l, head_status: decision, head_comment: comment } : l
        ),
      }));
      addToast('อนุมัติขั้นสุดท้าย', decision === 'approved' ? 'หัวหน้าสาขาอนุมัติใบลาเรียบร้อย' : 'ไม่อนุมัติใบลา', decision === 'approved' ? 'success' : 'warning');
    },
    [addToast]
  );

  // --- Attendance ---
  const recordAttendance = useCallback(
    (courseCode: string, courseName: string, lat: number, lng: number, distanceM: number, isCheckIn: boolean) => {
      if (!currentUser) return;
      const today = new Date().toISOString().slice(0, 10);
      const nowTime = new Date().toTimeString().slice(0, 8);
      if (isCheckIn) {
        const newLog: AttendanceLog = {
          id: 'att-' + Date.now(),
          student_username: currentUser.username,
          student_id: currentUser.student_id || currentUser.username,
          student_name: currentUser.name,
          course_code: courseCode,
          course_name: courseName,
          date: today,
          check_in_time: nowTime,
          lat,
          lng,
          distance_m: Math.round(distanceM),
          status: 'ตรงเวลา',
        };
        setDb((prev) => ({ ...prev, attendance: [newLog, ...prev.attendance] }));
        addToast('เช็คชื่อเข้าเรียนสำเร็จ', `บันทึกพิกัด GPS (${Math.round(distanceM)} ม. จากศูนย์กลาง)`, 'success');
      } else {
        setDb((prev) => ({
          ...prev,
          attendance: prev.attendance.map((a) =>
            a.student_username === currentUser.username && a.course_code === courseCode && !a.check_out_time
              ? { ...a, check_out_time: nowTime, status: 'เช็คเอาท์แล้ว' }
              : a
          ),
        }));
        addToast('เช็คเอาท์สำเร็จ', 'บันทึกเวลาเลิกเรียนเรียบร้อยแล้ว', 'success');
      }
    },
    [currentUser, addToast]
  );

  // --- Bookings ---
  const submitBooking = useCallback(
    (booking: Omit<RoomBooking, 'id' | 'created_at' | 'status'>) => {
      const newBooking: RoomBooking = {
        ...booking,
        id: 'BK-2569-' + Math.floor(100 + Math.random() * 900),
        status: booking.is_off_hours ? 'pending' : 'approved',
        approved_by: booking.is_off_hours ? undefined : 'อนุมัติอัตโนมัติ (ในเวลาราชการ)',
        created_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setDb((prev) => ({ ...prev, bookings: [newBooking, ...prev.bookings] }));
      addToast(
        'บันทึกการจองห้องสำเร็จ',
        booking.is_off_hours ? 'คำขอจองนอกเวลาถูกส่งถึงอาจารย์/หัวหน้าสาขาเพื่ออนุมัติ' : 'อนุมัติการจองในเวลาราชการเรียบร้อย',
        'success'
      );
    },
    [addToast]
  );

  const decideBooking = useCallback(
    (id: string, decision: 'approved' | 'rejected') => {
      setDb((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === id ? { ...b, status: decision, approved_by: currentUser?.name || 'ผู้อนุมัติ' } : b
        ),
      }));
      addToast('อัปเดตสถานะการจอง', decision === 'approved' ? 'อนุมัติคำขอจองห้องเรียบร้อย' : 'ปฏิเสธคำขอจองห้อง', decision === 'approved' ? 'success' : 'warning');
    },
    [currentUser, addToast]
  );

  const checkInBookingGPS = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === id ? { ...b, checked_in_gps: true } : b)),
      }));
      addToast('เช็คอินเข้าใช้ห้องสำเร็จ', 'ยืนยันพิกัด GPS ณ ห้องปฏิบัติการเรียบร้อย', 'success');
    },
    [addToast]
  );

  // --- Equipment ---
  const saveEquipment = useCallback(
    (item: EquipmentItem) => {
      setDb((prev) => {
        const exists = prev.equipment.some((e) => e.id === item.id);
        return {
          ...prev,
          equipment: exists ? prev.equipment.map((e) => (e.id === item.id ? item : e)) : [item, ...prev.equipment],
        };
      });
      addToast('บันทึกข้อมูลอุปกรณ์แล้ว', item.name, 'success');
    },
    [addToast]
  );

  const deleteEquipment = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, equipment: prev.equipment.filter((e) => e.id !== id) }));
      addToast('ลบอุปกรณ์แล้ว', 'นำรายการออกจากคลังพัสดุเรียบร้อย', 'info');
    },
    [addToast]
  );

  const requestLoan = useCallback(
    (loan: Omit<EquipmentLoan, 'id' | 'status'>) => {
      const newLoan: EquipmentLoan = {
        ...loan,
        id: 'LN-2569-' + String(db.loans.length + 1).padStart(2, '0'),
        status: 'pending',
      };
      setDb((prev) => ({ ...prev, loans: [newLoan, ...prev.loans] }));
      addToast('ส่งคำขอยืมอุปกรณ์สำเร็จ', `รออนุมัติจากเจ้าหน้าที่ธุรการ (${newLoan.id})`, 'success');
    },
    [db.loans.length, addToast]
  );

  const decideLoan = useCallback(
    (id: string, action: 'borrowed' | 'rejected' | 'returned') => {
      setDb((prev) => {
        const loan = prev.loans.find((l) => l.id === id);
        if (!loan) return prev;
        let equipment = prev.equipment;
        if (action === 'borrowed' && loan.status === 'pending') {
          equipment = equipment.map((e) =>
            e.id === loan.equipment_id ? { ...e, available_qty: Math.max(0, e.available_qty - loan.qty) } : e
          );
        } else if (action === 'returned' && loan.status === 'borrowed') {
          equipment = equipment.map((e) =>
            e.id === loan.equipment_id ? { ...e, available_qty: Math.min(e.total_qty, e.available_qty + loan.qty) } : e
          );
        }
        return {
          ...prev,
          equipment,
          loans: prev.loans.map((l) =>
            l.id === id
              ? {
                  ...l,
                  status: action,
                  actual_return_date: action === 'returned' ? new Date().toISOString().slice(0, 10) : l.actual_return_date,
                  handled_by: currentUser?.name || 'เจ้าหน้าที่',
                }
              : l
          ),
        };
      });
      addToast('อัปเดตสถานะการยืม-คืนแล้ว', `รายการ ${id} -> ${action}`, 'success');
    },
    [currentUser, addToast]
  );

  // --- Behavior ---
  const addBehaviorLog = useCallback(
    (log: Omit<BehaviorLog, 'id'>) => {
      const entry: BehaviorLog = { ...log, id: 'bh-' + Date.now() };
      setDb((prev) => ({ ...prev, behaviorLogs: [entry, ...prev.behaviorLogs] }));
      addToast('บันทึกคะแนนความประพฤติแล้ว', `${log.student_name}: ${log.points_delta > 0 ? '+' : ''}${log.points_delta} คะแนน`, 'success');
    },
    [addToast]
  );

  // --- OSLD ---
  const submitOsldApplication = useCallback(
    (app: Omit<OSLDApplication, 'id' | 'status' | 'submitted_at'>) => {
      setDb((prev) => {
        const existingIdx = prev.osldApps.findIndex((a) => a.student_id === app.student_id);
        const item: OSLDApplication = {
          ...app,
          id: existingIdx >= 0 ? prev.osldApps[existingIdx].id : 'osapp-' + Date.now(),
          status: 'pending',
          submitted_at: new Date().toISOString().slice(0, 10),
        };
        const nextApps =
          existingIdx >= 0
            ? prev.osldApps.map((a, i) => (i === existingIdx ? item : a))
            : [item, ...prev.osldApps];
        return { ...prev, osldApps: nextApps };
      });
      addToast('ส่งใบสมัครใช้งาน OSLD แล้ว', 'รออาจารย์ผู้รับผิดชอบตรวจสอบและอนุมัติ', 'success');
    },
    [addToast]
  );

  const updateOsldApplication = useCallback(
    (id: string, status: OSLDApplication['status'], note: string) => {
      setDb((prev) => ({
        ...prev,
        osldApps: prev.osldApps.map((a) => (a.id === id ? { ...a, status, staff_note: note } : a)),
      }));
      addToast('อัปเดตใบสมัคร OSLD แล้ว', `สถานะ: ${status}`, 'success');
    },
    [addToast]
  );

  const bulkApproveOsldApplications = useCallback(() => {
    let count = 0;
    setDb((prev) => ({
      ...prev,
      osldApps: prev.osldApps.map((a) => {
        if (a.status === 'pending') {
          count += 1;
          return { ...a, status: 'approved', staff_note: 'อนุมัติแบบกลุ่มโดยอาจารย์ผู้ดูแล OSLD' };
        }
        return a;
      }),
    }));
    addToast('อนุมัติแบบกลุ่มสำเร็จ', `อนุมัติคำขอที่รอดำเนินการเรียบร้อย`, 'success');
    return count;
  }, [addToast]);

  const registerOsldBadge = useCallback(
    (badge: Omit<OSLDBadge, 'id' | 'registered_at'>) => {
      const item: OSLDBadge = {
        ...badge,
        id: 'bdg-' + Date.now(),
        registered_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({ ...prev, osldBadges: [item, ...prev.osldBadges] }));
      addToast('ลงทะเบียนอุปกรณ์ OSLD สำเร็จ', `รหัสอุปกรณ์ ${badge.badge_code}`, 'success');
    },
    [addToast]
  );

  const reportOsldIncident = useCallback(
    (inc: Omit<OSLDIncident, 'id' | 'status' | 'reported_at'>) => {
      const item: OSLDIncident = {
        ...inc,
        id: 'inc-' + Date.now(),
        status: 'pending',
        reported_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({ ...prev, osldIncidents: [item, ...prev.osldIncidents] }));
      addToast('ส่งแจ้งเหตุ OSLD สำเร็จ', 'อาจารย์พรชัยจะดำเนินการตรวจสอบและติดต่อกลับ', 'warning');
    },
    [addToast]
  );

  const resolveOsldIncident = useCallback(
    (id: string, note: string) => {
      setDb((prev) => ({
        ...prev,
        osldIncidents: prev.osldIncidents.map((i) =>
          i.id === id ? { ...i, status: 'resolved', resolution_note: note } : i
        ),
      }));
      addToast('ปิดเคสแจ้งเหตุ OSLD แล้ว', note, 'success');
    },
    [addToast]
  );

  const addOsldReading = useCallback(
    (reading: Omit<OSLDReading, 'id' | 'recorded_at'>) => {
      const item: OSLDReading = {
        ...reading,
        id: 'os-' + Date.now(),
        recorded_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({ ...prev, osldReadings: [item, ...prev.osldReadings] }));
      addToast('บันทึกค่ารังสี OSLD สำเร็จ', `${reading.student_name}: ${reading.hp10_usv} µSv`, 'success');
    },
    [addToast]
  );

  const saveOsldBatch = useCallback(
    (readings: Omit<OSLDReading, 'id' | 'recorded_at'>[]) => {
      const today = new Date().toISOString().slice(0, 10);
      const items: OSLDReading[] = readings.map((r, i) => ({
        ...r,
        id: 'os-b-' + Date.now() + '-' + i,
        recorded_at: today,
      }));
      setDb((prev) => ({ ...prev, osldReadings: [...items, ...prev.osldReadings] }));
      addToast('บันทึกค่ารังสีแบบกลุ่มสำเร็จ', `บันทึกข้อมูลจำนวน ${items.length} รายการ`, 'success');
    },
    [addToast]
  );

  // --- Academic ---
  const saveCourse = useCallback(
    (course: Course) => {
      setDb((prev) => {
        const exists = prev.courses.some(
          (c) => c.curriculum_id === course.curriculum_id && c.course_code === course.course_code
        );
        return {
          ...prev,
          courses: exists
            ? prev.courses.map((c) =>
                c.curriculum_id === course.curriculum_id && c.course_code === course.course_code ? course : c
              )
            : [...prev.courses, course],
        };
      });
      addToast('บันทึกข้อมูลรายวิชาแล้ว', `${course.course_code} ${course.course_name_th}`, 'success');
    },
    [addToast]
  );

  const deleteCourse = useCallback(
    (curriculumId: string, courseCode: string) => {
      setDb((prev) => ({
        ...prev,
        courses: prev.courses.filter(
          (c) => !(c.curriculum_id === curriculumId && c.course_code === courseCode)
        ),
      }));
      addToast('ลบรายวิชาแล้ว', courseCode, 'info');
    },
    [addToast]
  );

  const submitTermGrades = useCallback(
    (record: Omit<TermGradeRecord, 'id' | 'status' | 'submitted_at'>) => {
      const item: TermGradeRecord = {
        ...record,
        id: 'tg-' + Date.now(),
        status: 'pending',
        submitted_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({ ...prev, termGrades: [item, ...prev.termGrades] }));
      addToast('ส่งผลการศึกษาภาคเรียนสำเร็จ', `${record.term_title} (GPA ${record.gpa.toFixed(2)}) รอการตรวจยืนยัน`, 'success');
    },
    [addToast]
  );

  const verifyTermGrades = useCallback(
    (id: string, status: 'verified' | 'rejected', reason?: string) => {
      setDb((prev) => ({
        ...prev,
        termGrades: prev.termGrades.map((t) =>
          t.id === id
            ? { ...t, status, verified_by: currentUser?.name || 'อาจารย์', reject_reason: reason }
            : t
        ),
      }));
      addToast('อัปเดตสถานะผลการเรียนแล้ว', status === 'verified' ? 'ตรวจยืนยันเกรดเรียบร้อย' : 'ส่งกลับให้นักศึกษาแก้ไข', status === 'verified' ? 'success' : 'warning');
    },
    [currentUser, addToast]
  );

  // --- TQF ---
  const saveTqfDoc = useCallback(
    (doc: TQFDocument) => {
      setDb((prev) => {
        const exists = prev.tqfDocs.some((d) => d.id === doc.id);
        return {
          ...prev,
          tqfDocs: exists ? prev.tqfDocs.map((d) => (d.id === doc.id ? doc : d)) : [doc, ...prev.tqfDocs],
        };
      });
      addToast('บันทึกเอกสาร มคอ. สำเร็จ', `${doc.tqf_type} วิชา ${doc.course_code}`, 'success');
    },
    [addToast]
  );

  const deleteTqfDoc = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, tqfDocs: prev.tqfDocs.filter((d) => d.id !== id) }));
      addToast('ลบแบบร่าง มคอ. แล้ว', id, 'info');
    },
    [addToast]
  );

  // --- Blueprints ---
  const saveBlueprint = useCallback(
    (bp: ExamBlueprint) => {
      setDb((prev) => {
        const exists = prev.blueprints.some((b) => b.id === bp.id);
        return {
          ...prev,
          blueprints: exists ? prev.blueprints.map((b) => (b.id === bp.id ? bp : b)) : [bp, ...prev.blueprints],
        };
      });
      addToast('บันทึกตารางวิเคราะห์ข้อสอบแล้ว', `${bp.course_code} (${bp.exam_type})`, 'success');
    },
    [addToast]
  );

  const deleteBlueprint = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, blueprints: prev.blueprints.filter((b) => b.id !== id) }));
      addToast('ลบตารางวิเคราะห์ข้อสอบแล้ว', id, 'info');
    },
    [addToast]
  );

  // --- Fixed Cost ---
  const saveBudget = useCallback(
    (b: FixedCostBudget) => {
      setDb((prev) => {
        const exists = prev.budgets.some((x) => x.id === b.id);
        return {
          ...prev,
          budgets: exists ? prev.budgets.map((x) => (x.id === b.id ? b : x)) : [b, ...prev.budgets],
        };
      });
      addToast('บันทึกงบประมาณรายวิชาแล้ว', `${b.course_code} (${b.allocated_amount.toLocaleString()} บาท)`, 'success');
    },
    [addToast]
  );

  const deleteBudget = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, budgets: prev.budgets.filter((b) => b.id !== id) }));
      addToast('ลบงบประมาณแล้ว', id, 'info');
    },
    [addToast]
  );

  const requestExpense = useCallback(
    (ex: Omit<FixedCostExpense, 'id' | 'status'>) => {
      const item: FixedCostExpense = { ...ex, id: 'ex-' + Date.now(), status: 'pending' };
      setDb((prev) => ({ ...prev, expenses: [item, ...prev.expenses] }));
      addToast('ส่งคำขอเบิกจ่ายงบประมาณแล้ว', `${ex.title} (${ex.amount.toLocaleString()} บาท)`, 'success');
    },
    [addToast]
  );

  const decideExpense = useCallback(
    (id: string, status: 'approved' | 'rejected') => {
      setDb((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) => (e.id === id ? { ...e, status } : e)),
      }));
      addToast('พิจารณาคำขอเบิกจ่ายแล้ว', status === 'approved' ? 'อนุมัติการเบิกจ่ายเรียบร้อย' : 'ไม่อนุมัติคำขอ', status === 'approved' ? 'success' : 'warning');
    },
    [addToast]
  );

  // --- Workloads ---
  const saveWorkload = useCallback(
    (w: WorkloadItem) => {
      setDb((prev) => {
        const exists = prev.workloads.some((x) => x.id === w.id);
        return {
          ...prev,
          workloads: exists ? prev.workloads.map((x) => (x.id === w.id ? w : x)) : [w, ...prev.workloads],
        };
      });
      addToast('บันทึกภาระงานเรียบร้อย', w.title, 'success');
    },
    [addToast]
  );

  const deleteWorkload = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, workloads: prev.workloads.filter((w) => w.id !== id) }));
      addToast('ลบรายการภาระงานแล้ว', id, 'info');
    },
    [addToast]
  );

  const toggleWorkloadCompleted = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      workloads: prev.workloads.map((w) =>
        w.id === id ? { ...w, completed_by_student: !w.completed_by_student } : w
      ),
    }));
  }, []);

  // --- Alumni ---
  const saveAlumni = useCallback(
    (a: AlumniRecord) => {
      setDb((prev) => {
        const exists = prev.alumni.some((x) => x.id === a.id);
        return {
          ...prev,
          alumni: exists ? prev.alumni.map((x) => (x.id === a.id ? a : x)) : [a, ...prev.alumni],
        };
      });
      addToast('บันทึกทำเนียบศิษย์เก่าแล้ว', a.name, 'success');
    },
    [addToast]
  );

  // --- NM466 ---
  const submitNm466Survey = useCallback(
    (sub: Omit<NM466Submission, 'id' | 'submitted_at'>) => {
      const item: NM466Submission = {
        ...sub,
        id: 'nm466-' + Date.now(),
        submitted_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({
        ...prev,
        nm466Submissions: [item, ...prev.nm466Submissions.filter((x) => x.student_id !== sub.student_id)],
      }));
      addToast('ส่งแบบสำรวจ NM466 สำเร็จ', 'ขอบคุณสำหรับการร่วมสะท้อนข้อมูลการฝึกงาน', 'success');
    },
    [addToast]
  );

  const submitNmSelfEval = useCallback(
    (sub: Omit<NMSelfEvalSubmission, 'id' | 'submitted_at'>) => {
      const item: NMSelfEvalSubmission = {
        ...sub,
        id: 'nmse-' + Date.now(),
        submitted_at: new Date().toISOString().slice(0, 10),
      };
      setDb((prev) => ({
        ...prev,
        nmSelfEvals: [item, ...prev.nmSelfEvals.filter((x) => x.student_id !== sub.student_id)],
      }));
      addToast('ส่งแบบประเมินตนเองสำเร็จ', 'บันทึกข้อมูลสมรรถนะและการสะท้อนคิดเรียบร้อย', 'success');
    },
    [addToast]
  );

  const saveNmTeacherFeedback = useCallback(
    (id: string, feedback: string) => {
      setDb((prev) => ({
        ...prev,
        nmSelfEvals: prev.nmSelfEvals.map((x) =>
          x.id === id ? { ...x, teacher_feedback: feedback, reviewed_by: currentUser?.name || 'นาย พรชัย แช่มตา' } : x
        ),
      }));
      addToast('บันทึกข้อเสนอแนะอาจารย์แล้ว', 'ส่งการแจ้งเตือนถึงนักศึกษาเรียบร้อย', 'success');
    },
    [currentUser, addToast]
  );

  // --- Admin ---
  const saveUser = useCallback(
    (u: UserAccount) => {
      setDb((prev) => {
        const exists = prev.users.some((x) => x.id === u.id);
        return {
          ...prev,
          users: exists ? prev.users.map((x) => (x.id === u.id ? u : x)) : [u, ...prev.users],
        };
      });
      addToast('บันทึกบัญชีผู้ใช้แล้ว', u.name, 'success');
    },
    [addToast]
  );

  const deleteUser = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== id) }));
      addToast('ลบบัญชีผู้ใช้แล้ว', id, 'info');
    },
    [addToast]
  );

  const saveRolePermissions = useCallback(
    (perms: Record<string, string[]>) => {
      setDb((prev) => ({ ...prev, rolePermissions: perms }));
      addToast('บันทึกสิทธิ์การเข้าถึงแล้ว', 'อัปเดตสิทธิ์เมนูตามบทบาทเรียบร้อย', 'success');
    },
    [addToast]
  );

  const resetRolePermissions = useCallback(() => {
    setDb((prev) => ({ ...prev, rolePermissions: DEFAULT_ROLE_PERMISSIONS }));
    addToast('รีเซ็ตสิทธิ์เริ่มต้นแล้ว', 'คืนค่าสิทธิ์ทุกบทบาทเป็นค่ามาตรฐาน', 'info');
  }, [addToast]);

  const saveSchedule = useCallback(
    (s: ClassSchedule) => {
      setDb((prev) => {
        const exists = prev.schedules.some((x) => x.id === s.id);
        return {
          ...prev,
          schedules: exists ? prev.schedules.map((x) => (x.id === s.id ? s : x)) : [s, ...prev.schedules],
        };
      });
      addToast('บันทึกตารางเรียนแล้ว', `${s.course_code} (${s.day_of_week} ${s.start_time}-${s.end_time})`, 'success');
    },
    [addToast]
  );

  const deleteSchedule = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, schedules: prev.schedules.filter((s) => s.id !== id) }));
      addToast('ลบตารางเรียนแล้ว', id, 'info');
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoDatabase = useCallback(() => {
    const fresh = createInitialDB();
    setDb(fresh);
    addToast('รีเซ็ตฐานข้อมูลจำลองสำเร็จ', 'คืนค่าข้อมูลตัวอย่างทั้งหมดเป็นค่าเริ่มต้น', 'info');
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        activeView,
        viewContext,
        toasts,
        rolePins,
        setActiveView,
        addToast,
        removeToast,
        loginStudent,
        loginStaffByName,
        registerStudent,
        registerGeneralStaff,
        quickLoginRole,
        setRoleCustomPin,
        resetRolePin,
        logout,
        switchSiroratRole,
        updateCurrentUserProfile,
        submitLeave,
        decideLeaveAdvisor,
        decideLeaveHead,
        recordAttendance,
        submitBooking,
        decideBooking,
        checkInBookingGPS,
        saveEquipment,
        deleteEquipment,
        requestLoan,
        decideLoan,
        addBehaviorLog,
        submitOsldApplication,
        updateOsldApplication,
        bulkApproveOsldApplications,
        registerOsldBadge,
        reportOsldIncident,
        resolveOsldIncident,
        addOsldReading,
        saveOsldBatch,
        saveCourse,
        deleteCourse,
        submitTermGrades,
        verifyTermGrades,
        saveTqfDoc,
        deleteTqfDoc,
        saveBlueprint,
        deleteBlueprint,
        saveBudget,
        deleteBudget,
        requestExpense,
        decideExpense,
        saveWorkload,
        deleteWorkload,
        toggleWorkloadCompleted,
        saveAlumni,
        submitNm466Survey,
        submitNmSelfEval,
        saveNmTeacherFeedback,
        saveUser,
        deleteUser,
        saveRolePermissions,
        resetRolePermissions,
        saveSchedule,
        deleteSchedule,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoDatabase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
