import { type CSSProperties, type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  AGENTS,
  AgentId,
  CAMERA_PRESETS,
  CameraPresetId,
  DivisionStat,
  FeedEntry,
  INITIAL_DIVISION_STATS,
  INITIAL_FEED,
  INITIAL_WEEKLY_DATA,
  SIMULATION_SCENARIOS,
  WeeklyPoint,
  WorkflowHop,
} from './data/officeData';
import { OfficeCanvas } from './components/OfficeCanvas';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { OfficeScene } from './scene/OfficeScene';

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

  const [demosCount, setDemosCount] = useState(13);
  const [weeklyData, setWeeklyData] = useState<WeeklyPoint[]>(INITIAL_WEEKLY_DATA);
  const [divisionStats, setDivisionStats] = useState<DivisionStat[]>(INITIAL_DIVISION_STATS);
  const [feed, setFeed] = useState<FeedEntry[]>(INITIAL_FEED);

  const [targetDiv, setTargetDiv] = useState<AgentId>('engineering');
  const [priority, setPriority] = useState<'Tinggi' | 'Normal'>('Tinggi');
  const [taskTitle, setTaskTitle] = useState('Rilis Aplikasi Web & Audit QA');

  const pushFeed = useCallback((tag: string, accentHex: string, text: string) => {
    setFeed((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        tag,
        accentHex,
        time: formatClock(),
        text,
      },
      ...prev.slice(0, 11),
    ]);
  }, []);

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
    }, 1100);
  }, [runHops]);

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

  const handleDispatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = taskTitle.trim() || 'Instruksi Prioritas CEO';
    const targetInfo = AGENTS[targetDiv];
    const shortTag = cleanTitle.length > 18 ? `${cleanTitle.slice(0, 16)}..` : cleanTitle;

    const customHops: WorkflowHop[] = [
      {
        actor: 'ceo',
        target: 'manager',
        packetLabel: `CEO (${priority}): ${shortTag}`,
        logText: `Boss Fahri mengantar perintah "${cleanTitle}" ke meja Manager Aria.`,
      },
      {
        actor: 'manager',
        target: targetDiv,
        packetLabel: `Kerjakan: ${shortTag}`,
        logText: `Manager Aria menugaskan ${targetInfo.name} (${targetInfo.divisionName}).`,
      },
    ];

    if (targetDiv !== 'qafinance') {
      customHops.push({
        actor: targetDiv,
        target: 'qafinance',
        packetLabel: 'Audit QA Akhir',
        logText: `${targetInfo.name} menyerahkan hasil ke Bima untuk lolos uji QA.`,
      });
    }

    customHops.push({
      actor: 'qafinance',
      target: 'ceo',
      packetLabel: 'Selesai & Siap Rilis',
      logText: `Bima mengantar laporan "${cleanTitle}" kembali ke Ruang Direksi CEO.`,
    });

    setIsPlaying(true);
    isPlayingRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    void runHops(customHops, () => {
      setDemosCount((c) => c + 1);
      setWeeklyData((prev) =>
        prev.map((p, i) => (i === prev.length - 1 ? { ...p, value: p.value + 1 } : p))
      );
      setDivisionStats((prev) =>
        prev.map((d) => (d.key === targetDiv ? { ...d, count: d.count + 1 } : d))
      );
      pushFeed('SELESAI', '#059669', `"${cleanTitle}" rampung di ${targetInfo.divisionName} dan tercatat.`);
      if (isPlayingRef.current) {
        scheduleNextScenario();
      }
    });
  };

  const selectedAgent = AGENTS[selectedAgentId];

  return (
    <div className="office-shell">
      <OfficeCanvas onSceneReady={handleSceneReady} onSelectAgent={handleSelectRoom} />

      {/* Top Architectural Command Bar */}
      <header className="hud-topbar">
        <div className="brand-wrap">
          <img className="brand-avatar" src="./profile.jpg" alt="Moh Fahri Ramadhan" />
          <div>
            <h1 className="brand-title">Fahri Studio &bull; Kantor Virtual 3D</h1>
            <p className="brand-sub">Boss: Moh Fahri Ramadhan &bull; 6 Divisi Aktif</p>
          </div>
        </div>

        <div className="kpi-strip">
          <div className="kpi-pill">Pengajuan <strong>61</strong></div>
          <div className="kpi-pill">Karya Live <strong>{demosCount}</strong></div>
          <div className="kpi-pill">Bid Aktif <strong>4 (Rp6,7 Jt)</strong></div>
          <div className="kpi-pill">Efisiensi <strong>98%</strong></div>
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

          <a
            className="hud-btn hud-btn-primary"
            href="https://fahri-ramadhan23.github.io/porto-baru/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Portofolio</span>
            <ExternalLink size={13} />
          </a>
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

      {/* Top-Right CEO Task Dispatcher & Activity Feed */}
      <aside className="hud-top-right" aria-label="Perintah CEO dan Log Aktivitas">
        <div className="drawer-header">
          <strong style={{ fontSize: '0.8rem' }}>Perintah CEO &amp; Aktivitas</strong>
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
            <form className="ceo-form" onSubmit={handleDispatchSubmit}>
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
                <label htmlFor="task-title">Instruksi Proyek</label>
                <input
                  id="task-title"
                  type="text"
                  maxLength={65}
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />
              </div>

              <div className="chip-row">
                <button
                  type="button"
                  className="preset-btn"
                  onClick={() => {
                    setTargetDiv('engineering');
                    setTaskTitle('Deploy Web Demo + GitHub');
                  }}
                >
                  Web + GitHub
                </button>
                <button
                  type="button"
                  className="preset-btn"
                  onClick={() => {
                    setTargetDiv('hunter');
                    setTaskTitle('Scan Proyek & Bid Baru');
                  }}
                >
                  Cari Proyek
                </button>
                <button
                  type="button"
                  className="preset-btn"
                  onClick={() => {
                    setTargetDiv('qafinance');
                    setTaskTitle('Audit QC XLSX & Invoice');
                  }}
                >
                  QC &amp; Cair
                </button>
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
