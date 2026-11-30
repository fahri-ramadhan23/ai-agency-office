import { useEffect, useRef } from 'react';
import { AgentId } from '../data/officeData';
import { OfficeScene } from '../scene/OfficeScene';

interface OfficeCanvasProps {
  onSceneReady: (scene: OfficeScene) => void;
  onSelectAgent: (id: AgentId) => void;
}

export function OfficeCanvas({ onSceneReady, onSelectAgent }: OfficeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectAgent);
  const onReadyRef = useRef(onSceneReady);
  onSelectRef.current = onSelectAgent;
  onReadyRef.current = onSceneReady;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new OfficeScene(el, (id) => onSelectRef.current(id));
    onReadyRef.current(scene);

    return () => {
      scene.dispose();
    };
  }, []);

  return <div ref={containerRef} className="canvas-stage" aria-label="Ruang Kantor 3D Interaktif" />;
}
