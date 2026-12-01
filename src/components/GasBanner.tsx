import React, { useState } from 'react';

export const GasBanner: React.FC = () => {
  const [closed, setClosed] = useState(false);

  if (closed) return null;

  return (
    <div id="warning" role="banner" className="gas-banner">
      <div className="gas-banner-left">
        <svg className="gas-info-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="#202124" strokeWidth="1.6" />
          <path d="M12 10.5v5.5" stroke="#202124" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="7.5" r="1.1" fill="#202124" />
        </svg>
        <div id="warning-text" role="alert" className="gas-warning-text">
          แอปพลิเคชันนี้สร้างโดยผู้ใช้ Google Apps Script
        </div>
      </div>

      <div className="gas-banner-actions">
        <a href="https://drive.google.com/abuse" target="_blank" rel="noopener noreferrer" className="gas-link">
          รายงานการละเมิด
        </a>
        <a href="https://developers.google.com/apps-script" target="_blank" rel="noopener noreferrer" className="gas-link">
          ดูข้อมูลเพิ่มเติม
        </a>
        <div
          id="close-banner-btn"
          role="button"
          tabIndex={0}
          aria-label="ปิดแถบแจ้งเตือน"
          className="gas-close-btn"
          onClick={() => setClosed(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setClosed(true);
            }
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M17.5 6.5L6.5 17.5M6.5 6.5L17.5 17.5" stroke="#1967d2" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};
