import React, { useMemo, useState } from 'react';
import { NM_ROSTER } from '../../data/nm466Data';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';

export const OsldView: React.FC = () => {
  const {
    db,
    currentUser,
    setActiveView,
    submitOsldApplication,
    registerOsldBadge,
    reportOsldIncident,
  } = useAppStore();

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);

  // Year-2 Application form state
  const [prefixTh, setPrefixTh] = useState('นาย');
  const [firstTh, setFirstTh] = useState('');
  const [lastTh, setLastTh] = useState('');
  const [prefixEn, setPrefixEn] = useState('Mr.');
  const [firstEn, setFirstEn] = useState('');
  const [lastEn, setLastEn] = useState('');
  const [cid, setCid] = useState('');
  const [gender, setGender] = useState('ชาย');
  const [birthDate, setBirthDate] = useState('2006-05-01');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [dosimeterType, setDosimeterType] = useState('Whole Body (ร่างกาย)');
  const [idAddr, setIdAddr] = useState('');
  const [curAddr, setCurAddr] = useState('');
  const [sameAddr, setSameAddr] = useState(false);

  // Badge form
  const [badgeCode, setBadgeCode] = useState('OSLD-66-' + Math.floor(100 + Math.random() * 899));
  const [badgeType, setBadgeType] = useState('Whole Body + Extremity');
  const [photoName, setPhotoName] = useState('');

  // Incident form
  const [incType, setIncType] = useState<'สูญหาย' | 'ชำรุดเสียหาย' | 'เปื้อนสารรังสี'>('ชำรุดเสียหาย');
  const [incDesc, setIncDesc] = useState('');

  if (!currentUser) return null;

  const sid = currentUser.student_id || currentUser.username;
  const myReadings = db.osldReadings.filter((r) => r.student_id === sid || r.student_username === currentUser.username);
  const totalUsv = myReadings.reduce((s, r) => s + r.hp10_usv, 0);
  const limitUsv = 1000;
  const pct = Math.min(100, (totalUsv / limitUsv) * 100);
  const myBadge = db.osldBadges.find((b) => b.student_id === sid);
  const myApp = db.osldApps.find((a) => a.student_id === sid);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOsldApplication({
      student_id: sid,
      prefix_th: prefixTh,
      first_th: firstTh,
      last_th: lastTh,
      prefix_en: prefixEn,
      first_en: firstEn,
      last_en: lastEn,
      citizen_id: cid,
      gender,
      birth_date: birthDate,
      phone,
      email,
      dosimeter_type: dosimeterType,
      id_card_address: idAddr,
      current_address: sameAddr ? idAddr : curAddr,
      academic_year: db.osldApplyYear,
    });
    setShowApplyModal(false);
  };

  return (
    <div className="rt-dash-wrap" style={{ maxWidth: 980 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-radiation" style={{ color: '#0284c7', marginRight: 8 }} />
            รายงานปริมาณรังสีสะสม OSLD
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
            เกณฑ์จำกัดนักศึกษาไม่เกิน 1,000 µSv/ปี · ผู้ดูแลระบบ OSLD: <strong>อาจารย์ พรชัย แช่มตา</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <i className="fa-solid fa-print" /> พิมพ์ประวัติ OSLD
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      {/* Year 2 OSLD Apply Banner */}
      <div className="glass-card" style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #e0f2fe 100%)', borderColor: '#a5b4fc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <strong>สมัครใช้งาน OSLD (นักศึกษาชั้นปีที่ 2)</strong>
            <span className="badge-pill badge-info">ปีการศึกษา {db.osldApplyYear}</span>
            {myApp && <span className={`badge-pill ${myApp.status === 'approved' ? 'badge-ok' : 'badge-warn'}`}>สถานะใบสมัคร: {myApp.status}</span>}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#312e81', marginTop: 3 }}>เปิดรับสมัครขึ้นทะเบียนอุปกรณ์วัดปริมาณรังสีส่วนบุคคล (OSLD)</div>
        </div>
        <button type="button" className="btn btn-primary btn-sm" style={{ background: '#4f46e5' }} onClick={() => setShowApplyModal(true)}>
          <i className="fa-solid fa-pen-to-square" /> กรอกใบสมัครใช้งาน OSLD
        </button>
      </div>

      {/* Device Card */}
      <div className="glass-card" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)', borderColor: '#99f6e4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong>อุปกรณ์ OSLD ประจำตัวของฉัน</strong>
            <span className={`badge-pill ${myBadge ? 'badge-ok' : 'badge-muted'}`}>
              {myBadge ? `${myBadge.badge_code} (${myBadge.status})` : 'ยังไม่ลงทะเบียนรับอุปกรณ์'}
            </span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: 4 }}>
            {myBadge ? `ประเภท: ${myBadge.dosimeter_type} · ลงทะเบียนเมื่อ ${myBadge.registered_at}` : 'กรุณาถ่ายภาพหน้าบัตร OSLD และลงทะเบียนรหัสอุปกรณ์ก่อนเข้าปฏิบัติการ'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setShowBadgeModal(true)}>
            <i className="fa-solid fa-id-badge" /> ลงทะเบียนรับอุปกรณ์
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setShowIncidentModal(true)}>
            <i className="fa-solid fa-triangle-exclamation" /> แจ้งสูญหาย / ชำรุด
          </button>
        </div>
      </div>

      {/* Gauge + Readings */}
      <div className="rt-grid-2">
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>ปริมาณรังสีสะสมรายปี ({db.osldApplyYear})</h3>
          <svg width="180" height="150" viewBox="0 0 180 140" style={{ display: 'block', margin: '0 auto' }}>
            <path d="M 20 120 A 70 70 0 0 1 160 120" fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
            <path
              d="M 20 120 A 70 70 0 0 1 160 120"
              fill="none"
              stroke={pct > 80 ? '#dc2626' : pct > 50 ? '#d97706' : '#0284c7'}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray="220"
              strokeDashoffset={220 * (1 - pct / 100)}
            />
            <text x="90" y="96" textAnchor="middle" fontSize="24" fontWeight="800" fill="#0f172a">{totalUsv}</text>
            <text x="90" y="114" textAnchor="middle" fontSize="11" fill="#64748b">µSv / {limitUsv} µSv</text>
          </svg>
          <span className={`badge-pill ${pct < 50 ? 'badge-ok' : 'badge-warn'}`}>
            {pct < 50 ? 'ปลอดภัยตามเกณฑ์ ICRP (ระดับปกติ)' : 'ควรเฝ้าระวังตามหลัก ALARA'}
          </span>
        </div>

        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติบันทึกการอ่านค่า OSLD รายรอบเดือน</h3>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รอบการอ่าน</th><th>Hp(10) µSv</th><th>Hp(0.07) µSv</th><th>หมายเหตุ</th></tr></thead>
              <tbody>
                {myReadings.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8' }}>ยังไม่มีประวัติอ่านค่ารังสี</td></tr>
                ) : (
                  myReadings.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.period_label}</strong></td>
                      <td style={{ color: '#0284c7', fontWeight: 700 }}>{r.hp10_usv}</td>
                      <td>{r.hp007_usv}</td>
                      <td>{r.note || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowApplyModal(false)}>
          <div className="modal-card" style={{ maxWidth: 660 }}>
            <div className="modal-header">
              <h3 className="modal-title">ใบสมัครใช้งาน OSLD (นักศึกษาชั้นปีที่ 2)</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowApplyModal(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <form onSubmit={handleApplySubmit}>
              <div className="rt-grid-3">
                <div className="portal-form-group"><label>คำนำหน้า (ไทย)</label><select className="form-control" value={prefixTh} onChange={(e) => setPrefixTh(e.target.value)}><option value="นาย">นาย</option><option value="นางสาว">นางสาว</option><option value="นาง">นาง</option></select></div>
                <div className="portal-form-group"><label>ชื่อ (ไทย) *</label><input className="form-control" value={firstTh} onChange={(e) => setFirstTh(e.target.value)} required /></div>
                <div className="portal-form-group"><label>นามสกุล (ไทย) *</label><input className="form-control" value={lastTh} onChange={(e) => setLastTh(e.target.value)} required /></div>
              </div>
              <div className="rt-grid-3">
                <div className="portal-form-group"><label>Title (EN)</label><select className="form-control" value={prefixEn} onChange={(e) => setPrefixEn(e.target.value)}><option value="Mr.">Mr.</option><option value="Ms.">Ms.</option><option value="Mrs.">Mrs.</option></select></div>
                <div className="portal-form-group"><label>First Name *</label><input className="form-control" value={firstEn} onChange={(e) => setFirstEn(e.target.value)} required /></div>
                <div className="portal-form-group"><label>Last Name *</label><input className="form-control" value={lastEn} onChange={(e) => setLastEn(e.target.value)} required /></div>
              </div>
              <div className="rt-grid-3">
                <div className="portal-form-group"><label>เลขบัตรประชาชน 13 หลัก ({cid.length}/13) *</label><input className="form-control" maxLength={13} value={cid} onChange={(e) => setCid(e.target.value.replace(/\D/g, ''))} required /></div>
                <div className="portal-form-group"><label>เพศ</label><select className="form-control" value={gender} onChange={(e) => setGender(e.target.value)}><option value="ชาย">ชาย</option><option value="หญิง">หญิง</option></select></div>
                <div className="portal-form-group"><label>วันเกิด</label><input type="date" className="form-control" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required /></div>
              </div>
              <div className="rt-grid-3">
                <div className="portal-form-group"><label>เบอร์โทร *</label><input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
                <div className="portal-form-group"><label>อีเมล</label><input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div className="portal-form-group"><label>ประเภทอุปกรณ์</label><select className="form-control" value={dosimeterType} onChange={(e) => setDosimeterType(e.target.value)}><option value="Whole Body (ร่างกาย)">Whole Body</option><option value="Whole Body + Extremity">Whole Body + Extremity</option></select></div>
              </div>
              <div className="portal-form-group"><label>ที่อยู่ตามบัตรประชาชน *</label><textarea className="form-control" rows={2} value={idAddr} onChange={(e) => setIdAddr(e.target.value)} required /></div>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: '0.8rem', marginBottom: 8 }}>
                <input type="checkbox" checked={sameAddr} onChange={(e) => setSameAddr(e.target.checked)} /> เหมือนที่อยู่ตามบัตรประชาชน
              </label>
              {!sameAddr && (
                <div className="portal-form-group"><label>ที่อยู่ปัจจุบัน *</label><textarea className="form-control" rows={2} value={curAddr} onChange={(e) => setCurAddr(e.target.value)} required /></div>
              )}
              <div className="modal-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowApplyModal(false)}>ปิด</button>
                <button type="submit" className="btn btn-primary">ส่งใบสมัครใช้งาน OSLD</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Badge Modal */}
      {showBadgeModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowBadgeModal(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">ลงทะเบียนรับอุปกรณ์ OSLD</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowBadgeModal(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="portal-form-group"><label>รหัสอุปกรณ์บนแผ่น OSLD *</label><input className="form-control" value={badgeCode} onChange={(e) => setBadgeCode(e.target.value)} /></div>
            <div className="portal-form-group"><label>ประเภท</label><select className="form-control" value={badgeType} onChange={(e) => setBadgeType(e.target.value)}><option value="Whole Body (ร่างกาย)">Whole Body (ร่างกาย)</option><option value="Whole Body + Extremity">Whole Body + Extremity</option></select></div>
            <div className="portal-form-group"><label>ภาพถ่ายหน้าบัตร OSLD</label><input type="file" className="form-control" onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')} /></div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowBadgeModal(false)}>ยกเลิก</button>
              <button type="button" className="btn btn-primary" onClick={() => { registerOsldBadge({ student_id: sid, student_name: currentUser.name, year: currentUser.year || '4', badge_code: badgeCode, dosimeter_type: badgeType, status: 'ใช้งานปกติ', photo_preview_label: photoName }); setShowBadgeModal(false); }}>บันทึกอุปกรณ์</button>
            </div>
          </div>
        </div>
      )}

      {/* Incident Modal */}
      {showIncidentModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowIncidentModal(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">แจ้งอุปกรณ์ OSLD สูญหาย / ชำรุด</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowIncidentModal(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="portal-form-group"><label>ประเภทเหตุการณ์</label><select className="form-control" value={incType} onChange={(e) => setIncType(e.target.value as typeof incType)}><option value="สูญหาย">สูญหาย</option><option value="ชำรุดเสียหาย">ชำรุดเสียหาย</option><option value="เปื้อนสารรังสี">เปื้อนสารรังสี</option></select></div>
            <div className="portal-form-group"><label>รายละเอียดเหตุการณ์</label><textarea className="form-control" rows={3} value={incDesc} onChange={(e) => setIncDesc(e.target.value)} placeholder="ระบุสถานที่และสาเหตุที่พบ..." /></div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowIncidentModal(false)}>ยกเลิก</button>
              <button type="button" className="btn btn-danger" onClick={() => { reportOsldIncident({ student_id: sid, student_name: currentUser.name, badge_code: myBadge?.badge_code || 'OSLD-NEW', incident_type: incType, description: incDesc }); setShowIncidentModal(false); setIncDesc(''); }}>ส่งแจ้งเหตุ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const OsldMgmtView: React.FC = () => {
  const {
    db,
    currentUser,
    setActiveView,
    saveOsldBatch,
    addOsldReading,
    resolveOsldIncident,
    updateOsldApplication,
    bulkApproveOsldApplications,
    addToast,
  } = useAppStore();

  const [tab, setTab] = useState<'batch' | 'ai_pdf' | 'single' | 'y2_apps' | 'incidents'>('batch');
  const [batchYear, setBatchYear] = useState('4');
  const [batchPeriod, setBatchPeriod] = useState('พ.ย. - ธ.ค. 2569');
  const [batchInputs, setBatchInputs] = useState<Record<string, string>>({});

  // Single entry
  const [singleSid, setSingleSid] = useState('66208307017');
  const [singlePeriod, setSinglePeriod] = useState('พ.ย. - ธ.ค. 2569');
  const [singleHp10, setSingleHp10] = useState(15);
  const [singleHp007, setSingleHp007] = useState(18);
  const [singleNote, setSingleNote] = useState('');

  // AI PDF Scan simulation
  const [aiFileName, setAiFileName] = useState('');
  const [aiMatches, setAiMatches] = useState<{ sid: string; name: string; hp10: number; hp007: number; checked: boolean }[]>([]);
  const [showPrintReport, setShowPrintReport] = useState(false);

  if (!currentUser) return null;

  const batchStudents = useMemo(() => {
    if (batchYear === '4') {
      return NM_ROSTER.slice(0, 10).map((r) => ({
        student_id: r.student_id,
        name: `${r.prefix}${r.first} ${r.last}`,
        year: '4',
      }));
    }
    return db.users
      .filter((u) => u.role === 'student' && (u.year || '1') === batchYear)
      .map((u) => ({ student_id: u.student_id || u.username, name: u.name, year: u.year || batchYear }));
  }, [batchYear, db.users]);

  const handleSaveBatch = () => {
    const items = batchStudents
      .filter((s) => batchInputs[s.student_id] !== undefined && batchInputs[s.student_id] !== '')
      .map((s) => ({
        student_username: s.student_id,
        student_id: s.student_id,
        student_name: s.name,
        year: s.year,
        period_label: batchPeriod,
        academic_year: db.osldApplyYear,
        hp10_usv: Number(batchInputs[s.student_id]) || 0,
        hp007_usv: Math.round((Number(batchInputs[s.student_id]) || 0) * 1.1),
        recorded_by: currentUser.name,
      }));
    if (items.length === 0) {
      addToast('ยังไม่มีข้อมูลตัวเลข', 'กรุณากรอกค่ารังสีอย่างน้อย 1 รายการหรือกดปุ่มเติม 0', 'warning');
      return;
    }
    saveOsldBatch(items);
    setBatchInputs({});
  };

  const runSimulatedAiScan = () => {
    setAiMatches([
      { sid: '66208307017', name: 'นางสาว ธัญวรัตม์ เกื้อด้วง', hp10: 32, hp007: 36, checked: true },
      { sid: '66208307050', name: 'นางสาว อนัญญา แผ่นสุวรรณ์', hp10: 24, hp007: 27, checked: true },
      { sid: '66208307018', name: 'นาย ธีรพล สุไทย', hp10: 19, hp007: 22, checked: true },
      { sid: '66208307052', name: 'นาย อภิวรรธน์ พจนารถ', hp10: 41, hp007: 44, checked: true },
    ]);
    addToast('สแกนรายงาน OSLD สำเร็จ', 'AI จับคู่รหัสนักศึกษาจากรายงาน PDF ได้ 4 รายการ', 'success');
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-radiation" style={{ color: '#0284c7', marginRight: 8 }} />
            จัดการปริมาณรังสีสะสม (OSLD Management)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>บันทึกผลเป็นกลุ่ม สแกนรายงาน PDF ด้วย AI และจัดการใบสมัคร OSLD ชั้นปีที่ 2</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowPrintReport(true)}>
            <i className="fa-solid fa-print" /> ออกรายงาน OSLD ทางการ
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      <div className="portal-tabs">
        <button type="button" className={`portal-tab-btn ${tab === 'batch' ? 'active' : ''}`} onClick={() => setTab('batch')}>กรอกรายชั้นปี (Batch)</button>
        <button type="button" className={`portal-tab-btn ${tab === 'ai_pdf' ? 'active' : ''}`} onClick={() => setTab('ai_pdf')}>สแกน PDF ด้วย AI</button>
        <button type="button" className={`portal-tab-btn ${tab === 'single' ? 'active' : ''}`} onClick={() => setTab('single')}>บันทึกรายบุคคล & ประวัติ</button>
        <button type="button" className={`portal-tab-btn ${tab === 'y2_apps' ? 'active' : ''}`} onClick={() => setTab('y2_apps')}>ใบสมัคร OSLD ปี 2 ({db.osldApps.length})</button>
        <button type="button" className={`portal-tab-btn ${tab === 'incidents' ? 'active' : ''}`} onClick={() => setTab('incidents')}>ทะเบียน & แจ้งเหตุ ({db.osldIncidents.filter((i) => i.status === 'pending').length})</button>
      </div>

      {tab === 'batch' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['1', '2', '3', '4'].map((yr) => (
                <button key={yr} type="button" className={`btn btn-sm ${batchYear === yr ? 'btn-primary' : 'btn-outline'}`} onClick={() => setBatchYear(yr)}>
                  ชั้นปีที่ {yr}
                </button>
              ))}
              <input className="form-control" style={{ maxWidth: 200 }} value={batchPeriod} onChange={(e) => setBatchPeriod(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  const next = { ...batchInputs };
                  batchStudents.forEach((s) => {
                    if (!next[s.student_id]) next[s.student_id] = '0';
                  });
                  setBatchInputs(next);
                }}
              >
                เติม 0 ช่องว่าง
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSaveBatch}>บันทึกค่ารังสีทั้งชุด</button>
            </div>
          </div>

          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รหัสนักศึกษา</th><th>ชื่อ-นามสกุล</th><th>Hp(10) µSv</th></tr></thead>
              <tbody>
                {batchStudents.map((s) => (
                  <tr key={s.student_id}>
                    <td><code>{s.student_id}</code></td>
                    <td><strong>{s.name}</strong></td>
                    <td>
                      <input
                        type="number"
                        className="form-control"
                        style={{ maxWidth: 140 }}
                        placeholder="µSv"
                        value={batchInputs[s.student_id] ?? ''}
                        onChange={(e) => setBatchInputs((prev) => ({ ...prev, [s.student_id]: e.target.value }))}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'ai_pdf' && (
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>สแกนรายงานผล OSLD จากไฟล์ PDF ด้วย AI</h3>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
            <input type="file" accept=".pdf,image/*" className="form-control" style={{ maxWidth: 320 }} onChange={(e) => setAiFileName(e.target.files?.[0]?.name || 'OSLD_Report_2569.pdf')} />
            <button type="button" className="btn btn-primary" onClick={runSimulatedAiScan}>
              <i className="fa-solid fa-wand-magic-sparkles" /> เริ่มสแกนและจับคู่รายชื่อ ({aiFileName || 'ตัวอย่าง PDF'})
            </button>
          </div>
          {aiMatches.length > 0 && (
            <>
              <div className="table-scroll">
                <table className="portal-table">
                  <thead><tr><th>เลือก</th><th>รหัสนักศึกษา</th><th>ชื่อ-นามสกุล</th><th>Hp(10) µSv</th><th>Hp(0.07) µSv</th></tr></thead>
                  <tbody>
                    {aiMatches.map((m, idx) => (
                      <tr key={m.sid}>
                        <td><input type="checkbox" checked={m.checked} onChange={(e) => setAiMatches((prev) => prev.map((x, i) => (i === idx ? { ...x, checked: e.target.checked } : x)))} /></td>
                        <td><code>{m.sid}</code></td>
                        <td>{m.name}</td>
                        <td><strong>{m.hp10}</strong></td>
                        <td>{m.hp007}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                className="btn btn-success"
                style={{ marginTop: 12 }}
                onClick={() => {
                  const chosen = aiMatches.filter((m) => m.checked);
                  saveOsldBatch(
                    chosen.map((m) => ({
                      student_username: m.sid,
                      student_id: m.sid,
                      student_name: m.name,
                      year: '4',
                      period_label: 'สแกน AI (' + (aiFileName || 'PDF') + ')',
                      academic_year: db.osldApplyYear,
                      hp10_usv: m.hp10,
                      hp007_usv: m.hp007,
                      recorded_by: currentUser.name,
                    }))
                  );
                  setAiMatches([]);
                }}
              >
                ยืนยันบันทึกผลที่จับคู่แล้ว
              </button>
            </>
          )}
        </div>
      )}

      {tab === 'single' && (
        <div className="rt-grid-2">
          <form
            className="glass-panel"
            onSubmit={(e) => {
              e.preventDefault();
              const stu = db.users.find((u) => u.student_id === singleSid);
              addOsldReading({
                student_username: stu?.username || singleSid,
                student_id: singleSid,
                student_name: stu?.name || singleSid,
                year: stu?.year || '4',
                period_label: singlePeriod,
                academic_year: db.osldApplyYear,
                hp10_usv: singleHp10,
                hp007_usv: singleHp007,
                note: singleNote,
                recorded_by: currentUser.name,
              });
              setSingleNote('');
            }}
          >
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>บันทึกค่ารังสีรายบุคคล</h3>
            <div className="portal-form-group"><label>รหัสนักศึกษา</label><input className="form-control" value={singleSid} onChange={(e) => setSingleSid(e.target.value)} required /></div>
            <div className="portal-form-group"><label>รอบการอ่านค่า</label><input className="form-control" value={singlePeriod} onChange={(e) => setSinglePeriod(e.target.value)} required /></div>
            <div className="rt-grid-2">
              <div className="portal-form-group"><label>Hp(10) µSv</label><input type="number" className="form-control" value={singleHp10} onChange={(e) => setSingleHp10(Number(e.target.value))} /></div>
              <div className="portal-form-group"><label>Hp(0.07) µSv</label><input type="number" className="form-control" value={singleHp007} onChange={(e) => setSingleHp007(Number(e.target.value))} /></div>
            </div>
            <div className="portal-form-group"><label>หมายเหตุ</label><input className="form-control" value={singleNote} onChange={(e) => setSingleNote(e.target.value)} /></div>
            <button type="submit" className="btn btn-primary">บันทึกค่ารังสี</button>
          </form>

          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติรายการทั้งหมด ({db.osldReadings.length})</h3>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>นักศึกษา</th><th>รอบ</th><th>Hp(10)</th><th>ผู้บันทึก</th></tr></thead>
                <tbody>
                  {db.osldReadings.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.student_name}</strong></td>
                      <td>{r.period_label}</td>
                      <td><strong>{r.hp10_usv} µSv</strong></td>
                      <td>{r.recorded_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'y2_apps' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>ใบสมัครใช้งาน OSLD ชั้นปีที่ 2 ปีการศึกษา {db.osldApplyYear}</h3>
            <button type="button" className="btn btn-sm btn-success" onClick={bulkApproveOsldApplications}>อนุมัติทั้งหมดที่รอดำเนินการ</button>
          </div>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>รหัส</th><th>ชื่อ-นามสกุล (TH/EN)</th><th>ประเภทอุปกรณ์</th><th>สถานะ</th><th>อนุมัติ</th></tr></thead>
              <tbody>
                {db.osldApps.map((a) => (
                  <tr key={a.id}>
                    <td><code>{a.student_id}</code></td>
                    <td><strong>{a.prefix_th}{a.first_th} {a.last_th}</strong><div style={{ fontSize: '0.73rem', color: '#64748b' }}>{a.prefix_en} {a.first_en} {a.last_en}</div></td>
                    <td>{a.dosimeter_type}</td>
                    <td><span className={`badge-pill ${a.status === 'approved' ? 'badge-ok' : a.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{a.status}</span></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {a.status === 'pending' && (
                        <>
                          <button type="button" className="btn btn-sm btn-success" onClick={() => updateOsldApplication(a.id, 'approved', 'อนุมัติขึ้นทะเบียน OSLD แล้ว')}>อนุมัติ</button>
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => updateOsldApplication(a.id, 'rejected', 'ข้อมูลไม่ครบถ้วน')}>ปฏิเสธ</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'incidents' && (
        <div className="rt-grid-2">
          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>รายการแจ้งอุปกรณ์ OSLD สูญหาย / ชำรุด</h3>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>นักศึกษา</th><th>รหัสบัตร</th><th>ประเภท</th><th>รายละเอียด</th><th>จัดการ</th></tr></thead>
                <tbody>
                  {db.osldIncidents.map((i) => (
                    <tr key={i.id}>
                      <td><strong>{i.student_name}</strong></td>
                      <td><code>{i.badge_code}</code></td>
                      <td><span className="badge-pill badge-warn">{i.incident_type}</span></td>
                      <td>{i.description}</td>
                      <td>
                        {i.status === 'pending' ? (
                          <button type="button" className="btn btn-sm btn-success" onClick={() => resolveOsldIncident(i.id, 'ดำเนินการเปลี่ยนอุปกรณ์ใหม่เรียบร้อย')}>ปิดเคส</button>
                        ) : (
                          <span className="badge-pill badge-ok">แก้ไขแล้ว</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel">
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ทะเบียนการรับอุปกรณ์ OSLD ({db.osldBadges.length})</h3>
            <div className="table-scroll">
              <table className="portal-table">
                <thead><tr><th>รหัสบัตร</th><th>นักศึกษา</th><th>ประเภท</th><th>สถานะ</th></tr></thead>
                <tbody>
                  {db.osldBadges.map((b) => (
                    <tr key={b.id}>
                      <td><code>{b.badge_code}</code></td>
                      <td>{b.student_name}</td>
                      <td>{b.dosimeter_type}</td>
                      <td><span className="badge-pill badge-ok">{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showPrintReport && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowPrintReport(false)}>
          <div className="modal-card" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <h3 className="modal-title">รายงานสรุปปริมาณรังสีส่วนบุคคล (OSLD Official Report)</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowPrintReport(false)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <div style={{ fontSize: '0.86rem', border: '1px solid #cbd5e1', borderRadius: 12, padding: 16 }}>
              <div style={{ textAlign: 'center', fontWeight: 800, marginBottom: 10 }}>สาขาวิชารังสีเทคนิค วิทยาลัยเทคโนโลยีทางการแพทย์ และสาธารณสุข กาญจนาภิเษก</div>
              <p>ปีการศึกษา: {db.osldApplyYear} · จำนวนบันทึกทั้งหมด: {db.osldReadings.length} รายการ · ผู้รับผิดชอบ: นาย พรชัย แช่มตา</p>
              <table className="portal-table">
                <thead><tr><th>รหัสนักศึกษา</th><th>ชื่อ-นามสกุล</th><th>รอบ</th><th>Hp(10) µSv</th></tr></thead>
                <tbody>
                  {db.osldReadings.map((r) => (
                    <tr key={r.id}><td>{r.student_id}</td><td>{r.student_name}</td><td>{r.period_label}</td><td>{r.hp10_usv}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-actions">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowPrintReport(false)}>ปิด</button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>สั่งพิมพ์รายงาน</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
