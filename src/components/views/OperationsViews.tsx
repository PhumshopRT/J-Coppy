import React, { useMemo, useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';
import { AlumniRecord, ExamBlueprint, FixedCostBudget, WorkloadItem } from '../../types/rtpisc';

/* =========================================================================
   1. EXAM BLUEPRINT VIEW
   ========================================================================= */
export const BlueprintView: React.FC = () => {
  const { db, currentUser, setActiveView, saveBlueprint, deleteBlueprint } = useAppStore();
  const [editing, setEditing] = useState<ExamBlueprint | null>(null);
  if (!currentUser) return null;

  const createNew = () => {
    const c = db.courses.find((x) => x.course_code === '43208 458') || db.courses[0];
    setEditing({
      id: 'bp-' + Date.now(),
      course_code: c.course_code,
      course_name: c.course_name_th,
      curriculum_id: c.curriculum_id,
      academic_year: '2569',
      semester: '1',
      exam_type: 'Final',
      lec_pct: 70,
      lab_pct: 30,
      topics: [{ topic: 'หัวข้อบทเรียนที่ 1', hours: 3, mcq_remember: 5, mcq_understand: 5, mcq_apply: 5, essay_count: 1, practical_count: 1 }],
      created_by: currentUser.name,
      updated_at: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ตารางวิเคราะห์ข้อสอบ (Exam Blueprint)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ออกแบบจำนวนข้อสอบจำแนกตาม Bloom&apos;s Taxonomy และสัดส่วนชั่วโมงสอน</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={createNew}>+ สร้างตารางวิเคราะห์ข้อสอบ</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="glass-panel">
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>รายวิชา</th><th>การสอบ</th><th>สัดส่วน Lec/Lab</th><th>รวมข้อสอบปรนัย</th><th>ผู้จัดทำ</th><th>จัดการ</th></tr></thead>
            <tbody>
              {db.blueprints.map((bp) => {
                const totalMcq = bp.topics.reduce((s, t) => s + t.mcq_remember + t.mcq_understand + t.mcq_apply, 0);
                return (
                  <tr key={bp.id}>
                    <td><strong>{bp.course_code}</strong> {bp.course_name}</td>
                    <td><span className="badge-pill badge-info">{bp.exam_type} ({bp.semester}/{bp.academic_year})</span></td>
                    <td>{bp.lec_pct}% / {bp.lab_pct}%</td>
                    <td><strong>{totalMcq} ข้อ</strong></td>
                    <td>{bp.created_by}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setEditing(bp)}>แก้ไข/ดูรายละเอียด</button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteBlueprint(bp.id)}>ลบ</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
          <div className="modal-card" style={{ maxWidth: 820 }}>
            <div className="modal-header">
              <h3 className="modal-title">ตารางวิเคราะห์ข้อสอบ · {editing.course_code}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setEditing(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="rt-grid-3">
              <div className="portal-form-group">
                <label>รายวิชา</label>
                <select
                  className="form-control"
                  value={editing.course_code}
                  onChange={(e) => {
                    const c = db.courses.find((x) => x.course_code === e.target.value);
                    if (c) setEditing({ ...editing, course_code: c.course_code, course_name: c.course_name_th });
                  }}
                >
                  {db.courses.map((c) => <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>{c.course_code} {c.course_name_th}</option>)}
                </select>
              </div>
              <div className="portal-form-group">
                <label>ประเภทการสอบ</label>
                <select className="form-control" value={editing.exam_type} onChange={(e) => setEditing({ ...editing, exam_type: e.target.value as ExamBlueprint['exam_type'] })}>
                  <option value="Midterm">Midterm</option>
                  <option value="Final">Final</option>
                  <option value="Comprehensive">Comprehensive</option>
                </select>
              </div>
              <div className="portal-form-group">
                <label>สัดส่วน Lecture %</label>
                <input type="number" className="form-control" value={editing.lec_pct} onChange={(e) => setEditing({ ...editing, lec_pct: Number(e.target.value), lab_pct: 100 - Number(e.target.value) })} />
              </div>
            </div>

            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>หัวข้อเนื้อหา</th><th>ชม.</th><th>ความจำ</th><th>เข้าใจ</th><th>ประยุกต์</th><th>อัตนัย</th></tr></thead>
                <tbody>
                  {editing.topics.map((t, idx) => (
                    <tr key={idx}>
                      <td><input className="form-control" value={t.topic} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, topic: e.target.value } : x)) })} /></td>
                      <td><input type="number" className="form-control" style={{ width: 65 }} value={t.hours} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, hours: Number(e.target.value) } : x)) })} /></td>
                      <td><input type="number" className="form-control" style={{ width: 65 }} value={t.mcq_remember} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, mcq_remember: Number(e.target.value) } : x)) })} /></td>
                      <td><input type="number" className="form-control" style={{ width: 65 }} value={t.mcq_understand} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, mcq_understand: Number(e.target.value) } : x)) })} /></td>
                      <td><input type="number" className="form-control" style={{ width: 65 }} value={t.mcq_apply} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, mcq_apply: Number(e.target.value) } : x)) })} /></td>
                      <td><input type="number" className="form-control" style={{ width: 65 }} value={t.essay_count} onChange={(e) => setEditing({ ...editing, topics: editing.topics.map((x, i) => (i === idx ? { ...x, essay_count: Number(e.target.value) } : x)) })} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              style={{ marginTop: 8 }}
              onClick={() => setEditing({ ...editing, topics: [...editing.topics, { topic: 'หัวข้อใหม่', hours: 2, mcq_remember: 3, mcq_understand: 4, mcq_apply: 3, essay_count: 0, practical_count: 0 }] })}
            >
              + เพิ่มหัวข้อ
            </button>

            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setEditing(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>พิมพ์ Blueprint</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveBlueprint(editing); setEditing(null); }}>บันทึก Blueprint</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. FIXED COST BUDGET VIEW
   ========================================================================= */
export const FixedCostView: React.FC = () => {
  const { db, currentUser, setActiveView, saveBudget, requestExpense, decideExpense } = useAppStore();
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState<FixedCostBudget>({ id: '', course_code: '43208 458', course_name: '', fiscal_year: '2569', allocated_amount: 20000, owner_name: currentUser?.name || '' });
  const [expBudgetId, setExpBudgetId] = useState(db.budgets[0]?.id || 'bg-1');
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState<'ค่าตอบแทน/ค่าสอน' | 'วัสดุฝึกปฏิบัติการ' | 'ค่าเดินทาง/ดูงาน' | 'อื่นๆ'>('วัสดุฝึกปฏิบัติการ');
  const [expAmount, setExpAmount] = useState(1500);
  const [expQuarter, setExpQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q1');

  if (!currentUser) return null;

  const totalAllocated = db.budgets.reduce((s, b) => s + b.allocated_amount, 0);
  const totalApprovedSpent = db.expenses.filter((e) => e.status === 'approved').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ระบบบริหารงบประมาณรายวิชา (Fixed Cost)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ติดตามการจัดสรร การเบิกจ่ายตามไตรมาส และอนุมัติรายการเบิกจ่าย</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { setBudgetDraft({ id: 'bg-' + Date.now(), course_code: db.courses[0].course_code, course_name: db.courses[0].course_name_th, fiscal_year: '2569', allocated_amount: 20000, owner_name: currentUser.name }); setShowBudgetModal(true); }}>+ ตั้งงบรายวิชา</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowExpModal(true)}>+ บันทึกขอเบิกจ่าย</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="rt-kpi-grid-3">
        <div className="kpi-card"><div className="kpi-label">งบประมาณจัดสรรรวม</div><div className="kpi-value">{totalAllocated.toLocaleString()} ฿</div></div>
        <div className="kpi-card"><div className="kpi-label">เบิกจ่ายอนุมัติแล้ว</div><div className="kpi-value" style={{ color: '#059669' }}>{totalApprovedSpent.toLocaleString()} ฿</div></div>
        <div className="kpi-card"><div className="kpi-label">คงเหลือสุทธิ</div><div className="kpi-value" style={{ color: '#0284c7' }}>{(totalAllocated - totalApprovedSpent).toLocaleString()} ฿</div></div>
      </div>

      <div className="rt-grid-2">
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>วงเงินงบประมาณรายวิชา</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รายวิชา</th><th>จัดสรร</th><th>ใช้ไป</th><th>คงเหลือ</th></tr></thead>
              <tbody>
                {db.budgets.map((b) => {
                  const spent = db.expenses.filter((e) => e.budget_id === b.id && e.status === 'approved').reduce((s, e) => s + e.amount, 0);
                  return (
                    <tr key={b.id}>
                      <td><strong>{b.course_code}</strong><div style={{ fontSize: '0.73rem', color: '#64748b' }}>{b.course_name}</div></td>
                      <td>{b.allocated_amount.toLocaleString()}</td>
                      <td style={{ color: '#d97706' }}>{spent.toLocaleString()}</td>
                      <td style={{ color: '#059669', fontWeight: 700 }}>{(b.allocated_amount - spent).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติและอนุมัติการเบิกจ่าย</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รายการ</th><th>จำนวนเงิน</th><th>สถานะ</th><th>อนุมัติ</th></tr></thead>
              <tbody>
                {db.expenses.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.title}</strong><div style={{ fontSize: '0.73rem', color: '#64748b' }}>{e.course_code} · {e.quarter} · {e.category}</div></td>
                    <td><strong>{e.amount.toLocaleString()} ฿</strong></td>
                    <td><span className={`badge-pill ${e.status === 'approved' ? 'badge-ok' : e.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{e.status}</span></td>
                    <td>
                      {e.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button type="button" className="btn btn-sm btn-success" onClick={() => decideExpense(e.id, 'approved')}>อนุมัติ</button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => decideExpense(e.id, 'rejected')}>ปฏิเสธ</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showBudgetModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowBudgetModal(false)}>
          <div className="modal-card">
            <div className="modal-header"><h3 className="modal-title">ตั้งงบประมาณรายวิชา</h3><button type="button" className="modal-close-btn" onClick={() => setShowBudgetModal(false)}><i className="fa-solid fa-xmark" /></button></div>
            <div className="portal-form-group">
              <label>รายวิชา</label>
              <select className="form-control" value={budgetDraft.course_code} onChange={(e) => { const c = db.courses.find((x) => x.course_code === e.target.value); if (c) setBudgetDraft({ ...budgetDraft, course_code: c.course_code, course_name: c.course_name_th }); }}>
                {db.courses.map((c) => <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>{c.course_code} {c.course_name_th}</option>)}
              </select>
            </div>
            <div className="portal-form-group"><label>วงเงินจัดสรร (บาท)</label><input type="number" className="form-control" value={budgetDraft.allocated_amount} onChange={(e) => setBudgetDraft({ ...budgetDraft, allocated_amount: Number(e.target.value) })} /></div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowBudgetModal(false)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveBudget(budgetDraft); setShowBudgetModal(false); }}>บันทึกงบประมาณ</button>
            </div>
          </div>
        </div>
      )}

      {showExpModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowExpModal(false)}>
          <div className="modal-card">
            <div className="modal-header"><h3 className="modal-title">บันทึกการเบิกจ่ายงบประมาณ</h3><button type="button" className="modal-close-btn" onClick={() => setShowExpModal(false)}><i className="fa-solid fa-xmark" /></button></div>
            <div className="portal-form-group">
              <label>วงเงินรายวิชา</label>
              <select className="form-control" value={expBudgetId} onChange={(e) => setExpBudgetId(e.target.value)}>
                {db.budgets.map((b) => <option key={b.id} value={b.id}>{b.course_code} {b.course_name}</option>)}
              </select>
            </div>
            <div className="portal-form-group"><label>รายละเอียดค่าใช้จ่าย *</label><input className="form-control" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} required /></div>
            <div className="rt-grid-3">
              <div className="portal-form-group"><label>หมวดหมู่</label><select className="form-control" value={expCat} onChange={(e) => setExpCat(e.target.value as typeof expCat)}><option value="วัสดุฝึกปฏิบัติการ">วัสดุฝึกปฏิบัติการ</option><option value="ค่าตอบแทน/ค่าสอน">ค่าตอบแทน/ค่าสอน</option><option value="ค่าเดินทาง/ดูงาน">ค่าเดินทาง/ดูงาน</option><option value="อื่นๆ">อื่นๆ</option></select></div>
              <div className="portal-form-group"><label>ไตรมาส</label><select className="form-control" value={expQuarter} onChange={(e) => setExpQuarter(e.target.value as typeof expQuarter)}><option value="Q1">Q1</option><option value="Q2">Q2</option><option value="Q3">Q3</option><option value="Q4">Q4</option></select></div>
              <div className="portal-form-group"><label>จำนวนเงิน (บาท)</label><input type="number" className="form-control" value={expAmount} onChange={(e) => setExpAmount(Number(e.target.value))} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowExpModal(false)}>ยกเลิก</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const b = db.budgets.find((x) => x.id === expBudgetId) || db.budgets[0];
                  requestExpense({ budget_id: b.id, course_code: b.course_code, course_name: b.course_name, title: expTitle || 'ค่าใช้จ่ายรายวิชา', category: expCat, amount: expAmount, expense_date: new Date().toISOString().slice(0, 10), quarter: expQuarter, requester: currentUser.name });
                  setShowExpModal(false);
                  setExpTitle('');
                }}
              >
                ส่งคำขอเบิกจ่าย
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. WORKLOAD VIEW
   ========================================================================= */
export const WorkloadView: React.FC = () => {
  const { db, currentUser, setActiveView, saveWorkload, deleteWorkload, toggleWorkloadCompleted } = useAppStore();
  const [yearFilter, setYearFilter] = useState('ALL');
  const [modalItem, setModalItem] = useState<WorkloadItem | null>(null);
  if (!currentUser) return null;

  const isStaff = currentUser.role !== 'student';
  const list = db.workloads.filter((w) => yearFilter === 'ALL' || w.target_year === yearFilter);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ระบบติดตามภาระงานและการส่งงานนักศึกษา</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ปฏิทินภาระงานรายสัปดาห์และจัดการความสมดุลชั่วโมงนอกเวลา</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isStaff && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setModalItem({
                  id: 'wl-' + Date.now(),
                  course_code: db.courses[0].course_code,
                  course_name: db.courses[0].course_name_th,
                  title: '',
                  description: '',
                  target_year: '4',
                  assigned_date: new Date().toISOString().slice(0, 10),
                  due_date: new Date().toISOString().slice(0, 10),
                  estimated_hours: 2,
                  instructor: currentUser.name,
                  type: 'งานเดี่ยว',
                })
              }
            >
              + มอบหมายภาระงานใหม่
            </button>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="portal-tabs">
        {['ALL', '1', '2', '3', '4'].map((yr) => (
          <button key={yr} type="button" className={`portal-tab-btn ${yearFilter === yr ? 'active' : ''}`} onClick={() => setYearFilter(yr)}>
            {yr === 'ALL' ? 'ทุกชั้นปี' : `ชั้นปีที่ ${yr}`}
          </button>
        ))}
      </div>

      <div className="rt-grid-2">
        {list.map((w) => (
          <div key={w.id} className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="badge-pill badge-info">{w.course_code} · ปี {w.target_year}</span>
              <span className="badge-pill badge-muted">{w.type} · ~{w.estimated_hours} ชม.</span>
            </div>
            <h4 style={{ margin: '6px 0 4px', fontSize: '0.96rem' }}>{w.title}</h4>
            <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: '#475569' }}>{w.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: '0.78rem', color: '#64748b' }}>
              <span>กำหนดส่ง: <strong>{w.due_date}</strong> · {w.instructor}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className={`btn btn-sm ${w.completed_by_student ? 'btn-success' : 'btn-outline'}`} onClick={() => toggleWorkloadCompleted(w.id)}>
                  <i className="fa-solid fa-check" /> {w.completed_by_student ? 'ส่งงานแล้ว' : 'ทำเครื่องหมายว่าส่งแล้ว'}
                </button>
                {isStaff && (
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteWorkload(w.id)}>ลบ</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalItem && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setModalItem(null)}>
          <div className="modal-card">
            <div className="modal-header"><h3 className="modal-title">มอบหมายภาระงานนักศึกษา</h3><button type="button" className="modal-close-btn" onClick={() => setModalItem(null)}><i className="fa-solid fa-xmark" /></button></div>
            <div className="portal-form-group"><label>หัวข้องาน *</label><input className="form-control" value={modalItem.title} onChange={(e) => setModalItem({ ...modalItem, title: e.target.value })} /></div>
            <div className="portal-form-group"><label>รายละเอียด</label><textarea className="form-control" rows={2} value={modalItem.description} onChange={(e) => setModalItem({ ...modalItem, description: e.target.value })} /></div>
            <div className="rt-grid-3">
              <div className="portal-form-group"><label>ชั้นปี</label><select className="form-control" value={modalItem.target_year} onChange={(e) => setModalItem({ ...modalItem, target_year: e.target.value })}>{['1', '2', '3', '4'].map((y) => <option key={y} value={y}>ปี {y}</option>)}</select></div>
              <div className="portal-form-group"><label>กำหนดส่ง</label><input type="date" className="form-control" value={modalItem.due_date} onChange={(e) => setModalItem({ ...modalItem, due_date: e.target.value })} /></div>
              <div className="portal-form-group"><label>ชั่วโมงประมาณการ</label><input type="number" className="form-control" value={modalItem.estimated_hours} onChange={(e) => setModalItem({ ...modalItem, estimated_hours: Number(e.target.value) })} /></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setModalItem(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveWorkload(modalItem); setModalItem(null); }}>บันทึกภาระงาน</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   4. ALUMNI DIRECTORY VIEW
   ========================================================================= */
export const AlumniDirectoryView: React.FC = () => {
  const { db, currentUser, setActiveView, saveAlumni } = useAppStore();
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'grid' | 'table'>('grid');
  const [detail, setDetail] = useState<AlumniRecord | null>(null);
  const [editModal, setEditModal] = useState<AlumniRecord | null>(null);

  if (!currentUser) return null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.alumni;
    return db.alumni.filter((a) => a.name.toLowerCase().includes(q) || a.workplace.toLowerCase().includes(q) || a.province.toLowerCase().includes(q) || a.expertise.toLowerCase().includes(q));
  }, [db.alumni, search]);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ทำเนียบศิษย์เก่า สาขาวิชารังสีเทคนิค</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>สถาบันพระบรมราชชนก · เครือข่ายศิษย์เก่าทั่วประเทศ</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              setEditModal({
                id: 'al-' + Date.now(),
                student_id: currentUser.student_id || '',
                name: currentUser.name,
                batch: 'รุ่นที่ 21',
                grad_year: '2569',
                workplace: '',
                province: '',
                position: 'นักรังสีเทคนิคปฏิบัติการ',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
                expertise: '',
              })
            }
          >
            + ลงทะเบียน / อัปเดตข้อมูลศิษย์เก่า
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <input className="form-control" style={{ maxWidth: 340 }} placeholder="ค้นหาชื่อ, โรงพยาบาล, จังหวัด, ความเชี่ยวชาญ..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className={`btn btn-sm ${mode === 'grid' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('grid')}>การ์ด</button>
            <button type="button" className={`btn btn-sm ${mode === 'table' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('table')}>ตาราง</button>
          </div>
        </div>

        {mode === 'grid' ? (
          <div className="rt-grid-2">
            {filtered.map((a) => (
              <div key={a.id} className="glass-card glass-card-hover" style={{ cursor: 'pointer' }} onClick={() => setDetail(a)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge-pill badge-info">{a.batch} (ปี {a.grad_year})</span>
                  <span className="badge-pill badge-muted">{a.province}</span>
                </div>
                <h4 style={{ margin: '4px 0', fontSize: '1rem' }}>{a.name}</h4>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0284c7' }}>{a.workplace}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>{a.position} · {a.expertise}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รุ่น</th><th>ชื่อ-นามสกุล</th><th>สถานที่ปฏิบัติงาน</th><th>จังหวัด</th><th>ความเชี่ยวชาญ</th></tr></thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} style={{ cursor: 'pointer' }} onClick={() => setDetail(a)}>
                    <td>{a.batch}</td>
                    <td><strong>{a.name}</strong></td>
                    <td>{a.workplace}</td>
                    <td>{a.province}</td>
                    <td>{a.expertise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">{detail.name}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setDetail(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
              <div><strong>รุ่น / ปีที่สำเร็จการศึกษา:</strong> {detail.batch} (พ.ศ. {detail.grad_year})</div>
              <div><strong>สถานที่ทำงาน:</strong> {detail.workplace} ({detail.province})</div>
              <div><strong>ตำแหน่ง:</strong> {detail.position}</div>
              <div><strong>ความเชี่ยวชาญ:</strong> {detail.expertise}</div>
              <div><strong>ติดต่อ:</strong> {detail.email} · {detail.phone}</div>
            </div>
          </div>
        </div>
      )}

      {editModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setEditModal(null)}>
          <div className="modal-card">
            <div className="modal-header"><h3 className="modal-title">บันทึกข้อมูลศิษย์เก่า</h3><button type="button" className="modal-close-btn" onClick={() => setEditModal(null)}><i className="fa-solid fa-xmark" /></button></div>
            <div className="portal-form-group"><label>ชื่อ-นามสกุล</label><input className="form-control" value={editModal.name} onChange={(e) => setEditModal({ ...editModal, name: e.target.value })} /></div>
            <div className="rt-grid-2">
              <div className="portal-form-group"><label>รุ่น</label><input className="form-control" value={editModal.batch} onChange={(e) => setEditModal({ ...editModal, batch: e.target.value })} /></div>
              <div className="portal-form-group"><label>จังหวัด</label><input className="form-control" value={editModal.province} onChange={(e) => setEditModal({ ...editModal, province: e.target.value })} /></div>
            </div>
            <div className="portal-form-group"><label>สถานที่ทำงาน / โรงพยาบาล</label><input className="form-control" value={editModal.workplace} onChange={(e) => setEditModal({ ...editModal, workplace: e.target.value })} /></div>
            <div className="portal-form-group"><label>ตำแหน่ง & ความเชี่ยวชาญ</label><input className="form-control" value={editModal.expertise} onChange={(e) => setEditModal({ ...editModal, expertise: e.target.value })} /></div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setEditModal(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { saveAlumni(editModal); setEditModal(null); }}>บันทึกข้อมูล</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
