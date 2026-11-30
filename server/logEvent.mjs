import { exportPublicSnapshot, recordAgentEvent } from './db.mjs';

const args = process.argv.slice(2);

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

  // Prefer live server so connected browser tabs receive SSE immediately without duplicate DB rows.
  try {
    const res = await fetch('http://127.0.0.1:4177/api/agent-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      console.log(`Broadcasted live event #${data.event.id}: [${actorId} -> ${targetId}] ${packetLabel}`);
      return;
    }
  } catch {
    // Server offline: persist directly to SQLite and export static snapshot.
  }

  const result = recordAgentEvent(payload);
  console.log(`Logged offline event #${result.event.id}: [${actorId} -> ${targetId}] ${packetLabel}`);
}

main();
