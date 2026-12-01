import React, { useMemo, useState } from 'react';
import { DEFAULT_ROLE_PERMISSIONS } from '../../data/seedData';
import { useAppStore } from '../../store/useAppStore';
import { ClassSchedule, EquipmentItem, LeaveRequest, RoleKey, UserAccount } from '../../types/rtpisc';

const ROLE_META_LIST: { key: RoleKey; label: string }[] = [
  { key: 'student', label: 'นักศึกษา' },
  { key: 'teacher', label: 'อาจารย์ประจำชั้น' },
  { key: 'program_director', label: 'ประธานหลักสูตร' },
  { key: 'head_of_dept', label: 'หัวหน้าสาขา' },
  { key: 'officer', label: 'ธุรการสาขา' },
  { key: 'alumni', label: 'ศิษย์เก่า' },
  { key: 'admin', label: 'ผู้ดูแลระบบ' },
];

const PERM_KEYS: { key: string; label: string }[] = [
  { key: 'academic_view', label: 'ผลการเรียน/แผนศึกษา (นศ.)' },
  { key: 'workload_view', label: 'ภาระงานมอบหมาย' },
  { key: 'student_schedule_view', label: 'ตารางเรียน (นศ.)' },
  { key: 'leave_form', label: 'ยื่นใบลาออนไลน์' },
  { key: 'attendance_view', label: 'เช็คชื่อ GPS' },
  { key: 'booking_view', label: 'จองห้องปฏิบัติการ' },
  { key: 'equipment_view', label: 'ยืม-คืนอุปกรณ์' },
  { key: 'behavior_view', label: 'ดูคะแนนประพฤติ (นศ.)' },
  { key: 'osld_view', label: 'ดูปริมาณรังสี OSLD (นศ.)' },
  { key: 'tqf_student_view', label: 'ดู Syllabus (นศ.)' },
  { key: 'my_courses_view', label: 'รายวิชาที่รับผิดชอบ' },
  { key: 'academic_mgmt_view', label: 'จัดการผลการเรียน/หลักสูตร' },
  { key: 'standards_hub_view', label: 'มาตรฐานรายวิชา มคอ.3-6' },
  { key: 'tqf_view', label: 'จัดทำ มคอ.3 / 4 / 5' },
  { key: 'tqf_director_view', label: 'อนุมัติ มคอ. (ปธ.หลักสูตร)' },
  { key: 'tqf_overview_view', label: 'ภาพรวม มคอ. ทั้งสาขา' },
  { key: 'blueprint_view', label: 'ตารางวิเคราะห์ข้อสอบ' },
  { key: 'behavior_mgmt_view', label: 'จัดการคะแนนประพฤติ' },
  { key: 'osld_mgmt_view', label: 'จัดการ OSLD' },
  { key: 'leave_history_view', label: 'ประวัติการลาทั้งหมด' },
  { key: 'fixed_cost_view', label: 'งบประมาณ Fixed Cost' },
  { key: 'nm466_analytics_view', label: 'วิเคราะห์ฝึกงาน NM466' },
  { key: 'alumni_directory_view', label: 'ทำเนียบศิษย์เก่า' },
];

/* =========================================================================
   SHARED MODALS FOR DASHBOARDS
   ========================================================================= */
const LeaveDecisionModal: React.FC<{
  leave: LeaveRequest;
  stage: 'advisor' | 'head';
  onClose: () => void;
}> = ({ leave, stage, onClose }) => {
  const { decideLeaveAdvisor, decideLeaveHead } = useAppStore();
  const [comment, setComment] = useState('');

  const handleDecide = (decision: 'approved' | 'rejected') => {
    if (stage === 'advisor') decideLeaveAdvisor(leave.id, decision, comment);
    else decideLeaveHead(leave.id, decision, comment);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">
              พิจารณาคำร้องขอลา ({stage === 'advisor' ? 'อาจารย์ประจำชั้น' : 'หัวหน้าสาขาวิชา'})
            </h3>
            <p className="modal-subtitle">{leave.id} · {leave.student_name}</p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, fontSize: '0.85rem', marginBottom: 14 }}>
          <div><strong>ประเภท:</strong> {leave.leave_type} ({leave.days} วัน: {leave.start_date} ถึง {leave.end_date})</div>
          <div style={{ marginTop: 4 }}><strong>เหตุผล:</strong> {leave.reason}</div>
          <div style={{ marginTop: 4 }}>
            <strong>รายวิชาที่เกี่ยวข้อง:</strong> {leave.subjects.map((s) => `${s.course_code} ${s.course_name}`).join(', ') || '-'}
          </div>
          {leave.advisor_comment && (
            <div style={{ marginTop: 6, color: '#0369a1' }}><strong>ความเห็นอาจารย์ประจำชั้น:</strong> {leave.advisor_comment}</div>
          )}
        </div>

        <div className="portal-form-group">
          <label>ความเห็น / หมายเหตุเพิ่มเติม</label>
          <textarea
            className="form-control"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="ระบุความเห็นประกอบการพิจารณา..."
          />
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>ยกเลิก</button>
          <button type="button" className="btn btn-danger" onClick={() => handleDecide('rejected')}>
            <i className="fa-solid fa-xmark" /> ไม่อนุมัติ
          </button>
          <button type="button" className="btn btn-success" onClick={() => handleDecide('approved')}>
            <i className="fa-solid fa-check" /> อนุมัติคำร้อง
          </button>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   1. STUDENT DASHBOARD
   ========================================================================= */
export const StudentDashboard: React.FC = () => {
  const { db, currentUser, setActiveView, checkInBookingGPS } = useAppStore();
  const [previewLeave, setPreviewLeave] = useState<LeaveRequest | null>(null);

  if (!currentUser) return null;

  const isYear4 = currentUser.year === '4' || String(currentUser.student_id || '').startsWith('66');
  const myLeaves = db.leaves.filter((l) => l.student_username === currentUser.username || l.student_id === currentUser.student_id);
  const myBookings = db.bookings.filter((b) => b.student_username === currentUser.username || b.student_id === currentUser.student_id);
  const myOsld = db.osldReadings
    .filter((o) => o.student_username === currentUser.username || o.student_id === currentUser.student_id)
    .reduce((sum, r) => sum + r.hp10_usv, 0);
  const myBehaviorDelta = db.behaviorLogs
    .filter((b) => b.student_username === currentUser.username || b.student_id === currentUser.student_id)
    .reduce((sum, b) => sum + b.points_delta, 0);
  const behaviorScore = Math.max(0, Math.min(120, 100 + myBehaviorDelta));
  const unreadNotifs = db.notifications.filter((n) => !n.read && n.target_roles.includes('student')).length;

  const myYearCourses = db.courses.filter((c) => c.recommended_year === (currentUser.year || '4')).slice(0, 4);

  return (
    <div className="rt-dash-wrap rt-role-student">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-user-graduate" /></div>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="rt-hero-pill">นักศึกษาชั้นปีที่ {currentUser.year || '4'}</span>
              <span className="rt-hero-pill" style={{ background: '#f1f5f9', color: '#475569' }}>
                รหัส {currentUser.student_id || currentUser.username}
              </span>
            </div>
            <h2 className="rt-hero-title">ระบบบริการนักศึกษารังสีเทคนิค</h2>
            <p className="rt-hero-sub">
              {currentUser.name} · {currentUser.scholarship_hospital || 'วิทยาลัยเทคโนโลยีทางการแพทย์ฯ กาญจนาภิเษก'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => setActiveView('leave_form')}>
            <i className="fa-solid fa-file-signature" /> ยื่นใบลาออนไลน์
          </button>
          <button type="button" className="btn btn-outline" onClick={() => setActiveView('attendance_view')}>
            <i className="fa-solid fa-location-dot" /> เช็คชื่อ GPS
          </button>
        </div>
      </div>

      {isYear4 && (
        <div
          className="glass-card"
          style={{
            background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
            borderColor: '#5eead4',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <span className="badge-pill badge-ok" style={{ marginBottom: 4 }}>ชั้นปีที่ 4 · วิชา 43208 466</span>
            <h3 style={{ margin: '2px 0', fontSize: '1.05rem', color: '#134e4a' }}>
              การประเมินและแบบสำรวจฝึกงานเวชศาสตร์นิวเคลียร์ (NM466)
            </h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#115e59' }}>
              ร่วมสะท้อนการใช้งานเครื่องมือจริง ณ โรงพยาบาลแหล่งฝึก และประเมินสมรรถนะตนเอง
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" style={{ background: '#0f766e', color: '#fff' }} onClick={() => setActiveView('nm466_survey_view')}>
              <i className="fa-solid fa-atom" /> แบบสำรวจ NM466
            </button>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('nm_self_eval_view')}>
              <i className="fa-solid fa-brain" /> ประเมินตนเอง
            </button>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="rt-kpi-grid">
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('osld_view')}>
          <div className="kpi-label"><i className="fa-solid fa-radiation" style={{ color: '#0284c7' }} /> ปริมาณรังสีสะสม OSLD (ปี 2569)</div>
          <div className="kpi-value" style={{ color: '#0284c7' }}>{myOsld} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>µSv</span></div>
          <div style={{ fontSize: '0.74rem', color: '#64748b' }}>เกณฑ์จำกัดนักศึกษา 1,000 µSv/ปี</div>
        </div>

        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('behavior_view')}>
          <div className="kpi-label"><i className="fa-solid fa-clipboard-user" style={{ color: '#16a34a' }} /> คะแนนความประพฤติสะสม</div>
          <div className="kpi-value" style={{ color: behaviorScore >= 90 ? '#16a34a' : '#d97706' }}>{behaviorScore} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>คะแนน</span></div>
          <div style={{ fontSize: '0.74rem', color: '#16a34a' }}>{behaviorScore >= 90 ? 'สถานะ: ดีเยี่ยม' : 'สถานะ: ปกติ'}</div>
        </div>

        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('leave_form')}>
          <div className="kpi-label"><i className="fa-solid fa-calendar-xmark" style={{ color: '#d97706' }} /> ประวัติการลาปีนี้</div>
          <div className="kpi-value">{myLeaves.length} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>ครั้ง</span></div>
          <div style={{ fontSize: '0.74rem', color: '#64748b' }}>ไม่มีรายวิชาเสี่ยงขาดสิทธิ์สอบ</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label"><i className="fa-solid fa-bell" style={{ color: '#6366f1' }} /> การแจ้งเตือนใหม่</div>
          <div className="kpi-value" style={{ color: '#4f46e5' }}>{unreadNotifs} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>รายการ</span></div>
          <div style={{ fontSize: '0.74rem', color: '#64748b' }}>อัปเดตล่าสุดจากสาขาวิชา</div>
        </div>
      </div>

      {/* Quick Services */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1.02rem' }}>บริการหลักนักศึกษา</h3>
        <div className="rt-grid-4">
          {[
            { view: 'academic_view' as const, icon: 'fa-graduation-cap', color: '#0284c7', title: 'ผลการเรียน & แผนศึกษา', desc: 'ดู GPAX, เกียรตินิยม, ผังหลักสูตร' },
            { view: 'student_schedule_view' as const, icon: 'fa-calendar-week', color: '#0d9488', title: 'ตารางเรียนของฉัน', desc: 'ตารางสอนและห้องเรียนรายสัปดาห์' },
            { view: 'booking_view' as const, icon: 'fa-calendar-check', color: '#7c3aed', title: 'จองห้องปฏิบัติการ', desc: 'จองห้องแล็บ X-Ray / คอมพิวเตอร์' },
            { view: 'equipment_view' as const, icon: 'fa-microscope', color: '#d97706', title: 'ยืม-คืนอุปกรณ์', desc: 'Survey Meter, Lead Apron, Phantom' },
            { view: 'workload_view' as const, icon: 'fa-list-check', color: '#2563eb', title: 'ภาระงานมอบหมาย', desc: 'ติดตามงานที่ได้รับและกำหนดส่ง' },
            { view: 'tqf_student_view' as const, icon: 'fa-book-open', color: '#059669', title: 'ประมวลรายวิชา (Syllabus)', desc: 'มคอ.3 ฉบับอนุมัติประจำรายวิชา' },
            { view: 'osld_view' as const, icon: 'fa-radiation', color: '#0284c7', title: 'ปริมาณรังสีสะสม OSLD', desc: 'ประวัติรายรอบเดือน & สมัคร/แจ้งหาย' },
            { view: 'alumni_directory_view' as const, icon: 'fa-user-graduate', color: '#6366f1', title: 'ทำเนียบศิษย์เก่า', desc: 'เครือข่ายบัณฑิตรังสีเทคนิค' },
          ].map((svc) => (
            <button
              key={svc.view}
              type="button"
              className="glass-card glass-card-hover"
              style={{ textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}
              onClick={() => setActiveView(svc.view)}
            >
              <div style={{ fontSize: '1.3rem', color: svc.color, marginBottom: 8 }}><i className={`fa-solid ${svc.icon}`} /></div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>{svc.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{svc.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Leave Quota Tracking */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>สิทธิวันลาคงเหลือรายวิชา (เกณฑ์ 80% เวลาเรียน)</h3>
        <div className="rt-grid-2">
          {myYearCourses.map((c) => {
            const usedDays = myLeaves
              .filter((l) => l.subjects.some((s) => s.course_code === c.course_code))
              .reduce((sum, l) => sum + l.days, 0);
            const maxDays = 6;
            const pct = Math.min(100, Math.round((usedDays / maxDays) * 100));
            return (
              <div key={c.course_code} className="glass-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700 }}>
                  <span>{c.course_code} {c.course_name_th}</span>
                  <span style={{ color: '#0284c7' }}>ใช้ไป {usedDays}/{maxDays} วัน</span>
                </div>
                <div style={{ height: 7, background: '#f1f5f9', borderRadius: 999, marginTop: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: pct > 70 ? '#dc2626' : '#0284c7' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tables */}
      <div className="rt-grid-2">
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>ประวัติการขออนุญาตลากิจ / ลาป่วย</h3>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('leave_form')}>+ ยื่นใบลา</button>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead>
                <tr><th>รหัส</th><th>ประเภท</th><th>วันที่</th><th>สถานะ</th><th>พรีวิว</th></tr>
              </thead>
              <tbody>
                {myLeaves.map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.id}</strong></td>
                    <td>{l.leave_type} ({l.days} วัน)</td>
                    <td>{l.start_date}</td>
                    <td>
                      <span className={`badge-pill ${l.head_status === 'approved' ? 'badge-ok' : l.advisor_status === 'rejected' || l.head_status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>
                        {l.head_status === 'approved' ? 'อนุมัติแล้ว' : l.advisor_status === 'approved' ? 'รอ หน.สาขา' : 'รอ อ.ประจำชั้น'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setPreviewLeave(l)}>
                        <i className="fa-solid fa-print" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>ประวัติการจองและเช็คอินห้องปฏิบัติการ</h3>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('booking_view')}>+ จองห้อง</button>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead>
                <tr><th>ห้อง / เครื่อง</th><th>วันเวลา</th><th>สถานะ</th><th>GPS</th></tr>
              </thead>
              <tbody>
                {myBookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.room_name}</strong>
                      {b.computer_number && <div style={{ fontSize: '0.73rem', color: '#0284c7' }}>PC-{b.computer_number}</div>}
                    </td>
                    <td>{b.date}<div style={{ fontSize: '0.73rem', color: '#64748b' }}>{b.slot}</div></td>
                    <td>
                      <span className={`badge-pill ${b.status === 'approved' ? 'badge-ok' : b.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>
                        {b.status === 'approved' ? 'อนุมัติ' : b.status === 'rejected' ? 'ไม่อนุมัติ' : 'รออนุมัติ'}
                      </span>
                    </td>
                    <td>
                      {b.status === 'approved' && !b.checked_in_gps ? (
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => checkInBookingGPS(b.id)}>เช็คอิน</button>
                      ) : b.checked_in_gps ? (
                        <span className="badge-pill badge-ok">เช็คอินแล้ว</span>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Leave A4 Preview Modal */}
      {previewLeave && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setPreviewLeave(null)}>
          <div className="modal-card" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <h3 className="modal-title">ใบคำร้องขออนุญาตลา ({previewLeave.id})</h3>
              <button type="button" className="modal-close-btn" onClick={() => setPreviewLeave(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 20, background: '#fff', fontSize: '0.88rem', lineHeight: 1.7 }}>
              <div style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', marginBottom: 12 }}>
                แบบฟอร์มคำร้องขออนุญาต{previewLeave.leave_type} — สาขาวิชารังสีเทคนิค
              </div>
              <div><strong>ชื่อ-นามสกุล:</strong> {previewLeave.student_name} (รหัส {previewLeave.student_id})</div>
              <div><strong>ชั้นปีที่:</strong> {previewLeave.year} · <strong>อาจารย์ประจำชั้น:</strong> {previewLeave.advisor_name}</div>
              <div><strong>วันที่ลา:</strong> {previewLeave.start_date} ถึง {previewLeave.end_date} (รวม {previewLeave.days} วัน)</div>
              <div><strong>เหตุผลการลา:</strong> {previewLeave.reason}</div>
              <div><strong>รายวิชาที่ตรงกับช่วงลา:</strong> {previewLeave.subjects.map((s) => `${s.course_code} ${s.course_name}`).join(', ')}</div>
              <hr style={{ margin: '12px 0', borderColor: '#e2e8f0' }} />
              <div><strong>สถานะอาจารย์ประจำชั้น:</strong> {previewLeave.advisor_status} {previewLeave.advisor_comment ? `(${previewLeave.advisor_comment})` : ''}</div>
              <div><strong>สถานะหัวหน้าสาขาวิชา:</strong> {previewLeave.head_status} {previewLeave.head_comment ? `(${previewLeave.head_comment})` : ''}</div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setPreviewLeave(null)}>ปิด</button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                <i className="fa-solid fa-print" /> พิมพ์เอกสาร (A4)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. TEACHER / ADVISOR DASHBOARD
   ========================================================================= */
export const TeacherDashboard: React.FC = () => {
  const { db, currentUser, setActiveView, decideBooking } = useAppStore();
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);

  if (!currentUser) return null;

  const isPornchai =
    currentUser.username === 'teacher2' || currentUser.name.includes('พรชัย');

  const pendingLeaves = db.leaves.filter((l) => l.advisor_status === 'pending');
  const pendingOffHoursBookings = db.bookings.filter((b) => b.is_off_hours && b.status === 'pending');
  const pendingTqfCount = db.tqfDocs.filter((d) => d.status === 'peer_review' || d.status === 'draft').length;

  return (
    <div className="rt-dash-wrap rt-role-teacher">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-chalkboard-user" /></div>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="rt-hero-pill">อาจารย์ประจำชั้นและผู้สอน</span>
              {currentUser.year && <span className="rt-hero-pill" style={{ background: '#f1f5f9', color: '#475569' }}>ดูแลชั้นปีที่ {currentUser.year}</span>}
            </div>
            <h2 className="rt-hero-title">ระบบอาจารย์ประจำชั้นและผู้สอน</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => setActiveView('my_courses_view')}>
            <i className="fa-solid fa-book-bookmark" /> รายวิชาที่รับผิดชอบ
          </button>
          <button type="button" className="btn btn-outline" onClick={() => setActiveView('tqf_view')}>
            <i className="fa-solid fa-book-open-reader" /> จัดทำ มคอ.3-5
          </button>
        </div>
      </div>

      {isPornchai && (
        <div className="glass-card" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #ecfeff 100%)', borderColor: '#67e8f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="badge-pill badge-info" style={{ marginBottom: 4 }}>ผู้รับผิดชอบ OSLD & วิชาฝึกงาน NM466</span>
              <h3 style={{ margin: '2px 0', fontSize: '1.02rem' }}>ศูนย์ควบคุมปริมาณรังสี OSLD และวิเคราะห์ผลฝึกงาน 15 โรงพยาบาล (NM466)</h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569' }}>จัดการค่ารังสีรายเดือน สแกน PDF ด้วย AI และตรวจประเมินตนเองของนักศึกษาปี 4</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setActiveView('osld_mgmt_view')}>จัดการ OSLD</button>
              <button type="button" className="btn btn-sm" style={{ background: '#0d9488', color: '#fff' }} onClick={() => setActiveView('nm466_analytics_view')}>วิเคราะห์ NM466</button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('nm_self_eval_view')}>ตรวจประเมินตนเอง</button>
            </div>
          </div>
        </div>
      )}

      <div className="rt-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">คำร้องขอลาที่รอพิจารณา</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{pendingLeaves.length}</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('tqf_view')}>
          <div className="kpi-label">เอกสาร มคอ. รอดำเนินการ/วิพากษ์</div>
          <div className="kpi-value" style={{ color: '#0284c7' }}>{pendingTqfCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">จองห้องนอกเวลารออนุมัติ</div>
          <div className="kpi-value" style={{ color: '#7c3aed' }}>{pendingOffHoursBookings.length}</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('academic_mgmt_view')}>
          <div className="kpi-label">เกรดนักศึกษารอตรวจยืนยัน</div>
          <div className="kpi-value" style={{ color: '#059669' }}>{db.termGrades.filter((g) => g.status === 'pending').length}</div>
        </div>
      </div>

      {/* Quick Teacher Cards */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>เมนูด่วนสำหรับอาจารย์</h3>
        <div className="rt-grid-4">
          {[
            { view: 'my_courses_view' as const, icon: 'fa-book-bookmark', label: 'รายวิชาที่รับผิดชอบ' },
            { view: 'academic_mgmt_view' as const, icon: 'fa-chart-line', label: 'ติดตามเกรด/หลักสูตร' },
            { view: 'tqf_view' as const, icon: 'fa-book-open-reader', label: 'จัดทำ & วิพากษ์ มคอ.' },
            { view: 'blueprint_view' as const, icon: 'fa-table-cells', label: 'ตารางวิเคราะห์ข้อสอบ' },
            { view: 'osld_mgmt_view' as const, icon: 'fa-radiation', label: 'จัดการ OSLD' },
            { view: 'behavior_mgmt_view' as const, icon: 'fa-user-shield', label: 'จัดการคะแนนประพฤติ' },
            { view: 'workload_view' as const, icon: 'fa-list-check', label: 'มอบหมายภาระงาน' },
            { view: 'leave_history_view' as const, icon: 'fa-clock-rotate-left', label: 'ประวัติการลาทั้งหมด' },
          ].map((m) => (
            <button key={m.view} type="button" className="glass-card glass-card-hover" style={{ textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => setActiveView(m.view)}>
              <i className={`fa-solid ${m.icon}`} style={{ color: '#0d9488', fontSize: '1.2rem', marginBottom: 6 }} />
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{m.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="rt-grid-2">
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>คำร้องขอลาที่รออนุมัติ</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>นักศึกษา</th><th>ประเภท / วัน</th><th>จัดการ</th></tr></thead>
              <tbody>
                {pendingLeaves.length === 0 ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8' }}>ไม่มีคำร้องรอพิจารณา</td></tr>
                ) : (
                  pendingLeaves.map((l) => (
                    <tr key={l.id}>
                      <td><strong>{l.student_name}</strong><div style={{ fontSize: '0.74rem', color: '#64748b' }}>ชั้นปี {l.year} · {l.start_date}</div></td>
                      <td>{l.leave_type} ({l.days} วัน)</td>
                      <td>
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelectedLeave(l)}>พิจารณา</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>คำขอจองห้องนอกเวลารออนุมัติ</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ห้อง / นักศึกษา</th><th>วันเวลา</th><th>อนุมัติ</th></tr></thead>
              <tbody>
                {pendingOffHoursBookings.length === 0 ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8' }}>ไม่มีคำขอจองนอกเวลา</td></tr>
                ) : (
                  pendingOffHoursBookings.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.room_name}</strong><div style={{ fontSize: '0.74rem', color: '#64748b' }}>{b.student_name}</div></td>
                      <td>{b.date} ({b.slot})</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm btn-success" onClick={() => decideBooking(b.id, 'approved')}>อนุมัติ</button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => decideBooking(b.id, 'rejected')}>ปฏิเสธ</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* GPS Attendance Logs */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติการลงเวลาเรียนของนักศึกษา (GPS)</h3>
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>นักศึกษา</th><th>รายวิชา</th><th>วันที่ / เวลา</th><th>ระยะห่าง GPS</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.attendance.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.student_name}</strong></td>
                  <td>{a.course_code} {a.course_name}</td>
                  <td>{a.date} · {a.check_in_time}</td>
                  <td>{a.distance_m} ม.</td>
                  <td><span className="badge-pill badge-ok">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLeave && <LeaveDecisionModal leave={selectedLeave} stage="advisor" onClose={() => setSelectedLeave(null)} />}
    </div>
  );
};

/* =========================================================================
   3. PROGRAM DIRECTOR DASHBOARD
   ========================================================================= */
export const ProgramDirectorDashboard: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  if (!currentUser) return null;

  const waitingDirectorTqf = db.tqfDocs.filter((d) => d.status === 'director_review');
  const approvedTqf = db.tqfDocs.filter((d) => d.status === 'approved');

  return (
    <div className="rt-dash-wrap rt-role-director">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-chart-pie" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>ประธานหลักสูตรวิทยาศาสตรบัณฑิต สาขารังสีเทคนิค</span>
            <h2 className="rt-hero-title">ระบบบริหารจัดการประธานหลักสูตร</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" style={{ background: '#4f46e5' }} onClick={() => setActiveView('tqf_director_view')}>
            <i className="fa-solid fa-stamp" /> พิจารณาอนุมัติ มคอ. ({waitingDirectorTqf.length})
          </button>
          <button type="button" className="btn btn-outline" onClick={() => setActiveView('tqf_overview_view')}>
            <i className="fa-solid fa-clipboard-list" /> ภาพรวม มคอ. ทั้งหมด
          </button>
        </div>
      </div>

      <div className="rt-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">มคอ. รอประธานหลักสูตรอนุมัติ</div>
          <div className="kpi-value" style={{ color: '#4f46e5' }}>{waitingDirectorTqf.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">มคอ. อนุมัติใช้งานแล้ว</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>{approvedTqf.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">รายวิชาในหลักสูตรทั้งหมด</div>
          <div className="kpi-value">{db.courses.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">คำขอเบิกจ่ายงบประมาณรออนุมัติ</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{db.expenses.filter((e) => e.status === 'pending').length}</div>
        </div>
      </div>

      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>ศูนย์บริหารจัดการหลักสูตร</h3>
        <div className="rt-grid-3">
          {[
            { view: 'tqf_director_view' as const, icon: 'fa-stamp', title: 'อนุมัติประมวลรายวิชา (มคอ.3/4/5)', desc: 'ตรวจสอบผลวิพากษ์และลงนามอนุมัติ' },
            { view: 'tqf_overview_view' as const, icon: 'fa-clipboard-list', title: 'ติดตามภาพรวม มคอ. ทั้งสาขา', desc: 'ดูความคืบหน้าและส่งแจ้งเตือนผู้สอน' },
            { view: 'standards_hub_view' as const, icon: 'fa-award', title: 'มาตรฐานหลักสูตร (มคอ.3-6)', desc: 'กรอบเกณฑ์ TQF และข้อกำหนดวิชาชีพ' },
            { view: 'academic_mgmt_view' as const, icon: 'fa-chart-line', title: 'ติดตามเกรด & เกียรตินิยม', desc: 'ตรวจสอบผลสัมฤทธิ์นักศึกษาทั้ง 4 ชั้นปี' },
            { view: 'blueprint_view' as const, icon: 'fa-table-cells', title: 'ตารางวิเคราะห์ข้อสอบ', desc: 'ตรวจสอบคุณภาพข้อสอบตาม Bloom & CLO' },
            { view: 'fixed_cost_view' as const, icon: 'fa-file-invoice-dollar', title: 'งบประมาณ Fixed Cost', desc: 'อนุมัติงบประมาณและติดตามการเบิกจ่าย' },
          ].map((c) => (
            <button key={c.view} type="button" className="glass-card glass-card-hover" style={{ textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => setActiveView(c.view)}>
              <i className={`fa-solid ${c.icon}`} style={{ color: '#4f46e5', fontSize: '1.25rem', marginBottom: 8 }} />
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.title}</div>
              <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: 2 }}>{c.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. HEAD OF DEPARTMENT DASHBOARD
   ========================================================================= */
export const HeadOfDeptDashboard: React.FC = () => {
  const { db, currentUser, setActiveView, decideBooking } = useAppStore();
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  if (!currentUser) return null;

  const waitingHeadLeaves = db.leaves.filter((l) => l.advisor_status === 'approved' && l.head_status === 'pending');
  const pendingOffHours = db.bookings.filter((b) => b.is_off_hours && b.status === 'pending');

  return (
    <div className="rt-dash-wrap rt-role-head">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-user-tie" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>หัวหน้าสาขาวิชารังสีเทคนิค</span>
            <h2 className="rt-hero-title">ระบบบริหารจัดการหัวหน้าสาขาวิชา</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" style={{ background: '#1d4ed8' }} onClick={() => setActiveView('tqf_overview_view')}>
            <i className="fa-solid fa-clipboard-list" /> ภาพรวม มคอ.
          </button>
          <button type="button" className="btn btn-outline" onClick={() => setActiveView('leave_history_view')}>
            <i className="fa-solid fa-clock-rotate-left" /> ประวัติการลาทั้งหมด
          </button>
        </div>
      </div>

      <div className="rt-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">คำร้องขอลาที่รอลงนามขั้นสุดท้าย</div>
          <div className="kpi-value" style={{ color: '#1d4ed8' }}>{waitingHeadLeaves.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">คำขอจองห้องนอกเวลารออนุมัติ</div>
          <div className="kpi-value" style={{ color: '#7c3aed' }}>{pendingOffHours.length}</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('workload_view')}>
          <div className="kpi-label">ภาระงานสอนในสาขา</div>
          <div className="kpi-value">{db.workloads.length}</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('academic_mgmt_view')}>
          <div className="kpi-label">จำนวนรายวิชาในคลัง</div>
          <div className="kpi-value">{db.courses.length}</div>
        </div>
      </div>

      <div className="rt-grid-2">
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>คำร้องขอลาที่รออนุมัติขั้นสุดท้าย</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รหัส</th><th>นักศึกษา</th><th>อาจารย์ประจำชั้น</th><th>ดำเนินการ</th></tr></thead>
              <tbody>
                {waitingHeadLeaves.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8' }}>ไม่มีคำร้องรอลงนาม</td></tr>
                ) : (
                  waitingHeadLeaves.map((l) => (
                    <tr key={l.id}>
                      <td><strong>{l.id}</strong></td>
                      <td>{l.student_name} ({l.leave_type})</td>
                      <td><span className="badge-pill badge-ok">เห็นชอบแล้ว</span></td>
                      <td><button type="button" className="btn btn-sm btn-primary" onClick={() => setSelectedLeave(l)}>ลงนามอนุมัติ</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>คำขอจองห้องปฏิบัติการนอกเวลาราชการ</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ห้อง</th><th>นักศึกษา</th><th>วันเวลา</th><th>อนุมัติ</th></tr></thead>
              <tbody>
                {pendingOffHours.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8' }}>ไม่มีรายการรออนุมัติ</td></tr>
                ) : (
                  pendingOffHours.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.room_name}</strong></td>
                      <td>{b.student_name}</td>
                      <td>{b.date} ({b.slot})</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm btn-success" onClick={() => decideBooking(b.id, 'approved')}>อนุมัติ</button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => decideBooking(b.id, 'rejected')}>ปฏิเสธ</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedLeave && <LeaveDecisionModal leave={selectedLeave} stage="head" onClose={() => setSelectedLeave(null)} />}
    </div>
  );
};

/* =========================================================================
   5. OFFICER DASHBOARD
   ========================================================================= */
export const OfficerDashboard: React.FC = () => {
  const { db, currentUser, setActiveView, decideBooking, decideLoan, saveEquipment, deleteEquipment, saveSchedule, deleteSchedule } = useAppStore();
  const [tab, setTab] = useState<'bookings' | 'equipment' | 'schedule' | 'fixed_cost'>('bookings');
  const [eqFormOpen, setEqFormOpen] = useState(false);
  const [eqDraft, setEqDraft] = useState<EquipmentItem>({ id: '', name: '', code: '', category: 'เครื่องมือวัดรังสี', total_qty: 1, available_qty: 1, location: 'ห้อง QA/QC', condition: 'พร้อมใช้งาน' });
  const [scCourseCode, setScCourseCode] = useState('43208 458');
  const [scDay, setScDay] = useState<ClassSchedule['day_of_week']>('Thu');
  const [scStart, setScStart] = useState('13:00');
  const [scEnd, setScEnd] = useState('16:00');
  const [scRoom, setScRoom] = useState('ห้องปฏิบัติการรังสีวิทยา 1');

  if (!currentUser) return null;

  const pendingBookings = db.bookings.filter((b) => b.status === 'pending');
  const pendingLoans = db.loans.filter((l) => l.status === 'pending');
  const activeLoans = db.loans.filter((l) => l.status === 'borrowed');

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const course = db.courses.find((c) => c.course_code === scCourseCode);
    saveSchedule({
      id: 'sc-' + Date.now(),
      course_code: scCourseCode,
      course_name: course?.course_name_th || scCourseCode,
      curriculum_id: course?.curriculum_id || 'CURR-2563',
      year: course?.recommended_year || '4',
      day_of_week: scDay,
      start_time: scStart,
      end_time: scEnd,
      room: scRoom,
      instructor: course?.coordinator_name || 'คณาจารย์ประจำวิชา',
    });
  };

  return (
    <div className="rt-dash-wrap rt-role-officer">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-briefcase" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>งานธุรการและพัสดุสาขาวิชา</span>
            <h2 className="rt-hero-title">ระบบงานธุรการสาขาวิชา</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary" style={{ background: '#d97706' }} onClick={() => setActiveView('fixed_cost_view')}>
          <i className="fa-solid fa-file-invoice-dollar" /> จัดการงบ Fixed Cost เต็มรูปแบบ
        </button>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
          <i className="fa-solid fa-calendar-check" /> คำขอจองห้อง ({pendingBookings.length})
        </button>
        <button type="button" className={`portal-tab-btn ${tab === 'equipment' ? 'active' : ''}`} onClick={() => setTab('equipment')}>
          <i className="fa-solid fa-microscope" /> คลังพัสดุ & ยืม-คืน ({pendingLoans.length + activeLoans.length})
        </button>
        <button type="button" className={`portal-tab-btn ${tab === 'schedule' ? 'active' : ''}`} onClick={() => setTab('schedule')}>
          <i className="fa-solid fa-calendar-days" /> ตารางเรียน & คลังรายวิชา
        </button>
        <button type="button" className={`portal-tab-btn ${tab === 'fixed_cost' ? 'active' : ''}`} onClick={() => setTab('fixed_cost')}>
          <i className="fa-solid fa-coins" /> สรุปงบ Fixed Cost
        </button>
      </div>

      {tab === 'bookings' && (
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>คำขอจองห้องปฏิบัติการรออนุมัติ</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ห้อง</th><th>วันเวลา</th><th>ผู้จอง</th><th>วัตถุประสงค์</th><th>จัดการ</th></tr></thead>
              <tbody>
                {db.bookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.room_name}</strong>{b.computer_number ? ` (PC-${b.computer_number})` : ''}</td>
                    <td>{b.date} · {b.slot}</td>
                    <td>{b.student_name}</td>
                    <td>{b.purpose}</td>
                    <td>
                      {b.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-sm btn-success" onClick={() => decideBooking(b.id, 'approved')}>อนุมัติ</button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => decideBooking(b.id, 'rejected')}>ปฏิเสธ</button>
                        </div>
                      ) : (
                        <span className={`badge-pill ${b.status === 'approved' ? 'badge-ok' : 'badge-bad'}`}>{b.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'equipment' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>รายการคำขอยืมและรอรับคืน</h3>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>รหัส</th><th>อุปกรณ์</th><th>ผู้ยืม</th><th>กำหนดคืน</th><th>สถานะ</th><th>ดำเนินการ</th></tr></thead>
                <tbody>
                  {db.loans.map((l) => (
                    <tr key={l.id}>
                      <td><strong>{l.id}</strong></td>
                      <td>{l.equipment_name} (x{l.qty})</td>
                      <td>{l.borrower_name}</td>
                      <td>{l.expected_return_date}</td>
                      <td><span className={`badge-pill ${l.status === 'returned' ? 'badge-ok' : l.status === 'borrowed' ? 'badge-info' : l.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{l.status}</span></td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        {l.status === 'pending' && (
                          <>
                            <button type="button" className="btn btn-sm btn-success" onClick={() => decideLoan(l.id, 'borrowed')}>อนุมัติส่งมอบ</button>
                            <button type="button" className="btn btn-sm btn-danger" onClick={() => decideLoan(l.id, 'rejected')}>ปฏิเสธ</button>
                          </>
                        )}
                        {l.status === 'borrowed' && (
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => decideLoan(l.id, 'returned')}>รับคืนเข้าคลัง</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>คลังพัสดุและอุปกรณ์ทั้งหมด ({db.equipment.length})</h3>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setEqDraft({ id: 'eq-' + Date.now(), name: '', code: 'RT-EQ-099', category: 'เครื่องมือวัดรังสี', total_qty: 2, available_qty: 2, location: 'ห้อง QA/QC', condition: 'พร้อมใช้งาน' });
                  setEqFormOpen(true);
                }}
              >
                + เพิ่มพัสดุใหม่
              </button>
            </div>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>รหัส</th><th>ชื่ออุปกรณ์</th><th>หมวดหมู่</th><th>คงเหลือ / ทั้งหมด</th><th>สถานที่</th><th>จัดการ</th></tr></thead>
                <tbody>
                  {db.equipment.map((eq) => (
                    <tr key={eq.id}>
                      <td><code>{eq.code}</code></td>
                      <td><strong>{eq.name}</strong></td>
                      <td>{eq.category}</td>
                      <td><strong>{eq.available_qty}</strong> / {eq.total_qty}</td>
                      <td>{eq.location}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm btn-outline" onClick={() => { setEqDraft(eq); setEqFormOpen(true); }}>แก้ไข</button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteEquipment(eq.id)}>ลบ</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'schedule' && (
        <div className="rt-grid-2">
          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>เพิ่มตารางเรียนใหม่</h3>
            <form onSubmit={handleAddSchedule}>
              <div className="portal-form-group">
                <label>รายวิชา</label>
                <select className="form-control" value={scCourseCode} onChange={(e) => setScCourseCode(e.target.value)}>
                  {db.courses.map((c) => (
                    <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>
                      {c.course_code} {c.course_name_th}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rt-grid-3">
                <div className="portal-form-group">
                  <label>วัน</label>
                  <select className="form-control" value={scDay} onChange={(e) => setScDay(e.target.value as ClassSchedule['day_of_week'])}>
                    {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="portal-form-group"><label>เริ่ม</label><input type="time" className="form-control" value={scStart} onChange={(e) => setScStart(e.target.value)} /></div>
                <div className="portal-form-group"><label>เลิก</label><input type="time" className="form-control" value={scEnd} onChange={(e) => setScEnd(e.target.value)} /></div>
              </div>
              <div className="portal-form-group"><label>ห้องเรียน</label><input className="form-control" value={scRoom} onChange={(e) => setScRoom(e.target.value)} /></div>
              <button type="submit" className="btn btn-primary">+ บันทึกตารางสอน</button>
            </form>
          </div>

          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ตารางสอนทั้งหมดในระบบ ({db.schedules.length})</h3>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>วิชา</th><th>วันเวลา</th><th>ห้อง</th><th>ลบ</th></tr></thead>
                <tbody>
                  {db.schedules.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.course_code}</strong><div style={{ fontSize: '0.73rem', color: '#64748b' }}>{s.course_name}</div></td>
                      <td>{s.day_of_week} {s.start_time}-{s.end_time}</td>
                      <td>{s.room}</td>
                      <td><button type="button" className="btn btn-sm btn-danger" onClick={() => deleteSchedule(s.id)}><i className="fa-solid fa-trash" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'fixed_cost' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>สรุปงบประมาณรายวิชา (Fixed Cost)</h3>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setActiveView('fixed_cost_view')}>เปิดหน้างบประมาณฉบับเต็ม</button>
          </div>
          <div className="rt-kpi-grid-3">
            <div className="kpi-card">
              <div className="kpi-label">งบประมาณจัดสรรรวม</div>
              <div className="kpi-value">{db.budgets.reduce((s, b) => s + b.allocated_amount, 0).toLocaleString()} ฿</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">เบิกจ่ายอนุมัติแล้ว</div>
              <div className="kpi-value" style={{ color: '#059669' }}>
                {db.expenses.filter((e) => e.status === 'approved').reduce((s, e) => s + e.amount, 0).toLocaleString()} ฿
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">รออนุมัติเบิกจ่าย</div>
              <div className="kpi-value" style={{ color: '#d97706' }}>
                {db.expenses.filter((e) => e.status === 'pending').reduce((s, e) => s + e.amount, 0).toLocaleString()} ฿
              </div>
            </div>
          </div>
        </div>
      )}

      {eqFormOpen && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setEqFormOpen(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">จัดการข้อมูลพัสดุ / อุปกรณ์</h3>
              <button type="button" className="modal-close-btn" onClick={() => setEqFormOpen(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="portal-form-group"><label>รหัสพัสดุ</label><input className="form-control" value={eqDraft.code} onChange={(e) => setEqDraft({ ...eqDraft, code: e.target.value })} /></div>
            <div className="portal-form-group"><label>ชื่ออุปกรณ์</label><input className="form-control" value={eqDraft.name} onChange={(e) => setEqDraft({ ...eqDraft, name: e.target.value })} /></div>
            <div className="rt-grid-2">
              <div className="portal-form-group"><label>จำนวนทั้งหมด</label><input type="number" className="form-control" value={eqDraft.total_qty} onChange={(e) => setEqDraft({ ...eqDraft, total_qty: Number(e.target.value), available_qty: Number(e.target.value) })} /></div>
              <div className="portal-form-group"><label>สถานที่จัดเก็บ</label><input className="form-control" value={eqDraft.location} onChange={(e) => setEqDraft({ ...eqDraft, location: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setEqFormOpen(false)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveEquipment(eqDraft); setEqFormOpen(false); }}>บันทึก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   6. ADMIN DASHBOARD
   ========================================================================= */
export const AdminDashboard: React.FC = () => {
  const { db, currentUser, setActiveView, saveUser, deleteUser, saveRolePermissions, resetRolePermissions, resetDemoDatabase } = useAppStore();
  const [panel, setPanel] = useState<'overview' | 'users' | 'permissions'>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [permDraft, setPermDraft] = useState<Record<string, string[]>>(() => db.rolePermissions || DEFAULT_ROLE_PERMISSIONS);
  const [userModal, setUserModal] = useState<UserAccount | null>(null);

  if (!currentUser) return null;

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return db.users;
    return db.users.filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.role.toLowerCase().includes(q));
  }, [db.users, userSearch]);

  const togglePerm = (role: RoleKey, permKey: string) => {
    setPermDraft((prev) => {
      const list = prev[role] || [];
      const exists = list.includes(permKey);
      return { ...prev, [role]: exists ? list.filter((k) => k !== permKey) : [...list, permKey] };
    });
  };

  return (
    <div className="rt-dash-wrap rt-role-admin">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-user-shield" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>System Administrator</span>
            <h2 className="rt-hero-title">แผงควบคุมผู้ดูแลระบบ (RTPISC Admin)</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={resetDemoDatabase}>
            <i className="fa-solid fa-rotate" /> รีเซ็ตข้อมูลตัวอย่างทั้งหมด
          </button>
        </div>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${panel === 'overview' ? 'active' : ''}`} onClick={() => setPanel('overview')}>
          <i className="fa-solid fa-gauge-high" /> ภาพรวมระบบบริหารจัดการ
        </button>
        <button type="button" className={`portal-tab-btn ${panel === 'users' ? 'active' : ''}`} onClick={() => setPanel('users')}>
          <i className="fa-solid fa-users-gear" /> จัดการบัญชีผู้ใช้ ({db.users.length})
        </button>
        <button type="button" className={`portal-tab-btn ${panel === 'permissions' ? 'active' : ''}`} onClick={() => setPanel('permissions')}>
          <i className="fa-solid fa-key" /> กำหนดสิทธิ์เข้าถึง (Role Matrix)
        </button>
      </div>

      {panel === 'overview' && (
        <>
          <div className="rt-kpi-grid">
            <div className="kpi-card"><div className="kpi-label">บัญชีผู้ใช้งานทั้งหมด</div><div className="kpi-value">{db.users.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">รายวิชาในหลักสูตร</div><div className="kpi-value">{db.courses.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">เอกสาร มคอ.3-5</div><div className="kpi-value">{db.tqfDocs.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">บันทึก OSLD สะสม</div><div className="kpi-value">{db.osldReadings.length}</div></div>
          </div>

          <div className="glass-panel">
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>ทางลัดโมดูลบริหารจัดการทั้งหมด</h3>
            <div className="rt-grid-4">
              {[
                { label: 'จัดการผู้ใช้', icon: 'fa-users-gear', action: () => setPanel('users') },
                { label: 'กำหนดสิทธิ์ Role', icon: 'fa-key', action: () => setPanel('permissions') },
                { label: 'จัดการ OSLD', icon: 'fa-radiation', action: () => setActiveView('osld_mgmt_view') },
                { label: 'คะแนนประพฤติ', icon: 'fa-user-shield', action: () => setActiveView('behavior_mgmt_view') },
                { label: 'ผลการเรียน & หลักสูตร', icon: 'fa-graduation-cap', action: () => setActiveView('academic_mgmt_view') },
                { label: 'มาตรฐาน มคอ.3-6', icon: 'fa-award', action: () => setActiveView('tqf_overview_view') },
                { label: 'งบ Fixed Cost', icon: 'fa-file-invoice-dollar', action: () => setActiveView('fixed_cost_view') },
                { label: 'วิเคราะห์ NM466', icon: 'fa-atom', action: () => setActiveView('nm466_analytics_view') },
              ].map((item) => (
                <button key={item.label} type="button" className="glass-card glass-card-hover" style={{ textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }} onClick={item.action}>
                  <i className={`fa-solid ${item.icon}`} style={{ fontSize: '1.25rem', color: '#0f172a', marginBottom: 6 }} />
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.label}</div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {panel === 'users' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <input
              className="form-control"
              style={{ maxWidth: 320 }}
              placeholder="ค้นหาชื่อ, username, บทบาท..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setUserModal({ id: 'u-' + Date.now(), username: '', password: 'password', name: '', role: 'student', year: '1' })}
            >
              + เพิ่มผู้ใช้งานใหม่
            </button>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>Username</th><th>ชื่อ - นามสกุล</th><th>บทบาท</th><th>อีเมล</th><th>จัดการ</th></tr></thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td><code>{u.username}</code></td>
                    <td><strong>{u.name}</strong></td>
                    <td><span className="badge-pill badge-info">{u.role}</span></td>
                    <td>{u.email || '-'}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setUserModal(u)}>แก้ไข</button>
                      {u.username !== 'admin' && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteUser(u.id)}>ลบ</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {panel === 'permissions' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>ตารางกำหนดสิทธิ์การเข้าถึงเมนูแต่ละบทบาท (Permission Matrix)</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { resetRolePermissions(); setPermDraft(DEFAULT_ROLE_PERMISSIONS); }}>คืนค่าเริ่มต้น</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => saveRolePermissions(permDraft)}>บันทึกสิทธิ์ทั้งหมด</button>
            </div>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>โมดูล / หน้าจอ</th>
                  {ROLE_META_LIST.map((r) => <th key={r.key} style={{ textAlign: 'center' }}>{r.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {PERM_KEYS.map((pk) => (
                  <tr key={pk.key}>
                    <td><strong>{pk.label}</strong></td>
                    {ROLE_META_LIST.map((r) => {
                      const checked = (permDraft[r.key] || []).includes(pk.key);
                      return (
                        <td key={r.key} style={{ textAlign: 'center' }}>
                          <input type="checkbox" checked={checked} onChange={() => togglePerm(r.key, pk.key)} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {userModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setUserModal(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">ข้อมูลบัญชีผู้ใช้งาน</h3>
              <button type="button" className="modal-close-btn" onClick={() => setUserModal(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="portal-form-group"><label>Username</label><input className="form-control" value={userModal.username} onChange={(e) => setUserModal({ ...userModal, username: e.target.value })} /></div>
            <div className="portal-form-group"><label>ชื่อ - นามสกุล</label><input className="form-control" value={userModal.name} onChange={(e) => setUserModal({ ...userModal, name: e.target.value })} /></div>
            <div className="rt-grid-2">
              <div className="portal-form-group">
                <label>บทบาท</label>
                <select className="form-control" value={userModal.role} onChange={(e) => setUserModal({ ...userModal, role: e.target.value as RoleKey })}>
                  {ROLE_META_LIST.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
                </select>
              </div>
              <div className="portal-form-group"><label>อีเมล</label><input className="form-control" value={userModal.email || ''} onChange={(e) => setUserModal({ ...userModal, email: e.target.value })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setUserModal(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveUser(userModal); setUserModal(null); }}>บันทึกบัญชี</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   7. ALUMNI DASHBOARD
   ========================================================================= */
export const AlumniDashboard: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  if (!currentUser) return null;

  return (
    <div className="rt-dash-wrap rt-role-alumni">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-user-graduate" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>เครือข่ายศิษย์เก่ารังสีเทคนิค</span>
            <h2 className="rt-hero-title">ระบบเครือข่ายศิษย์เก่ารังสีเทคนิค</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary" style={{ background: '#7c3aed' }} onClick={() => setActiveView('alumni_directory_view')}>
          <i className="fa-solid fa-address-book" /> เปิดทำเนียบศิษย์เก่า ({db.alumni.length} คน)
        </button>
      </div>

      <div className="rt-grid-2">
        <div className="glass-card glass-card-hover" style={{ cursor: 'pointer' }} onClick={() => setActiveView('alumni_directory_view')}>
          <i className="fa-solid fa-users" style={{ fontSize: '1.6rem', color: '#7c3aed', marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 6px' }}>ทำเนียบศิษย์เก่า & ค้นหาเพื่อนร่วมรุ่น</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>ค้นหาสถานที่ทำงาน จังหวัด ความเชี่ยวชาญ และอัปเดตข้อมูลการทำงานของคุณ</p>
        </div>
        <div className="glass-card">
          <i className="fa-solid fa-hospital" style={{ fontSize: '1.6rem', color: '#0284c7', marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 6px' }}>เครือข่ายโรงพยาบาลทั่วประเทศ</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
            มีศิษย์เก่าปฏิบัติงานครอบคลุม {new Set(db.alumni.map((a) => a.province)).size} จังหวัด และความเชี่ยวชาญด้าน X-ray, CT, MRI, Radiotherapy, Nuclear Medicine
          </p>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   8. GENERAL STAFF / GE DASHBOARD
   ========================================================================= */
export const GeneralStaffDashboard: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  if (!currentUser) return null;

  const geCourses = db.courses.filter((c) => c.is_ge || c.category.includes('ศึกษาทั่วไป') || c.category.includes('เลือกเสรี'));

  return (
    <div className="rt-dash-wrap rt-role-ge">
      <div className="rt-hero">
        <div className="rt-hero-left">
          <div className="rt-hero-icon"><i className="fa-solid fa-chalkboard" /></div>
          <div>
            <span className="rt-hero-pill" style={{ marginBottom: 4 }}>
              {currentUser.role === 'officer_ge' ? 'เจ้าหน้าที่ธุรการการศึกษาทั่วไป' : 'อาจารย์สาขาวิชาการศึกษาทั่วไป'}
            </span>
            <h2 className="rt-hero-title">ระบบบริการวิชาการ หมวดวิชาศึกษาทั่วไป</h2>
            <p className="rt-hero-sub">{currentUser.name}</p>
          </div>
        </div>
      </div>

      <div className="rt-kpi-grid-3">
        <div className="kpi-card"><div className="kpi-label">รายวิชาในขอบเขตการดูแล</div><div className="kpi-value" style={{ color: '#0284c7' }}>{geCourses.length}</div></div>
        <div className="kpi-card"><div className="kpi-label">ภาระงานมอบหมาย</div><div className="kpi-value">{db.workloads.length}</div></div>
        <div className="kpi-card"><div className="kpi-label">เอกสาร มคอ.3</div><div className="kpi-value">{db.tqfDocs.length}</div></div>
      </div>

      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>รายวิชาในขอบเขตการดูแล (Courses in Scope)</h3>
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>รหัสวิชา</th><th>ชื่อรายวิชา</th><th>หมวดหมู่</th><th>หน่วยกิต</th><th>การดำเนินการ</th></tr></thead>
            <tbody>
              {geCourses.map((c) => (
                <tr key={c.course_code}>
                  <td><strong style={{ color: '#0284c7' }}>{c.course_code}</strong></td>
                  <td>{c.course_name_th}</td>
                  <td><span className="badge-pill badge-info">{c.category}</span></td>
                  <td>{c.credits}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('tqf_view')}>มคอ.3</button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('workload_view')}>ภาระงาน</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
