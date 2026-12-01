import React, { useMemo, useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';
import { LeaveSubjectEntry } from '../../types/rtpisc';

export const LeaveFormView: React.FC = () => {
  const { db, currentUser, setActiveView, submitLeave } = useAppStore();
  const [leaveType, setLeaveType] = useState<'ลาป่วย' | 'ลากิจ'>('ลาป่วย');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [subjects, setSubjects] = useState<LeaveSubjectEntry[]>([
    { course_code: '43208 458', course_name: 'เครื่องมือทางเวชศาสตร์นิวเคลียร์และการควบคุมคุณภาพ', instructor_name: 'นาย พรชัย แช่มตา' },
  ]);

  if (!currentUser) return null;

  const days = useMemo(() => {
    const s = new Date(startDate).getTime();
    const e = new Date(endDate).getTime();
    if (isNaN(s) || isNaN(e) || e < s) return 1;
    return Math.floor((e - s) / 86400000) + 1;
  }, [startDate, endDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLeave({
      student_username: currentUser.username,
      student_id: currentUser.student_id || currentUser.username,
      student_name: currentUser.name,
      year: currentUser.year || '4',
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      days,
      reason,
      has_attachment: Boolean(attachmentName),
      attachment_name: attachmentName || undefined,
      subjects,
      advisor_name: currentUser.advisor_name || 'นาย พรชัย แช่มตา',
    });
    setActiveView('dash_student');
  };

  return (
    <div className="rt-dash-wrap" style={{ maxWidth: 880 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-file-signature" style={{ color: '#0284c7', marginRight: 8 }} />
            ใบคำร้องขอลากิจ / ลาป่วย ออนไลน์
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ส่งคำร้องผ่านระบบไปยังอาจารย์ประจำชั้นและหัวหน้าสาขาวิชา</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <form className="glass-panel" onSubmit={handleSubmit}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: '#0284c7' }}>1. ประเภทการลาและช่วงวันที่</h3>
        <div className="rt-grid-3">
          <div className="portal-form-group">
            <label>ประเภทการลา *</label>
            <select className="form-control" value={leaveType} onChange={(e) => setLeaveType(e.target.value as 'ลาป่วย' | 'ลากิจ')}>
              <option value="ลาป่วย">ลาป่วย</option>
              <option value="ลากิจ">ลากิจ</option>
            </select>
          </div>
          <div className="portal-form-group">
            <label>ตั้งแต่วันที่ *</label>
            <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </div>
          <div className="portal-form-group">
            <label>ถึงวันที่ * (รวม {days} วัน)</label>
            <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
        </div>

        <div className="portal-form-group">
          <label>เหตุผลการลา *</label>
          <textarea className="form-control" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="ระบุอาการป่วย หรือเหตุความจำเป็นในการลากิจ..." required />
        </div>

        {leaveType === 'ลาป่วย' && (
          <div className="portal-form-group">
            <label>หลักฐานใบรับรองแพทย์ (ถ้ามี / กรณีลา ≥ 3 วัน)</label>
            <input type="file" className="form-control" onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')} />
          </div>
        )}

        <hr style={{ margin: '18px 0', borderColor: '#e2e8f0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', color: '#0284c7' }}>2. รายวิชาที่ตรงกับช่วงเวลาที่ลา</h3>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() =>
              setSubjects((prev) => [
                ...prev,
                { course_code: db.courses[0].course_code, course_name: db.courses[0].course_name_th, instructor_name: db.courses[0].coordinator_name || 'อาจารย์ผู้สอน' },
              ])
            }
          >
            + เพิ่มรายวิชา
          </button>
        </div>

        {subjects.map((sub, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ flex: 2, minWidth: 220 }}
              value={sub.course_code}
              onChange={(e) => {
                const c = db.courses.find((x) => x.course_code === e.target.value);
                if (c) {
                  setSubjects((prev) =>
                    prev.map((x, i) =>
                      i === idx
                        ? { course_code: c.course_code, course_name: c.course_name_th, instructor_name: c.coordinator_name || 'อาจารย์ผู้สอน' }
                        : x
                    )
                  );
                }
              }}
            >
              {db.courses.map((c) => (
                <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>
                  {c.course_code} {c.course_name_th}
                </option>
              ))}
            </select>
            <input
              className="form-control"
              style={{ flex: 1, minWidth: 160 }}
              value={sub.instructor_name}
              onChange={(e) =>
                setSubjects((prev) => prev.map((x, i) => (i === idx ? { ...x, instructor_name: e.target.value } : x)))
              }
              placeholder="อาจารย์ผู้สอน"
            />
            {subjects.length > 1 && (
              <button type="button" className="btn btn-sm btn-danger" onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}>
                <i className="fa-solid fa-trash" />
              </button>
            )}
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button type="button" className="btn btn-outline" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            ยกเลิก
          </button>
          <button type="submit" className="btn btn-primary">
            <i className="fa-solid fa-paper-plane" /> ส่งใบคำร้องขอลา
          </button>
        </div>
      </form>
    </div>
  );
};

export const LeaveHistoryView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  if (!currentUser) return null;

  const filtered = useMemo(() => {
    return db.leaves.filter((l) => {
      const matchType = typeFilter === 'ALL' || l.leave_type === typeFilter;
      const q = search.trim().toLowerCase();
      const matchQ = !q || l.student_name.toLowerCase().includes(q) || l.student_id.includes(q) || l.id.toLowerCase().includes(q);
      return matchType && matchQ;
    });
  }, [db.leaves, search, typeFilter]);

  const exportCsv = () => {
    const rows = [
      ['ID', 'StudentID', 'Name', 'Year', 'Type', 'Start', 'End', 'Days', 'AdvisorStatus', 'HeadStatus'].join(','),
      ...filtered.map((l) =>
        [l.id, l.student_id, `"${l.student_name}"`, l.year, l.leave_type, l.start_date, l.end_date, l.days, l.advisor_status, l.head_status].join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rtpisc_leave_history.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ประวัติการลาของนักศึกษา</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ติดตามสถานะการอนุมัติและส่งออกรายงาน CSV</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>
            <i className="fa-solid fa-file-csv" /> ส่งออก CSV
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="glass-panel">
        <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <input className="form-control" style={{ maxWidth: 280 }} placeholder="ค้นหาชื่อ / รหัสนักศึกษา / เลขที่ใบลา..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="form-control" style={{ maxWidth: 160 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="ALL">ทุกประเภท</option>
            <option value="ลาป่วย">ลาป่วย</option>
            <option value="ลากิจ">ลากิจ</option>
          </select>
        </div>

        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>รหัส</th><th>นักศึกษา</th><th>ประเภท</th><th>วันที่</th><th>เหตุผล</th><th>อ.ประจำชั้น</th><th>หน.สาขา</th></tr></thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td><strong>{l.id}</strong></td>
                  <td>{l.student_name} <span style={{ color: '#64748b', fontSize: '0.74rem' }}>(ปี {l.year})</span></td>
                  <td>{l.leave_type} ({l.days} วัน)</td>
                  <td>{l.start_date}</td>
                  <td style={{ maxWidth: 240 }}>{l.reason}</td>
                  <td><span className={`badge-pill ${l.advisor_status === 'approved' ? 'badge-ok' : l.advisor_status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{l.advisor_status}</span></td>
                  <td><span className={`badge-pill ${l.head_status === 'approved' ? 'badge-ok' : l.head_status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{l.head_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
