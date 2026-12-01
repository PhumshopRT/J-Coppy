import React, { useMemo, useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../store/useAppStore';
import { RoleKey, ViewKey } from '../types/rtpisc';
import { ProfileModal } from './ProfileModal';

interface MenuItemDef {
  view: ViewKey;
  permKey: string;
  label: string;
  icon: string;
  subCtx?: Record<string, string>;
}

const ALL_SIDEBAR_MENUS: MenuItemDef[] = [
  { view: 'dash_student', permKey: 'dash_student', label: 'แดชบอร์ดหลัก', icon: 'fa-house' },
  { view: 'dash_teacher', permKey: 'dash_teacher', label: 'แดชบอร์ดผู้พิจารณา', icon: 'fa-house' },
  { view: 'dash_program_director', permKey: 'dash_program_director', label: 'แดชบอร์ด ปธ.หลักสูตร', icon: 'fa-chart-pie' },
  { view: 'dash_head_of_dept', permKey: 'dash_head_of_dept', label: 'แดชบอร์ดหัวหน้าสาขา', icon: 'fa-house' },
  { view: 'dash_officer', permKey: 'dash_officer', label: 'แดชบอร์ดธุรการสาขา', icon: 'fa-briefcase' },
  { view: 'dash_alumni', permKey: 'dash_alumni', label: 'แดชบอร์ดศิษย์เก่า', icon: 'fa-house' },
  { view: 'dash_admin', permKey: 'dash_admin', label: 'แดชบอร์ดผู้ดูแลระบบ', icon: 'fa-house' },
  { view: 'dash_general_staff', permKey: 'dash_general_staff', label: 'แดชบอร์ดศึกษาทั่วไป', icon: 'fa-house' },
  { view: 'academic_view', permKey: 'academic_view', label: 'ผลการเรียนและแผนศึกษา', icon: 'fa-graduation-cap' },
  { view: 'workload_view', permKey: 'workload_view', label: 'ภาระงานและการส่งงาน', icon: 'fa-list-check' },
  { view: 'student_schedule_view', permKey: 'student_schedule_view', label: 'ตารางเรียนของฉัน', icon: 'fa-calendar-week' },
  { view: 'leave_form', permKey: 'leave_form', label: 'ลากิจ/ลาป่วย ออนไลน์', icon: 'fa-file-signature' },
  { view: 'attendance_view', permKey: 'attendance_view', label: 'เช็คชื่อเข้าเรียน GPS', icon: 'fa-location-dot' },
  { view: 'booking_view', permKey: 'booking_view', label: 'จองห้องปฏิบัติการ', icon: 'fa-calendar-check' },
  { view: 'equipment_view', permKey: 'equipment_view', label: 'ยืม-คืนอุปกรณ์', icon: 'fa-microscope' },
  { view: 'behavior_view', permKey: 'behavior_view', label: 'คะแนนความประพฤติ', icon: 'fa-clipboard-user' },
  { view: 'osld_view', permKey: 'osld_view', label: 'ปริมาณรังสีสะสม OSLD', icon: 'fa-radiation' },
  { view: 'tqf_student_view', permKey: 'tqf_student_view', label: 'ประมวลรายวิชา (Syllabus)', icon: 'fa-book-open' },
  { view: 'nm466_survey_view', permKey: 'nm466_survey_view', label: 'แบบสำรวจฝึกงานนิวเคลียร์ (466)', icon: 'fa-atom' },
  { view: 'nm_self_eval_view', permKey: 'nm_self_eval_view', label: 'ประเมินตนเองฝึกงานนิวเคลียร์', icon: 'fa-brain' },
  { view: 'my_courses_view', permKey: 'my_courses_view', label: 'รายวิชาที่รับผิดชอบ', icon: 'fa-book-bookmark' },
  { view: 'academic_mgmt_view', permKey: 'academic_mgmt_view', label: 'ติดตามผลการเรียน/หลักสูตร', icon: 'fa-chart-line' },
  { view: 'standards_hub_view', permKey: 'standards_hub_view', label: 'มาตรฐานรายวิชา (มคอ.3–6)', icon: 'fa-award' },
  { view: 'tqf_view', permKey: 'tqf_view', label: 'จัดทำ มคอ.3 / มคอ.4 / มคอ.5', icon: 'fa-book-open-reader' },
  { view: 'tqf_director_view', permKey: 'tqf_director_view', label: 'อนุมัติ มคอ. (ปธ.หลักสูตร)', icon: 'fa-stamp' },
  { view: 'tqf_overview_view', permKey: 'tqf_overview_view', label: 'ภาพรวม มคอ. ทั้งสาขา', icon: 'fa-clipboard-list' },
  { view: 'blueprint_view', permKey: 'blueprint_view', label: 'ตารางวิเคราะห์ข้อสอบ', icon: 'fa-table-cells' },
  { view: 'behavior_mgmt_view', permKey: 'behavior_mgmt_view', label: 'จัดการคะแนนประพฤติ', icon: 'fa-user-shield' },
  { view: 'osld_mgmt_view', permKey: 'osld_mgmt_view', label: 'จัดการปริมาณรังสี OSLD', icon: 'fa-user-nurse' },
  { view: 'leave_history_view', permKey: 'leave_history_view', label: 'ประวัติการลาของนักศึกษา', icon: 'fa-clock-rotate-left' },
  { view: 'fixed_cost_view', permKey: 'fixed_cost_view', label: 'งบประมาณ Fixed Cost', icon: 'fa-file-invoice-dollar' },
  { view: 'nm466_analytics_view', permKey: 'nm466_analytics_view', label: 'วิเคราะห์ผลฝึกงาน NM466', icon: 'fa-chart-column' },
  { view: 'alumni_directory_view', permKey: 'alumni_directory_view', label: 'ทำเนียบศิษย์เก่า', icon: 'fa-user-graduate' },
];

const ROLE_DISPLAY: Record<RoleKey, string> = {
  student: 'นักศึกษา',
  teacher: 'อาจารย์ประจำชั้น',
  program_director: 'ประธานหลักสูตร',
  head_of_dept: 'หัวหน้าสาขาวิชา',
  officer: 'ธุรการสาขาวิชา',
  alumni: 'ศิษย์เก่า',
  admin: 'ผู้ดูแลระบบ',
  teacher_ge: 'อาจารย์ (ศึกษาทั่วไป)',
  officer_ge: 'ธุรการ (ศึกษาทั่วไป)',
  staff_ge: 'บุคลากรทั่วไป',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    db,
    currentUser,
    activeView,
    setActiveView,
    logout,
    switchSiroratRole,
    toasts,
    removeToast,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const visibleMenus = useMemo(() => {
    if (!currentUser) return [];
    const role = currentUser.role;
    const allowed = db.rolePermissions[role] || [];
    const dashView = getDefaultDashboardForRole(role);
    return ALL_SIDEBAR_MENUS.filter((m) => {
      if (m.view === dashView) return true;
      if (m.view.startsWith('dash_')) {
        if (currentUser._isSirorat && (m.view === 'dash_teacher' || m.view === 'dash_program_director')) return true;
        return false;
      }
      if (role === 'student' && (m.view === 'nm466_survey_view' || m.view === 'nm_self_eval_view')) {
        return currentUser.year === '4' || String(currentUser.student_id || '').startsWith('66');
      }
      return allowed.includes(m.permKey);
    });
  }, [currentUser, db.rolePermissions]);

  const roleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return db.notifications.filter(
      (n) => n.target_roles.includes(currentUser.role) || currentUser.role === 'admin'
    );
  }, [db.notifications, currentUser]);

  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const filteredNotifs = useMemo(
    () => (notifFilter === 'unread' ? roleNotifications.filter((n) => !n.read) : roleNotifications),
    [roleNotifications, notifFilter]
  );

  if (!currentUser) return null;

  const dashView = getDefaultDashboardForRole(currentUser.role);
  const initials = (currentUser.name || currentUser.username).slice(0, 2);

  return (
    <div className="portal-app-wrapper">
      {/* Sidebar Overlay for Mobile */}
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Left Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'active-mobile' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand-icon">
            <i className="fa-solid fa-radiation" />
          </div>
          <div className="sidebar-brand-text">
            <div style={{ fontSize: '0.95rem', lineHeight: 1.1 }}>RTPISC SYSTEM</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>สาขาวิชารังสีเทคนิค</div>
          </div>
        </div>

        <nav className="sidebar-menu" aria-label="เมนูหลักระบบ">
          {visibleMenus.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                className={`menu-item ${isActive ? 'active' : ''}`}
                title={item.label}
                onClick={() => {
                  setActiveView(item.view, item.subCtx || null);
                  setMobileMenuOpen(false);
                }}
              >
                <i className={`fa-solid ${item.icon}`} />
                <span className="menu-label">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            className="menu-item"
            title="แก้ไขข้อมูลส่วนตัว"
            onClick={() => {
              setShowProfileModal(true);
              setMobileMenuOpen(false);
            }}
          >
            <i className="fa-solid fa-user-gear" />
            <span className="menu-label">แก้ไขข้อมูลส่วนตัว</span>
          </button>

          <button
            type="button"
            className="menu-item menu-item-logout"
            title="ออกจากระบบ"
            onClick={() => setShowLogoutConfirm(true)}
          >
            <i className="fa-solid fa-right-from-bracket" />
            <span className="menu-label">ออกจากระบบ</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'}
          >
            <i className={`fa-solid ${collapsed ? 'fa-angles-right' : 'fa-angles-left'}`} />
            {!collapsed && <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>ย่อแถบเมนู</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="portal-main-wrapper">
        {/* Top Sticky Navbar */}
        <header className="navbar">
          <div className="nav-brand">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="เปิดเมนู"
              onClick={() => setMobileMenuOpen(true)}
            >
              <i className="fa-solid fa-bars" />
            </button>
            <button
              type="button"
              onClick={() => setActiveView(dashView)}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a' }}>
                RTPISC Portal
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}>
                วิทยาลัยเทคโนโลยีทางการแพทย์ และสาธารณสุข กาญจนาภิเษก
              </div>
            </button>
          </div>

          <div className="nav-user">
            {currentUser._isSirorat && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={switchSiroratRole}
                title="สลับบทบาท อาจารย์ประจำชั้นปี 2 ↔ ประธานหลักสูตร"
                style={{ borderColor: '#c7d2fe', background: '#eef2ff', color: '#4338ca' }}
              >
                <i className="fa-solid fa-repeat" />
                <span>สลับบทบาท ({currentUser.role === 'program_director' ? 'ปธ.หลักสูตร' : 'อ.ประจำชั้น'})</span>
              </button>
            )}

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="nav-bell-btn"
                aria-label="การแจ้งเตือน"
                onClick={() => setNotifOpen((v) => !v)}
              >
                <i className="fa-regular fa-bell" />
                {unreadCount > 0 && <span className="nav-notif-badge">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="nav-notif-dropdown">
                  <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <strong style={{ fontSize: '0.86rem' }}>การแจ้งเตือน ({unreadCount} ใหม่)</strong>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                        onClick={() => setNotifFilter((f) => (f === 'all' ? 'unread' : 'all'))}
                      >
                        {notifFilter === 'all' ? 'เฉพาะยังไม่อ่าน' : 'ทั้งหมด'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                        onClick={markAllNotificationsRead}
                      >
                        อ่านทั้งหมด
                      </button>
                    </div>
                  </div>
                  <div style={{ maxHeight: 320, overflowY: 'auto', padding: 6 }}>
                    {filteredNotifs.length === 0 ? (
                      <div style={{ padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
                        ไม่มีการแจ้งเตือนในหมวดนี้
                      </div>
                    ) : (
                      filteredNotifs.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.target_view) setActiveView(n.target_view);
                            setNotifOpen(false);
                          }}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 10,
                            cursor: 'pointer',
                            background: n.read ? '#ffffff' : '#f0f9ff',
                            borderLeft: n.read ? '3px solid transparent' : '3px solid #0284c7',
                            marginBottom: 4,
                          }}
                        >
                          <div style={{ fontSize: '0.81rem', fontWeight: 700, color: '#0f172a' }}>{n.title}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{n.message}</div>
                          <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: 4 }}>{n.created_at}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Pill */}
            <button type="button" className="user-pill-btn" onClick={() => setShowProfileModal(true)}>
              <span className="user-avatar-circle">{initials}</span>
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentUser.name}
                </span>
                <span className="user-badge">{ROLE_DISPLAY[currentUser.role]}</span>
              </span>
            </button>

            <button type="button" className="nav-logout-btn" onClick={() => setShowLogoutConfirm(true)}>
              <i className="fa-solid fa-right-from-bracket" />
              <span>ออก</span>
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="rt-mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`mobile-nav-btn ${activeView === dashView ? 'active' : ''}`}
          onClick={() => setActiveView(dashView)}
        >
          <i className="fa-solid fa-house" />
          <span>หน้าหลัก</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeView === 'academic_view' || activeView === 'academic_mgmt_view' ? 'active' : ''}`}
          onClick={() => setActiveView(currentUser.role === 'student' ? 'academic_view' : 'academic_mgmt_view')}
        >
          <i className="fa-solid fa-graduation-cap" />
          <span>วิชาการ</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeView === 'osld_view' || activeView === 'osld_mgmt_view' ? 'active' : ''}`}
          onClick={() => setActiveView(currentUser.role === 'student' ? 'osld_view' : 'osld_mgmt_view')}
        >
          <i className="fa-solid fa-radiation" />
          <span>OSLD</span>
        </button>
        <button
          type="button"
          className="mobile-nav-btn"
          onClick={() => setMobileMenuOpen(true)}
        >
          <i className="fa-solid fa-bars" />
          <span>เมนูทั้งหมด</span>
        </button>
      </nav>

      {/* Toast Container */}
      <div id="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background:
                  t.type === 'success'
                    ? '#16a34a'
                    : t.type === 'error'
                    ? '#dc2626'
                    : t.type === 'warning'
                    ? '#d97706'
                    : '#0284c7',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <i
                className={`fa-solid ${
                  t.type === 'success'
                    ? 'fa-check'
                    : t.type === 'error'
                    ? 'fa-xmark'
                    : t.type === 'warning'
                    ? 'fa-triangle-exclamation'
                    : 'fa-circle-info'
                }`}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{t.title}</div>
              <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{t.message}</div>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        ))}
      </div>

      {/* Profile Modal */}
      {showProfileModal && <ProfileModal onClose={() => setShowProfileModal(false)} />}

      {/* Logout Confirm Modal */}
      {showLogoutConfirm && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowLogoutConfirm(false)}>
          <div className="modal-card" style={{ maxWidth: 380, textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fef2f2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '1.4rem' }}>
              <i className="fa-solid fa-right-from-bracket" />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 800 }}>ยืนยันการออกจากระบบ</h3>
            <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: '#64748b' }}>
              คุณต้องการออกจากระบบ RTPISC ใช่หรือไม่?
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="modal-cancel-btn" style={{ flex: 1 }} onClick={() => setShowLogoutConfirm(false)}>
                อยู่ต่อ
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ flex: 1 }}
                onClick={() => {
                  setShowLogoutConfirm(false);
                  logout();
                }}
              >
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
