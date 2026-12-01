import React, { useMemo, useState } from 'react';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';

export const BehaviorView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  if (!currentUser) return null;

  const myLogs = db.behaviorLogs.filter(
    (b) => b.student_username === currentUser.username || b.student_id === currentUser.student_id
  );
  const delta = myLogs.reduce((s, b) => s + b.points_delta, 0);
  const score = Math.max(0, Math.min(120, 100 + delta));
  const ringRatio = Math.min(1, score / 100);
  const dashArray = 276;
  const dashOffset = dashArray * (1 - ringRatio);

  return (
    <div className="rt-dash-wrap" style={{ maxWidth: 960 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-clipboard-user" style={{ color: '#0284c7', marginRight: 8 }} />
            รายงานคะแนนความประพฤติสะสม
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>คะแนนพื้นฐานเริ่มต้น 100 คะแนน ปรับตามบันทึกความดีและวินัยนักศึกษา</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-2">
        <div className="glass-panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="160" height="160" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="44" fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="55"
              cy="55"
              r="44"
              fill="none"
              stroke={score >= 90 ? '#16a34a' : score >= 75 ? '#d97706' : '#dc2626'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 55 55)"
            />
            <text x="55" y="54" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">{score}</text>
            <text x="55" y="70" textAnchor="middle" fontSize="9" fill="#64748b">คะแนนสะสม</text>
          </svg>
          <span className={`badge-pill ${score >= 90 ? 'badge-ok' : 'badge-warn'}`} style={{ marginTop: 8 }}>
            {score >= 90 ? 'ความประพฤติดีเยี่ยม' : 'ระดับปกติ'}
          </span>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>บันทึกเหตุการณ์และประวัติความประพฤติ</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {myLogs.length === 0 ? (
              <div style={{ color: '#94a3b8', fontSize: '0.84rem' }}>ยังไม่มีรายการปรับคะแนน (คะแนนพื้นฐาน 100)</div>
            ) : (
              myLogs.map((l) => (
                <div key={l.id} className="glass-card" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{l.reason}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: 2 }}>{l.date} · บันทึกโดย {l.recorded_by}</div>
                  </div>
                  <span className={`badge-pill ${l.points_delta >= 0 ? 'badge-ok' : 'badge-bad'}`} style={{ fontSize: '0.82rem' }}>
                    {l.points_delta > 0 ? `+${l.points_delta}` : l.points_delta}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BehaviorMgmtView: React.FC = () => {
  const { db, currentUser, setActiveView, addBehaviorLog, addToast } = useAppStore();
  const students = useMemo(() => db.users.filter((u) => u.role === 'student'), [db.users]);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.student_id || '66208307017');
  const [category, setCategory] = useState<'ความดี/จิตอาสา' | 'ผิดระเบียบ' | 'ปรับปรุงคะแนน'>('ความดี/จิตอาสา');
  const [delta, setDelta] = useState(5);
  const [reason, setReason] = useState('');
  const [csvText, setCsvText] = useState('');

  if (!currentUser) return null;

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.student_id === selectedStudentId || s.username === selectedStudentId);
    if (!stu) return;
    const finalDelta = category === 'ผิดระเบียบ' ? -Math.abs(delta) : Math.abs(delta);
    addBehaviorLog({
      student_username: stu.username,
      student_id: stu.student_id || stu.username,
      student_name: stu.name,
      points_delta: finalDelta,
      category,
      reason,
      recorded_by: currentUser.name,
      date: new Date().toISOString().slice(0, 10),
    });
    setReason('');
  };

  const handleImportCsv = () => {
    const lines = csvText.split('\n').map((l) => l.trim()).filter(Boolean);
    let count = 0;
    lines.forEach((line) => {
      const [sid, ptsStr, rsn] = line.split(',').map((s) => s.trim());
      const pts = Number(ptsStr);
      const stu = students.find((s) => s.student_id === sid || s.username === sid);
      if (stu && !isNaN(pts)) {
        addBehaviorLog({
          student_username: stu.username,
          student_id: stu.student_id || sid,
          student_name: stu.name,
          points_delta: pts,
          category: pts >= 0 ? 'ความดี/จิตอาสา' : 'ผิดระเบียบ',
          reason: rsn || 'นำเข้าจาก CSV',
          recorded_by: currentUser.name,
          date: new Date().toISOString().slice(0, 10),
        });
        count += 1;
      }
    });
    if (count > 0) setCsvText('');
    else addToast('ไม่พบข้อมูลที่ตรงกัน', 'รูปแบบ CSV: รหัสนักศึกษา, คะแนน(+/-), เหตุผล', 'warning');
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>ระบบจัดการคะแนนความประพฤตินักศึกษา</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>บันทึกรายการความดี/หักคะแนนรายบุคคล และนำเข้าแบบกลุ่มด้วย CSV</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-2">
        <form className="glass-panel" onSubmit={handleAdjust}>
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>บันทึกรายการรายบุคคล</h3>
          <div className="portal-form-group">
            <label>เลือกนักศึกษา</label>
            <select className="form-control" value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.student_id || s.username}>{s.student_id || s.username} · {s.name}</option>
              ))}
            </select>
          </div>
          <div className="rt-grid-2">
            <div className="portal-form-group">
              <label>ประเภท</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                <option value="ความดี/จิตอาสา">ความดี / จิตอาสา (+)</option>
                <option value="ผิดระเบียบ">ผิดระเบียบ (-)</option>
                <option value="ปรับปรุงคะแนน">ปรับปรุงคะแนน (+)</option>
              </select>
            </div>
            <div className="portal-form-group">
              <label>จำนวนคะแนน</label>
              <input type="number" min={1} max={50} className="form-control" value={delta} onChange={(e) => setDelta(Number(e.target.value))} />
            </div>
          </div>
          <div className="portal-form-group">
            <label>เหตุผล / รายละเอียด *</label>
            <input className="form-control" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="ระบุกิจกรรมหรือเหตุการณ์..." required />
          </div>
          <button type="submit" className="btn btn-primary">บันทึกคะแนนความประพฤติ</button>
        </form>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>นำเข้าข้อมูลแบบกลุ่มด้วย CSV</h3>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: 8 }}>รูปแบบ: <code>รหัสนักศึกษา, คะแนน(+/-), เหตุผล</code> (บรรทัดละ 1 รายการ)</p>
          <textarea
            className="form-control"
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={'66208307017, 5, จิตอาสาวันรังสีเทคนิค\n67208307012, -3, แต่งกายผิดระเบียบ'}
          />
          <button type="button" className="btn btn-outline" style={{ marginTop: 10 }} onClick={handleImportCsv}>
            <i className="fa-solid fa-file-import" /> นำเข้าข้อมูล CSV
          </button>
        </div>
      </div>

      <div className="glass-panel">
        <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติการบันทึกล่าสุด ({db.behaviorLogs.length})</h3>
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>วันที่</th><th>นักศึกษา</th><th>หมวดหมู่</th><th>เหตุผล</th><th>คะแนน</th><th>ผู้บันทึก</th></tr></thead>
            <tbody>
              {db.behaviorLogs.map((l) => (
                <tr key={l.id}>
                  <td>{l.date}</td>
                  <td><strong>{l.student_name}</strong></td>
                  <td>{l.category}</td>
                  <td>{l.reason}</td>
                  <td><span className={`badge-pill ${l.points_delta >= 0 ? 'badge-ok' : 'badge-bad'}`}>{l.points_delta > 0 ? `+${l.points_delta}` : l.points_delta}</span></td>
                  <td>{l.recorded_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
