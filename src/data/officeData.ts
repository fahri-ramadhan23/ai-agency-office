export type AgentId =
  | 'ceo'
  | 'manager'
  | 'hunter'
  | 'engineering'
  | 'editorial'
  | 'qafinance';

export type CameraPresetId = 'overview' | 'ceo' | 'manager' | 'divisions';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface AgentProfile {
  id: AgentId;
  code: string;
  name: string;
  title: string;
  divisionName: string;
  accentHex: string;
  uniformBodyHex: number;
  uniformTrimHex: number;
  skinHex: number;
  hairHex: number;
  hasGlasses?: boolean;
  hasHeadset?: boolean;
  hasTie?: boolean;
  homePos: Vec3Tuple;
  homeRotY: number;
  roomEntryPos: Vec3Tuple;
  doorPos: Vec3Tuple;
  roomCenter: Vec3Tuple;
  roleSummary: string;
  handoffFlow: string;
  verifiedOutput: string;
  defaultBubble: string;
}

export interface WorkflowHop {
  actor: AgentId;
  target: AgentId;
  packetLabel: string;
  logText: string;
}

export interface WorkflowScenario {
  id: string;
  label: string;
  divisionKey?: AgentId;
  hops: WorkflowHop[];
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface FeedEntry {
  id: string;
  tag: string;
  accentHex: string;
  time: string;
  text: string;
}

export interface WeeklyPoint {
  day: string;
  value: number;
}

export interface DivisionStat {
  key: AgentId;
  label: string;
  color: string;
  count: number;
}

export interface OfficeTask {
  id: number;
  code: string;
  title: string;
  source: string;
  valueLabel: string;
  divisionKey: AgentId;
  priority: 'Tinggi' | 'Normal';
  status: 'pending_ceo' | 'in_progress' | 'completed' | 'deferred';
  createdAt: string;
  updatedAt: string;
}

export interface OfficeStatePayload {
  sourceMode: 'sqlite' | 'snapshot';
  updatedAt: string;
  kpis: {
    submissions: number;
    demos: number;
    bids: number;
    efficiency: number;
  };
  weeklyData: WeeklyPoint[];
  divisionStats: DivisionStat[];
  tasks: OfficeTask[];
  feed: FeedEntry[];
}

export const CORRIDOR_Z = -0.6;

export const AGENTS: Record<AgentId, AgentProfile> = {
  ceo: {
    id: 'ceo',
    code: 'CEO',
    name: 'Moh Fahri Ramadhan',
    title: 'Founder & CEO',
    divisionName: 'Ruang Direksi Eksekutif',
    accentHex: '#b45309',
    uniformBodyHex: 0x1e3a5f,
    uniformTrimHex: 0xd97706,
    skinHex: 0xe8bfa0,
    hairHex: 0x18181b,
    hasGlasses: true,
    hasTie: true,
    homePos: { x: -8.6, y: 0, z: -7.65 },
    homeRotY: 0,
    roomEntryPos: { x: -5.5, y: 0, z: -4.8 },
    doorPos: { x: -5.5, y: 0, z: -2.2 },
    roomCenter: { x: -7.5, y: 0, z: -6.1 },
    roleSummary: 'Pengambil keputusan akhir, penentu arah target & pemberi perintah proyek.',
    handoffFlow: 'Manager Aria ↔ CEO Fahri → Divisi Pelaksana',
    verifiedOutput: '61 pengajuan aktif, 13 demo/karya live, 4 bid Projects.co.id',
    defaultBubble: 'Meninjau target & approval proyek',
  },
  manager: {
    id: 'manager',
    code: 'MGR',
    name: 'Aria',
    title: 'Operations Manager',
    divisionName: 'Pusat Komando Operasional',
    accentHex: '#4f46e5',
    uniformBodyHex: 0x3730a3,
    uniformTrimHex: 0xe0e7ff,
    skinHex: 0xf1ccb0,
    hairHex: 0x1e293b,
    hasHeadset: true,
    homePos: { x: 8.4, y: 0, z: -7.65 },
    homeRotY: 0,
    roomEntryPos: { x: 6.5, y: 0, z: -4.8 },
    doorPos: { x: 6.5, y: 0, z: -2.2 },
    roomCenter: { x: 7.5, y: 0, z: -6.1 },
    roleSummary: 'Menimbang kelayakan proyek masuk, membagi brief, dan mengawal SLA.',
    handoffFlow: 'Job Hunter / CEO → Aria → 4 Divisi Spesialis',
    verifiedOutput: 'Koordinasi 6 divisi, routing tanpa antrean macet',
    defaultBubble: 'Mengatur alur & pembagian tugas',
  },
  hunter: {
    id: 'hunter',
    code: 'HNT',
    name: 'Raka',
    title: 'Job Hunter Lead',
    divisionName: 'Divisi 1 • Pencari Proyek',
    accentHex: '#0284c7',
    uniformBodyHex: 0x0369a1,
    uniformTrimHex: 0x1e293b,
    skinHex: 0xe4b898,
    hairHex: 0x111827,
    homePos: { x: -11.35, y: 0, z: 5.5 },
    homeRotY: -Math.PI * 0.42,
    roomEntryPos: { x: -11.25, y: 0, z: 2.8 },
    doorPos: { x: -11.25, y: 0, z: 1.0 },
    roomCenter: { x: -11.25, y: 0, z: 5.2 },
    roleSummary: 'Memindai lowongan remote, email balasan redaksi, dan proyek portal freelancer.',
    handoffFlow: 'Portal Luar → Raka → Manager Aria',
    verifiedOutput: '61 pengiriman Wave 1–6 tanpa bounce + 4 bid aktif Rp6,7 Jt',
    defaultBubble: 'Memantau email & bid Projects.co.id',
  },
  engineering: {
    id: 'engineering',
    code: 'ENG',
    name: 'Dimas',
    title: 'Engineering & Lab Lead',
    divisionName: 'Divisi 2 • Aplikasi & Web',
    accentHex: '#7c3aed',
    uniformBodyHex: 0x5b21b6,
    uniformTrimHex: 0xddd6fe,
    skinHex: 0xe8bfa0,
    hairHex: 0x1f2937,
    hasGlasses: true,
    homePos: { x: -3.85, y: 0, z: 5.5 },
    homeRotY: -Math.PI * 0.42,
    roomEntryPos: { x: -3.75, y: 0, z: 2.8 },
    doorPos: { x: -3.75, y: 0, z: 1.0 },
    roomCenter: { x: -3.75, y: 0, z: 5.2 },
    roleSummary: 'Membangun aplikasi web, prototipe UI interaktif, dan deployment GitHub Pages.',
    handoffFlow: 'Manager Aria → Dimas → Bima (QA)',
    verifiedOutput: '12 demo HTML interaktif + Kantor 3D & Portofolio Live',
    defaultBubble: 'Membangun prototipe web & repo',
  },
  editorial: {
    id: 'editorial',
    code: 'EDT',
    name: 'Nadia',
    title: 'Editorial & Docs Lead',
    divisionName: 'Divisi 3 • Naskah & Proposal',
    accentHex: '#059669',
    uniformBodyHex: 0x047857,
    uniformTrimHex: 0xf8fafc,
    skinHex: 0xf3cfb6,
    hairHex: 0x27272a,
    homePos: { x: 3.65, y: 0, z: 5.5 },
    homeRotY: -Math.PI * 0.42,
    roomEntryPos: { x: 3.75, y: 0, z: 2.8 },
    doorPos: { x: 3.75, y: 0, z: 1.0 },
    roomCenter: { x: 3.75, y: 0, z: 5.2 },
    roleSummary: 'Menyusun artikel media, spesifikasi SRS, proposal penawaran, dan dokumen CV.',
    handoffFlow: 'Manager Aria → Nadia → Bima (QA)',
    verifiedOutput: '2 artikel teknis Python + 19 dokumen CV/proposal/SRS',
    defaultBubble: 'Menulis pitch & dokumen SRS',
  },
  qafinance: {
    id: 'qafinance',
    code: 'QA',
    name: 'Bima',
    title: 'QA & Finance Lead',
    divisionName: 'Divisi 4 • Audit & Penagihan',
    accentHex: '#d97706',
    uniformBodyHex: 0xf1f5f9,
    uniformTrimHex: 0xb45309,
    skinHex: 0xe4b898,
    hairHex: 0x18181b,
    homePos: { x: 11.15, y: 0, z: 5.5 },
    homeRotY: -Math.PI * 0.42,
    roomEntryPos: { x: 11.25, y: 0, z: 2.8 },
    doorPos: { x: 11.25, y: 0, z: 1.0 },
    roomCenter: { x: 11.25, y: 0, z: 5.2 },
    roleSummary: 'Mengaudit kualitas hasil kerja (HTML/XLSX) serta mengawal invoicing & pembayaran.',
    handoffFlow: 'Produksi → Bima (QA) → Laporan CEO Fahri',
    verifiedOutput: 'Zero error rilis & tracker QC siap tagih',
    defaultBubble: 'Audit QC & verifikasi invoice',
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Seluruh Kantor',
    position: { x: 0, y: 16.5, z: 21.5 },
    target: { x: 0, y: 0.6, z: -0.4 },
  },
  {
    id: 'ceo',
    label: 'Ruang CEO',
    position: { x: -4.2, y: 6.2, z: 0.6 },
    target: { x: -8.0, y: 1.3, z: -6.4 },
  },
  {
    id: 'manager',
    label: 'Ruang Manager',
    position: { x: 4.5, y: 6.4, z: 0.8 },
    target: { x: 7.6, y: 1.3, z: -6.2 },
  },
  {
    id: 'divisions',
    label: '4 Divisi Kerja',
    position: { x: 0, y: 9.2, z: 16.2 },
    target: { x: 0, y: 1.0, z: 4.8 },
  },
];

export const SIMULATION_SCENARIOS: WorkflowScenario[] = [
  {
    id: 'project-pipeline',
    label: 'Pipeline Proyek Web',
    divisionKey: 'engineering',
    hops: [
      {
        actor: 'hunter',
        target: 'manager',
        packetLabel: 'Brief Web Rp750rb',
        logText: 'Raka mengantar peluang aplikasi web baru ke meja Manager Aria.',
      },
      {
        actor: 'manager',
        target: 'ceo',
        packetLabel: 'Approval Proyek',
        logText: 'Aria melapor ke Ruang Direksi untuk persetujuan Boss Fahri.',
      },
      {
        actor: 'ceo',
        target: 'engineering',
        packetLabel: 'ACC: Bangun Demo',
        logText: 'CEO menyetujui proyek; Dimas mulai membangun demo interaktif.',
      },
      {
        actor: 'engineering',
        target: 'qafinance',
        packetLabel: 'Cek QA & Rilis',
        logText: 'Dimas menyerahkan hasil build ke Bima untuk audit QA akhir.',
      },
    ],
  },
  {
    id: 'editorial-pipeline',
    label: 'Alur Media & Docs',
    divisionKey: 'editorial',
    hops: [
      {
        actor: 'hunter',
        target: 'manager',
        packetLabel: 'Slot Opini Media',
        logText: 'Raka meneruskan respons redaksi nasional ke Pusat Komando.',
      },
      {
        actor: 'manager',
        target: 'editorial',
        packetLabel: 'Susun Naskah',
        logText: 'Nadia mengeksekusi penulisan naskah & paket portofolio lengkap.',
      },
      {
        actor: 'editorial',
        target: 'qafinance',
        packetLabel: 'Verifikasi Kirim',
        logText: 'Bima mencatat pengiriman tanpa bounce & memantau honor.',
      },
    ],
  },
  {
    id: 'qa-report',
    label: 'Laporan QA & Cair',
    divisionKey: 'qafinance',
    hops: [
      {
        actor: 'qafinance',
        target: 'ceo',
        packetLabel: 'Laporan Lulus QC',
        logText: 'Bima menyerahkan laporan audit QC & ringkasan bid Rp6,7 Jt ke CEO.',
      },
    ],
  },
];

export const INITIAL_WEEKLY_DATA: WeeklyPoint[] = [
  { day: 'Sen', value: 11 },
  { day: 'Sel', value: 15 },
  { day: 'Rab', value: 14 },
  { day: 'Kam', value: 19 },
  { day: 'Jum', value: 23 },
  { day: 'Sab', value: 17 },
  { day: 'Min', value: 22 },
];

export const INITIAL_DIVISION_STATS: DivisionStat[] = [
  { key: 'hunter', label: 'Job Hunter', color: '#0284c7', count: 61 },
  { key: 'engineering', label: 'Engineering', color: '#7c3aed', count: 16 },
  { key: 'editorial', label: 'Editorial', color: '#059669', count: 21 },
  { key: 'qafinance', label: 'QA & Finance', color: '#d97706', count: 18 },
];

export const INITIAL_FEED: FeedEntry[] = [
  {
    id: 'seed-1',
    tag: 'CEO OFFICE',
    accentHex: '#b45309',
    time: '09:30',
    text: 'CEO memerintahkan upgrade kantor virtual menjadi ruang kerja 3D interaktif elegan.',
  },
  {
    id: 'seed-2',
    tag: 'QA & FINANCE',
    accentHex: '#d97706',
    time: '09:02',
    text: '4 bid aktif Projects.co.id (total Rp6,7 Jt) + tracker QC CPNS terverifikasi.',
  },
  {
    id: 'seed-3',
    tag: 'JOB HUNTER',
    accentHex: '#0284c7',
    time: '08:52',
    text: 'Gelombang 6 terkirim ke Pikiran Rakyat, Koran Jakarta & PerspektifSpace tanpa bounce.',
  },
  {
    id: 'seed-4',
    tag: 'ENGINEERING',
    accentHex: '#7c3aed',
    time: 'Kemarin',
    text: '13 demo/karya produksi aktif di portofolio @fahri-ramadhan23.',
  },
];

export interface FastPaySource {
  id: string;
  name: string;
  category: string;
  payout: string;
  payment: string;
  url: string;
  note: string;
}

export const FAST_PAY_SOURCES: FastPaySource[] = [
  {
    id: 'src-contra',
    name: 'Contra',
    category: 'Web, desain, writing, konsultasi',
    payout: 'Faster payout: PayPal/Payoneer ~30 menit, bank 0-3 hari kerja',
    payment: '0% komisi; bank lokal Indonesia $1,25 + FX 1%',
    url: 'https://contra.com/sign-up',
    note: 'Terverifikasi dari halaman Pricing & Payments resmi Contra (Nov 2026).',
  },
  {
    id: 'src-sribu',
    name: 'Sribu',
    category: '200+ jasa: desain, web, tulis, terjemah, marketing',
    payout: 'Escrow: dana klien ditahan sampai proyek selesai, lalu cair',
    payment: 'IDR, minimal jasa Rp99.000',
    url: 'https://www.sribu.com/id',
    note: 'Terverifikasi dari situs resmi Sribu (sistem escrow & jaminan uang kembali).',
  },
  {
    id: 'src-fastwork',
    name: 'Fastwork Indonesia',
    category: 'AI, data entry, penulisan, web, QA, video',
    payout: 'Jaminan Fastwork: pembayaran klien dilindungi sampai hasil disetujui',
    payment: 'IDR, aplikasi Android/iOS tersedia',
    url: 'https://www.fastwork.id/start-selling',
    note: 'Terverifikasi dari situs resmi Fastwork.id (escrow + 150 ribu proyek selesai).',
  },
  {
    id: 'src-upwork',
    name: 'Upwork',
    category: 'Semua bidang, kontrak tetap & per jam',
    payout: 'Fixed-price cair 5 hari setelah milestone disetujui; hourly 10 hari',
    payment: 'Direct to Wallet Indonesia, PayPal, Payoneer',
    url: 'https://www.upwork.com/freelance-jobs/',
    note: 'Terverifikasi dari Upwork Help "How to get paid on Upwork" (Update 31 Okt 2026).',
  },
  {
    id: 'src-prolific',
    name: 'Prolific',
    category: 'Survei & riset berbayar (participant)',
    payout: 'Setelah 4x cash-out, bisa cair tiap 24 jam; approval maks. 22 hari',
    payment: 'PayPal/Hyperwallet, minimum £6 / $6',
    url: 'https://www.prolific.com/',
    note: 'Waktu cair mengikuti kebijakan resmi Prolific per Nov 2026; bukan proyek freelance.',
  },
  {
    id: 'src-kled',
    name: 'Kled AI — Writing in Your Own Language',
    category: 'Tulisan bahasa ibu / konten AI training',
    payout: '$1,30 per tulisan yang diterima; dibayar di aplikasi',
    payment: 'PayPal, Venmo, atau dompet Solana',
    url: 'https://kled.ai/app',
    note: 'Lowongan Oct 2026 via Himalayas/Remoshift; wajib iPhone iOS 18.6+, cek syarat di aplikasi.',
  },
  {
    id: 'src-slasify',
    name: 'Slasify Talent Pool (via MediaBistro)',
    category: 'AI-assisted content writer, paid per article',
    payout: 'USD 50 per artikel lengkap; USD 20 untuk proofreading',
    payment: 'Kontrak freelance, 4-6 artikel/bulan',
    url: 'https://www.mediabistro.com/jobs/3543732999-english-content-writer-ai-assisted-talent-pool',
    note: 'Lowongan Nov 2026; mensyaratkan akun Claude berbayar sendiri & NDA.',
  },
];
