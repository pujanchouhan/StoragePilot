import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScheduleResult, AlgorithmName, algorithmColors } from '@/lib/diskScheduler';

interface DiskVisualizationProps {
  results: Record<AlgorithmName, ScheduleResult>;
  selectedAlgorithms: AlgorithmName[];
  totalCylinders: number;
  isAnimating: boolean;
}

export function DiskVisualization({
  results,
  selectedAlgorithms,
  totalCylinders,
  isAnimating,
}: DiskVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (isAnimating) {
      setAnimationProgress(0);
      const startTime = Date.now();
      const duration = 3000; // 3 seconds

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setAnimationProgress(progress);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAnimating, results]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 40, right: 40, bottom: 60, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.fillStyle = 'hsl(222, 47%, 6%)';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'hsl(222, 30%, 15%)';
    ctx.lineWidth = 1;

    // Vertical grid lines (time steps)
    const maxSteps = Math.max(
      ...selectedAlgorithms.map(algo => results[algo]?.headPositions?.length || 0)
    );
    
    if (maxSteps > 1) {
      for (let i = 0; i <= 10; i++) {
        const x = padding.left + (i / 10) * chartWidth;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, height - padding.bottom);
        ctx.stroke();
      }
    }

    // Horizontal grid lines (cylinders)
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i / 5) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }

    // Draw axes labels
    ctx.fillStyle = 'hsl(215, 20%, 55%)';
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';

    // X-axis label
    ctx.fillText('Time Step', width / 2, height - 15);

    // Y-axis label
    ctx.save();
    ctx.translate(20, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Cylinder', 0, 0);
    ctx.restore();

    // Y-axis tick labels
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i / 5) * chartHeight;
      const cylinder = Math.round(totalCylinders * (1 - i / 5));
      ctx.fillText(cylinder.toString(), padding.left - 10, y + 4);
    }

    // X-axis tick labels
    ctx.textAlign = 'center';
    if (maxSteps > 1) {
      for (let i = 0; i <= 10; i++) {
        const x = padding.left + (i / 10) * chartWidth;
        const step = Math.round((i / 10) * (maxSteps - 1));
        ctx.fillText(step.toString(), x, height - padding.bottom + 20);
      }
    }

    // Draw algorithm paths
    selectedAlgorithms.forEach((algo, algoIndex) => {
      const result = results[algo];
      if (!result || !result.headPositions || result.headPositions.length < 2) return;

      const positions = result.headPositions;
      const color = algorithmColors[algo];
      const visibleSteps = Math.floor(animationProgress * (positions.length - 1)) + 1;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draw path
      ctx.beginPath();
      for (let i = 0; i < visibleSteps && i < positions.length; i++) {
        const x = padding.left + (i / (positions.length - 1)) * chartWidth;
        const y = padding.top + (1 - positions[i] / totalCylinders) * chartHeight;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Draw points
      ctx.fillStyle = color;
      for (let i = 0; i < visibleSteps && i < positions.length; i++) {
        const x = padding.left + (i / (positions.length - 1)) * chartWidth;
        const y = padding.top + (1 - positions[i] / totalCylinders) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, i === visibleSteps - 1 ? 6 : 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glow effect for current position
      if (visibleSteps > 0 && visibleSteps <= positions.length) {
        const lastIdx = visibleSteps - 1;
        const x = padding.left + (lastIdx / (positions.length - 1)) * chartWidth;
        const y = padding.top + (1 - positions[lastIdx] / totalCylinders) * chartHeight;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 15);
        gradient.addColorStop(0, color.replace(')', ', 0.6)').replace('hsl', 'hsla'));
        gradient.addColorStop(1, color.replace(')', ', 0)').replace('hsl', 'hsla'));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [results, selectedAlgorithms, totalCylinders, animationProgress]);

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ minHeight: '400px' }}
      />
      
      {/* Legend */}
      <div className="absolute top-4 right-4 flex flex-wrap gap-3">
        {selectedAlgorithms.map(algo => (
          <motion.div
            key={algo}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/80 backdrop-blur-sm border border-border"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: algorithmColors[algo] }}
            />
            <span className="text-xs font-medium text-foreground">{algo}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
