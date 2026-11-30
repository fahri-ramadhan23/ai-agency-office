import { exportPublicSnapshot, recordAgentEvent } from './db.mjs';

const args = process.argv.slice(2);

async function tryNotifyRunningServer(payload) {
  try {
    const res = await fetch('http://127.0.0.1:4177/api/agent-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function main() {
  if (args.includes('--export-only')) {
    const snap = exportPublicSnapshot();
    console.log(
      `Snapshot exported: ${snap.tasks.length} tasks, ${snap.feed.length} feed entries -> public/live-state.json`
    );
    return;
  }

  const [
    actorId = 'hunter',
    targetId = 'manager',
    packetLabel = 'Update Tugas',
    message = 'Aktivitas baru dicatat.',
    divisionKey,
  ] = args;

  const payload = { actorId, targetId, packetLabel, message, divisionKey };
  // Prefer live server so SQLite insert + SSE broadcast + snapshot happen once
  const remote = await tryNotifyRunningServer(payload);
  const result = remote || recordAgentEvent(payload);
  console.log(
    `Logged event #${result.event.id} (${remote ? 'live-server' : 'direct-sqlite'}): [${actorId} -> ${targetId}] ${packetLabel}`
  );
}

main();
