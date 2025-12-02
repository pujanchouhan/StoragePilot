import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { AlgorithmName, WorkloadType, algorithmColors } from '@/lib/diskScheduler';
import { Play, RotateCcw, Settings, Layers, Cpu } from 'lucide-react';

interface ControlPanelProps {
  selectedAlgorithms: AlgorithmName[];
  onToggleAlgorithm: (algo: AlgorithmName) => void;
  workloadType: WorkloadType;
  onWorkloadChange: (type: WorkloadType) => void;
  requestCount: number;
  onRequestCountChange: (count: number) => void;
  cylinders: number;
  onCylindersChange: (count: number) => void;
  headPosition: number;
  onHeadPositionChange: (pos: number) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
}

const algorithms: AlgorithmName[] = ['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK', 'AI'];
const workloads: { type: WorkloadType; label: string; description: string }[] = [
  { type: 'uniform', label: 'Uniform', description: 'Random distribution' },
  { type: 'poisson', label: 'Poisson', description: 'Realistic arrival' },
  { type: 'bursty', label: 'Bursty', description: 'High variance' },
  { type: 'hotspot', label: 'Hotspot', description: 'Locality bias' },
];

export function ControlPanel({
  selectedAlgorithms,
  onToggleAlgorithm,
  workloadType,
  onWorkloadChange,
  requestCount,
  onRequestCountChange,
  cylinders,
  onCylindersChange,
  headPosition,
  onHeadPositionChange,
  onRun,
  onReset,
  isRunning,
}: ControlPanelProps) {
  return (
    <div className="space-y-4">
      {/* Algorithm Selection */}
      <Card variant="gradient">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="w-4 h-4 text-primary" />
            Algorithms
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {algorithms.map(algo => (
              <Button
                key={algo}
                variant={selectedAlgorithms.includes(algo) ? 'active' : 'algo'}
                size="sm"
                onClick={() => onToggleAlgorithm(algo)}
                className="justify-start font-mono text-xs"
                style={{
                  borderColor: selectedAlgorithms.includes(algo) 
                    ? algorithmColors[algo] 
                    : undefined,
                  color: selectedAlgorithms.includes(algo) 
                    ? algorithmColors[algo] 
                    : undefined,
                }}
              >
                <div 
                  className="w-2 h-2 rounded-full mr-2"
                  style={{ backgroundColor: algorithmColors[algo] }}
                />
                {algo}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workload Selection */}
      <Card variant="gradient">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="w-4 h-4 text-primary" />
            Workload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {workloads.map(({ type, label, description }) => (
              <Button
                key={type}
                variant={workloadType === type ? 'active' : 'algo'}
                size="sm"
                onClick={() => onWorkloadChange(type)}
                className="flex-col items-start h-auto py-2 px-3"
              >
                <span className="font-medium text-xs">{label}</span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  {description}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Parameters */}
      <Card variant="gradient">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="w-4 h-4 text-primary" />
            Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Requests</Label>
              <span className="text-xs font-mono text-primary">{requestCount}</span>
            </div>
            <Slider
              value={[requestCount]}
              onValueChange={([v]) => onRequestCountChange(v)}
              min={5}
              max={50}
              step={1}
              className="cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Cylinders</Label>
              <span className="text-xs font-mono text-primary">{cylinders}</span>
            </div>
            <Slider
              value={[cylinders]}
              onValueChange={([v]) => onCylindersChange(v)}
              min={50}
              max={500}
              step={10}
              className="cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Head Position</Label>
              <span className="text-xs font-mono text-primary">{headPosition}</span>
            </div>
            <Slider
              value={[headPosition]}
              onValueChange={([v]) => onHeadPositionChange(v)}
              min={0}
              max={cylinders - 1}
              step={1}
              className="cursor-pointer"
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="glow"
          className="flex-1"
          onClick={onRun}
          disabled={isRunning || selectedAlgorithms.length === 0}
        >
          <Play className="w-4 h-4" />
          Run Simulation
        </Button>
        <Button variant="outline" size="icon" onClick={onReset}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
