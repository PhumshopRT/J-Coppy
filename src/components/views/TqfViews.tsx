import React, { useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';
import { TQFCLOItem, TQFDocument } from '../../types/rtpisc';

const TQF_STATUS_LABEL: Record<TQFDocument['status'], { label: string; cls: string }> = {
  draft: { label: 'แบบร่าง', cls: 'badge-muted' },
  peer_review: { label: 'รอผู้วิพากษ์', cls: 'badge-warn' },
  revision_needed: { label: 'ส่งกลับแก้ไข', cls: 'badge-bad' },
  director_review: { label: 'รอ ปธ.หลักสูตรอนุมัติ', cls: 'badge-info' },
  approved: { label: 'อนุมัติใช้งานแล้ว', cls: 'badge-ok' },
};

/* =========================================================================
   1. STANDARDS HUB VIEW
   ========================================================================= */
export const StandardsHubView: React.FC = () => {
  const { currentUser, setActiveView } = useAppStore();
  const [previewDoc, setPreviewDoc] = useState<'tqf3' | 'tqf4' | 'tqf5' | 'tqf6' | null>(null);
  if (!currentUser) return null;

  const cards: { key: 'tqf3' | 'tqf4' | 'tqf5' | 'tqf6'; title: string; sub: string; desc: string; color: string; target: 'tqf_view' }[] = [
    { key: 'tqf3', title: 'มคอ. 3 (ประมวลรายวิชาภาคทฤษฎี)', sub: 'Course Specification', desc: 'รายละเอียดรายวิชา CLOs แผนการสอน 15 สัปดาห์ และเกณฑ์การประเมิน', color: '#0284c7', target: 'tqf_view' },
    { key: 'tqf4', title: 'มคอ. 4 (ประมวลรายวิชาฝึกปฏิบัติการ)', sub: 'Field Experience Specification', desc: 'แหล่งฝึก โรงพยาบาล พี่เลี้ยง การหมุนเวียนฐานฝึก และการประเมินภาคสนาม', color: '#7c3aed', target: 'tqf_view' },
    { key: 'tqf5', title: 'มคอ. 5 (รายงานผลการดำเนินการ)', sub: 'Course Report', desc: 'สรุปเกรด การกระจายคะแนน ผลการทวนสอบ CLOs และแผนปรับปรุง', color: '#059669', target: 'tqf_view' },
    { key: 'tqf6', title: 'มคอ. 6 (รายงานผลฝึกประสบการณ์)', sub: 'Field Experience Report', desc: 'สรุปผลสัมฤทธิ์การฝึกงานโรงพยาบาล และข้อเสนอแนะแหล่งฝึก', color: '#d97706', target: 'tqf_view' },
  ];

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-award" style={{ color: '#0284c7', marginRight: 8 }} />
            ศูนย์มาตรฐานรายวิชา (มคอ. 3 – 6)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>โครงสร้างมาตรฐานหลักสูตร ระดับปริญญาตรี สาขาวิชารังสีเทคนิค</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-2">
        {cards.map((c) => (
          <div key={c.key} className="glass-card" style={{ borderTop: `4px solid ${c.color}` }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: c.color }}>{c.sub}</div>
            <h3 style={{ margin: '4px 0', fontSize: '1.05rem' }}>{c.title}</h3>
            <p style={{ margin: '0 0 14px', fontSize: '0.83rem', color: '#64748b' }}>{c.desc}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-sm btn-primary" style={{ background: c.color }} onClick={() => setActiveView(c.target)}>
                เปิดระบบจัดทำ
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setPreviewDoc(c.key)}>
                ดูโครงสร้างหมวด
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewDoc && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setPreviewDoc(null)}>
          <div className="modal-card" style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <h3 className="modal-title">โครงสร้างมาตรฐาน {previewDoc.toUpperCase()}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setPreviewDoc(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <ul style={{ fontSize: '0.86rem', lineHeight: 1.8, color: '#334155', paddingLeft: 20 }}>
              <li>หมวดที่ 1: ข้อมูลทั่วไป (รหัสวิชา หน่วยกิต อาจารย์ผู้รับผิดชอบ)</li>
              <li>หมวดที่ 2: จุดมุ่งหมายและวัตถุประสงค์รายวิชา</li>
              <li>หมวดที่ 3: ลักษณะและการดำเนินการ (ชั่วโมงบรรยาย ปฏิบัติ ศึกษาด้วยตนเอง)</li>
              <li>หมวดที่ 4: การพัฒนาผลการเรียนรู้ของนักศึกษา (CLOs & PLO Mapping)</li>
              <li>หมวดที่ 5: แผนการสอน 15 สัปดาห์ และแผนการประเมินผลการเรียนรู้</li>
              <li>หมวดที่ 6: ทรัพยากรประกอบการเรียนและงบประมาณ Fixed Cost</li>
              <li>หมวดที่ 7: การประเมินรายวิชาและกระบวนการทวนสอบมาตรฐาน</li>
            </ul>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={() => { setPreviewDoc(null); setActiveView('tqf_view'); }}>ไปที่ระบบจัดทำ มคอ.</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. MY COURSES VIEW
   ========================================================================= */
export const MyCoursesView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  const [roleTab, setRoleTab] = useState<'responsible' | 'practice' | 'preceptor' | 'mentor'>('responsible');
  if (!currentUser) return null;

  const myCourses = db.courses.slice(0, 12);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-book-bookmark" style={{ color: '#0284c7', marginRight: 8 }} />
            รายวิชาที่รับผิดชอบ (My Courses Hub)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>จัดการเอกสาร มคอ.3-5 ตารางวิเคราะห์ข้อสอบ และภาระงานตามบทบาทในรายวิชา</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${roleTab === 'responsible' ? 'active' : ''}`} onClick={() => setRoleTab('responsible')}>อาจารย์ผู้รับผิดชอบรายวิชา</button>
        <button type="button" className={`portal-tab-btn ${roleTab === 'practice' ? 'active' : ''}`} onClick={() => setRoleTab('practice')}>อาจารย์ผู้สอนภาคปฏิบัติ</button>
        <button type="button" className={`portal-tab-btn ${roleTab === 'preceptor' ? 'active' : ''}`} onClick={() => setRoleTab('preceptor')}>อาจารย์นิเทศแหล่งฝึก</button>
        <button type="button" className={`portal-tab-btn ${roleTab === 'mentor' ? 'active' : ''}`} onClick={() => setRoleTab('mentor')}>อาจารย์ที่ปรึกษา/พี่เลี้ยง</button>
      </div>

      <div className="rt-grid-3">
        {myCourses.map((c) => {
          const tqf = db.tqfDocs.find((d) => d.course_code === c.course_code);
          return (
            <div key={`${c.curriculum_id}-${c.course_code}`} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="badge-pill badge-info">{c.course_code}</span>
                <span className={`badge-pill ${tqf ? TQF_STATUS_LABEL[tqf.status].cls : 'badge-muted'}`}>
                  {tqf ? TQF_STATUS_LABEL[tqf.status].label : 'ยังไม่จัดทำ มคอ.'}
                </span>
              </div>
              <h4 style={{ margin: '6px 0 4px', fontSize: '0.94rem' }}>{c.course_name_th}</h4>
              <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: 12 }}>
                ชั้นปี {c.recommended_year} · {c.credits} หน่วยกิต · {c.category}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => setActiveView('tqf_view', { courseCode: c.course_code })}>
                  จัดทำ มคอ.
                </button>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('blueprint_view')}>
                  ผังข้อสอบ
                </button>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => setActiveView('workload_view')}>
                  ภาระงาน
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   3. TQF 3 / 4 / 5 FULL EDITOR & PEER REVIEW VIEW
   ========================================================================= */
export const TqfView: React.FC = () => {
  const { db, currentUser, setActiveView, saveTqfDoc, deleteTqfDoc, addToast } = useAppStore();
  const [mainTab, setMainTab] = useState<'my' | 'assigned'>('my');
  const [editingDoc, setEditingDoc] = useState<TQFDocument | null>(null);
  const [editorSection, setEditorSection] = useState<number>(1);
  const [previewDoc, setPreviewDoc] = useState<TQFDocument | null>(null);
  const [reviewDoc, setReviewDoc] = useState<TQFDocument | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewVerdict, setReviewVerdict] = useState<'pass' | 'revise'>('pass');

  if (!currentUser) return null;

  const startNewTqf = (tqfType: TQFDocument['tqf_type']) => {
    const firstCourse = db.courses.find((c) => c.course_code === '43208 458') || db.courses[0];
    setEditingDoc({
      id: `${tqfType === 'มคอ.3' ? 'TQF3' : tqfType === 'มคอ.4' ? 'TQF4' : 'TQF5'}-${Date.now()}`,
      tqf_type: tqfType,
      course_code: firstCourse.course_code,
      course_name_th: firstCourse.course_name_th,
      course_name_en: firstCourse.course_name_en || 'Radiological Technology Course',
      credits: `${firstCourse.credits}(${firstCourse.credits}-0-${firstCourse.credits * 2})`,
      curriculum_id: firstCourse.curriculum_id,
      academic_year: '2569',
      semester: '1',
      instructor_responsible: currentUser.name,
      co_instructors: [],
      level: `ชั้นปีที่ ${firstCourse.recommended_year}`,
      study_location: 'วิทยาลัยเทคโนโลยีทางการแพทย์ และสาธารณสุข กาญจนาภิเษก',
      aims: '',
      description_th: '',
      clos: [
        { code: 'CLO1', description: 'อธิบายหลักการพื้นฐานทางทฤษฎีที่เกี่ยวข้องได้ถูกต้อง', domain: 'ความรู้ (Knowledge)', plo_refs: ['PLO1'] },
      ],
      weeks: [
        { week: 1, topic: 'ปฐมนิเทศรายวิชาและบทนำ', teach_type: 'บรรยาย', lec_hours: 2, lab_hours: 0, clo_codes: ['CLO1'] },
      ],
      assessments: [
        { name: 'สอบกลางภาค', clos: ['CLO1'], week: 'สัปดาห์ที่ 8', weight: 40 },
        { name: 'สอบปลายภาค', clos: ['CLO1'], week: 'สัปดาห์ที่ 16', weight: 60 },
      ],
      fixed_cost_total: 12000,
      status: 'draft',
      updated_at: new Date().toISOString().slice(0, 10),
    });
    setEditorSection(1);
  };

  const handleSaveEditor = (targetStatus: TQFDocument['status']) => {
    if (!editingDoc) return;
    if (!editingDoc.course_code || !editingDoc.course_name_th) {
      addToast('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุรหัสวิชาและชื่อวิชาก่อนบันทึก', 'warning');
      return;
    }
    saveTqfDoc({ ...editingDoc, status: targetStatus, updated_at: new Date().toISOString().slice(0, 10) });
    setEditingDoc(null);
  };

  const handleSubmitPeerReview = () => {
    if (!reviewDoc) return;
    saveTqfDoc({
      ...reviewDoc,
      status: reviewVerdict === 'pass' ? 'director_review' : 'revision_needed',
      reviewer_name: currentUser.name,
      review_verdict: reviewVerdict,
      review_comment: reviewComment || (reviewVerdict === 'pass' ? 'ผ่านเกณฑ์มาตรฐาน มคอ.' : 'กรุณาปรับแก้ไขตามข้อเสนอแนะ'),
      updated_at: new Date().toISOString().slice(0, 10),
    });
    setReviewDoc(null);
    setReviewComment('');
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-book-open-reader" style={{ color: '#0284c7', marginRight: 8 }} />
            ระบบจัดการมาตรฐานรายวิชา (มคอ.3 / มคอ.4 / มคอ.5)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>จัดทำเอกสารมาตรฐานรายวิชา เชื่อมโยง CLOs-PLOs และส่งวิพากษ์ออนไลน์</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => startNewTqf('มคอ.3')}>+ สร้าง มคอ.3</button>
          <button type="button" className="btn btn-sm" style={{ background: '#7c3aed', color: '#fff' }} onClick={() => startNewTqf('มคอ.4')}>+ สร้าง มคอ.4</button>
          <button type="button" className="btn btn-sm" style={{ background: '#059669', color: '#fff' }} onClick={() => startNewTqf('มคอ.5')}>+ สร้าง มคอ.5</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${mainTab === 'my' ? 'active' : ''}`} onClick={() => setMainTab('my')}>
          เอกสาร มคอ. ของสาขา ({db.tqfDocs.length})
        </button>
        <button type="button" className={`portal-tab-btn ${mainTab === 'assigned' ? 'active' : ''}`} onClick={() => setMainTab('assigned')}>
          รายวิชาที่ได้รับมอบหมายให้วิพากษ์ ({db.tqfDocs.filter((d) => d.status === 'peer_review').length})
        </button>
      </div>

      {mainTab === 'my' ? (
        <div className="glass-panel">
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ประเภท</th><th>รายวิชา</th><th>ผู้รับผิดชอบ</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
              <tbody>
                {db.tqfDocs.map((d) => (
                  <tr key={d.id}>
                    <td><span className="badge-pill badge-info">{d.tqf_type}</span></td>
                    <td><strong>{d.course_code}</strong> {d.course_name_th}<div style={{ fontSize: '0.74rem', color: '#64748b' }}>ภาค {d.semester}/{d.academic_year} · {d.clos.length} CLOs</div></td>
                    <td>{d.instructor_responsible}</td>
                    <td><span className={`badge-pill ${TQF_STATUS_LABEL[d.status].cls}`}>{TQF_STATUS_LABEL[d.status].label}</span></td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => { setEditingDoc(d); setEditorSection(1); }}>แก้ไข</button>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setPreviewDoc(d)}><i className="fa-solid fa-print" /></button>
                      {d.status === 'draft' && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteTqfDoc(d.id)}>ลบ</button>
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
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>รายการ มคอ. ที่รอผู้ทรงคุณวุฒิวิพากษ์</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ประเภท</th><th>รายวิชา</th><th>ผู้จัดทำ</th><th>ดำเนินการวิพากษ์</th></tr></thead>
              <tbody>
                {db.tqfDocs.filter((d) => d.status === 'peer_review').map((d) => (
                  <tr key={d.id}>
                    <td><span className="badge-pill badge-warn">{d.tqf_type}</span></td>
                    <td><strong>{d.course_code}</strong> {d.course_name_th}</td>
                    <td>{d.instructor_responsible}</td>
                    <td>
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => setReviewDoc(d)}>เปิดแบบประเมินวิพากษ์</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Multi-Section Editor Modal */}
      {editingDoc && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setEditingDoc(null)}>
          <div className="modal-card" style={{ maxWidth: 820 }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">แบบฟอร์มจัดทำ {editingDoc.tqf_type} · {editingDoc.course_code}</h3>
                <p className="modal-subtitle">{editingDoc.course_name_th}</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setEditingDoc(null)}><i className="fa-solid fa-xmark" /></button>
            </div>

            <div className="portal-tabs">
              {[
                { num: 1, label: '1. ข้อมูลทั่วไป' },
                { num: 2, label: '2. จุดมุ่งหมาย' },
                { num: 3, label: '3. CLOs & PLO' },
                { num: 4, label: '4. แผนสอน & ประเมินผล' },
              ].map((s) => (
                <button key={s.num} type="button" className={`portal-tab-btn ${editorSection === s.num ? 'active' : ''}`} onClick={() => setEditorSection(s.num)}>
                  {s.label}
                </button>
              ))}
            </div>

            {editorSection === 1 && (
              <div>
                <div className="rt-grid-2">
                  <div className="portal-form-group">
                    <label>เลือกรายวิชาจากคลังหลักสูตร</label>
                    <select
                      className="form-control"
                      value={editingDoc.course_code}
                      onChange={(e) => {
                        const c = db.courses.find((x) => x.course_code === e.target.value);
                        if (c) setEditingDoc({ ...editingDoc, course_code: c.course_code, course_name_th: c.course_name_th, curriculum_id: c.curriculum_id });
                      }}
                    >
                      {db.courses.map((c) => <option key={`${c.curriculum_id}-${c.course_code}`} value={c.course_code}>{c.course_code} {c.course_name_th}</option>)}
                    </select>
                  </div>
                  <div className="portal-form-group"><label>หน่วยกิต</label><input className="form-control" value={editingDoc.credits} onChange={(e) => setEditingDoc({ ...editingDoc, credits: e.target.value })} /></div>
                </div>
                <div className="rt-grid-3">
                  <div className="portal-form-group"><label>อาจารย์ผู้รับผิดชอบ</label><input className="form-control" value={editingDoc.instructor_responsible} onChange={(e) => setEditingDoc({ ...editingDoc, instructor_responsible: e.target.value })} /></div>
                  <div className="portal-form-group"><label>ภาคเรียน</label><input className="form-control" value={editingDoc.semester} onChange={(e) => setEditingDoc({ ...editingDoc, semester: e.target.value })} /></div>
                  <div className="portal-form-group"><label>ปีการศึกษา</label><input className="form-control" value={editingDoc.academic_year} onChange={(e) => setEditingDoc({ ...editingDoc, academic_year: e.target.value })} /></div>
                </div>
                <div className="portal-form-group"><label>สถานที่เรียน / แหล่งฝึก</label><input className="form-control" value={editingDoc.study_location} onChange={(e) => setEditingDoc({ ...editingDoc, study_location: e.target.value })} /></div>
              </div>
            )}

            {editorSection === 2 && (
              <div>
                <div className="portal-form-group"><label>จุดมุ่งหมายของรายวิชา (Aims & Objectives)</label><textarea className="form-control" rows={3} value={editingDoc.aims} onChange={(e) => setEditingDoc({ ...editingDoc, aims: e.target.value })} /></div>
                <div className="portal-form-group"><label>คำอธิบายรายวิชา (Course Description)</label><textarea className="form-control" rows={4} value={editingDoc.description_th} onChange={(e) => setEditingDoc({ ...editingDoc, description_th: e.target.value })} /></div>
              </div>
            )}

            {editorSection === 3 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong>ผลลัพธ์การเรียนรู้ระดับรายวิชา (CLOs)</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => {
                      const nextCode = `CLO${editingDoc.clos.length + 1}`;
                      const item: TQFCLOItem = { code: nextCode, description: '', domain: 'ความรู้ (Knowledge)', plo_refs: ['PLO1'] };
                      setEditingDoc({ ...editingDoc, clos: [...editingDoc.clos, item] });
                    }}
                  >
                    + เพิ่ม CLO
                  </button>
                </div>
                {editingDoc.clos.map((clo, idx) => (
                  <div key={clo.code} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge-pill badge-info">{clo.code}</span>
                    <input
                      className="form-control"
                      style={{ flex: 2, minWidth: 200 }}
                      placeholder="คำอธิบายผลลัพธ์การเรียนรู้..."
                      value={clo.description}
                      onChange={(e) =>
                        setEditingDoc({
                          ...editingDoc,
                          clos: editingDoc.clos.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)),
                        })
                      }
                    />
                    <select
                      className="form-control"
                      style={{ width: 170 }}
                      value={clo.domain}
                      onChange={(e) =>
                        setEditingDoc({
                          ...editingDoc,
                          clos: editingDoc.clos.map((x, i) => (i === idx ? { ...x, domain: e.target.value } : x)),
                        })
                      }
                    >
                      <option value="ความรู้ (Knowledge)">ความรู้ (Knowledge)</option>
                      <option value="ทักษะทางปัญญา/ปฏิบัติ">ทักษะทางปัญญา/ปฏิบัติ</option>
                      <option value="คุณธรรม จริยธรรม">คุณธรรม จริยธรรม</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            {editorSection === 4 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <strong>แผนการประเมินผลการเรียนรู้ (รวม {editingDoc.assessments.reduce((s, a) => s + a.weight, 0)}%)</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() =>
                      setEditingDoc({
                        ...editingDoc,
                        assessments: [...editingDoc.assessments, { name: 'งานมอบหมาย', clos: ['CLO1'], week: 'สัปดาห์ที่ 12', weight: 10 }],
                      })
                    }
                  >
                    + เพิ่มกิจกรรมประเมิน
                  </button>
                </div>
                {editingDoc.assessments.map((a, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input className="form-control" style={{ flex: 2 }} value={a.name} onChange={(e) => setEditingDoc({ ...editingDoc, assessments: editingDoc.assessments.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)) })} />
                    <input className="form-control" style={{ flex: 1 }} value={a.week} onChange={(e) => setEditingDoc({ ...editingDoc, assessments: editingDoc.assessments.map((x, i) => (i === idx ? { ...x, week: e.target.value } : x)) })} />
                    <input type="number" className="form-control" style={{ width: 85 }} value={a.weight} onChange={(e) => setEditingDoc({ ...editingDoc, assessments: editingDoc.assessments.map((x, i) => (i === idx ? { ...x, weight: Number(e.target.value) } : x)) })} />
                  </div>
                ))}
                <div className="portal-form-group" style={{ marginTop: 12 }}>
                  <label>งบประมาณ Fixed Cost ประจำรายวิชา (บาท)</label>
                  <input type="number" className="form-control" style={{ maxWidth: 200 }} value={editingDoc.fixed_cost_total} onChange={(e) => setEditingDoc({ ...editingDoc, fixed_cost_total: Number(e.target.value) })} />
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setEditingDoc(null)}>ปิด</button>
              <button type="button" className="btn btn-outline" onClick={() => handleSaveEditor('draft')}>บันทึกแบบร่าง</button>
              <button type="button" className="btn btn-primary" onClick={() => handleSaveEditor('peer_review')}>
                <i className="fa-solid fa-paper-plane" /> ส่งผู้ทรงคุณวุฒิวิพากษ์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Peer Review Modal */}
      {reviewDoc && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setReviewDoc(null)}>
          <div className="modal-card" style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <h3 className="modal-title">วิพากษ์เอกสาร {reviewDoc.tqf_type} · {reviewDoc.course_code}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setReviewDoc(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 10, fontSize: '0.84rem', marginBottom: 12 }}>
              <div><strong>ชื่อวิชา:</strong> {reviewDoc.course_name_th}</div>
              <div><strong>จุดมุ่งหมาย:</strong> {reviewDoc.aims || '-'}</div>
              <div><strong>จำนวน CLOs:</strong> {reviewDoc.clos.length} ข้อ</div>
            </div>
            <div className="portal-form-group">
              <label>ผลการวิพากษ์</label>
              <select className="form-control" value={reviewVerdict} onChange={(e) => setReviewVerdict(e.target.value as 'pass' | 'revise')}>
                <option value="pass">ผ่านการวิพากษ์ (ส่งประธานหลักสูตรอนุมัติ)</option>
                <option value="revise">ส่งกลับให้อาจารย์ผู้สอนปรับแก้ไข</option>
              </select>
            </div>
            <div className="portal-form-group">
              <label>ข้อคิดเห็นและข้อเสนอแนะ</label>
              <textarea className="form-control" rows={3} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="ระบุข้อเสนอแนะเชิงวิชาการ..." />
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setReviewDoc(null)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={handleSubmitPeerReview}>ยืนยันผลการวิพากษ์</button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Preview Modal */}
      {previewDoc && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setPreviewDoc(null)}>
          <div className="modal-card" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <h3 className="modal-title">พรีวิวเอกสาร {previewDoc.tqf_type} ({previewDoc.course_code})</h3>
              <button type="button" className="modal-close-btn" onClick={() => setPreviewDoc(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 20, fontSize: '0.86rem', lineHeight: 1.65 }}>
              <div style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', marginBottom: 10 }}>
                {previewDoc.tqf_type} · {previewDoc.course_code} {previewDoc.course_name_th}
              </div>
              <div><strong>ชื่อภาษาอังกฤษ:</strong> {previewDoc.course_name_en}</div>
              <div><strong>หน่วยกิต:</strong> {previewDoc.credits} · <strong>อาจารย์ผู้รับผิดชอบ:</strong> {previewDoc.instructor_responsible}</div>
              <div><strong>คำอธิบายรายวิชา:</strong> {previewDoc.description_th || '-'}</div>
              <hr style={{ margin: '10px 0', borderColor: '#e2e8f0' }} />
              <strong>CLOs:</strong>
              <ul>{previewDoc.clos.map((c) => <li key={c.code}><strong>{c.code}:</strong> {c.description} ({c.domain})</li>)}</ul>
              <strong>เกณฑ์ประเมินผล:</strong>
              <ul>{previewDoc.assessments.map((a, i) => <li key={i}>{a.name} ({a.week}) — {a.weight}%</li>)}</ul>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setPreviewDoc(null)}>ปิด</button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><i className="fa-solid fa-print" /> พิมพ์เอกสาร</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   4. TQF DIRECTOR VIEW, OVERVIEW VIEW, STUDENT VIEW
   ========================================================================= */
export const TqfDirectorView: React.FC = () => {
  const { db, currentUser, setActiveView, saveTqfDoc } = useAppStore();
  if (!currentUser) return null;

  const queue = db.tqfDocs.filter((d) => d.status === 'director_review');

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>พิจารณาอนุมัติประมวลรายวิชา (ประธานหลักสูตร)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ตรวจสอบเอกสาร มคอ. ที่ผ่านการวิพากษ์แล้วเพื่อลงนามอนุมัติประกาศใช้</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="glass-panel">
        {queue.length === 0 ? (
          <div style={{ padding: 30, textAlign: 'center', color: '#64748b' }}>ไม่มีเอกสาร มคอ. ที่รอประธานหลักสูตรพิจารณาอนุมัติในขณะนี้</div>
        ) : (
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>ประเภท</th><th>รายวิชา</th><th>ผู้จัดทำ</th><th>ผลวิพากษ์</th><th>อนุมัติ</th></tr></thead>
              <tbody>
                {queue.map((d) => (
                  <tr key={d.id}>
                    <td><span className="badge-pill badge-info">{d.tqf_type}</span></td>
                    <td><strong>{d.course_code}</strong> {d.course_name_th}</td>
                    <td>{d.instructor_responsible}</td>
                    <td><div style={{ fontSize: '0.78rem', color: '#0369a1' }}>{d.review_comment}</div></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm btn-success" onClick={() => saveTqfDoc({ ...d, status: 'approved' })}>อนุมัติประกาศใช้</button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => saveTqfDoc({ ...d, status: 'revision_needed' })}>ส่งแก้ไข</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export const TqfOverviewView: React.FC = () => {
  const { db, currentUser, setActiveView, addToast } = useAppStore();
  if (!currentUser) return null;

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ภาพรวมประมวลรายวิชาทั้งสาขา (TQF Overview)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ติดตามความคืบหน้าการจัดทำ มคอ.3 / มคอ.4 / มคอ.5 ประจำปีการศึกษา 2569</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-kpi-grid">
        <div className="kpi-card"><div className="kpi-label">มคอ. ทั้งหมด</div><div className="kpi-value">{db.tqfDocs.length}</div></div>
        <div className="kpi-card"><div className="kpi-label">อนุมัติแล้ว</div><div className="kpi-value" style={{ color: '#16a34a' }}>{db.tqfDocs.filter((d) => d.status === 'approved').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">รอ ปธ.หลักสูตร</div><div className="kpi-value" style={{ color: '#0284c7' }}>{db.tqfDocs.filter((d) => d.status === 'director_review').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">อยู่ระหว่างวิพากษ์/ร่าง</div><div className="kpi-value" style={{ color: '#d97706' }}>{db.tqfDocs.filter((d) => d.status === 'peer_review' || d.status === 'draft').length}</div></div>
      </div>

      <div className="glass-panel">
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>ประเภท</th><th>รายวิชา</th><th>ผู้รับผิดชอบ</th><th>สถานะ</th><th>แจ้งเตือน</th></tr></thead>
            <tbody>
              {db.tqfDocs.map((d) => (
                <tr key={d.id}>
                  <td><span className="badge-pill badge-info">{d.tqf_type}</span></td>
                  <td><strong>{d.course_code}</strong> {d.course_name_th}</td>
                  <td>{d.instructor_responsible}</td>
                  <td><span className={`badge-pill ${TQF_STATUS_LABEL[d.status].cls}`}>{TQF_STATUS_LABEL[d.status].label}</span></td>
                  <td>
                    {d.status !== 'approved' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => addToast('ส่งแจ้งเตือนแล้ว', `ส่งอีเมลติดตามงาน มคอ. ถึง ${d.instructor_responsible} เรียบร้อย`, 'info')}
                      >
                        <i className="fa-solid fa-bell" /> ติดตามงาน
                      </button>
                    )}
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

export const TqfStudentView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  const [selected, setSelected] = useState<TQFDocument | null>(null);
  if (!currentUser) return null;

  const approved = db.tqfDocs.filter((d) => d.status === 'approved');

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ประมวลรายวิชาสำหรับนักศึกษา (Course Syllabus)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>เอกสาร มคอ.3 / มคอ.4 ฉบับสมบูรณ์ที่ผ่านการอนุมัติใช้งาน</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-2">
        {approved.map((d) => (
          <div key={d.id} className="glass-card">
            <span className="badge-pill badge-ok" style={{ marginBottom: 6 }}>อนุมัติใช้งานแล้ว</span>
            <h3 style={{ margin: '4px 0', fontSize: '1rem' }}>{d.course_code} {d.course_name_th}</h3>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 10 }}>
              อาจารย์ผู้รับผิดชอบ: {d.instructor_responsible} · {d.credits} หน่วยกิต
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setSelected(d)}>
              <i className="fa-solid fa-file-lines" /> เปิดอ่านประมวลรายวิชา
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal-card" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <h3 className="modal-title">{selected.course_code} {selected.course_name_th}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setSelected(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ fontSize: '0.86rem', lineHeight: 1.65 }}>
              <p><strong>จุดมุ่งหมายรายวิชา:</strong> {selected.aims}</p>
              <p><strong>คำอธิบายรายวิชา:</strong> {selected.description_th}</p>
              <strong>สัดส่วนการวัดประเมินผล:</strong>
              <ul>{selected.assessments.map((a, i) => <li key={i}>{a.name} ({a.week}) — {a.weight}%</li>)}</ul>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setSelected(null)}>ปิด</button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>พิมพ์ Syllabus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
