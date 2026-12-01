import React, { useMemo, useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';
import { Course, CourseGradeEntry } from '../../types/rtpisc';

const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  'B+': 3.5,
  B: 3.0,
  'C+': 2.5,
  C: 2.0,
  'D+': 1.5,
  D: 1.0,
  F: 0,
};

export const AcademicView: React.FC = () => {
  const { db, currentUser, setActiveView, submitTermGrades } = useAppStore();
  const [subTab, setSubTab] = useState<'bento' | 'roadmap' | 'transcript' | 'simulator'>('bento');
  const [currFilter, setCurrFilter] = useState<'CURR-2563' | 'CURR-2568'>(
    (currentUser?.curriculum_id as 'CURR-2563' | 'CURR-2568') || 'CURR-2563'
  );

  // Add Term Grades Form
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [acadYear, setAcadYear] = useState('2569');
  const [sem, setSem] = useState('2');
  const [gradeRows, setGradeRows] = useState<CourseGradeEntry[]>([
    { course_code: '43208 466', course_name_th: 'การฝึกงานเวชศาสตร์นิวเคลียร์', credits: 3, grade: 'A' },
  ]);

  // Simulator state
  const [simCourses, setSimCourses] = useState<CourseGradeEntry[]>([
    { course_code: '43208 466', course_name_th: 'การฝึกงานเวชศาสตร์นิวเคลียร์', credits: 3, grade: 'A' },
    { course_code: '43208 464', course_name_th: 'การฝึกปฏิบัติงานร่วมกับสหวิชาชีพในชุมชน', credits: 3, grade: 'B+' },
  ]);

  if (!currentUser) return null;

  const myRecords = db.termGrades.filter(
    (t) => t.student_username === currentUser.username || t.student_id === currentUser.student_id
  );

  const gpaxStats = useMemo(() => {
    let totalCred = 0;
    let totalPts = 0;
    myRecords.forEach((rec) => {
      rec.courses.forEach((c) => {
        if (GRADE_POINTS[c.grade] !== undefined) {
          totalCred += c.credits;
          totalPts += c.credits * GRADE_POINTS[c.grade];
        }
      });
    });
    const gpax = totalCred > 0 ? totalPts / totalCred : 3.76;
    const honors =
      gpax >= 3.6
        ? 'เกียรตินิยมอันดับ 1 (GPAX ≥ 3.60)'
        : gpax >= 3.25
        ? 'เกียรตินิยมอันดับ 2 (GPAX ≥ 3.25)'
        : 'เกณฑ์ปกติ';
    return { totalCred, gpax, honors };
  }, [myRecords]);

  const simGpax = useMemo(() => {
    let cSum = gpaxStats.totalCred;
    let pSum = gpaxStats.totalCred * gpaxStats.gpax;
    simCourses.forEach((s) => {
      if (GRADE_POINTS[s.grade] !== undefined) {
        cSum += s.credits;
        pSum += s.credits * GRADE_POINTS[s.grade];
      }
    });
    return cSum > 0 ? pSum / cSum : 0;
  }, [gpaxStats, simCourses]);

  const handleSubmitGrades = (e: React.FormEvent) => {
    e.preventDefault();
    let tc = 0;
    let tp = 0;
    gradeRows.forEach((r) => {
      if (GRADE_POINTS[r.grade] !== undefined) {
        tc += r.credits;
        tp += r.credits * GRADE_POINTS[r.grade];
      }
    });
    submitTermGrades({
      student_username: currentUser.username,
      student_id: currentUser.student_id || currentUser.username,
      student_name: currentUser.name,
      year_level: currentUser.year || '4',
      academic_year: acadYear,
      semester: sem,
      term_title: `ภาคการศึกษาที่ ${sem}/${acadYear}`,
      courses: gradeRows,
      gpa: tc > 0 ? Number((tp / tc).toFixed(2)) : 0,
      total_credits: tc,
    });
    setShowAddGrade(false);
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-graduation-cap" style={{ color: '#0284c7', marginRight: 8 }} />
            ผลการเรียนและผังเส้นทางหลักสูตร
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
            {currentUser.name} · หลักสูตร {currFilter === 'CURR-2568' ? 'ปรับปรุง 2568' : 'ใหม่ปี 2563'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddGrade(true)}>
            + บันทึกผลการศึกษาภาคเรียน
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${subTab === 'bento' ? 'active' : ''}`} onClick={() => setSubTab('bento')}>ภาพรวม GPAX & เกียรตินิยม</button>
        <button type="button" className={`portal-tab-btn ${subTab === 'roadmap' ? 'active' : ''}`} onClick={() => setSubTab('roadmap')}>ผังหลักสูตร 4 ปี (Roadmap)</button>
        <button type="button" className={`portal-tab-btn ${subTab === 'transcript' ? 'active' : ''}`} onClick={() => setSubTab('transcript')}>สมุดระเบียนผลการเรียน (Transcript)</button>
        <button type="button" className={`portal-tab-btn ${subTab === 'simulator' ? 'active' : ''}`} onClick={() => setSubTab('simulator')}>ระบบจำลองผลการเรียนล่วงหน้า</button>
      </div>

      {subTab === 'bento' && (
        <div className="rt-kpi-grid-3">
          <div className="kpi-card" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', color: '#fff' }}>
            <div className="kpi-label" style={{ color: '#bae6fd' }}>เกรดเฉลี่ยสะสม (GPAX)</div>
            <div className="kpi-value" style={{ color: '#fff', fontSize: '2.2rem' }}>{gpaxStats.gpax.toFixed(2)}</div>
            <div style={{ fontSize: '0.78rem', color: '#e0f2fe' }}>หน่วยกิตสะสมที่บันทึก {gpaxStats.totalCred} หน่วยกิต</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">การประเมินเกียรตินิยม (สถาบันพระบรมราชชนก)</div>
            <div className="kpi-value" style={{ fontSize: '1.15rem', color: '#059669' }}>{gpaxStats.honors}</div>
            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>เกณฑ์: อันดับ 1 ≥ 3.60 · อันดับ 2 ≥ 3.25 · ไม่มีเกรด F/U</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">สถานะการตรวจยืนยันโดยอาจารย์</div>
            <div className="kpi-value" style={{ fontSize: '1.25rem' }}>
              {myRecords.filter((r) => r.status === 'verified').length} / {myRecords.length} ภาคเรียน
            </div>
            <div style={{ fontSize: '0.76rem', color: '#64748b' }}>รอตรวจยืนยัน {myRecords.filter((r) => r.status === 'pending').length} ภาคเรียน</div>
          </div>
        </div>
      )}

      {subTab === 'roadmap' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>ผังรายวิชาตามชั้นปี</h3>
            <select className="form-control" style={{ maxWidth: 240 }} value={currFilter} onChange={(e) => setCurrFilter(e.target.value as 'CURR-2563' | 'CURR-2568')}>
              <option value="CURR-2563">หลักสูตรใหม่ปี 2563</option>
              <option value="CURR-2568">หลักสูตรปรับปรุง 2568</option>
            </select>
          </div>
          <div className="rt-grid-2">
            {['1', '2', '3', '4'].map((yr) => {
              const yearCourses = db.courses.filter((c) => c.curriculum_id === currFilter && c.recommended_year === yr);
              return (
                <div key={yr} className="glass-card">
                  <h4 style={{ margin: '0 0 10px', color: '#0284c7' }}>หลักสูตรชั้นปีที่ {yr} ({yearCourses.length} วิชา)</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {yearCourses.map((c) => (
                      <div key={c.course_code} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '6px 8px', background: '#f8fafc', borderRadius: 8 }}>
                        <span><strong>{c.course_code}</strong> {c.course_name_th}</span>
                        <span className="badge-pill badge-muted">{c.credits} นก.</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'transcript' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {myRecords.map((rec) => (
            <div key={rec.id} className="glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>{rec.term_title}</h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>GPA ประจำภาค: <strong>{rec.gpa.toFixed(2)}</strong> · {rec.total_credits} หน่วยกิต</div>
                </div>
                <span className={`badge-pill ${rec.status === 'verified' ? 'badge-ok' : rec.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>
                  {rec.status === 'verified' ? `ยืนยันแล้ว (${rec.verified_by})` : rec.status === 'rejected' ? `ต้องแก้ไข: ${rec.reject_reason}` : 'รออาจารย์ตรวจยืนยัน'}
                </span>
              </div>
              <div className="table-scroll">
                <table className="portal-table">
                  <thead><tr><th>รหัสวิชา</th><th>ชื่อรายวิชา</th><th>หน่วยกิต</th><th>เกรด</th></tr></thead>
                  <tbody>
                    {rec.courses.map((c) => (
                      <tr key={c.course_code}>
                        <td><strong>{c.course_code}</strong></td>
                        <td>{c.course_name_th}</td>
                        <td>{c.credits}</td>
                        <td><span className="badge-pill badge-info">{c.grade}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'simulator' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>จำลองเกรดเฉลี่ยสะสมล่วงหน้า (What-If GPAX)</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>ทดลองปรับเกรดที่คาดว่าจะได้รับเพื่อดูผลกระทบต่อ GPAX และเกียรตินิยม</p>
            </div>
            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '10px 16px', borderRadius: 12, textAlign: 'right' }}>
              <div style={{ fontSize: '0.74rem', color: '#0369a1' }}>GPAX คาดการณ์</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284c7' }}>{simGpax.toFixed(2)}</div>
            </div>
          </div>
          {simCourses.map((sc, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
              <input
                className="form-control"
                style={{ flex: 2, minWidth: 200 }}
                value={sc.course_name_th}
                onChange={(e) => setSimCourses((prev) => prev.map((x, i) => (i === idx ? { ...x, course_name_th: e.target.value } : x)))}
              />
              <input
                type="number"
                className="form-control"
                style={{ width: 80 }}
                value={sc.credits}
                onChange={(e) => setSimCourses((prev) => prev.map((x, i) => (i === idx ? { ...x, credits: Number(e.target.value) } : x)))}
              />
              <select
                className="form-control"
                style={{ width: 100 }}
                value={sc.grade}
                onChange={(e) => setSimCourses((prev) => prev.map((x, i) => (i === idx ? { ...x, grade: e.target.value } : x)))}
              >
                {Object.keys(GRADE_POINTS).map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSimCourses((prev) => [...prev, { course_code: '43208 XXX', course_name_th: 'รายวิชาเพิ่มเติม', credits: 3, grade: 'A' }])}
          >
            + เพิ่มรายวิชาจำลอง
          </button>
        </div>
      )}

      {showAddGrade && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowAddGrade(false)}>
          <div className="modal-card" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <h3 className="modal-title">บันทึกผลการศึกษาประจำภาคเรียน</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddGrade(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <form onSubmit={handleSubmitGrades}>
              <div className="rt-grid-2">
                <div className="portal-form-group"><label>ปีการศึกษา</label><input className="form-control" value={acadYear} onChange={(e) => setAcadYear(e.target.value)} /></div>
                <div className="portal-form-group">
                  <label>ภาคเรียน</label>
                  <select className="form-control" value={sem} onChange={(e) => setSem(e.target.value)}>
                    <option value="1">ภาคเรียนที่ 1</option>
                    <option value="2">ภาคเรียนที่ 2</option>
                    <option value="3">ภาคฤดูร้อน</option>
                  </select>
                </div>
              </div>
              {gradeRows.map((row, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <select
                    className="form-control"
                    style={{ flex: 2 }}
                    value={row.course_code}
                    onChange={(e) => {
                      const c = db.courses.find((x) => x.course_code === e.target.value);
                      if (c) {
                        setGradeRows((prev) => prev.map((x, i) => (i === idx ? { course_code: c.course_code, course_name_th: c.course_name_th, credits: c.credits, grade: x.grade } : x)));
                      }
                    }}
                  >
                    {db.courses.map((c) => <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>{c.course_code} {c.course_name_th}</option>)}
                  </select>
                  <select
                    className="form-control"
                    style={{ width: 90 }}
                    value={row.grade}
                    onChange={(e) => setGradeRows((prev) => prev.map((x, i) => (i === idx ? { ...x, grade: e.target.value } : x)))}
                  >
                    {Object.keys(GRADE_POINTS).map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setGradeRows((prev) => [...prev, { course_code: db.courses[0].course_code, course_name_th: db.courses[0].course_name_th, credits: db.courses[0].credits, grade: 'A' }])}
              >
                + เพิ่มวิชา
              </button>
              <div className="modal-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowAddGrade(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">ส่งให้ตรวจสอบเกรด</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const AcademicMgmtView: React.FC = () => {
  const { db, currentUser, setActiveView, verifyTermGrades, saveCourse, deleteCourse } = useAppStore();
  const [tab, setTab] = useState<'verify' | 'catalog'>('verify');
  const [courseModal, setCourseModal] = useState<Course | null>(null);
  const [currFilter, setCurrFilter] = useState<string>('ALL');

  if (!currentUser) return null;

  const filteredCourses = db.courses.filter((c) => currFilter === 'ALL' || c.curriculum_id === currFilter);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ติดตามผลการเรียนและคลังหลักสูตร</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ตรวจยืนยันระเบียนผลการเรียนนักศึกษา และจัดการคลังรายวิชาหลักสูตร 2563 / 2568</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${tab === 'verify' ? 'active' : ''}`} onClick={() => setTab('verify')}>
          ตรวจยืนยันผลการเรียนนักศึกษา ({db.termGrades.filter((g) => g.status === 'pending').length} รอตรวจ)
        </button>
        <button type="button" className={`portal-tab-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
          คลังรายวิชาในหลักสูตร ({db.courses.length})
        </button>
      </div>

      {tab === 'verify' ? (
        <div className="glass-panel">
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>นักศึกษา</th><th>ภาคการศึกษา</th><th>GPA</th><th>สถานะ</th><th>ดำเนินการ</th></tr></thead>
              <tbody>
                {db.termGrades.map((g) => (
                  <tr key={g.id}>
                    <td><strong>{g.student_name}</strong><div style={{ fontSize: '0.74rem', color: '#64748b' }}>รหัส {g.student_id} · ชั้นปี {g.year_level}</div></td>
                    <td>{g.term_title} ({g.courses.length} วิชา)</td>
                    <td><strong>{g.gpa.toFixed(2)}</strong></td>
                    <td><span className={`badge-pill ${g.status === 'verified' ? 'badge-ok' : g.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{g.status}</span></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {g.status === 'pending' && (
                        <>
                          <button type="button" className="btn btn-sm btn-success" onClick={() => verifyTermGrades(g.id, 'verified')}>ยืนยันเกรด</button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => verifyTermGrades(g.id, 'rejected', 'กรุณาแนบหลักฐานใบเกรดเพิ่มเติม')}>ส่งแก้ไข</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <select className="form-control" style={{ maxWidth: 240 }} value={currFilter} onChange={(e) => setCurrFilter(e.target.value)}>
              <option value="ALL">ทุกหลักสูตร</option>
              <option value="CURR-2563">หลักสูตรใหม่ปี 2563</option>
              <option value="CURR-2568">หลักสูตรปรับปรุง 2568</option>
            </select>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setCourseModal({
                  curriculum_id: 'CURR-2568',
                  curriculum_name: 'หลักสูตรปรับปรุง 2568',
                  course_code: '43208 ',
                  course_name_th: '',
                  credits: 3,
                  recommended_year: '1',
                  recommended_term: '1',
                  category: 'วิชาชีพเฉพาะ',
                })
              }
            >
              + เพิ่มรายวิชาใหม่
            </button>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>หลักสูตร</th><th>รหัสวิชา</th><th>ชื่อรายวิชา</th><th>ชั้นปี/เทอม</th><th>หน่วยกิต</th><th>จัดการ</th></tr></thead>
              <tbody>
                {filteredCourses.map((c) => (
                  <tr key={`${c.curriculum_id}-${c.course_code}`}>
                    <td><span className="badge-pill badge-muted">{c.curriculum_id}</span></td>
                    <td><strong>{c.course_code}</strong></td>
                    <td>{c.course_name_th}</td>
                    <td>ปี {c.recommended_year} / เทอม {c.recommended_term}</td>
                    <td>{c.credits}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setCourseModal(c)}>แก้ไข</button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteCourse(c.curriculum_id, c.course_code)}>ลบ</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {courseModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setCourseModal(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">ข้อมูลรายวิชาในหลักสูตร</h3>
              <button type="button" className="modal-close-btn" onClick={() => setCourseModal(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="rt-grid-2">
              <div className="portal-form-group"><label>รหัสวิชา</label><input className="form-control" value={courseModal.course_code} onChange={(e) => setCourseModal({ ...courseModal, course_code: e.target.value })} /></div>
              <div className="portal-form-group"><label>หน่วยกิต</label><input type="number" className="form-control" value={courseModal.credits} onChange={(e) => setCourseModal({ ...courseModal, credits: Number(e.target.value) })} /></div>
            </div>
            <div className="portal-form-group"><label>ชื่อรายวิชา (ภาษาไทย)</label><input className="form-control" value={courseModal.course_name_th} onChange={(e) => setCourseModal({ ...courseModal, course_name_th: e.target.value })} /></div>
            <div className="rt-grid-2">
              <div className="portal-form-group">
                <label>หลักสูตร</label>
                <select className="form-control" value={courseModal.curriculum_id} onChange={(e) => setCourseModal({ ...courseModal, curriculum_id: e.target.value })}>
                  <option value="CURR-2563">CURR-2563</option>
                  <option value="CURR-2568">CURR-2568</option>
                </select>
              </div>
              <div className="portal-form-group">
                <label>ชั้นปีแนะนำ</label>
                <select className="form-control" value={courseModal.recommended_year} onChange={(e) => setCourseModal({ ...courseModal, recommended_year: e.target.value })}>
                  {['1', '2', '3', '4'].map((y) => <option key={y} value={y}>ปี {y}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setCourseModal(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveCourse(courseModal); setCourseModal(null); }}>บันทึก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
