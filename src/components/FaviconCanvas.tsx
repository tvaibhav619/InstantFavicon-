import { useEffect, useRef } from 'react';
import { FaviconConfig } from '../types/favicon';
import { renderFaviconToCanvas } from '../utils/canvasRenderer';

interface FaviconCanvasProps {
  config: FaviconConfig;
  size: number;
  displaySize?: number;
  simulateDarkMode?: boolean;
  className?: string;
  label?: string;
  testId?: string;
}

export function FaviconCanvas({
  config,
  size,
  displaySize,
  simulateDarkMode = false,
  className = '',
  label,
  testId,
}: FaviconCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    void renderFaviconToCanvas(canvas, config, { size, simulateDarkMode }).catch(() => {
      if (!cancelled && canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, size, size);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [config, size, simulateDarkMode]);

  const cssSize = displaySize ?? size;

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: `${cssSize}px`, height: `${cssSize}px` }}
      className={className}
      aria-label={label ?? `Favicon preview at ${size} by ${size} pixels`}
      data-testid={testId}
    />
  );
}
