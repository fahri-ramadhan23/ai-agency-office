import { type CSSProperties, type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Mail,
  Pause,
  Play,
  RefreshCw,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  AGENTS,
  AgentId,
  CAMERA_PRESETS,
  CameraPresetId,
  DivisionStat,
  FAST_PAY_SOURCES,
  FastPaySource,
  FeedEntry,
  INITIAL_DIVISION_STATS,
  INITIAL_FEED,
  INITIAL_WEEKLY_DATA,
  OfficeStatePayload,
  OfficeTask,
  SIMULATION_SCENARIOS,
  WeeklyPoint,
  WorkflowHop,
} from './data/officeData';
import { OfficeCanvas } from './components/OfficeCanvas';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { BrandLogo } from './components/BrandLogo';
import { OfficeScene } from './scene/OfficeScene';
import gmailScript from '../server/gmail_apps_script.gs?raw';

const STORAGE_KEY = 'fahri_agent_office_state_v1';
const GMAIL_URL_KEY = 'fahri_agent_office_gmail_url_v1';

type GmailThread = {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
};

function formatClock(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function App() {
  const sceneRef = useRef<OfficeScene | null>(null);
  const seqTokenRef = useRef(0);
  const scenarioIdxRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(true);

  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>('ceo');
  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [isPlaying, setIsPlaying] = useState(true);
  const [leftTab, setLeftTab] = useState<'inspector' | 'charts'>('inspector');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const [sourceMode, setSourceMode] = useState<'sqlite' | 'snapshot'>('snapshot');
  const [submissionsCount, setSubmissionsCount] = useState(61);
  const [demosCount, setDemosCount] = useState(13);
  const [bidsCount, setBidsCount] = useState(4);
  const [weeklyData, setWeeklyData] = useState<WeeklyPoint[]>(INITIAL_WEEKLY_DATA);
  const [divisionStats, setDivisionStats] = useState<DivisionStat[]>(INITIAL_DIVISION_STATS);
  const [tasks, setTasks] = useState<OfficeTask[]>([]);
  const [feed, setFeed] = useState<FeedEntry[]>(INITIAL_FEED);
  const [gmailUrl, setGmailUrl] = useState('');
  const [gmailInput, setGmailInput] = useState('');
  const [gmailThreads, setGmailThreads] = useState<GmailThread[]>([]);
  const [gmailStatus, setGmailStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [gmailSyncedAt, setGmailSyncedAt] = useState('');
  const [gmailCopied, setGmailCopied] = useState(false);

  const [targetDiv, setTargetDiv] = useState<AgentId>('engineering');
  const [priority, setPriority] = useState<'Tinggi' | 'Normal'>('Tinggi');
  const [taskTitle, setTaskTitle] = useState('Rilis Aplikasi Web & Audit QA');

  const applyServerState = useCallback((payload: OfficeStatePayload, persistLocal = false) => {
    setSourceMode(payload.sourceMode);
    setSubmissionsCount(payload.kpis.submissions);
    setDemosCount(payload.kpis.demos);
    setBidsCount(payload.kpis.bids);
    setWeeklyData(payload.weeklyData);
    setDivisionStats(payload.divisionStats);
    setTasks(payload.tasks);
    setFeed(payload.feed);
    if (persistLocal) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors cleanly.
      }
    }
  }, []);

  const persistSnapshotState = useCallback(
    (next: {
      submissions: number;
      demos: number;
      bids: number;
      weeklyData: WeeklyPoint[];
      divisionStats: DivisionStat[];
      tasks: OfficeTask[];
      feed: FeedEntry[];
    }) => {
      if (sourceMode === 'sqlite') return;
      try {
        const snapshot: OfficeStatePayload = {
          sourceMode: 'snapshot',
          updatedAt: new Date().toISOString(),
          kpis: {
            submissions: next.submissions,
            demos: next.demos,
            bids: next.bids,
            efficiency: 98,
          },
          weeklyData: next.weeklyData,
          divisionStats: next.divisionStats,
          tasks: next.tasks,
          feed: next.feed,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage write issues cleanly.
      }
    },
    [sourceMode]
  );

  const pushFeed = useCallback((tag: string, accentHex: string, text: string) => {
    setFeed((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        tag,
        accentHex,
        time: formatClock(),
        text,
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const syncGmail = useCallback(async (url: string) => {
    if (!url) return;
    setGmailStatus('loading');
    const callbackName = `__fahriGmailCb${Date.now()}`;
    await new Promise<void>((resolve) => {
      const w = window as unknown as Record<string, unknown>;
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        delete w[callbackName];
        script.remove();
        window.clearTimeout(timer);
        resolve();
      };
      const timer = window.setTimeout(() => {
        setGmailStatus('error');
        finish();
      }, 12000);
      w[callbackName] = (payload: { threads?: GmailThread[]; syncedAt?: string }) => {
        setGmailThreads((payload.threads || []).slice(0, 8));
        setGmailSyncedAt(payload.syncedAt || formatClock());
        setGmailStatus('ok');
        finish();
      };
      const script = document.createElement('script');
      const separator = url.includes('?') ? '&' : '?';
      script.src = `${url}${separator}callback=${callbackName}`;
      script.onerror = () => {
        setGmailStatus('error');
        finish();
      };
      document.body.appendChild(script);
    });
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GMAIL_URL_KEY) || '';
      setGmailUrl(saved);
      setGmailInput(saved);
      if (saved) void syncGmail(saved);
    } catch {
      // Gmail bridge stays manual when storage is unavailable.
    }
  }, [syncGmail]);

  useEffect(() => {
    if (!gmailUrl) return;
    const id = window.setInterval(() => void syncGmail(gmailUrl), 60000);
    return () => window.clearInterval(id);
  }, [gmailUrl, syncGmail]);

  const saveGmailUrl = () => {
    const clean = gmailInput.trim();
    setGmailUrl(clean);
    try {
      window.localStorage.setItem(GMAIL_URL_KEY, clean);
    } catch {
      // Keep in-memory only.
    }
    if (clean) void syncGmail(clean);
    else {
      setGmailThreads([]);
      setGmailStatus('idle');
    }
  };

  const installGmailBridge = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(gmailScript);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = gmailScript;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      ta.remove();
    }
    setGmailCopied(copied);
    window.open('https://script.google.com/home/projects/create', '_blank', 'noopener,noreferrer');
  };

  const runHops = useCallback(
    async (hops: WorkflowHop[], onFinished?: () => void) => {
      const scene = sceneRef.current;
      if (!scene) return;

      seqTokenRef.current += 1;
      const myToken = seqTokenRef.current;
      scene.cancelWalk();

      for (const hop of hops) {
        if (myToken !== seqTokenRef.current) return;
        const actorInfo = AGENTS[hop.actor];
        pushFeed(actorInfo.code, actorInfo.accentHex, hop.logText);
        await scene.executeHop(hop);
      }

      if (myToken !== seqTokenRef.current) return;
      onFinished?.();
    },
    [pushFeed]
  );

  const scheduleNextScenario = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      if (!isPlayingRef.current || !sceneRef.current) return;
      const scenario = SIMULATION_SCENARIOS[scenarioIdxRef.current % SIMULATION_SCENARIOS.length];
      scenarioIdxRef.current += 1;
      void runHops(scenario.hops, () => {
        if (isPlayingRef.current) {
          scheduleNextScenario();
        }
      });
    }, 1300);
  }, [runHops]);

  // Connect to local SQLite+SSE server when available, else load static DB snapshot + localStorage
  useEffect(() => {
    let eventSource: EventSource | null = null;
    const isLocalBridge =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    async function loadInitialState() {
      if (isLocalBridge) {
        try {
          const res = await fetch('/api/state');
          if (res.ok) {
            const payload = (await res.json()) as OfficeStatePayload;
            applyServerState(payload);
            eventSource = new EventSource('/api/events');
            eventSource.onmessage = (ev) => {
              const msg = JSON.parse(ev.data) as {
                type: string;
                state?: OfficeStatePayload;
                event?: { actorId: AgentId; targetId: AgentId; packetLabel: string; message: string };
              };
              if (msg.state) applyServerState(msg.state);
              if (msg.type === 'update' && msg.event && sceneRef.current) {
                const { actorId, targetId, packetLabel, message } = msg.event;
                void runHops([{ actor: actorId, target: targetId, packetLabel, logText: message }]);
              }
            };
            return;
          }
        } catch {
          // Fallback seamlessly to snapshot file below
        }
      }

      try {
        const snapRes = await fetch('./live-state.json');
        if (snapRes.ok) {
          const baseSnap = (await snapRes.json()) as OfficeStatePayload;
          const savedRaw = window.localStorage.getItem(STORAGE_KEY);
          if (savedRaw) {
            const saved = JSON.parse(savedRaw) as OfficeStatePayload;
            applyServerState({ ...baseSnap, ...saved, sourceMode: 'snapshot' });
          } else {
            applyServerState(baseSnap);
          }
        }
      } catch {
        // Keep seeded UI fallback cleanly
      }
    }

    void loadInitialState();

    return () => {
      eventSource?.close();
    };
  }, [applyServerState, runHops]);

  const handleSceneReady = useCallback(
    (scene: OfficeScene) => {
      sceneRef.current = scene;
      scheduleNextScenario();
    },
    [scheduleNextScenario]
  );

  useEffect(() => {
    return () => {
      seqTokenRef.current += 1;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    isPlayingRef.current = next;
    if (!next) {
      seqTokenRef.current += 1;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      sceneRef.current?.cancelWalk();
    } else {
      scheduleNextScenario();
    }
  };

  const handleCameraPreset = (presetId: CameraPresetId) => {
    setActiveCamera(presetId);
    sceneRef.current?.setCameraPreset(presetId);
  };

  const handleSelectRoom = useCallback((id: AgentId) => {
    setSelectedAgentId(id);
    setLeftTab('inspector');
    setLeftOpen(true);
  }, []);

  const triggerTaskExecutionFlow = useCallback(
    (divisionKey: AgentId, title: string, valueLabel: string, isFromApproval: boolean) => {
      const targetInfo = AGENTS[divisionKey] || AGENTS.engineering;
      const shortTag = title.length > 18 ? `${title.slice(0, 16)}..` : title;
      const customHops: WorkflowHop[] = [
        {
          actor: 'ceo',
          target: 'manager',
          packetLabel: `ACC (${priority}): ${shortTag}`,
          logText: isFromApproval
            ? `Boss Fahri menyetujui "${title}" (${valueLabel}) dan menyerahkan ke Aria.`
            : `Boss Fahri mengantar perintah "${title}" ke meja Manager Aria.`,
        },
        {
          actor: 'manager',
          target: divisionKey,
          packetLabel: `Tugas: ${shortTag}`,
          logText: `Manager Aria meneruskan brief ke ${targetInfo.name} (${targetInfo.divisionName}).`,
        },
      ];

      if (divisionKey !== 'qafinance') {
        customHops.push({
          actor: divisionKey,
          target: 'qafinance',
          packetLabel: 'Audit QA Akhir',
          logText: `${targetInfo.name} mengirim hasil ke Bima untuk lolos QC.`,
        });
      }

      customHops.push({
        actor: 'qafinance',
        target: 'ceo',
        packetLabel: 'Selesai & Lapor CEO',
        logText: `Bima mengantar laporan konfirmasi "${title}" kembali ke Ruang Direksi.`,
      });

      setIsPlaying(true);
      isPlayingRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      void runHops(customHops, () => {
        if (isPlayingRef.current) scheduleNextScenario();
      });
    },
    [priority, runHops, scheduleNextScenario]
  );

  const handleConfirmTask = async (task: OfficeTask, decision: 'approved' | 'deferred') => {
    if (sourceMode === 'sqlite') {
      try {
        const res = await fetch(`/api/tasks/${task.id}/confirm`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ decision }),
        });
        if (res.ok) {
          const data = (await res.json()) as { state: OfficeStatePayload };
          applyServerState(data.state);
          if (decision === 'approved') {
            triggerTaskExecutionFlow(task.divisionKey, task.title, task.valueLabel, true);
          }
          return;
        }
      } catch {
        // Fall through to local snapshot state update
      }
    }

    const nextTasks: OfficeTask[] = tasks.map((t) =>
      t.id === task.id
        ? { ...t, status: decision === 'approved' ? 'in_progress' : 'deferred', updatedAt: formatClock() }
        : t
    );

    const nextDemos =
      decision === 'approved' && task.divisionKey === 'engineering' ? demosCount + 1 : demosCount;
    const nextWeekly =
      decision === 'approved'
        ? weeklyData.map((p, i) => (i === weeklyData.length - 1 ? { ...p, value: p.value + 1 } : p))
        : weeklyData;
    const nextDivStats =
      decision === 'approved'
        ? divisionStats.map((d) => (d.key === task.divisionKey ? { ...d, count: d.count + 1 } : d))
        : divisionStats;
    const newEntry: FeedEntry = {
      id: `${Date.now()}`,
      tag: decision === 'approved' ? 'KONFIRMASI CEO' : 'DITUNDA CEO',
      accentHex: decision === 'approved' ? '#059669' : '#64748b',
      time: formatClock(),
      text:
        decision === 'approved'
          ? `CEO mengonfirmasi & mengeksekusi "${task.title}" (${task.valueLabel}).`
          : `CEO menunda "${task.title}" untuk ditinjau nanti.`,
    };
    const nextFeed = [newEntry, ...feed.slice(0, 14)];

    setTasks(nextTasks);
    setDemosCount(nextDemos);
    setWeeklyData(nextWeekly);
    setDivisionStats(nextDivStats);
    setFeed(nextFeed);

    persistSnapshotState({
      submissions: submissionsCount,
      demos: nextDemos,
      bids: bidsCount,
      weeklyData: nextWeekly,
      divisionStats: nextDivStats,
      tasks: nextTasks,
      feed: nextFeed,
    });

    if (decision === 'approved') {
      triggerTaskExecutionFlow(task.divisionKey, task.title, task.valueLabel, true);
    }
  };

  const submitTask = async (
    title: string,
    divisionKey: AgentId,
    taskPriority: 'Tinggi' | 'Normal',
    source: string,
    valueLabel: string
  ) => {
    if (sourceMode === 'sqlite') {
      try {
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, divisionKey, priority: taskPriority, source, valueLabel }),
        });
        if (res.ok) {
          const data = (await res.json()) as { state: OfficeStatePayload };
          applyServerState(data.state);
          triggerTaskExecutionFlow(divisionKey, title, valueLabel, false);
          return;
        }
      } catch {
        // Fallback smoothly below
      }
    }

    const createdTask: OfficeTask = {
      id: Date.now(),
      code: `CEO-${String(Date.now()).slice(-4)}`,
      title,
      source,
      valueLabel,
      divisionKey,
      priority: taskPriority,
      status: 'in_progress',
      createdAt: formatClock(),
      updatedAt: formatClock(),
    };
    const nextTasks = [createdTask, ...tasks];
    const nextDemos = demosCount + 1;
    const nextWeekly = weeklyData.map((p, i) => (i === weeklyData.length - 1 ? { ...p, value: p.value + 1 } : p));
    const nextDivStats = divisionStats.map((d) =>
      d.key === divisionKey ? { ...d, count: d.count + 1 } : d
    );
    const nextFeed = [
      {
        id: `${Date.now()}`,
        tag: 'CEO',
        accentHex: '#b45309',
        time: formatClock(),
        text: `Boss Fahri menugaskan "${title}" ke divisi ${divisionKey.toUpperCase()}.`,
      },
      ...feed.slice(0, 14),
    ];

    setTasks(nextTasks);
    setDemosCount(nextDemos);
    setWeeklyData(nextWeekly);
    setDivisionStats(nextDivStats);
    setFeed(nextFeed);
    persistSnapshotState({
      submissions: submissionsCount,
      demos: nextDemos,
      bids: bidsCount,
      weeklyData: nextWeekly,
      divisionStats: nextDivStats,
      tasks: nextTasks,
      feed: nextFeed,
    });
    triggerTaskExecutionFlow(divisionKey, title, valueLabel, false);
  };

  const handleDispatchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitTask(
      taskTitle.trim() || 'Instruksi Prioritas CEO',
      targetDiv,
      priority,
      'Perintah CEO',
      'Internal Studio'
    );
  };

  const handleSourceApprove = async (source: FastPaySource) => {
    setTaskTitle(`Ajukan ke ${source.name}`);
    setTargetDiv('hunter');
    setPriority('Tinggi');
    await submitTask(`Ajukan ke ${source.name}`, 'hunter', 'Tinggi', source.url, source.payout);
  };

  const selectedAgent = AGENTS[selectedAgentId];
  const pendingTasks = tasks.filter((t) => t.status === 'pending_ceo');

  return (
    <div className="office-shell">
      <OfficeCanvas onSceneReady={handleSceneReady} onSelectAgent={handleSelectRoom} />

      {/* Top Architectural Command Bar */}
      <header className="hud-topbar">
        <div className="brand-wrap">
          <BrandLogo />
          <div>
            <h1 className="brand-title">FAHRI AGENT OFFICE</h1>
            <div className="brand-sub-row">
              <p className="brand-sub">Executive 3D Operations &bull; Moh Fahri Ramadhan</p>
              <span className={`db-badge ${sourceMode === 'sqlite' ? 'is-live' : 'is-snapshot'}`}>
                <Database size={10} />
                <span>{sourceMode === 'sqlite' ? 'SQLite Live' : 'Snapshot DB'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="kpi-strip">
          <div className="kpi-pill">Pengajuan <strong>{submissionsCount}</strong></div>
          <div className="kpi-pill">Karya Live <strong>{demosCount}</strong></div>
          <div className="kpi-pill">Bid Aktif <strong>{bidsCount} (Rp6,7 Jt)</strong></div>
          <div className="kpi-pill">Menunggu ACC <strong>{pendingTasks.length}</strong></div>
        </div>

        <div className="controls-group">
          <div className="camera-pills" role="group" aria-label="Kamera Ruangan">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`hud-btn ${activeCamera === preset.id ? 'is-active' : ''}`}
                onClick={() => handleCameraPreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`hud-btn ${isPlaying ? '' : 'hud-btn-paused'}`}
            onClick={handleTogglePlay}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Jeda' : 'Jalan'}</span>
          </button>

          <span className="hud-btn hud-btn-primary">
            <span>Fahri Agent Office</span>
          </span>
        </div>
      </header>

      {/* Bottom-Left Inspector & Performance Charts */}
      <aside className="hud-bottom-left" aria-label="Inspektur Divisi dan Grafik">
        <div className="drawer-header">
          <div className="tab-row">
            <button
              type="button"
              className={`tab-btn ${leftTab === 'inspector' ? 'is-active' : ''}`}
              onClick={() => {
                setLeftTab('inspector');
                setLeftOpen(true);
              }}
            >
              <UserCheck size={14} />
              <span>Inspektur Divisi</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${leftTab === 'charts' ? 'is-active' : ''}`}
              onClick={() => {
                setLeftTab('charts');
                setLeftOpen(true);
              }}
            >
              <BarChart3 size={14} />
              <span>Grafik Kinerja</span>
            </button>
          </div>
          <button
            type="button"
            className="icon-toggle"
            aria-label={leftOpen ? 'Tutup panel kiri' : 'Buka panel kiri'}
            onClick={() => setLeftOpen((o) => !o)}
          >
            {leftOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>

        {leftOpen && (
          <div className="drawer-body">
            {leftTab === 'inspector' ? (
              <div>
                <div className="inspector-head">
                  <div className="inspector-who">
                    <div className="inspector-code" style={{ background: selectedAgent.accentHex }}>
                      {selectedAgent.code}
                    </div>
                    <div>
                      <h3>{selectedAgent.name}</h3>
                      <p>
                        {selectedAgent.title} &bull; {selectedAgent.divisionName}
                      </p>
                    </div>
                  </div>
                  {selectedAgent.id !== 'ceo' && selectedAgent.id !== 'manager' && (
                    <button
                      type="button"
                      className="hud-btn hud-btn-primary"
                      onClick={() => {
                        setTargetDiv(selectedAgent.id);
                        setRightOpen(true);
                      }}
                    >
                      Pilih Tujuan
                    </button>
                  )}
                </div>
                <div className="info-list">
                  <div className="info-row">
                    <span>Tugas Utama</span>
                    {selectedAgent.roleSummary}
                  </div>
                  <div className="info-row">
                    <span>Alur Koordinasi</span>
                    {selectedAgent.handoffFlow}
                  </div>
                  <div className="info-row">
                    <span>Output Terverifikasi</span>
                    {selectedAgent.verifiedOutput}
                  </div>
                </div>
              </div>
            ) : (
              <AnalyticsCharts weeklyData={weeklyData} divisionStats={divisionStats} />
            )}
          </div>
        )}
      </aside>

      {/* Top-Right CEO Confirmation Queue, Task Dispatch & Activity Feed */}
      <aside className="hud-top-right" aria-label="Konfirmasi CEO dan Aktivitas">
        <div className="drawer-header">
          <strong style={{ fontSize: '0.8rem' }}>Meja Kerja &amp; Konfirmasi CEO</strong>
          <button
            type="button"
            className="icon-toggle"
            aria-label={rightOpen ? 'Tutup panel kanan' : 'Buka panel kanan'}
            onClick={() => setRightOpen((o) => !o)}
          >
            {rightOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>

        {rightOpen && (
          <div className="drawer-body">
            {/* Real CEO Confirmation Queue */}
            <div className="confirm-section">
              <div className="feed-title">
                <span>Menunggu Konfirmasi CEO</span>
                <span>{pendingTasks.length} tugas</span>
              </div>
              {pendingTasks.length === 0 ? (
                <div className="confirm-empty">
                  <CheckCircle2 size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  Semua antrean proyek sudah dikonfirmasi.
                </div>
              ) : (
                <div className="confirm-list">
                  {pendingTasks.map((task) => (
                    <div key={task.id} className="confirm-card">
                      <div className="confirm-meta">
                        <span>{task.code} &bull; {task.source}</span>
                        <span>{task.valueLabel}</span>
                      </div>
                      <p className="confirm-title">{task.title}</p>
                      <div className="confirm-actions">
                        <button
                          type="button"
                          className="btn-approve"
                          onClick={() => void handleConfirmTask(task, 'approved')}
                        >
                          ACC &amp; Jalankan
                        </button>
                        <button
                          type="button"
                          className="btn-defer"
                          onClick={() => void handleConfirmTask(task, 'deferred')}
                        >
                          Tunda
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="gmail-section">
              <div className="feed-title">
                <span><Mail size={12} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />Notifikasi Gmail</span>
                <span>{gmailThreads.length} balasan</span>
              </div>
              <div className="gmail-link-row">
                <input
                  className="gmail-url-input"
                  type="url"
                  placeholder="Tempel Web App URL Apps Script Gmail"
                  value={gmailInput}
                  onChange={(e) => setGmailInput(e.target.value)}
                />
                <button type="button" className="preset-btn" onClick={saveGmailUrl}>Simpan</button>
              </div>
              <div className="gmail-actions">
                <button type="button" className="preset-btn" onClick={() => void installGmailBridge()}>
                  Pasang &amp; Salin Script
                </button>
                <button type="button" className="preset-btn" onClick={() => void syncGmail(gmailUrl)} disabled={!gmailUrl || gmailStatus === 'loading'}>
                  <RefreshCw size={11} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                  Cek Sekarang
                </button>
                <a className="preset-btn" href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noopener noreferrer">
                  Buka Gmail (ACC manual)
                </a>
              </div>
              <p className="gmail-status">
                {gmailStatus === 'ok' && `Sinkron ${gmailSyncedAt} • otomatis tiap 1 menit`}
                {gmailStatus === 'loading' && 'Mengambil balasan Gmail...'}
                {gmailStatus === 'error' && 'Gagal sinkron. Periksa URL Apps Script/akses "Anyone".'}
                {gmailStatus === 'idle' && 'Belum ada jembatan Gmail. Pasang Apps Script, lalu tempel URL-nya di atas.'}
                {gmailCopied && ' • Kode Apps Script sudah tersalin ke clipboard.'}
              </p>
              {gmailThreads.length > 0 && (
                <ul className="gmail-list">
                  {gmailThreads.map((thread) => (
                    <li key={thread.id} className="gmail-item">
                      <a
                        href={`https://mail.google.com/mail/u/0/#search/${encodeURIComponent(thread.subject)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <strong>{thread.subject}</strong>
                      </a>
                      <span>{thread.from} • {thread.date}</span>
                      <span className="gmail-snippet">{thread.snippet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="source-section">
              <div className="feed-title">
                <span>Sumber Remote Cepat Bayar</span>
                <span>{FAST_PAY_SOURCES.length} terverifikasi</span>
              </div>
              <div className="source-list">
                {FAST_PAY_SOURCES.map((source) => (
                  <div key={source.id} className="source-card">
                    <strong>{source.name}</strong>
                    <span className="source-category">{source.category}</span>
                    <span>{source.payout}</span>
                    <span>{source.payment}</span>
                    <span className="source-note">{source.note}</span>
                    <div className="source-actions">
                      <a className="preset-btn" href={source.url} target="_blank" rel="noopener noreferrer">
                        Buka &amp; Ajukan
                      </a>
                      <button
                        type="button"
                        className="preset-btn"
                        onClick={() => void handleSourceApprove(source)}
                      >
                        ACC &amp; Catat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form className="ceo-form" onSubmit={(e) => void handleDispatchSubmit(e)}>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="target-div">Divisi Tujuan</label>
                  <select
                    id="target-div"
                    value={targetDiv}
                    onChange={(e) => setTargetDiv(e.target.value as AgentId)}
                  >
                    <option value="engineering">Engineering Lab (Dimas)</option>
                    <option value="editorial">Editorial &amp; Docs (Nadia)</option>
                    <option value="hunter">Job Hunter AI (Raka)</option>
                    <option value="qafinance">QA &amp; Finance (Bima)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="task-prio">Prioritas</label>
                  <select
                    id="task-prio"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'Tinggi' | 'Normal')}
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="task-title">Instruksi Baru CEO</label>
                <input
                  id="task-title"
                  type="text"
                  maxLength={65}
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />
              </div>

              <button type="submit" className="hud-btn hud-btn-primary" style={{ justifyContent: 'center', padding: '8px' }}>
                <Send size={13} />
                <span>Kirim Perintah CEO</span>
              </button>
            </form>

            <div className="feed-section">
              <div className="feed-title">
                <span>Aktivitas Kantor Live</span>
                <span>{feed.length} terbaru</span>
              </div>
              <ul className="feed-list">
                {feed.map((entry) => (
                  <li
                    key={entry.id}
                    className="feed-item"
                    style={{ '--item-accent': entry.accentHex } as CSSProperties}
                  >
                    <div className="feed-meta">
                      <span className="feed-tag">{entry.tag}</span>
                      <span>{entry.time}</span>
                    </div>
                    <p className="feed-text">{entry.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </aside>

      <div className="orbit-hint">
        Seret untuk putar kamera 3D &bull; Scroll untuk zoom &bull; Klik ruangan atau staf untuk detail
      </div>
    </div>
  );
}
