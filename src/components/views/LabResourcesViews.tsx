import React, { useMemo, useState } from 'react';
import { CINEMA_SLOTS, EVENING_SLOTS, ROOMS_LIST, ROOM_ICONS } from '../../data/seedData';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';
import { EquipmentItem } from '../../types/rtpisc';

export const BookingView: React.FC = () => {
  const { db, currentUser, setActiveView, submitBooking, decideBooking, checkInBookingGPS } = useAppStore();
  const [activeRoom, setActiveRoom] = useState(ROOMS_LIST[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedPc, setSelectedPc] = useState<number | null>(null);
  const [purpose, setPurpose] = useState('');
  const [membersText, setMembersText] = useState('');

  if (!currentUser) return null;

  const isComputerLab = activeRoom === 'ห้องปฏิบัติการคอมพิวเตอร์';
  const dayBookings = db.bookings.filter((b) => b.room_name === activeRoom && b.date === date && b.status !== 'rejected');

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    if (isComputerLab && !selectedPc) return;
    const isOffHours = EVENING_SLOTS.includes(selectedSlot);
    submitBooking({
      room_name: activeRoom,
      date,
      slot: selectedSlot,
      is_off_hours: isOffHours,
      computer_number: isComputerLab ? selectedPc : null,
      student_username: currentUser.username,
      student_id: currentUser.student_id || currentUser.username,
      student_name: currentUser.name,
      purpose,
      members: membersText
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean),
    });
    setSelectedSlot(null);
    setSelectedPc(null);
    setPurpose('');
    setMembersText('');
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-calendar-check" style={{ color: '#0284c7', marginRight: 8 }} />
            ระบบจองห้องปฏิบัติการ
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>เลือกห้องปฏิบัติการ วันที่ รอบเวลา หรือระบุเครื่องคอมพิวเตอร์ (PC-1 ถึง PC-20)</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      {/* Step 1: Select Room */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>1. เลือกห้องปฏิบัติการ</h3>
        <div className="rt-grid-4">
          {ROOMS_LIST.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setActiveRoom(r);
                setSelectedSlot(null);
                setSelectedPc(null);
              }}
              className="glass-card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                fontFamily: 'inherit',
                borderColor: activeRoom === r ? '#0284c7' : '#e2e8f0',
                background: activeRoom === r ? '#f0f9ff' : '#ffffff',
              }}
            >
              <i className={`fa-solid ${ROOM_ICONS[r] || 'fa-door-open'}`} style={{ color: '#0284c7', fontSize: '1.2rem', marginBottom: 6 }} />
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#0f172a' }}>{r}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Select Date & Slot */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>2. เลือกวันที่และรอบเวลา ({activeRoom})</h3>
          <input type="date" className="form-control" style={{ maxWidth: 200 }} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="cinema-layout">
          {CINEMA_SLOTS.map((slot) => {
            const isOffHours = EVENING_SLOTS.includes(slot);
            const bookingsInSlot = dayBookings.filter((b) => b.slot === slot);
            const isFull = isComputerLab ? bookingsInSlot.length >= 20 : bookingsInSlot.length > 0;
            const isSelected = selectedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                disabled={isFull}
                onClick={() => {
                  setSelectedSlot(slot);
                  setSelectedPc(null);
                }}
                className={`slot-card ${isFull ? 'booked' : isSelected ? 'selected' : 'available'}`}
              >
                <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>{slot} น.</div>
                <div style={{ fontSize: '0.72rem', marginTop: 4 }}>
                  {isFull ? (
                    <span className="badge-pill badge-bad">ไม่ว่าง</span>
                  ) : (
                    <span className={`badge-pill ${isOffHours ? 'badge-warn' : 'badge-ok'}`}>
                      {isOffHours ? 'นอกเวลา (รออนุมัติ)' : 'ในเวลาราชการ'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Computer Seat Grid if Computer Lab */}
        {isComputerLab && selectedSlot && (
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.94rem' }}>ขั้นตอนที่ 2: เลือกเครื่องคอมพิวเตอร์ (รอบเวลา {selectedSlot} น.)</h4>
            <div className="pc-grid">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((pcNo) => {
                const taken = dayBookings.some((b) => b.slot === selectedSlot && b.computer_number === pcNo);
                const selected = selectedPc === pcNo;
                return (
                  <button
                    key={pcNo}
                    type="button"
                    disabled={taken}
                    onClick={() => setSelectedPc(pcNo)}
                    className={`pc-seat ${taken ? 'taken' : selected ? 'selected' : ''}`}
                  >
                    <i className="fa-solid fa-desktop" style={{ display: 'block', marginBottom: 3 }} />
                    PC-{pcNo}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Booking Form Modal */}
      {selectedSlot && (!isComputerLab || selectedPc !== null) && (
        <form className="glass-panel" onSubmit={handleConfirmBooking} style={{ borderColor: '#0284c7' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem', color: '#0284c7' }}>
            ยืนยันการจอง: {activeRoom} {selectedPc ? `(PC-${selectedPc})` : ''} · {date} ({selectedSlot} น.)
          </h3>
          <div className="rt-grid-2">
            <div className="portal-form-group">
              <label>วัตถุประสงค์การเข้าใช้ห้อง *</label>
              <input className="form-control" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="เช่น ฝึกจัดท่าถ่ายภาพ / วิเคราะห์ภาพ DICOM" required />
            </div>
            <div className="portal-form-group">
              <label>รายชื่อสมาชิกกลุ่ม (บรรทัดละ 1 คน)</label>
              <textarea className="form-control" rows={2} value={membersText} onChange={(e) => setMembersText(e.target.value)} placeholder="ระบุรหัสและชื่อเพื่อนร่วมกลุ่ม (ถ้ามี)" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setSelectedSlot(null)}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">ยืนยันส่งคำขอจองห้อง</button>
          </div>
        </form>
      )}

      {/* All Bookings */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>รายการจองห้องปฏิบัติการล่าสุด</h3>
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>ห้อง</th><th>วันเวลา</th><th>ผู้จอง</th><th>สถานะ</th><th>การดำเนินการ</th></tr></thead>
            <tbody>
              {db.bookings.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.room_name}</strong>{b.computer_number ? ` (PC-${b.computer_number})` : ''}</td>
                  <td>{b.date} · {b.slot}</td>
                  <td>{b.student_name}</td>
                  <td><span className={`badge-pill ${b.status === 'approved' ? 'badge-ok' : b.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{b.status}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {b.status === 'approved' && !b.checked_in_gps && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => checkInBookingGPS(b.id)}>เช็คอิน GPS</button>
                    )}
                    {currentUser.role !== 'student' && b.status === 'pending' && (
                      <>
                        <button type="button" className="btn btn-sm btn-success" onClick={() => decideBooking(b.id, 'approved')}>อนุมัติ</button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => decideBooking(b.id, 'rejected')}>ปฏิเสธ</button>
                      </>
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

export const EquipmentView: React.FC = () => {
  const { db, currentUser, setActiveView, requestLoan } = useAppStore();
  const [borrowItem, setBorrowItem] = useState<EquipmentItem | null>(null);
  const [qty, setQty] = useState(1);
  const [borrowDate, setBorrowDate] = useState(new Date().toISOString().slice(0, 10));
  const [days, setDays] = useState(3);
  const [purpose, setPurpose] = useState('');

  if (!currentUser) return null;

  const expectedReturn = useMemo(() => {
    const d = new Date(borrowDate);
    d.setDate(d.getDate() + days);
    return isNaN(d.getTime()) ? borrowDate : d.toISOString().slice(0, 10);
  }, [borrowDate, days]);

  const handleSubmitLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowItem) return;
    requestLoan({
      equipment_id: borrowItem.id,
      equipment_name: borrowItem.name,
      borrower_username: currentUser.username,
      borrower_name: currentUser.name,
      qty,
      borrow_date: borrowDate,
      expected_return_date: expectedReturn,
      purpose,
    });
    setBorrowItem(null);
    setPurpose('');
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-microscope" style={{ color: '#0284c7', marginRight: 8 }} />
            ระบบยืม-คืนอุปกรณ์ห้องปฏิบัติการ
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ตรวจสอบจำนวนอุปกรณ์คงเหลือในคลังและส่งคำร้องขอยืม</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-3">
        {db.equipment.map((eq) => (
          <div key={eq.id} className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <span className="badge-pill badge-info">{eq.category}</span>
              <span className={`badge-pill ${eq.available_qty > 0 ? 'badge-ok' : 'badge-bad'}`}>
                ว่าง {eq.available_qty}/{eq.total_qty}
              </span>
            </div>
            <h4 style={{ margin: '6px 0 4px', fontSize: '0.96rem' }}>{eq.name}</h4>
            <div style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: 12 }}>
              รหัส {eq.code} · {eq.location}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              disabled={eq.available_qty <= 0}
              onClick={() => {
                setBorrowItem(eq);
                setQty(1);
              }}
            >
              <i className="fa-solid fa-hand-holding" /> ส่งคำร้องขอยืม
            </button>
          </div>
        ))}
      </div>

      <div className="glass-panel">
        <h3 style={{ margin: '0 0 10px', fontSize: '1rem' }}>ประวัติคำร้องและการยืมอุปกรณ์</h3>
        <div className="table-scroll">
          <table className="portal-table">
            <thead><tr><th>รหัส</th><th>อุปกรณ์</th><th>ผู้ยืม</th><th>วันที่ยืม</th><th>กำหนดคืน</th><th>สถานะ</th></tr></thead>
            <tbody>
              {db.loans.map((l) => (
                <tr key={l.id}>
                  <td><strong>{l.id}</strong></td>
                  <td>{l.equipment_name} (x{l.qty})</td>
                  <td>{l.borrower_name}</td>
                  <td>{l.borrow_date}</td>
                  <td>{l.expected_return_date}</td>
                  <td><span className={`badge-pill ${l.status === 'returned' ? 'badge-ok' : l.status === 'borrowed' ? 'badge-info' : l.status === 'rejected' ? 'badge-bad' : 'badge-warn'}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {borrowItem && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setBorrowItem(null)}>
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">ส่งคำร้องขอยืมอุปกรณ์</h3>
                <p className="modal-subtitle">{borrowItem.name}</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setBorrowItem(null)}><i className="fa-solid fa-xmark" /></button>
            </div>
            <form onSubmit={handleSubmitLoan}>
              <div className="rt-grid-3">
                <div className="portal-form-group"><label>จำนวน</label><input type="number" min={1} max={borrowItem.available_qty} className="form-control" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></div>
                <div className="portal-form-group"><label>วันที่ยืม</label><input type="date" className="form-control" value={borrowDate} onChange={(e) => setBorrowDate(e.target.value)} /></div>
                <div className="portal-form-group"><label>จำนวนวัน</label><input type="number" min={1} max={30} className="form-control" value={days} onChange={(e) => setDays(Number(e.target.value))} /></div>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#0369a1', marginBottom: 10 }}>กำหนดคืนอัตโนมัติ: <strong>{expectedReturn}</strong></div>
              <div className="portal-form-group"><label>วัตถุประสงค์การใช้งาน *</label><textarea className="form-control" rows={2} value={purpose} onChange={(e) => setPurpose(e.target.value)} required /></div>
              <div className="modal-actions">
                <button type="button" className="modal-cancel-btn" onClick={() => setBorrowItem(null)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">ยืนยันคำขอยืม</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
