import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

interface ProfileModalProps {
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const { currentUser, updateCurrentUserProfile, addToast } = useAppStore();
  const [tab, setTab] = useState<'info' | 'security'>('info');
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [hospital, setHospital] = useState(currentUser?.scholarship_hospital || '');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  if (!currentUser) return null;

  const filledCount = [name, email, phone, address].filter((v) => v.trim().length > 0).length;
  const pct = Math.round((filledCount / 4) * 100);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'security' && newPass) {
      if (newPass.length < 6) {
        addToast('รหัสผ่านสั้นเกินไป', 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร', 'error');
        return;
      }
      if (newPass !== confirmPass) {
        addToast('รหัสผ่านไม่ตรงกัน', 'กรุณากรอกรหัสผ่านให้ตรงกันทั้งสองช่อง', 'error');
        return;
      }
      updateCurrentUserProfile({ password: newPass });
      setNewPass('');
      setConfirmPass('');
      onClose();
      return;
    }
    updateCurrentUserProfile({
      name: name.trim() || currentUser.name,
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      scholarship_hospital: hospital.trim(),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">
              <i className="fa-solid fa-user-gear" style={{ color: '#0284c7', marginRight: 8 }} />
              แก้ไขข้อมูลส่วนตัว
            </h3>
            <p className="modal-subtitle">
              ความสมบูรณ์โปรไฟล์: {pct}% ({currentUser.username})
            </p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div className="portal-tabs">
          <button
            type="button"
            className={`portal-tab-btn ${tab === 'info' ? 'active' : ''}`}
            onClick={() => setTab('info')}
          >
            <i className="fa-solid fa-id-card" /> ข้อมูลทั่วไปและการติดต่อ
          </button>
          <button
            type="button"
            className={`portal-tab-btn ${tab === 'security' ? 'active' : ''}`}
            onClick={() => setTab('security')}
          >
            <i className="fa-solid fa-lock" /> เปลี่ยนรหัสผ่าน
          </button>
        </div>

        <form onSubmit={handleSave}>
          {tab === 'info' ? (
            <>
              <div className="portal-form-group">
                <label>ชื่อ - นามสกุล</label>
                <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="rt-grid-2">
                <div className="portal-form-group">
                  <label>อีเมลแจ้งเตือนระบบ</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@rtsc.ac.th"
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        addToast(
                          'ส่งอีเมลทดสอบสำเร็จ',
                          `จำลองการส่งแจ้งเตือนไปยัง ${email || 'ไม่ระบุอีเมล'} เรียบร้อย`,
                          'info'
                        )
                      }
                    >
                      ทดสอบ
                    </button>
                  </div>
                </div>
                <div className="portal-form-group">
                  <label>เบอร์โทรศัพท์</label>
                  <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              {currentUser.role === 'student' && (
                <div className="portal-form-group">
                  <label>โรงพยาบาลใช้ทุน</label>
                  <input className="form-control" value={hospital} onChange={(e) => setHospital(e.target.value)} />
                </div>
              )}
              <div className="portal-form-group">
                <label>ที่อยู่ / สังกัด</label>
                <textarea className="form-control" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
            </>
          ) : (
            <>
              <div className="portal-form-group">
                <label>รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</label>
                <input
                  type="password"
                  className="form-control"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="ระบุรหัสผ่านใหม่"
                />
              </div>
              <div className="portal-form-group">
                <label>ยืนยันรหัสผ่านใหม่</label>
                <input
                  type="password"
                  className="form-control"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง"
                />
              </div>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="modal-cancel-btn" onClick={onClose}>
              ยกเลิก
            </button>
            <button type="submit" className="btn btn-primary">
              <i className="fa-solid fa-floppy-disk" /> บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
