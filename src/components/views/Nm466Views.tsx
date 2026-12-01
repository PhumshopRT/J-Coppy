import React, { useMemo, useState } from 'react';
import {
  NM_BLOCKS,
  NM_COURSES_META,
  NM_HOSPITALS,
  NM_MODALITY_META,
  NM_PRE,
  NM_QUESTIONS,
  NM_ROSTER,
  NM_SELF_EVAL_ITEMS,
} from '../../data/nm466Data';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';

/* =========================================================================
   1. NM466 SURVEY VIEW (4-STEP CLINICAL SURVEY)
   ========================================================================= */
export const Nm466SurveyView: React.FC = () => {
  const { db, currentUser, setActiveView, submitNm466Survey } = useAppStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [hospNo, setHospNo] = useState<number>(1);
  const [studentName, setStudentName] = useState(currentUser?.name || '');
  const [pre, setPre] = useState<Record<string, 'often' | 'some' | 'none'>>({
    e1: 'often',
    e2: 'often',
    e3: 'some',
    h1: 'often',
    h2: 'often',
    q1: 'often',
    q3: 'often',
    q4: 'often',
  });
  const [activeBlock, setActiveBlock] = useState('A');
  const [ans, setAns] = useState<Record<string, 'often' | 'some' | 'none'>>({});
  const [feedback, setFeedback] = useState('');

  if (!currentUser) return null;

  const sid = currentUser.student_id || currentUser.username;
  const existing = db.nm466Submissions.find((s) => s.student_id === sid);
  const selectedHosp = NM_HOSPITALS.find((h) => h.no === hospNo) || NM_HOSPITALS[0];

  const visibleQuestions = useMemo(() => {
    return NM_QUESTIONS.filter(
      (q) => q.block === activeBlock && (!q.needs.length || q.needs.some((n) => pre[n] !== 'none'))
    );
  }, [activeBlock, pre]);

  const handleFinish = () => {
    submitNm466Survey({
      student_id: sid,
      student_name: studentName || currentUser.name,
      hospital_no: selectedHosp.no,
      hospital_name: selectedHosp.name,
      pre,
      ans,
      feedback,
    });
    setStep(4);
  };

  return (
    <div className="rt-dash-wrap" style={{ maxWidth: 1040 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-atom" style={{ color: '#0d9488', marginRight: 8 }} />
            แบบสำรวจหัวข้อที่ได้ใช้จริงในการฝึกงาน (NM466)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>วิชา 43208 466 การฝึกงานเวชศาสตร์นิวเคลียร์ · 15 โรงพยาบาลแหล่งฝึก</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      {existing && step !== 4 && (
        <div className="glass-card" style={{ background: '#ecfdf5', borderColor: '#6ee7b7' }}>
          <strong style={{ color: '#065f46' }}><i className="fa-solid fa-check-circle" /> คุณได้ส่งแบบสำรวจ NM466 แล้ว ({existing.hospital_name})</strong> — สามารถกรอกซ้ำเพื่ออัปเดตข้อมูลได้
        </div>
      )}

      {/* Stepper */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {[
          { n: 1 as const, label: '1. ข้อมูลผู้ตอบ' },
          { n: 2 as const, label: '2. สำรวจเครื่องมือ/Hot Lab' },
          { n: 3 as const, label: '3. สำรวจงานที่ทำจริง' },
          { n: 4 as const, label: '4. ส่งเรียบร้อย' },
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            className={`portal-tab-btn ${step === s.n ? 'active' : ''}`}
            style={step === s.n ? { background: '#0d9488', borderColor: '#0d9488' } : {}}
            onClick={() => s.n < 4 && setStep(s.n)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>ข้อมูลนักศึกษาและสถานที่ฝึกงาน</h3>
          <div className="rt-grid-2">
            <div className="portal-form-group"><label>ชื่อ-นามสกุลผู้ตอบ</label><input className="form-control" value={studentName} onChange={(e) => setStudentName(e.target.value)} /></div>
            <div className="portal-form-group">
              <label>โรงพยาบาลแหล่งฝึก (15 แห่ง)</label>
              <select className="form-control" value={hospNo} onChange={(e) => setHospNo(Number(e.target.value))}>
                {NM_HOSPITALS.map((h) => <option key={h.no} value={h.no}>{h.no}. {h.name}</option>)}
              </select>
            </div>
          </div>
          <button type="button" className="btn btn-primary" style={{ background: '#0d9488' }} onClick={() => setStep(2)}>
            ถัดไป: สำรวจความพร้อมเครื่องมือ <i className="fa-solid fa-arrow-right" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>โรงพยาบาล {selectedHosp.name} มีความพร้อมของเครื่องมือ/แล็บใดบ้าง?</h3>
          {NM_PRE.map((grp) => (
            <div key={grp.title} style={{ marginBottom: 16 }}>
              <h4 style={{ margin: '0 0 8px', color: '#0f766e', fontSize: '0.94rem' }}>{grp.title}</h4>
              {grp.items.map(([id, label]) => (
                <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.86rem' }}>{label}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {([['often', 'มี และได้ปฏิบัติเอง'], ['some', 'มี แต่ได้สังเกต'], ['none', 'ไม่มี/ไม่ได้เข้า']] as const).map(([val, txt]) => (
                      <button
                        key={val}
                        type="button"
                        className={`btn btn-sm ${pre[id] === val ? 'btn-primary' : 'btn-outline'}`}
                        style={pre[id] === val ? { background: val === 'often' ? '#0d9488' : val === 'some' ? '#d97706' : '#64748b' } : {}}
                        onClick={() => setPre((p) => ({ ...p, [id]: val }))}
                      >
                        {txt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>ย้อนกลับ</button>
            <button type="button" className="btn btn-primary" style={{ background: '#0d9488' }} onClick={() => setStep(3)}>
              ถัดไป: สำรวจหัวข้อที่ได้ใช้จริง
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="glass-panel">
          <div className="portal-tabs">
            {NM_BLOCKS.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`portal-tab-btn ${activeBlock === b.id ? 'active' : ''}`}
                style={activeBlock === b.id ? { background: '#0d9488', borderColor: '#0d9488' } : {}}
                onClick={() => setActiveBlock(b.id)}
              >
                {b.code}: {b.name}
              </button>
            ))}
          </div>

          <h4 style={{ margin: '0 0 10px', color: '#0f766e' }}>
            {NM_BLOCKS.find((b) => b.id === activeBlock)?.title}
          </h4>

          {visibleQuestions.map((q) => (
            <div key={q.id} className="glass-card" style={{ marginBottom: 10, padding: 14 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>{q.id}. {q.q}</div>
              {q.hint && <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: 8 }}>{q.hint}</div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {([['often', 'เกือบทุกวัน'], ['some', 'บางครั้ง'], ['none', 'ไม่เคย']] as const).map(([val, txt]) => (
                    <button
                      key={val}
                      type="button"
                      className={`btn btn-sm ${ans[q.id] === val ? 'btn-primary' : 'btn-outline'}`}
                      style={ans[q.id] === val ? { background: val === 'often' ? '#0d9488' : val === 'some' ? '#d97706' : '#64748b' } : {}}
                      onClick={() => setAns((a) => ({ ...a, [q.id]: val }))}
                    >
                      {txt}
                    </button>
                  ))}
                </div>
                <span className="badge-pill badge-muted">{q.maps.join(' · ')}</span>
              </div>
            </div>
          ))}

          {activeBlock === 'F' && (
            <div className="portal-form-group" style={{ marginTop: 14 }}>
              <label>ข้อคิดเห็นและข้อเสนอแนะเพิ่มเติมถึงอาจารย์ผู้สอน</label>
              <textarea className="form-control" rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="สิ่งใดที่อยากให้เพิ่มหรือปรับปรุงในการเรียนก่อนฝึกงาน..." />
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>ย้อนกลับ</button>
            <button type="button" className="btn btn-primary" style={{ background: '#0d9488' }} onClick={handleFinish}>
              <i className="fa-solid fa-paper-plane" /> ส่งแบบสำรวจ NM466
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: '2.5rem', color: '#0d9488', marginBottom: 10 }}><i className="fa-solid fa-circle-check" /></div>
          <h3 style={{ margin: '0 0 6px' }}>ขอบคุณสำหรับการส่งแบบสำรวจ NM466 ครับ!</h3>
          <p style={{ color: '#64748b', marginBottom: 18 }}>ระบบได้บันทึกข้อมูลของท่านเข้าสู่ฐานข้อมูลการพัฒนาหลักสูตรแล้ว</p>
          <button type="button" className="btn btn-primary" onClick={() => setActiveView('dash_student')}>กลับสู่แดชบอร์ด</button>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. NM466 ANALYTICS VIEW (15 HOSPITALS & CLO/PLO ALIGNMENT)
   ========================================================================= */
export const Nm466AnalyticsView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  const [tab, setTab] = useState<'modalities' | 'clos' | 'feedbacks'>('modalities');
  if (!currentUser) return null;

  const submissions = db.nm466Submissions;

  const cloStats = useMemo(() => {
    const sc: Record<string, number> = { often: 1, some: 0.5, none: 0 };
    return NM_COURSES_META.map((c) => {
      const items = c.clos.map(([cloId, text, plo, w]) => {
        const qs = NM_QUESTIONS.filter((q) => q.clos.some(([cid, clid]) => cid === c.id && clid === cloId));
        let sum = 0;
        let cnt = 0;
        submissions.forEach((s) => {
          qs.forEach((q) => {
            const val = s.ans[q.id];
            if (val && sc[val] !== undefined) {
              sum += sc[val];
              cnt += 1;
            }
          });
        });
        const pct = cnt > 0 ? Math.round((sum / cnt) * 100) : null;
        return { cloId, text, plo, w, pct };
      });
      return { ...c, items };
    });
  }, [submissions]);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>วิเคราะห์ฐานข้อมูลเครื่องมือ & CLO/PLO (NM466)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>เปรียบเทียบ Modality / Hot Lab ของ 15 โรงพยาบาล จากผู้ตอบ {submissions.length} ราย</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${tab === 'modalities' ? 'active' : ''}`} onClick={() => setTab('modalities')}>ตาราง Modality / Hot Lab (15 รพ.)</button>
        <button type="button" className={`portal-tab-btn ${tab === 'clos' ? 'active' : ''}`} onClick={() => setTab('clos')}>การสะท้อน CLO / PLO (458, 459, 460)</button>
        <button type="button" className={`portal-tab-btn ${tab === 'feedbacks' ? 'active' : ''}`} onClick={() => setTab('feedbacks')}>ข้อเสนอแนะจากนักศึกษา ({submissions.length})</button>
      </div>

      {tab === 'modalities' && (
        <div className="glass-panel">
          <div className="table-scroll">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>ลำดับ</th>
                  <th>โรงพยาบาลแหล่งฝึก</th>
                  <th>นศ. (คน)</th>
                  <th>Planar</th>
                  <th>SPECT/CT</th>
                  <th>PET/CT</th>
                  <th>Hot Lab Kit</th>
                  <th>QC</th>
                </tr>
              </thead>
              <tbody>
                {NM_HOSPITALS.map((h) => {
                  const resps = submissions.filter((s) => s.hospital_no === h.no);
                  const has = (k: string) => resps.some((r) => r.pre[k] === 'often' || r.pre[k] === 'some');
                  return (
                    <tr key={h.no}>
                      <td>{h.no}</td>
                      <td><strong>{h.name}</strong><div style={{ fontSize: '0.72rem', color: '#64748b' }}>ส่งแบบสำรวจ {resps.length}/{h.count}</div></td>
                      <td>{h.count}</td>
                      <td>{resps.length ? (has('e1') ? '✅' : '—') : '—'}</td>
                      <td>{resps.length ? (has('e2') ? '✅' : '—') : '—'}</td>
                      <td>{resps.length ? (has('e3') ? '✅' : '—') : '—'}</td>
                      <td>{resps.length ? (has('h2') ? '✅' : '—') : '—'}</td>
                      <td>{resps.length ? (has('q1') ? '✅' : '—') : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 10, fontSize: '0.76rem', color: '#64748b' }}>
            รายการเครื่องมือที่ติดตาม: {Object.values(NM_MODALITY_META).map((m) => m.code).join(', ')} · นักศึกษาทั้งหมดในรุ่น: {NM_ROSTER.length}+ รายชื่อ
          </div>
        </div>
      )}

      {tab === 'clos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {cloStats.map((c) => (
            <div key={c.id} className="glass-panel">
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: '#0f766e' }}>{c.code} {c.name}</h3>
              <div className="table-scroll">
                <table className="portal-table">
                  <thead><tr><th>CLO</th><th>คำอธิบาย</th><th>PLO</th><th>น้ำหนัก %</th><th>อัตราใช้จริง</th></tr></thead>
                  <tbody>
                    {c.items.map((it) => (
                      <tr key={it.cloId}>
                        <td><strong>CLO{it.cloId}</strong></td>
                        <td>{it.text}</td>
                        <td><span className="badge-pill badge-muted">PLO{it.plo}</span></td>
                        <td>{it.w}%</td>
                        <td>
                          {it.pct !== null ? (
                            <span className={`badge-pill ${it.pct >= 70 ? 'badge-ok' : it.pct >= 45 ? 'badge-warn' : 'badge-bad'}`}>{it.pct}%</span>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'feedbacks' && (
        <div className="glass-panel">
          {submissions.map((s) => (
            <div key={s.id} className="glass-card" style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.student_name} · <span style={{ color: '#0d9488' }}>{s.hospital_name}</span></div>
              <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: '#334155' }}>{s.feedback || 'ไม่มีข้อความเพิ่มเติม'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. NM SELF-EVALUATION VIEW
   ========================================================================= */
export const NmSelfEvalView: React.FC = () => {
  const { db, currentUser, setActiveView, submitNmSelfEval, saveNmTeacherFeedback } = useAppStore();
  const [scores, setScores] = useState<number[]>(Array(12).fill(4));
  const [refQ1, setRefQ1] = useState('');
  const [refQ2, setRefQ2] = useState('');
  const [fbText, setFbText] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const isTeacher = currentUser.role !== 'student';
  const sid = currentUser.student_id || currentUser.username;
  const myEval = db.nmSelfEvals.find((e) => e.student_id === sid);

  return (
    <div className="rt-dash-wrap" style={{ maxWidth: 1020 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-brain" style={{ color: '#0d9488', marginRight: 8 }} />
            แบบประเมินสมรรถนะการฝึกงานเวชศาสตร์นิวเคลียร์ด้วยตนเอง
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>12 ประเด็นสมรรถนะวิชาชีพ + การสะท้อนคิดเชิงลึก และข้อเสนอแนะจากอาจารย์พรชัย แช่มตา</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      {!isTeacher ? (
        <>
          {myEval?.teacher_feedback && (
            <div className="glass-card" style={{ background: '#f0fdfa', borderColor: '#5eead4' }}>
              <div style={{ fontWeight: 800, color: '#0f766e', marginBottom: 4 }}>
                <i className="fa-solid fa-comment-dots" /> ข้อเสนอแนะสะท้อนกลับจาก {myEval.reviewed_by || 'อาจารย์ พรชัย แช่มตา'}
              </div>
              <div style={{ fontSize: '0.88rem', color: '#134e4a' }}>{myEval.teacher_feedback}</div>
            </div>
          )}

          <form
            className="glass-panel"
            onSubmit={(e) => {
              e.preventDefault();
              submitNmSelfEval({
                student_id: sid,
                student_name: currentUser.name,
                hospital_name: currentUser.scholarship_hospital || 'โรงพยาบาลแหล่งฝึก',
                scores,
                ref_q1: refQ1,
                ref_q2: refQ2,
              });
            }}
          >
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>ส่วนที่ 1: ประเมินสมรรถนะตนเอง (ระดับ 1 = เริ่มต้น ถึง 5 = เชี่ยวชาญ)</h3>
            {NM_SELF_EVAL_ITEMS.map((item, idx) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.84rem' }}>
                  <span className="badge-pill badge-muted" style={{ marginRight: 6 }}>{item.domain}</span>
                  {item.id}. {item.label}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`btn btn-sm ${scores[idx] === v ? 'btn-primary' : 'btn-outline'}`}
                      style={scores[idx] === v ? { background: '#0d9488' } : {}}
                      onClick={() => setScores((prev) => prev.map((x, i) => (i === idx ? v : x)))}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <h3 style={{ margin: '18px 0 10px', fontSize: '1rem' }}>ส่วนที่ 2: การสะท้อนคิดเชิงลึก (Qualitative Reflections)</h3>
            <div className="portal-form-group"><label>1. ทักษะหรือประสบการณ์สำคัญที่ท่านภาคภูมิใจในการฝึกงานครั้งนี้</label><textarea className="form-control" rows={2} value={refQ1} onChange={(e) => setRefQ1(e.target.value)} required /></div>
            <div className="portal-form-group"><label>2. ประเด็นที่ท่านต้องการพัฒนาเพิ่มเติมก่อนสำเร็จการศึกษา</label><textarea className="form-control" rows={2} value={refQ2} onChange={(e) => setRefQ2(e.target.value)} required /></div>
            <button type="submit" className="btn btn-primary" style={{ background: '#0d9488' }}>ส่งแบบประเมินตนเอง</button>
          </form>
        </>
      ) : (
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>รายการประเมินตนเองของนักศึกษา ({db.nmSelfEvals.length})</h3>
          {db.nmSelfEvals.map((ev) => {
            const avg = (ev.scores.reduce((s, v) => s + v, 0) / ev.scores.length).toFixed(2);
            return (
              <div key={ev.id} className="glass-card" style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong>{ev.student_name} ({ev.hospital_name})</strong>
                  <span className="badge-pill badge-ok">เฉลี่ย {avg} / 5.00</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#334155', marginBottom: 6 }}>
                  <div><strong>จุดเด่น:</strong> {ev.ref_q1}</div>
                  <div><strong>สิ่งที่ต้องการพัฒนา:</strong> {ev.ref_q2}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <input
                    className="form-control"
                    placeholder="เขียนข้อเสนอแนะสะท้อนกลับถึงนักศึกษา..."
                    value={fbText[ev.id] ?? ev.teacher_feedback ?? ''}
                    onChange={(e) => setFbText((p) => ({ ...p, [ev.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => saveNmTeacherFeedback(ev.id, fbText[ev.id] ?? ev.teacher_feedback ?? '')}
                  >
                    บันทึกข้อเสนอแนะ
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
