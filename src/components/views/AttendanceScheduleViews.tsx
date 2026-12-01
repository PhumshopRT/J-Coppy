import React, { useMemo, useState } from 'react';
import { COLLEGE_COORDS } from '../../data/seedData';
import { getDefaultDashboardForRole, useAppStore } from '../../store/useAppStore';

function haversineDistanceM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const AttendanceView: React.FC = () => {
  const { db, currentUser, setActiveView, recordAttendance, addToast } = useAppStore();
  const [selectedCourse, setSelectedCourse] = useState(db.schedules[0]?.course_code || '43208 458');
  const [lat, setLat] = useState(13.8571);
  const [lng, setLng] = useState(100.5315);
  const [gpsSource, setGpsSource] = useState('พิกัดจำลองภายในวิทยาลัย');

  if (!currentUser) return null;

  const distanceM = useMemo(() => haversineDistanceM(lat, lng, COLLEGE_COORDS.lat, COLLEGE_COORDS.lng), [lat, lng]);
  const inBounds = distanceM <= COLLEGE_COORDS.radiusM;
  const activeSchedule = db.schedules.find((s) => s.course_code === selectedCourse) || db.schedules[0];

  const handleRealGPS = () => {
    if (!navigator.geolocation) {
      addToast('ไม่รองรับ GPS', 'เบราว์เซอร์ไม่รองรับ Geolocation ใช้พิกัดจำลองแทนได้', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(5)));
        setLng(Number(pos.coords.longitude.toFixed(5)));
        setGpsSource(`พิกัดจริงจากอุปกรณ์ (±${Math.round(pos.coords.accuracy)} ม.)`);
      },
      () => {
        addToast('ไม่สามารถอ่านพิกัดจริง', 'กรุณาใช้ปุ่มจำลองพิกัดวิทยาลัยเพื่อทดสอบการเช็คชื่อ', 'info');
      }
    );
  };

  const myTodayLogs = db.attendance.filter((a) => a.student_username === currentUser.username || a.student_id === currentUser.student_id);

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-location-dot" style={{ color: '#0284c7', marginRight: 8 }} />
            เช็คชื่อเข้า/เลิกเรียนผ่านระบบ GPS
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
            ตรวจสอบรัศมี Geofence 300 เมตร ณ วิทยาลัยเทคโนโลยีทางการแพทย์ฯ กาญจนาภิเษก
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
          <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
        </button>
      </div>

      <div className="rt-grid-2">
        {/* Interactive Campus Geofence Map */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>แผนที่พิกัดวิทยาลัย (Geofence 300m)</h3>
            <span className={`badge-pill ${inBounds ? 'badge-ok' : 'badge-bad'}`}>
              {inBounds ? `อยู่ในเขตวิทยาลัย (${Math.round(distanceM)} ม.)` : `นอกเขต (${Math.round(distanceM)} ม.)`}
            </span>
          </div>

          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 14, padding: 14, marginBottom: 12 }}>
            <svg viewBox="0 0 400 220" style={{ width: '100%', height: 210, display: 'block', background: '#f8fafc', borderRadius: 10 }}>
              <defs>
                <pattern id="gridMap" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="220" fill="url(#gridMap)" />
              <circle cx="200" cy="110" r="78" fill="rgba(2, 132, 199, 0.12)" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 4" />
              <circle cx="200" cy="110" r="7" fill="#0f172a" />
              <text x="200" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                อาคารเรียนรังสีเทคนิค (ศูนย์กลาง)
              </text>
              {(() => {
                const dx = (lng - COLLEGE_COORDS.lng) * 28000;
                const dy = (COLLEGE_COORDS.lat - lat) * 28000;
                const px = Math.max(20, Math.min(380, 200 + dx));
                const py = Math.max(20, Math.min(200, 110 + dy));
                return (
                  <g>
                    <line x1="200" y1="110" x2={px} y2={py} stroke={inBounds ? '#16a34a' : '#dc2626'} strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle cx={px} cy={py} r="9" fill={inBounds ? '#16a34a' : '#dc2626'} stroke="#fff" strokeWidth="2.5" />
                    <text x={px} y={py + 20} textAnchor="middle" fontSize="10" fontWeight="700" fill={inBounds ? '#166534' : '#991b1b'}>
                      ตำแหน่งของคุณ
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: 10 }}>
            <strong>พิกัดปัจจุบัน:</strong> {lat.toFixed(5)}, {lng.toFixed(5)} · <span style={{ color: '#0284c7' }}>{gpsSource}</span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-outline" onClick={handleRealGPS}>
              <i className="fa-solid fa-crosshairs" /> ดึง GPS จริง
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => {
                setLat(13.857);
                setLng(100.5318);
                setGpsSource('จำลอง: อาคารเรียนรังสีเทคนิค (ในเขต)');
              }}
            >
              จำลองในเขตวิทยาลัย
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => {
                setLat(13.863);
                setLng(100.541);
                setGpsSource('จำลอง: นอกพื้นที่วิทยาลัย');
              }}
            >
              จำลองนอกเขต
            </button>
          </div>
        </div>

        {/* Check-in Panel */}
        <div className="glass-panel">
          <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>เลือกรายวิชาเพื่อเช็คชื่อ</h3>
          <div className="portal-form-group">
            <label>รายวิชาตามตารางเรียน</label>
            <select className="form-control" value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
              {db.schedules.map((s) => (
                <option key={s.id} value={s.course_code}>
                  {s.course_code} {s.course_name} ({s.day_of_week} {s.start_time}-{s.end_time})
                </option>
              ))}
            </select>
          </div>

          {activeSchedule && (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, marginBottom: 14, fontSize: '0.84rem' }}>
              <div><strong>ห้องเรียน:</strong> {activeSchedule.room}</div>
              <div><strong>อาจารย์ผู้สอน:</strong> {activeSchedule.instructor}</div>
              <div><strong>เวลาเรียน:</strong> {activeSchedule.day_of_week} {activeSchedule.start_time} - {activeSchedule.end_time} น.</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={!inBounds}
              onClick={() =>
                recordAttendance(
                  activeSchedule.course_code,
                  activeSchedule.course_name,
                  lat,
                  lng,
                  distanceM,
                  true
                )
              }
            >
              <i className="fa-solid fa-right-to-bracket" /> เช็คชื่อเข้าเรียน
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              onClick={() =>
                recordAttendance(
                  activeSchedule.course_code,
                  activeSchedule.course_name,
                  lat,
                  lng,
                  distanceM,
                  false
                )
              }
            >
              <i className="fa-solid fa-right-from-bracket" /> เช็คเอาท์เลิกเรียน
            </button>
          </div>

          <h4 style={{ margin: '20px 0 8px', fontSize: '0.92rem' }}>ประวัติการลงเวลาเรียนในวันนี้</h4>
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>วิชา</th><th>เวลาเข้า</th><th>เวลาออก</th><th>สถานะ</th></tr></thead>
              <tbody>
                {myTodayLogs.map((log) => (
                  <tr key={log.id}>
                    <td><strong>{log.course_code}</strong></td>
                    <td>{log.check_in_time}</td>
                    <td>{log.check_out_time || '-'}</td>
                    <td><span className="badge-pill badge-ok">{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StudentScheduleView: React.FC = () => {
  const { db, currentUser, setActiveView } = useAppStore();
  const [mode, setMode] = useState<'week' | 'today'>('week');

  if (!currentUser) return null;

  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
  const dayNamesTh: Record<string, string> = {
    Mon: 'วันจันทร์',
    Tue: 'วันอังคาร',
    Wed: 'วันพุธ',
    Thu: 'วันพฤหัสบดี',
    Fri: 'วันศุกร์',
    Sat: 'วันเสาร์',
    Sun: 'วันอาทิตย์',
  };

  return (
    <div className="rt-dash-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
            <i className="fa-solid fa-calendar-week" style={{ color: '#0284c7', marginRight: 8 }} />
            ตารางเรียนของฉัน
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>ตารางสอนภาคบรรยายและภาคปฏิบัติการ</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`btn btn-sm ${mode === 'week' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('week')}>รายสัปดาห์</button>
          <button type="button" className={`btn btn-sm ${mode === 'today' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('today')}>ทั้งหมดเป็นรายการ</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveView(getDefaultDashboardForRole(currentUser.role))}>
            <i className="fa-solid fa-arrow-left" /> กลับหน้าหลัก
          </button>
        </div>
      </div>

      {mode === 'week' ? (
        <div className="rt-grid-3">
          {daysOrder.slice(0, 5).map((d) => {
            const list = db.schedules.filter((s) => s.day_of_week === d);
            return (
              <div key={d} className="glass-panel" style={{ padding: 16 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '0.96rem', color: '#0284c7' }}>{dayNamesTh[d]}</h3>
                {list.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>ไม่มีตารางเรียน</div>
                ) : (
                  list.map((s) => (
                    <div key={s.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderLeft: '4px solid #0284c7', borderRadius: 10, padding: 10, marginBottom: 8 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.82rem', color: '#0f172a' }}>{s.course_code}</div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{s.course_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                        <i className="fa-regular fa-clock" /> {s.start_time}-{s.end_time} น. · {s.room}
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel">
          <div className="table-scroll">
            <table className="portal-table">
              <thead><tr><th>วัน</th><th>เวลา</th><th>รหัสวิชา</th><th>ชื่อรายวิชา</th><th>ห้องเรียน</th><th>ผู้สอน</th></tr></thead>
              <tbody>
                {db.schedules.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{dayNamesTh[s.day_of_week]}</strong></td>
                    <td>{s.start_time}-{s.end_time}</td>
                    <td>{s.course_code}</td>
                    <td>{s.course_name}</td>
                    <td>{s.room}</td>
                    <td>{s.instructor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
