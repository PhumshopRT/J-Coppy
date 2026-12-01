import React, { useState } from 'react';
import { QUICK_ACCESS_ROLES } from '../data/seedData';
import { useAppStore } from '../store/useAppStore';
import { GasBanner } from './GasBanner';

type SecState = 'idle' | 'ready' | 'checking' | 'success' | 'error';

export const LoginView: React.FC = () => {
  const {
    loginStudent,
    loginStaffByName,
    registerStudent,
    registerGeneralStaff,
    quickLoginRole,
    rolePins,
    setRoleCustomPin,
    resetRolePin,
    addToast,
  } = useAppStore();

  const [portalTab, setPortalTab] = useState<'student' | 'staff'>('student');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Student login form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{ msg: string; type: 'error' | 'success' } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Staff login form
  const [staffFirst, setStaffFirst] = useState('');
  const [staffLast, setStaffLast] = useState('');
  const [staffFeedback, setStaffFeedback] = useState<string | null>(null);

  // Security Ring State
  const [secState, setSecState] = useState<SecState>('idle');
  const [secCustomTitle, setSecCustomTitle] = useState<string | null>(null);
  const [secCustomSub, setSecCustomSub] = useState<string | null>(null);

  // Quick Test PIN Modal
  const [pinTarget, setPinTarget] = useState<{ chipKey: string; label: string } | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinStep, setPinStep] = useState<'verify' | 'set_new'>('verify');
  const [newPin1, setNewPin1] = useState('');
  const [newPin2, setNewPin2] = useState('');

  // Staff Register Modal
  const [showStaffReg, setShowStaffReg] = useState(false);
  const [srTitle, setSrTitle] = useState('อาจารย์');
  const [srFirst, setSrFirst] = useState('');
  const [srLast, setSrLast] = useState('');
  const [srStatus, setSrStatus] = useState('อาจารย์สาขาวิชาการศึกษาทั่วไป');
  const [srCustomStatus, setSrCustomStatus] = useState('');
  const [srEmail, setSrEmail] = useState('');
  const [srPhone, setSrPhone] = useState('');
  const [srErr, setSrErr] = useState('');

  // Full Student Register state
  const [regTitle, setRegTitle] = useState('นาย');
  const [regCustomTitle, setRegCustomTitle] = useState('');
  const [regName, setRegName] = useState('');
  const [regSid, setRegSid] = useState('');
  const [regYear, setRegYear] = useState('1');
  const [regAcadYear, setRegAcadYear] = useState('2568');
  const [regCurr, setRegCurr] = useState('CURR-2568');
  const [regHosp, setRegHosp] = useState('');
  const [regProv, setRegProv] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddr, setRegAddr] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');
  const [regPdpa, setRegPdpa] = useState(false);
  const [regError, setRegError] = useState('');
  const [showPdpaModal, setShowPdpaModal] = useState(false);

  const computedSecState: SecState =
    secState === 'checking' || secState === 'success' || secState === 'error'
      ? secState
      : portalTab === 'student'
      ? username.trim() && password.trim()
        ? 'ready'
        : 'idle'
      : staffFirst.trim() && staffLast.trim()
      ? 'ready'
      : 'idle';

  const secTitle =
    secCustomTitle ||
    (computedSecState === 'ready'
      ? 'ข้อมูลบัญชีครบถ้วน พร้อมเข้าสู่ระบบ'
      : computedSecState === 'checking'
      ? 'กำลังตรวจสอบความปลอดภัย...'
      : computedSecState === 'success'
      ? 'ยืนยันตัวตนสำเร็จ ยินดีต้อนรับ!'
      : computedSecState === 'error'
      ? 'ไม่สามารถยืนยันตัวตนได้'
      : 'พร้อมตรวจสอบสิทธิ์เข้าสู่ระบบ');

  const secSub =
    secCustomSub ||
    (computedSecState === 'ready'
      ? 'กดปุ่ม "เข้าสู่ระบบ" เพื่อเริ่มตรวจสอบความปลอดภัย'
      : computedSecState === 'checking'
      ? 'กำลังยืนยันข้อมูลบัญชีและสิทธิ์การเข้าถึง (PDPA)'
      : computedSecState === 'success'
      ? 'กำลังนำท่านเข้าสู่หน้าแดชบอร์ด...'
      : computedSecState === 'error'
      ? 'กรุณาตรวจสอบข้อมูลอีกครั้ง'
      : 'กรอกข้อมูลบัญชีทางด้านขวาเพื่อยืนยันตัวตน');

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginFeedback(null);
    if (!username.trim() || !password.trim()) {
      setLoginFeedback({ msg: 'กรุณาระบุชื่อผู้ใช้งานและรหัสผ่านให้ครบถ้วน', type: 'error' });
      setSecState('error');
      setSecCustomTitle('กรอกข้อมูลไม่ครบถ้วน');
      setSecCustomSub('กรุณากรอก Username และ Password');
      return;
    }
    setSubmitting(true);
    setSecState('checking');
    setSecCustomTitle(null);
    setSecCustomSub(null);

    window.setTimeout(() => {
      const res = loginStudent(username, password);
      if (res.ok && res.user) {
        setSecState('success');
        setSecCustomTitle('ยืนยันตัวตนสำเร็จ!');
        setSecCustomSub(`ยินดีต้อนรับ ${res.user.name}`);
      } else {
        setSubmitting(false);
        setSecState('error');
        setSecCustomTitle('ยืนยันตัวตนไม่สำเร็จ');
        setSecCustomSub(res.message || 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
        setLoginFeedback({ msg: res.message || 'เข้าสู่ระบบไม่สำเร็จ', type: 'error' });
      }
    }, 350);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStaffFeedback(null);
    if (!staffFirst.trim() || !staffLast.trim()) {
      setStaffFeedback('กรุณาระบุทั้งชื่อและนามสกุลให้ครบถ้วนทั้งสองช่อง');
      return;
    }
    setSubmitting(true);
    setSecState('checking');
    window.setTimeout(() => {
      const res = loginStaffByName(staffFirst, staffLast);
      if (!res.ok) {
        setSubmitting(false);
        setSecState('error');
        setStaffFeedback(res.message || 'ไม่พบบัญชีบุคลากร');
      }
    }, 300);
  };

  const openQuickRoleModal = (chipKey: string, label: string) => {
    setPinTarget({ chipKey, label });
    setPinInput('');
    setPinError('');
    setPinStep('verify');
    setNewPin1('');
    setNewPin2('');
  };

  const expectedPin = pinTarget ? rolePins[pinTarget.chipKey.toLowerCase()] || '888888' : '888888';

  const handleVerifyPin = () => {
    if (!pinTarget) return;
    const p = pinInput.trim();
    if (!p) {
      setPinError('กรุณากรอกรหัสผ่าน');
      return;
    }
    if (expectedPin === '888888' && p === '888888') {
      setPinStep('set_new');
      setPinError('');
      return;
    }
    if (p === expectedPin) {
      const u = quickLoginRole(pinTarget.chipKey);
      addToast('เข้าสู่ระบบสำเร็จ', `กำลังเข้าใช้งานบทบาท ${u.name}`, 'success');
      setPinTarget(null);
      return;
    }
    setPinError(
      expectedPin !== '888888'
        ? 'รหัสผ่านไม่ถูกต้อง โปรดใช้รหัสใหม่ที่ท่านได้ตั้งไว้สำหรับบทบาทนี้'
        : 'รหัสผ่านเริ่มต้นไม่ถูกต้อง (กรุณากรอก 888888)'
    );
  };

  const handleSaveNewPin = () => {
    if (!pinTarget) return;
    if (newPin1.trim().length < 4) {
      setPinError('รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษรหรือตัวเลข');
      return;
    }
    if (newPin1.trim() === '888888') {
      setPinError('กรุณาตั้งรหัสผ่านใหม่ที่ไม่ใช่ 888888 เพื่อความปลอดภัย');
      return;
    }
    if (newPin1.trim() !== newPin2.trim()) {
      setPinError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }
    setRoleCustomPin(pinTarget.chipKey, newPin1.trim());
    const u = quickLoginRole(pinTarget.chipKey);
    addToast('ตั้งรหัสผ่านใหม่สำเร็จ', `เข้าสู่ระบบบทบาท ${u.name} เรียบร้อย`, 'success');
    setPinTarget(null);
  };

  const handleStaffRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSrErr('');
    if (!srFirst.trim() || !srLast.trim()) {
      setSrErr('กรุณาระบุชื่อและนามสกุล');
      return;
    }
    if (srStatus === 'อื่นๆ' && !srCustomStatus.trim()) {
      setSrErr('กรุณาระบุสถานะเพิ่มเติม');
      return;
    }
    const res = registerGeneralStaff({
      title: srTitle,
      firstName: srFirst.trim(),
      lastName: srLast.trim(),
      status: srStatus,
      customStatus: srCustomStatus.trim(),
      email: srEmail.trim(),
      phone: srPhone.trim(),
    });
    if (res.ok) {
      addToast('ลงทะเบียนบุคลากรสำเร็จ', res.message || '', 'success');
      setShowStaffReg(false);
    }
  };

  const handleStudentRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!regPdpa) {
      setRegError('กรุณาติ๊กยินยอมตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) ก่อนลงทะเบียน');
      return;
    }
    if (regPass !== regPass2) {
      setRegError('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    if (regPass.length < 6) {
      setRegError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }
    const finalTitle = regTitle === 'other' ? regCustomTitle.trim() || 'นาย' : regTitle;
    const res = registerStudent({
      title: finalTitle,
      name: `${finalTitle}${regName.trim()}`,
      student_id: regSid.trim(),
      year: regYear,
      academic_year: regAcadYear,
      curriculum_id: regCurr,
      scholarship_hospital: regHosp.trim(),
      scholarship_province: regProv.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim(),
      address: regAddr.trim(),
      username: regUsername.trim() || regSid.trim(),
      password: regPass,
    });
    if (!res.ok) {
      setRegError(res.message || 'ลงทะเบียนไม่สำเร็จ');
    } else {
      addToast('ลงทะเบียนนักศึกษาใหม่สำเร็จ', res.message || '', 'success');
    }
  };

  const step1Class = computedSecState === 'idle' ? '' : 'is-done';
  const step2Class =
    computedSecState === 'ready' || computedSecState === 'checking'
      ? 'is-active'
      : computedSecState === 'success'
      ? 'is-done'
      : '';
  const step3Class = computedSecState === 'success' ? 'is-done' : '';

  return (
    <div className="login-shell-root">
      <GasBanner />

      <div className="page-backdrop">
        <div className="backdrop-texture" aria-hidden="true" />
        <main className="main-shell">
          {authMode === 'login' ? (
            <div className="portal-container">
              {/* Left Dark Info Card */}
              <section className="info-card" aria-label="ข้อมูลระบบและสถานะการเข้าสู่ระบบ">
                <div className="info-top">
                  <div className="institution-pill">
                    <svg className="institution-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2L2 7v2h20V7L12 2zm-7 9v7H3v2h18v-2h-2v-7h-2v7h-3v-7h-2v7H9v-7H7v7H5v-7H5z" />
                    </svg>
                    <span>วิทยาลัยเทคโนโลยีทางการแพทย์ และสาธารณสุข กาญจนาภิเษก</span>
                  </div>
                  <p className="institution-sub">สถาบันพระบรมราชชนก กระทรวงสาธารณสุข</p>

                  <div className="brand-row">
                    <div className="brand-icon-box" aria-hidden="true">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff">
                        <circle cx="12" cy="12" r="2.2" />
                        <path d="M9.6 7.85L6.55 2.57A9.5 9.5 0 0 0 2.5 10.75h6.1a3.4 3.4 0 0 1 1-2.9zm4.8 0a3.4 3.4 0 0 1 1 2.9h6.1a9.5 9.5 0 0 0-4.05-8.18L14.4 7.85zm-2.4 7.55a3.4 3.4 0 0 1-1.7-.46l-3.05 5.28a9.5 9.5 0 0 0 9.5 0l-3.05-5.28a3.4 3.4 0 0 1-1.7.46z" />
                      </svg>
                    </div>
                    <div className="brand-text-col">
                      <span className="brand-eyebrow">ระบบบริการการศึกษาดิจิทัล</span>
                      <h1 className="brand-title">RTPISC SYSTEM</h1>
                    </div>
                  </div>

                  <h2 className="system-heading">
                    ระบบสารสนเทศและการบริหารวิชาการ
                    <br />
                    <span className="text-gradient-cyan">สาขาวิชารังสีเทคนิค</span>
                  </h2>
                  <p className="system-desc desktop-only-block">
                    Radiological Technology Program Information &amp; Services Center ศูนย์กลางบริการวิชาการ งานทะเบียนประมวลผล และมาตรฐานหลักสูตร
                  </p>
                </div>

                {/* Security Verification Box */}
                <div className="security-box">
                  <div className="security-header">
                    <div
                      className={`security-ring-outer ${
                        computedSecState === 'ready' || computedSecState === 'checking'
                          ? 'is-active'
                          : computedSecState === 'success'
                          ? 'is-done'
                          : computedSecState === 'error'
                          ? 'is-error'
                          : ''
                      }`}
                    >
                      <div className="security-ring-inner">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z" />
                        </svg>
                      </div>
                    </div>
                    <div className="security-title-group">
                      <div className="security-title">{secTitle}</div>
                      <div className="security-subtitle">{secSub}</div>
                    </div>
                  </div>

                  <div className="security-divider" />

                  <ul className="security-steps" aria-label="ขั้นตอนการยืนยันตัวตน">
                    <li className={`security-step ${step1Class}`}>
                      <span className="step-dot" />
                      <span>1. ข้อมูลบัญชีผู้ใช้ (Credentials)</span>
                    </li>
                    <li className={`security-step ${step2Class}`}>
                      <span className="step-dot" />
                      <span>2. ตรวจสอบความปลอดภัย (Security Check)</span>
                    </li>
                    <li className={`security-step ${step3Class}`}>
                      <span className="step-dot" />
                      <span>3. ยืนยันตัวตนสำเร็จ (Authentication)</span>
                    </li>
                  </ul>
                </div>

                {/* Footer */}
                <div className="info-footer desktop-only-flex">
                  <div className="pdpa-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#67d5f5" aria-hidden="true">
                      <path d="M12 2l2.39 4.84 5.34.78-3.86 3.77.91 5.32L12 14.2l-4.78 2.51.91-5.32L4.27 7.62l5.34-.78L12 2z" />
                    </svg>
                    <span>มาตรฐานคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA Compliant)</span>
                  </div>
                  <span className="version-pill">Version 2026.1</span>
                </div>
              </section>

              {/* Right Sign-In Card */}
              <section className="auth-card" aria-label="แบบฟอร์มเข้าสู่ระบบ">
                <div className="auth-header">
                  <h2 className="auth-title">เข้าสู่ระบบ (Sign In)</h2>
                  <p className="auth-subtitle">เลือกประเภทผู้ใช้งานเพื่อเข้าสู่ระบบงานสารสนเทศ</p>
                </div>

                <div className="role-tabs" role="tablist" aria-label="ประเภทผู้ใช้งาน">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={portalTab === 'student'}
                    className={`role-tab ${portalTab === 'student' ? 'active' : ''}`}
                    onClick={() => {
                      setPortalTab('student');
                      setSecState('idle');
                      setSecCustomTitle(null);
                      setSecCustomSub(null);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
                    </svg>
                    <span>นักศึกษารังสีเทคนิค</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={portalTab === 'staff'}
                    className={`role-tab ${portalTab === 'staff' ? 'active' : ''}`}
                    onClick={() => {
                      setPortalTab('staff');
                      setSecState('idle');
                      setSecCustomTitle(null);
                      setSecCustomSub(null);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                    </svg>
                    <span>บุคลากรและเจ้าหน้าที่</span>
                  </button>
                </div>

                {portalTab === 'student' ? (
                  <form className="login-form" onSubmit={handleStudentSubmit} noValidate>
                    <div className="form-group">
                      <label htmlFor="username" className="form-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <span>
                          ชื่อผู้ใช้งาน หรือ รหัสนักศึกษา (Username / Student ID) <span className="req">*</span>
                        </span>
                      </label>
                      <div className="input-wrapper">
                        <input
                          id="username"
                          type="text"
                          className="form-input"
                          placeholder="ระบุ Username หรือ รหัสนักศึกษา"
                          value={username}
                          onChange={(e) => {
                            setUsername(e.target.value);
                            setSecState('idle');
                          }}
                          autoComplete="username"
                          required
                        />
                        <span className="input-icon-right" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM9 8c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm4 8H5v-1c0-1.33 2.67-2 4-2s4 .67 4 2v1zm6-4h-4v-1.5h4V12zm0-3h-4V7.5h4V9z" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="password" className="form-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z" />
                        </svg>
                        <span>
                          รหัสผ่าน (Password) <span className="req">*</span>
                        </span>
                      </label>
                      <div className="input-wrapper">
                        <input
                          id="password"
                          type={showPass ? 'text' : 'password'}
                          className="form-input"
                          placeholder="ระบุรหัสผ่านของท่าน"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setSecState('idle');
                          }}
                          autoComplete="current-password"
                          required
                        />
                        <button
                          type="button"
                          className="input-action-btn"
                          aria-label="แสดงหรือซ่อนรหัสผ่าน"
                          onClick={() => setShowPass((v) => !v)}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {loginFeedback ? (
                      <div className={`form-feedback ${loginFeedback.type === 'success' ? 'is-success' : 'is-error'}`} role="alert">
                        {loginFeedback.msg}
                      </div>
                    ) : (
                      <div className="form-feedback-spacer" aria-hidden="true" />
                    )}

                    <button type="submit" className="submit-btn" disabled={submitting}>
                      <span>{submitting ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบนักศึกษา'}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </button>

                    <div className="register-row">
                      <button type="button" className="register-link" onClick={() => setAuthMode('register')}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                        <span>
                          ยังไม่มีบัญชีผู้ใช้งาน? <strong>ลงทะเบียนนักศึกษาใหม่</strong>
                        </span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <form className="login-form" onSubmit={handleStaffSubmit} noValidate>
                    <div className="staff-callout">
                      <i className="fa-solid fa-circle-info" style={{ color: '#0d9488', marginTop: 2 }} />
                      <div>
                        <strong>ระบบบริการสำหรับอาจารย์ &amp; เจ้าหน้าที่ทั่วไป</strong>
                        <br />
                        อาจารย์ผู้สอนวิชาศึกษาทั่วไป และเจ้าหน้าที่ธุรการ เข้าสู่ระบบโดยระบุ <b>ชื่อ</b> และ <b>นามสกุล</b> ที่ลงทะเบียนไว้ (เช่น สมชาย ใจบุญ)
                      </div>
                    </div>

                    <div className="staff-name-grid">
                      <div className="form-group">
                        <label className="form-label">
                          ชื่อ (First Name) <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-input"
                          style={{ paddingRight: 14 }}
                          placeholder="ระบุชื่อจริง"
                          value={staffFirst}
                          onChange={(e) => setStaffFirst(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">
                          นามสกุล (Last Name) <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-input"
                          style={{ paddingRight: 14 }}
                          placeholder="ระบุนามสกุล"
                          value={staffLast}
                          onChange={(e) => setStaffLast(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    {staffFeedback && (
                      <div className="form-feedback is-error" role="alert">
                        {staffFeedback}
                      </div>
                    )}

                    <button type="submit" className="submit-btn submit-btn-emerald" disabled={submitting}>
                      <span>เข้าสู่ระบบบุคลากร (Sign In)</span>
                      <i className="fa-solid fa-arrow-right" />
                    </button>

                    <button type="button" className="staff-reg-pill" onClick={() => setShowStaffReg(true)}>
                      <i className="fa-solid fa-user-plus" />
                      <span>ลงทะเบียนบุคลากร / เจ้าหน้าที่ใหม่</span>
                    </button>
                  </form>
                )}

                {/* Quick Access Panel */}
                <div className="quick-access-box">
                  <div className="quick-access-header">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
                    </svg>
                    <span>ทางเข้าด่วนคณาจารย์ประจำสาขาวิชารังสีเทคนิค:</span>
                  </div>
                  <div className="quick-chips">
                    {QUICK_ACCESS_ROLES.map((r) => (
                      <button
                        key={r.chipKey}
                        type="button"
                        className="quick-chip"
                        onClick={() => openQuickRoleModal(r.chipKey, r.userLabel)}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          ) : (
            /* Full Student Registration Panel */
            <div className="reg-dark-panel">
              <div style={{ textAlign: 'center', marginBottom: 18 }}>
                <div className="institution-pill" style={{ margin: '0 auto 8px' }}>
                  <i className="fa-solid fa-building-columns" />
                  <span>วิทยาลัยเทคโนโลยีทางการแพทย์ และสาธารณสุข กาญจนาภิเษก</span>
                </div>
                <h2 style={{ margin: '4px 0', fontSize: '1.5rem', fontWeight: 800, color: '#67d5f5' }}>
                  ลงทะเบียนนักศึกษาใหม่
                </h2>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#cbd5e1' }}>
                  สาขาวิชารังสีเทคนิค | RTPISC SYSTEM
                </p>
              </div>

              <form onSubmit={handleStudentRegisterSubmit}>
                <div className="reg-section-box">
                  <div style={{ fontWeight: 700, color: '#67d5f5', marginBottom: 10, fontSize: '0.9rem' }}>
                    <i className="fa-solid fa-graduation-cap" /> 1. ข้อมูลส่วนบุคคลและการศึกษา
                  </div>
                  <div className="reg-grid-3" style={{ marginBottom: 10 }}>
                    <div>
                      <label className="form-label-neon">คำนำหน้า *</label>
                      <select className="form-control-neon" value={regTitle} onChange={(e) => setRegTitle(e.target.value)}>
                        <option value="นาย">นาย</option>
                        <option value="นางสาว">นางสาว</option>
                        <option value="นาง">นาง</option>
                        <option value="other">อื่นๆ...</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label-neon">ชื่อ - นามสกุล *</label>
                      <input type="text" className="form-control-neon" placeholder="เช่น สมชาย ใจดี" value={regName} onChange={(e) => setRegName(e.target.value)} required />
                    </div>
                    <div>
                      <label className="form-label-neon">รหัสนักศึกษา *</label>
                      <input
                        type="text"
                        className="form-control-neon"
                        placeholder="เช่น 68012345"
                        value={regSid}
                        onChange={(e) => {
                          setRegSid(e.target.value);
                          setRegUsername(e.target.value.trim());
                        }}
                        required
                      />
                    </div>
                  </div>
                  {regTitle === 'other' && (
                    <div style={{ marginBottom: 10 }}>
                      <label className="form-label-neon">ระบุคำนำหน้าเพิ่มเติม *</label>
                      <input type="text" className="form-control-neon" value={regCustomTitle} onChange={(e) => setRegCustomTitle(e.target.value)} required />
                    </div>
                  )}
                  <div className="reg-grid-3" style={{ marginBottom: 10 }}>
                    <div>
                      <label className="form-label-neon">ชั้นปีที่ศึกษา *</label>
                      <select
                        className="form-control-neon"
                        value={regYear}
                        onChange={(e) => {
                          setRegYear(e.target.value);
                          setRegCurr(e.target.value === '1' || e.target.value === '2' ? 'CURR-2568' : 'CURR-2563');
                        }}
                      >
                        <option value="1">ชั้นปีที่ 1</option>
                        <option value="2">ชั้นปีที่ 2</option>
                        <option value="3">ชั้นปีที่ 3</option>
                        <option value="4">ชั้นปีที่ 4</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label-neon">ปีการศึกษาปัจจุบัน *</label>
                      <select className="form-control-neon" value={regAcadYear} onChange={(e) => setRegAcadYear(e.target.value)}>
                        <option value="2569">2569</option>
                        <option value="2568">2568</option>
                        <option value="2567">2567</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label-neon">หลักสูตรที่ศึกษา *</label>
                      <select className="form-control-neon" value={regCurr} onChange={(e) => setRegCurr(e.target.value)}>
                        <option value="CURR-2568">หลักสูตรปรับปรุง 2568</option>
                        <option value="CURR-2563">หลักสูตรใหม่ปี 2563</option>
                      </select>
                    </div>
                  </div>
                  <div className="reg-grid-2">
                    <div>
                      <label className="form-label-neon">โรงพยาบาลใช้ทุน *</label>
                      <input type="text" className="form-control-neon" placeholder="เช่น รพ.ศูนย์เชียงรายประชานุเคราะห์" value={regHosp} onChange={(e) => setRegHosp(e.target.value)} required />
                    </div>
                    <div>
                      <label className="form-label-neon">จังหวัดโรงพยาบาลใช้ทุน *</label>
                      <input type="text" className="form-control-neon" placeholder="เช่น เชียงราย" value={regProv} onChange={(e) => setRegProv(e.target.value)} required />
                    </div>
                  </div>
                </div>

                <div className="reg-section-box">
                  <div style={{ fontWeight: 700, color: '#6ee7b7', marginBottom: 10, fontSize: '0.9rem' }}>
                    <i className="fa-solid fa-address-book" /> 2. ข้อมูลการติดต่อ
                  </div>
                  <div className="reg-grid-2" style={{ marginBottom: 10 }}>
                    <div>
                      <label className="form-label-neon">เบอร์โทรศัพท์มือถือ *</label>
                      <input type="tel" className="form-control-neon" placeholder="081-234-5678" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} required />
                    </div>
                    <div>
                      <label className="form-label-neon">อีเมล (E-mail) *</label>
                      <input type="email" className="form-control-neon" placeholder="student@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
                    </div>
                  </div>
                  <div>
                    <label className="form-label-neon">ที่อยู่ปัจจุบัน / หอพัก *</label>
                    <textarea className="form-control-neon" rows={2} value={regAddr} onChange={(e) => setRegAddr(e.target.value)} required />
                  </div>
                </div>

                <div className="reg-section-box">
                  <div style={{ fontWeight: 700, color: '#d8b4fe', marginBottom: 10, fontSize: '0.9rem' }}>
                    <i className="fa-solid fa-shield-halved" /> 3. บัญชีผู้ใช้งานและความปลอดภัย
                  </div>
                  <div className="reg-grid-3">
                    <div>
                      <label className="form-label-neon">Username *</label>
                      <input type="text" className="form-control-neon" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required minLength={4} />
                    </div>
                    <div>
                      <label className="form-label-neon">รหัสผ่าน (อย่างน้อย 6 ตัว) *</label>
                      <input type="password" className="form-control-neon" value={regPass} onChange={(e) => setRegPass(e.target.value)} required minLength={6} />
                    </div>
                    <div>
                      <label className="form-label-neon">ยืนยันรหัสผ่าน *</label>
                      <input type="password" className="form-control-neon" value={regPass2} onChange={(e) => setRegPass2(e.target.value)} required minLength={6} />
                    </div>
                  </div>
                </div>

                <div className="reg-section-box" style={{ borderColor: 'rgba(103, 213, 245, 0.35)' }}>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: '0.82rem', lineHeight: 1.5 }}>
                    <input type="checkbox" checked={regPdpa} onChange={(e) => setRegPdpa(e.target.checked)} style={{ marginTop: 3 }} />
                    <span>
                      ข้าพเจ้ายินยอมให้สาขาวิชารังสีเทคนิค จัดเก็บและประมวลผลข้อมูลตาม{' '}
                      <strong style={{ color: '#6ee7b7' }}>พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)</strong>{' '}
                      <button
                        type="button"
                        onClick={() => setShowPdpaModal(true)}
                        style={{ background: 'none', border: 'none', color: '#67d5f5', textDecoration: 'underline', cursor: 'pointer', fontWeight: 700 }}
                      >
                        อ่านประกาศนโยบายความเป็นส่วนตัวฉบับเต็ม
                      </button>
                    </span>
                  </label>
                </div>

                {regError && <div style={{ color: '#fca5a5', textAlign: 'center', fontWeight: 700, marginBottom: 10 }}>{regError}</div>}

                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="modal-cancel-btn"
                    onClick={() => setAuthMode('login')}
                  >
                    <i className="fa-solid fa-arrow-left" /> กลับไปหน้าเข้าสู่ระบบ
                  </button>
                  <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '0 28px', marginTop: 0 }}>
                    <i className="fa-solid fa-user-check" /> ยืนยันการลงทะเบียนเข้าสู่ระบบ
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Quick Test PIN Modal */}
      {pinTarget && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setPinTarget(null)}>
          <div className="modal-card" style={{ maxWidth: 420, textAlign: 'center' }}>
            {pinStep === 'verify' ? (
              <>
                <div style={{ width: 54, height: 54, borderRadius: '50%', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#0f4c5c', fontSize: '1.4rem' }}>
                  <i className="fa-solid fa-user-shield" />
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 800 }}>เข้าสู่ระบบบทบาทจำลอง</h3>
                <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: 10 }}>
                  บทบาท:{' '}
                  <span style={{ background: '#f0fdfa', color: '#0f766e', border: '1px solid #99f6e4', padding: '2px 10px', borderRadius: 999, fontWeight: 700 }}>
                    {pinTarget.label}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 12 }}>
                  {expectedPin === '888888'
                    ? 'กรุณากรอกรหัสเริ่มต้นความปลอดภัย 888888'
                    : 'กรุณากรอกรหัสผ่านประจำบทบาทที่ท่านได้ตั้งไว้'}
                </p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerifyPin()}
                  placeholder="••••••"
                  autoFocus
                  style={{
                    textAlign: 'center',
                    fontSize: '1.5rem',
                    letterSpacing: 8,
                    fontWeight: 800,
                    padding: '10px 14px',
                    background: '#f8fafc',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: 12,
                    width: '100%',
                    marginBottom: 8,
                  }}
                />
                {pinError && <div style={{ color: '#dc2626', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>{pinError}</div>}
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <button type="button" className="modal-cancel-btn" style={{ flex: 1 }} onClick={() => setPinTarget(null)}>
                    ยกเลิก
                  </button>
                  <button type="button" className="submit-btn" style={{ flex: 1.7, marginTop: 0 }} onClick={handleVerifyPin}>
                    เข้าสู่ระบบ <i className="fa-solid fa-arrow-right" />
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', fontSize: '0.78rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const u = quickLoginRole(pinTarget.chipKey);
                      addToast('เข้าสู่ระบบด่วนสำเร็จ', `กำลังเข้าใช้งานบทบาท ${u.name}`, 'success');
                      setPinTarget(null);
                    }}
                    style={{ background: '#f0f9ff', border: '1px solid #bae6fd', color: '#0369a1', borderRadius: 999, padding: '4px 12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    <i className="fa-solid fa-bolt" /> เข้าใช้งานบทบาทนี้ทันที (Demo)
                  </button>
                  {expectedPin !== '888888' && (
                    <button
                      type="button"
                      onClick={() => {
                        resetRolePin(pinTarget.chipKey);
                        setPinInput('');
                        setPinError('');
                      }}
                      style={{ background: 'none', border: 'none', color: '#0284c7', textDecoration: 'underline', cursor: 'pointer' }}
                    >
                      รีเซ็ตรหัสกลับเป็น 888888
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div style={{ width: 54, height: 54, borderRadius: '50%', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#059669', fontSize: '1.4rem' }}>
                  <i className="fa-solid fa-key" />
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 800 }}>ตั้งรหัสผ่านใหม่ประจำบทบาท</h3>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 12 }}>
                  กรุณาตั้งรหัสผ่านใหม่ (อย่างน้อย 4 ตัว) เพื่อความปลอดภัยสำหรับบทบาท {pinTarget.label}
                </p>
                <input
                  type="password"
                  placeholder="รหัสผ่านใหม่"
                  value={newPin1}
                  onChange={(e) => setNewPin1(e.target.value)}
                  className="form-input"
                  style={{ marginBottom: 8, textAlign: 'center' }}
                />
                <input
                  type="password"
                  placeholder="ยืนยันรหัสผ่านใหม่อีกครั้ง"
                  value={newPin2}
                  onChange={(e) => setNewPin2(e.target.value)}
                  className="form-input"
                  style={{ marginBottom: 8, textAlign: 'center' }}
                />
                {pinError && <div style={{ color: '#dc2626', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>{pinError}</div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="modal-cancel-btn" style={{ flex: 1 }} onClick={() => setPinStep('verify')}>
                    ย้อนกลับ
                  </button>
                  <button type="button" className="submit-btn" style={{ flex: 1.7, marginTop: 0 }} onClick={handleSaveNewPin}>
                    บันทึกรหัสและเข้าสู่ระบบ
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Staff Register Modal */}
      {showStaffReg && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowStaffReg(false)}>
          <div className="modal-card" style={{ maxWidth: 540 }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">ลงทะเบียนบุคลากร / เจ้าหน้าที่ใหม่</h3>
                <p className="modal-subtitle">หมวดวิชาศึกษาทั่วไปและบุคลากรสนับสนุน</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setShowStaffReg(false)}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <form onSubmit={handleStaffRegisterSubmit}>
              <div className="staff-name-grid" style={{ gridTemplateColumns: '110px 1fr 1fr', marginBottom: 10 }}>
                <div>
                  <label className="form-label">คำนำหน้า</label>
                  <select className="form-control" value={srTitle} onChange={(e) => setSrTitle(e.target.value)}>
                    <option value="อาจารย์">อาจารย์</option>
                    <option value="อาจารย์ ดร.">อาจารย์ ดร.</option>
                    <option value="ผศ.">ผศ.</option>
                    <option value="ผศ.ดร.">ผศ.ดร.</option>
                    <option value="นาย">นาย</option>
                    <option value="นางสาว">นางสาว</option>
                    <option value="นาง">นาง</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">ชื่อ *</label>
                  <input type="text" className="form-control" value={srFirst} onChange={(e) => setSrFirst(e.target.value)} required />
                </div>
                <div>
                  <label className="form-label">นามสกุล *</label>
                  <input type="text" className="form-control" value={srLast} onChange={(e) => setSrLast(e.target.value)} required />
                </div>
              </div>
              <div className="portal-form-group">
                <label>สถานะการปฏิบัติงาน *</label>
                <select className="form-control" value={srStatus} onChange={(e) => setSrStatus(e.target.value)}>
                  <option value="อาจารย์สาขาวิชาการศึกษาทั่วไป">อาจารย์สาขาวิชาการศึกษาทั่วไป (General Education Instructor)</option>
                  <option value="เจ้าหน้าที่ธุรการการศึกษาทั่วไป">เจ้าหน้าที่ธุรการการศึกษาทั่วไป (General Education Officer)</option>
                  <option value="อื่นๆ">อื่นๆ (ระบุเพิ่มเติม)</option>
                </select>
              </div>
              {srStatus === 'อื่นๆ' && (
                <div className="portal-form-group">
                  <label>ระบุสถานะเพิ่มเติม *</label>
                  <input type="text" className="form-control" value={srCustomStatus} onChange={(e) => setSrCustomStatus(e.target.value)} required />
                </div>
              )}
              <div className="staff-name-grid">
                <div className="portal-form-group">
                  <label>อีเมล</label>
                  <input type="email" className="form-control" value={srEmail} onChange={(e) => setSrEmail(e.target.value)} />
                </div>
                <div className="portal-form-group">
                  <label>เบอร์โทรศัพท์</label>
                  <input type="tel" className="form-control" value={srPhone} onChange={(e) => setSrPhone(e.target.value)} />
                </div>
              </div>
              {srErr && <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>{srErr}</div>}
              <div className="modal-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowStaffReg(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '0 20px', marginTop: 0 }}>
                  ยืนยันลงทะเบียนและเข้าสู่ระบบทันที
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDPA Policy Modal */}
      {showPdpaModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowPdpaModal(false)}>
          <div className="modal-card" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <h3 className="modal-title">นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA Privacy Policy)</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowPdpaModal(false)}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div style={{ fontSize: '0.86rem', lineHeight: 1.65, color: '#334155', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p>สาขาวิชารังสีเทคนิค สถาบันพระบรมราชชนก ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)</p>
              <div>
                <strong>1. วัตถุประสงค์:</strong> เพื่อยืนยันตัวตน ติดตามระเบียนผลการเรียน (GPA/GPAX) การขอลา การเช็คชื่อ GPS การจองห้องปฏิบัติการ และบันทึกปริมาณรังสีสะสม OSLD
              </div>
              <div>
                <strong>2. ประเภทข้อมูลที่จัดเก็บ:</strong> ข้อมูลระบุตัวตน ข้อมูลการศึกษา แหล่งทุนโรงพยาบาล และช่องทางติดต่อ
              </div>
              <div>
                <strong>3. สิทธิของเจ้าของข้อมูล:</strong> ท่านสามารถเข้าถึง แก้ไข หรือติดต่ออาจารย์ประจำชั้นและผู้ดูแลระบบเพื่อจัดการข้อมูลส่วนบุคคลของท่านได้
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="submit-btn" style={{ width: 'auto', padding: '0 22px' }} onClick={() => setShowPdpaModal(false)}>
                ข้าพเจ้าเข้าใจและรับทราบนโยบาย
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
