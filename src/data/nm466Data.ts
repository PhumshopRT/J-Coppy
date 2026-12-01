export interface NMPreGroup {
  title: string;
  items: [string, string][];
}

export interface NMBlock {
  id: string;
  code: string;
  name: string;
  title: string;
}

export interface NMQuestion {
  id: string;
  block: string;
  q: string;
  hint: string;
  needs: string[];
  maps: string[];
  clos: [string, number][];
  group: string;
  groupHint: string;
}

export interface NMHospital {
  no: number;
  name: string;
  count: number;
}

export interface NMRosterEntry {
  student_id: string;
  prefix: string;
  first: string;
  last: string;
  hospital_no: number;
  hospital: string;
}

export const NM_PRE: NMPreGroup[] = [
  {
    title: 'เครื่องมือทางเวชศาสตร์นิวเคลียร์ในโรงพยาบาล',
    items: [
      ['e1', 'Gamma camera (Planar)'],
      ['e2', 'SPECT และ SPECT/CT'],
      ['e3', 'PET/CT'],
      ['e4', 'PET/MR หรือ SPECT/MR'],
      ['e5', 'Bone densitometry'],
      ['e6', 'Thyroid uptake'],
    ],
  },
  {
    title: 'ห้องปฏิบัติการ Hot Lab',
    items: [
      ['h1', 'การวัดและแบ่งปริมาณรังสีด้วย Dose calibrator'],
      ['h2', 'เจนเนอเรเตอร์ 99Mo/99mTc และการเตรียมสารจากชุด Kit'],
      ['h3', 'ตู้ควบคุมทางวิศวกรรม (Fume hood / Laminar flow)'],
      ['h4', 'การจัดการสารรังสีไอโอดีน (Radioiodine)'],
      ['h5', 'การจัดการกากกัมมันตรังสี'],
      ['h6', 'การเตรียมหรือรับสารเภสัชรังสีสำหรับ PET'],
      ['h7', 'ห้อง RIA และเครื่องนับตัวอย่าง (Gamma counter)'],
    ],
  },
  {
    title: 'การควบคุมคุณภาพ (QC)',
    items: [
      ['q1', 'QC เครื่อง Gamma camera / SPECT'],
      ['q2', 'QC เครื่อง PET/CT'],
      ['q3', 'QC เครื่อง Dose calibrator'],
      ['q4', 'การตรวจสอบการปนเปื้อน (Wipe test / Survey)'],
      ['q5', 'QC เภสัชรังสี (ความบริสุทธิ์ทางเคมีรังสี)'],
      ['q6', 'QC เครื่อง Thyroid uptake / Bone densitometry'],
    ],
  },
];

export const NM_BLOCKS: NMBlock[] = [
  { id: 'A', code: 'ส่วน A', name: 'ฟิสิกส์และเครื่องวัดรังสี', title: 'ฟิสิกส์และเครื่องวัดรังสี (วิชา 458 บท1–5)' },
  { id: 'B', code: 'ส่วน B', name: 'เครื่องถ่ายภาพและ QC', title: 'เครื่องถ่ายภาพและการควบคุมคุณภาพ (วิชา 458 บท6–11)' },
  { id: 'C', code: 'ส่วน C', name: 'Hot Lab และความปลอดภัย', title: 'Hot Lab เภสัชรังสี และความปลอดภัย (วิชา 460 บท1–6)' },
  { id: 'D', code: 'ส่วน D', name: 'การถ่ายภาพและประมวลผล', title: 'การถ่ายภาพและประมวลผลภาพ (วิชา 459 บท1–3)' },
  { id: 'E', code: 'ส่วน E', name: 'ผู้ป่วยแต่ละระบบ', title: 'ผู้ป่วยแต่ละระบบอวัยวะ (วิชา 460 บท7–14 และ 459 บท4–13)' },
  { id: 'F', code: 'ส่วน F', name: 'จรรยาบรรณและการสื่อสาร', title: 'จรรยาบรรณ ความปลอดภัย และการสื่อสาร (PLO3 และ PLO6)' },
];

export const NM_QUESTIONS: NMQuestion[] = [
  { id: 'A1', block: 'A', q: 'อธิบายให้ผู้ป่วยหรือญาติฟังว่าการตรวจเวชศาสตร์นิวเคลียร์ต่างจากเอกซเรย์หรือ CT อย่างไร', hint: 'เช่น ตอบคำถามว่าทำไมต้องฉีดสาร และปลอดภัยไหม', needs: [], maps: ['458 บท1 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'A2', block: 'A', q: 'คำนวณหรือประมาณว่าสารรังสีเหลืออยู่เท่าไรเมื่อเวลาผ่านไป', hint: 'เช่น คิดขนาดที่ต้องฉีดจากเวลาที่เตรียมสารไว้ หรือครึ่งชีวิตของ Tc-99m', needs: [], maps: ['458 บท2 · CLO1–2'], clos: [['458', 1], ['458', 2]], group: '', groupHint: '' },
  { id: 'A3', block: 'A', q: 'เลือกหรือใช้ที่กำบังรังสีให้เหมาะกับชนิดของรังสี', hint: 'เช่น syringe shield, ภาชนะตะกั่ว, แผ่นพลาสติกกำบังรังสีบีตา', needs: [], maps: ['458 บท2 · CLO2'], clos: [['458', 2]], group: '', groupHint: '' },
  { id: 'A4', block: 'A', q: 'ใช้หรือสังเกตเครื่องวัดรังสีแต่ละแบบ', hint: 'เช่น Survey meter, Dose calibrator, หัววัด (probe), ผลึกของ Gamma camera', needs: [], maps: ['458 บท3 · CLO3–4'], clos: [['458', 3], ['458', 4]], group: '', groupHint: '' },
  { id: 'A5', block: 'A', q: 'เลือกหรือเปลี่ยนคอลลิเมเตอร์ให้เหมาะกับสารรังสีที่ฉีด', hint: 'เช่น LEHR, LEAP, Medium energy', needs: ['e1', 'e2'], maps: ['458 บท3 · CLO4'], clos: [['458', 4]], group: '', groupHint: '' },
  { id: 'A6', block: 'A', q: 'ตั้งหรือตรวจ Energy window / photopeak ก่อนถ่ายภาพ', hint: 'เช่น ดูกราฟสเปกตรัมพลังงานว่ายอดอยู่ตรงตำแหน่งไหม', needs: ['e1', 'e2', 'e3'], maps: ['458 บท4 · CLO5'], clos: [['458', 5]], group: '', groupHint: '' },
  { id: 'A7', block: 'A', q: 'พิจารณาว่าจำนวนนับ (count) และเวลานับมากพอให้เชื่อถือได้ไหม', hint: 'เช่น เลือกเวลาถ่ายภาพ ตั้งเวลานับตัวอย่าง หรือสังเกตว่า count ต่ำเกินไป', needs: [], maps: ['458 บท4 · CLO5'], clos: [['458', 5]], group: '', groupHint: '' },
  { id: 'A8', block: 'A', q: 'หาสาเหตุเมื่อค่าที่วัดได้ผิดปกติ', hint: 'เช่น background สูง ค่านับไม่ตรงที่คาด เครื่องนับไม่นิ่ง', needs: [], maps: ['458 บท5 · CLO6'], clos: [['458', 6]], group: '', groupHint: '' },
  { id: 'B1', block: 'B', q: 'ตรวจวัดมวลกระดูก หรือช่วยทำ QC เครื่องวัดมวลกระดูก', hint: 'เช่น ตรวจ BMD ด้วย DXA, สแกน phantom ประจำวัน', needs: ['e5'], maps: ['458 บท6 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'B2', block: 'B', q: 'ตรวจ Thyroid uptake หรือช่วยทำ QC เครื่อง', hint: 'เช่น วัดค่าที่คอเทียบกับ phantom', needs: ['e6'], maps: ['458 บท7 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'B3', block: 'B', q: 'ทำ QC ประจำวันของ Gamma camera', hint: 'เช่น Uniformity (flood), ตรวจ energy peaking', needs: ['e1', 'e2'], maps: ['458 บท8 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'B5', block: 'B', q: 'เก็บภาพ SPECT หรือทำ QC ของ SPECT', hint: 'เช่น ตั้งมุมและเวลาต่อภาพ, ตรวจ Center of rotation', needs: ['e2'], maps: ['458 บท9 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'B6', block: 'B', q: 'เก็บภาพ PET หรือทำ QC ประจำวันของ PET', hint: 'เช่น blank scan, normalization, cross-calibration', needs: ['e3'], maps: ['458 บท10 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'B7', block: 'B', q: 'ทำงานกับภาพ CT ที่ถ่ายร่วมกับ SPECT หรือ PET', hint: 'เช่น ตั้งค่า CT เพื่อแก้การดูดกลืนรังสี, ดูภาพซ้อน (fusion)', needs: ['e2', 'e3', 'e4'], maps: ['458 บท11 · CLO7'], clos: [['458', 7]], group: '', groupHint: '' },
  { id: 'C1', block: 'C', q: 'เตรียมสารเภสัชรังสีจากชุด Kit หรือดูการติดฉลาก', hint: 'เช่น ผสม Tc-99m กับ Kit แล้วตั้งเวลาพัก', needs: ['h2'], maps: ['460 บท1 · CLO1'], clos: [['460', 1]], group: '', groupHint: '' },
  { id: 'C4', block: 'C', q: 'วัดปริมาณรังสีใน syringe ด้วย Dose calibrator และคำนวณขนาดที่จะฉีด', hint: 'เช่น ปรับตามน้ำหนักหรืออายุผู้ป่วย', needs: ['h1'], maps: ['460 บท1 · CLO1', '458 บท2 · CLO1–2'], clos: [['460', 1], ['458', 1], ['458', 2]], group: '', groupHint: '' },
  { id: 'C6', block: 'C', q: 'เห็นหรือช่วยการรักษาด้วยสารรังสี', hint: 'เช่น I-131 รักษาไทรอยด์, Lu-177, Ra-223', needs: [], maps: ['460 บท2 · CLO2'], clos: [['460', 2]], group: '', groupHint: '' },
  { id: 'C11', block: 'C', q: 'จัดการเมื่อสารรังสีหก หรือตรวจหาการปนเปื้อน', hint: 'เช่น ใช้ survey meter, ทำ wipe test', needs: ['q4'], maps: ['460 บท5 · CLO3'], clos: [['460', 3]], group: '', groupHint: '' },
  { id: 'C12', block: 'C', q: 'ปฏิบัติตามหลัก ALARA ในการทำงาน', hint: 'เช่น ลดเวลา เพิ่มระยะห่าง ใช้ที่กำบัง สวมเครื่องวัดรังสีประจำตัว', needs: [], maps: ['460 บท5 · CLO3'], clos: [['460', 3]], group: '', groupHint: '' },
  { id: 'D1', block: 'D', q: 'เลือกหรือปรับค่าตอนเก็บภาพ', hint: 'เช่น ขนาดเมทริกซ์ zoom เวลาถ่าย, ภาพ static / dynamic / gated', needs: [], maps: ['459 บท1 · CLO1–2'], clos: [['459', 1], ['459', 2]], group: '', groupHint: '' },
  { id: 'D4', block: 'D', q: 'ใช้โปรแกรมประมวลผลภาพหรือเวิร์กสเตชัน', hint: 'เช่น วาด ROI, กราฟ time-activity, คำนวณ EF / GFR, วัดค่า SUV', needs: [], maps: ['459 บท3 (ต่อ) · CLO1'], clos: [['459', 1]], group: '', groupHint: '' },
  { id: 'D5', block: 'D', q: 'ส่งหรือเรียกภาพผ่าน PACS หรือจัดการไฟล์ DICOM', hint: 'เช่น ส่งภาพเข้าระบบ ดึงภาพเก่ามาเทียบ', needs: [], maps: ['459 บท3 (ต่อ) · CLO1'], clos: [['459', 1]], group: '', groupHint: '' },
  { id: 'E1A', block: 'E', q: 'ได้เห็นหรือมีผู้ป่วยตรวจกลุ่มไทรอยด์บ่อยแค่ไหน', hint: '', needs: [], maps: ['460 บท7 · CLO5'], clos: [['460', 5]], group: 'ผู้ป่วยกลุ่ม: ไทรอยด์', groupHint: 'เช่น Thyroid scan, Thyroid uptake, การรักษาด้วยไอโอดีน-131' },
  { id: 'E3B', block: 'E', q: 'ได้เตรียมผู้ป่วย จัดท่า หรือตั้งโปรโตคอล Bone scan เองบ่อยแค่ไหน', hint: '', needs: [], maps: ['459 บท4 · CLO3'], clos: [['459', 3]], group: 'ผู้ป่วยกลุ่ม: กระดูก', groupHint: 'เช่น Bone scan' },
  { id: 'E5B', block: 'E', q: 'ได้เตรียมผู้ป่วย จัดท่า หรือตั้งโปรโตคอลตรวจหัวใจ (MPI/MUGA) บ่อยแค่ไหน', hint: '', needs: [], maps: ['459 บท5 · CLO3'], clos: [['459', 3]], group: 'ผู้ป่วยกลุ่ม: หัวใจ', groupHint: 'เช่น Myocardial perfusion, MUGA' },
  { id: 'E8B', block: 'E', q: 'ได้เตรียมผู้ป่วย จัดท่า หรือตั้งโปรโตคอลตรวจมะเร็ง (PET/CT) บ่อยแค่ไหน', hint: '', needs: [], maps: ['459 บท8 · CLO3'], clos: [['459', 3]], group: 'ผู้ป่วยกลุ่ม: มะเร็งและการตรวจทั้งตัว', groupHint: 'เช่น FDG PET/CT, PSMA, Ga-68 DOTATATE' },
  { id: 'E9B', block: 'E', q: 'ได้เตรียมผู้ป่วย จัดท่า หรือตั้งโปรโตคอลตรวจไต (Renal scan) บ่อยแค่ไหน', hint: '', needs: [], maps: ['459 บท11 · CLO3'], clos: [['459', 3]], group: 'ผู้ป่วยกลุ่ม: ไตและทางเดินปัสสาวะ', groupHint: 'เช่น Renal scan DTPA / MAG3 / DMSA' },
  { id: 'F1', block: 'F', q: 'ยืนยันตัวผู้ป่วยก่อนฉีดสารหรือถ่ายภาพ', hint: 'เช่น ตรวจชื่อ-นามสกุลและ HN, ถามประวัติแพ้ยา การตั้งครรภ์', needs: [], maps: ['PLO3 · 458 CLO8', 'PLO3 · 460 CLO6', 'PLO3 · 459 CLO4'], clos: [['458', 8], ['460', 6], ['459', 4]], group: '', groupHint: '' },
  { id: 'F3', block: 'F', q: 'ปฏิบัติตามกฎความปลอดภัยทางรังสีเพื่อปกป้องผู้ป่วย เพื่อนร่วมงาน และสังคม', hint: 'เช่น เข้าเขตควบคุมอย่างถูกต้อง รายงานเมื่อพบความผิดปกติหรือทำพลาด', needs: [], maps: ['PLO3 · 458 CLO8', 'PLO3 · 460 CLO6', 'PLO3 · 459 CLO4'], clos: [['458', 8], ['460', 6], ['459', 4]], group: '', groupHint: '' },
  { id: 'F5', block: 'F', q: 'ใช้ระบบสารสนเทศของโรงพยาบาล (HIS / RIS / PACS)', hint: 'เช่น บันทึกข้อมูลหรือดูประวัติผู้ป่วย', needs: [], maps: ['PLO6 · 458 CLO9', 'PLO6 · 460 CLO7', 'PLO6 · 459 CLO5'], clos: [['458', 9], ['460', 7], ['459', 5]], group: '', groupHint: '' },
];

export const NM_HOSPITALS: NMHospital[] = [
  { no: 1, name: 'โรงพยาบาลมหาวชิราลงกรณ ธัญบุรี', count: 4 },
  { no: 2, name: 'โรงพยาบาลพุทธชินราช พิษณุโลก', count: 2 },
  { no: 3, name: 'โรงพยาบาลจุฬาลงกรณ์', count: 8 },
  { no: 4, name: 'โรงพยาบาลราชวิถี', count: 4 },
  { no: 5, name: 'โรงพยาบาลมหาราช นครศรีธรรมราช', count: 4 },
  { no: 6, name: 'โรงพยาบาลมะเร็งอุดรธานี', count: 3 },
  { no: 7, name: 'คณะแพทยศาสตร์ศิริราชพยาบาล โรงพยาบาลศิริราช', count: 4 },
  { no: 8, name: 'โรงพยาบาลมหาราชนครเชียงใหม่', count: 2 },
  { no: 9, name: 'โรงพยาบาลภูมิพลอดุลยเดช', count: 2 },
  { no: 10, name: 'โรงพยาบาลจุฬาภรณ์', count: 4 },
  { no: 11, name: 'โรงพยาบาลราชบุรี', count: 2 },
  { no: 12, name: 'โรงพยาบาลพระปกเกล้า', count: 4 },
  { no: 13, name: 'โรงพยาบาลมหาวิทยาลัยบูรพา', count: 4 },
  { no: 14, name: 'โรงพยาบาลสรรพสิทธิประสงค์', count: 4 },
  { no: 15, name: 'โรงพยาบาลสุรินทร์', count: 4 },
];

export const NM_ROSTER: NMRosterEntry[] = [
  { student_id: '66208307017', prefix: 'นางสาว', first: 'ธัญวรัตม์', last: 'เกื้อด้วง', hospital_no: 1, hospital: 'โรงพยาบาลมหาวชิราลงกรณ ธัญบุรี' },
  { student_id: '66208307050', prefix: 'นางสาว', first: 'อนัญญา', last: 'แผ่นสุวรรณ์', hospital_no: 1, hospital: 'โรงพยาบาลมหาวชิราลงกรณ ธัญบุรี' },
  { student_id: '66208307018', prefix: 'นาย', first: 'ธีรพล', last: 'สุไทย', hospital_no: 1, hospital: 'โรงพยาบาลมหาวชิราลงกรณ ธัญบุรี' },
  { student_id: '66208307052', prefix: 'นาย', first: 'อภิวรรธน์', last: 'พจนารถ', hospital_no: 1, hospital: 'โรงพยาบาลมหาวชิราลงกรณ ธัญบุรี' },
  { student_id: '66208307026', prefix: 'นางสาว', first: 'พรไพลิน', last: 'จันทะดี', hospital_no: 2, hospital: 'โรงพยาบาลพุทธชินราช พิษณุโลก' },
  { student_id: '66208307041', prefix: 'นาย', first: 'ศุภกร', last: 'งามเมือง', hospital_no: 2, hospital: 'โรงพยาบาลพุทธชินราช พิษณุโลก' },
  { student_id: '66208307029', prefix: 'นางสาว', first: 'พิชชาภา', last: 'เพชรประไพ', hospital_no: 3, hospital: 'โรงพยาบาลจุฬาลงกรณ์' },
  { student_id: '66208307042', prefix: 'นาย', first: 'ศุภกิตติ์', last: 'สงวนศักดิ์', hospital_no: 3, hospital: 'โรงพยาบาลจุฬาลงกรณ์' },
  { student_id: '66208307036', prefix: 'นางสาว', first: 'เยาวลักษณ์', last: 'ภูลับ', hospital_no: 3, hospital: 'โรงพยาบาลจุฬาลงกรณ์' },
  { student_id: '66208307049', prefix: 'นางสาว', first: 'เสาวลักษณ์', last: 'เกตุแก้ว', hospital_no: 3, hospital: 'โรงพยาบาลจุฬาลงกรณ์' },
  { student_id: '66208307003', prefix: 'นางสาว', first: 'จริยาพร', last: 'หนองบัว', hospital_no: 4, hospital: 'โรงพยาบาลราชวิถี' },
  { student_id: '66208307031', prefix: 'นางสาว', first: 'พิชญาภา', last: 'เกื้อมา', hospital_no: 5, hospital: 'โรงพยาบาลมหาราช นครศรีธรรมราช' },
  { student_id: '66208307005', prefix: 'นาย', first: 'จิราวุฒิ', last: 'จูหมื่นไวย์', hospital_no: 6, hospital: 'โรงพยาบาลมะเร็งอุดรธานี' },
  { student_id: '66208307002', prefix: 'นางสาว', first: 'กรรภิรมย์', last: 'ภิรมย์เณร', hospital_no: 7, hospital: 'คณะแพทยศาสตร์ศิริราชพยาบาล โรงพยาบาลศิริราช' },
  { student_id: '66208307046', prefix: 'นางสาว', first: 'สุนทรี', last: 'ประกายแสงเพชร', hospital_no: 8, hospital: 'โรงพยาบาลมหาราชนครเชียงใหม่' },
  { student_id: '66208307009', prefix: 'นางสาว', first: 'ณัฐธิดา', last: 'ฉัตรจังหรีด', hospital_no: 9, hospital: 'โรงพยาบาลภูมิพลอดุลยเดช' },
  { student_id: '66208307011', prefix: 'นางสาว', first: 'ณัฐนิชา', last: 'อุตตะวงค์สา', hospital_no: 10, hospital: 'โรงพยาบาลจุฬาภรณ์' },
  { student_id: '66208307025', prefix: 'นางสาว', first: 'พรพนัช', last: 'นาเจริญ', hospital_no: 11, hospital: 'โรงพยาบาลราชบุรี' },
  { student_id: '66208307007', prefix: 'นางสาว', first: 'ณัฐกานต์', last: 'จีนสุขประเสริฐ', hospital_no: 12, hospital: 'โรงพยาบาลพระปกเกล้า' },
  { student_id: '66208307001', prefix: 'นางสาว', first: 'กรกมล', last: 'แซ่เตียว', hospital_no: 13, hospital: 'โรงพยาบาลมหาวิทยาลัยบูรพา' },
  { student_id: '66208307004', prefix: 'นางสาว', first: 'จิตรานุช', last: 'แม่นทอง', hospital_no: 14, hospital: 'โรงพยาบาลสรรพสิทธิประสงค์' },
  { student_id: '66208307020', prefix: 'นางสาว', first: 'ธีราพร', last: 'เนตรสุวรรณ', hospital_no: 15, hospital: 'โรงพยาบาลสุรินทร์' },
];

export const NM_COURSES_META = [
  {
    id: '458',
    code: '43208 458',
    name: 'เครื่องมือทางเวชศาสตร์นิวเคลียร์และการควบคุมคุณภาพ',
    clos: [
      [1, 'อธิบายโครงสร้างอะตอม ฟิสิกส์นิวเคลียร์เบื้องต้น และกลไกการสลายตัวของรังสี', 1, 3],
      [2, 'อธิบายกลไกการสลายตัวของรังสีและปฏิสัมพันธ์ของรังสีกับสสาร', 1, 12],
      [3, 'อธิบายหลักการทำงานของเครื่องตรวจจับรังสีและอิเล็กทรอนิกส์พื้นฐาน', 1, 2.5],
      [4, 'อธิบายชนิดของหัววัดรังสีและคอลลิเมเตอร์', 1, 10.5],
      [5, 'อธิบายสถิติการนับรังสีและสเปกตรัมของพัลส์', 1, 14],
      [6, 'ระบุปัญหาในการตรวจวัดรังสีและปัจจัยที่ทำให้คลาดเคลื่อน', 1, 13],
      [7, 'อธิบายหลักการพื้นฐานของเครื่องมือทางเวชศาสตร์นิวเคลียร์', 1, 30],
      [8, 'อธิบายบทบาทหน้าที่และจรรยาบรรณของนักรังสีเทคนิคทางเวชศาสตร์นิวเคลียร์', 3, 5],
      [9, 'ใช้เทคโนโลยีสารสนเทศอธิบายหลักการทำงานและ QC เครื่องถ่ายภาพ', 6, 10],
    ] as [number, string, number, number][],
  },
  {
    id: '460',
    code: '43208 460',
    name: 'เวชศาสตร์นิวเคลียร์คลินิก',
    clos: [
      [1, 'อธิบายหลักการพื้นฐานของเภสัชรังสี การติดฉลากสาร และการควบคุมคุณภาพ', 1, 17],
      [2, 'เลือกใช้เภสัชรังสีเชิงคลินิก โดยเฉพาะ Theragnostic และ PET', 1, 15],
      [3, 'เตรียมเภสัชรังสีอย่างปลอดภัยและจัดการกากกัมมันตรังสี', 1, 11],
      [4, 'อธิบายหลักการและกระบวนการของ Radioimmunoassay', 1, 7],
      [5, 'อธิบายการใช้เภสัชรังสีกับพยาธิสภาพแต่ละระบบ ทั้งเด็กและผู้ใหญ่', 1, 25],
      [6, 'แสดงพฤติกรรมตามจรรยาบรรณวิชาชีพด้านเภสัชรังสีและเวชศาสตร์นิวเคลียร์', 3, 10],
      [7, 'ใช้เทคโนโลยีสารสนเทศแสดงความสัมพันธ์ของเภสัชรังสีกับพยาธิสภาพ', 6, 15],
    ] as [number, string, number, number][],
  },
  {
    id: '459',
    code: '43208 459',
    name: 'เทคนิคเวชศาสตร์นิวเคลียร์',
    clos: [
      [1, 'อธิบายระบบคอมพิวเตอร์และเทคนิคพื้นฐานในการสร้างภาพ', 1, 11.5],
      [2, 'อธิบายเทคนิคการสร้างภาพแบบต่าง ๆ และเลือกใช้ได้เหมาะสม', 1, 11.5],
      [3, 'เลือกเทคนิคถ่ายภาพและเตรียมผู้ป่วยให้เหมาะกับระบบอวัยวะ', 1, 62],
      [4, 'แสดงความรับผิดชอบและจรรยาบรรณ โดยคำนึงถึงความปลอดภัยผู้ป่วยและสังคม', 3, 5],
      [5, 'ใช้เทคโนโลยีสารสนเทศแสดงโปรโตคอลการตรวจที่สัมพันธ์กับโรค', 6, 10],
    ] as [number, string, number, number][],
  },
];

export const NM_MODALITY_META: Record<string, { id: string; code: string; name: string; cat: string }> = {
  e1: { id: 'e1', code: 'Planar', name: 'Gamma Camera (Planar)', cat: 'modality' },
  e2: { id: 'e2', code: 'SPECT/CT', name: 'SPECT และ SPECT/CT', cat: 'modality' },
  e3: { id: 'e3', code: 'PET/CT', name: 'PET/CT', cat: 'modality' },
  e4: { id: 'e4', code: 'PET/MR', name: 'PET/MR หรือ SPECT/MR', cat: 'modality' },
  e5: { id: 'e5', code: 'DXA', name: 'Bone Densitometry (DXA)', cat: 'modality' },
  e6: { id: 'e6', code: 'Uptake', name: 'Thyroid Uptake', cat: 'modality' },
  h1: { id: 'h1', code: 'DoseCal', name: 'Dose Calibrator', cat: 'hotlab' },
  h2: { id: 'h2', code: 'Generator', name: '99Mo/99mTc Generator & Kit', cat: 'hotlab' },
  h3: { id: 'h3', code: 'FumeHood', name: 'Fume Hood / Laminar Flow', cat: 'hotlab' },
  h4: { id: 'h4', code: 'Radioiodine', name: 'สารรังสีไอโอดีน (I-131)', cat: 'hotlab' },
  h5: { id: 'h5', code: 'Waste', name: 'การจัดการกากกัมมันตรังสี', cat: 'hotlab' },
  h6: { id: 'h6', code: 'PET_RP', name: 'สารเภสัชรังสี PET', cat: 'hotlab' },
  h7: { id: 'h7', code: 'RIA', name: 'ห้อง RIA & Gamma Counter', cat: 'hotlab' },
  q1: { id: 'q1', code: 'QC_SPECT', name: 'QC Gamma Camera / SPECT', cat: 'qc' },
  q2: { id: 'q2', code: 'QC_PET', name: 'QC PET/CT', cat: 'qc' },
  q3: { id: 'q3', code: 'QC_DoseCal', name: 'QC Dose Calibrator', cat: 'qc' },
  q4: { id: 'q4', code: 'WipeTest', name: 'Wipe Test / Survey', cat: 'qc' },
  q5: { id: 'q5', code: 'QC_Purity', name: 'QC ความบริสุทธิ์เภสัชรังสี', cat: 'qc' },
  q6: { id: 'q6', code: 'QC_Uptake', name: 'QC Thyroid Uptake / DXA', cat: 'qc' },
};

export const NM_SELF_EVAL_ITEMS = [
  { id: 1, domain: 'ด้านความปลอดภัยทางรังสี', label: 'ปฏิบัติตามหลัก ALARA และป้องกันรังสีส่วนบุคคลได้อย่างถูกต้อง' },
  { id: 2, domain: 'ด้านความปลอดภัยทางรังสี', label: 'จัดการสารเภสัชรังสีและกากกัมมันตรังสีอย่างปลอดภัย' },
  { id: 3, domain: 'ด้านเทคนิคการถ่ายภาพ', label: 'เลือกคอลลิเมเตอร์และตั้งค่า Energy window ได้เหมาะสม' },
  { id: 4, domain: 'ด้านเทคนิคการถ่ายภาพ', label: 'จัดท่าผู้ป่วยและตั้งโปรโตคอลการตรวจตามอวัยวะได้แม่นยำ' },
  { id: 5, domain: 'ด้านเทคนิคการถ่ายภาพ', label: 'ประมวลผลภาพ SPECT/CT และ PET/CT พร้อมคำนวณค่าเชิงปริมาณได้' },
  { id: 6, domain: 'ด้านการควบคุมคุณภาพ', label: 'ปฏิบัติการตรวจ QC ประจำวันของ Gamma camera และ Dose calibrator ได้' },
  { id: 7, domain: 'ด้านการควบคุมคุณภาพ', label: 'ตรวจสอบสิ่งแปลกปลอม (Artifact) และแก้ไขเบื้องต้นได้' },
  { id: 8, domain: 'ด้านการดูแลผู้ป่วย', label: 'ยืนยันตัวตนผู้ป่วยและให้คำแนะนำก่อน-หลังฉีดสารรังสีได้ชัดเจน' },
  { id: 9, domain: 'ด้านการดูแลผู้ป่วย', label: 'สื่อสารกับผู้ป่วยและญาติด้วยความสุภาพ เห็นอกเห็นใจ' },
  { id: 10, domain: 'ด้านจรรยาบรรณและทีมงาน', label: 'ทำงานร่วมกับแพทย์ นักฟิสิกส์การแพทย์ และพยาบาลวิชาชีพได้ดี' },
  { id: 11, domain: 'ด้านจรรยาบรรณและทีมงาน', label: 'ตรงต่อเวลา รับผิดชอบ และเคารพความลับผู้ป่วย' },
  { id: 12, domain: 'ด้านเทคโนโลยีสารสนเทศ', label: 'ใช้งานระบบ RIS/PACS และสืบค้นแนวทางเวชปฏิบัติได้อย่างมีประสิทธิภาพ' },
];
