import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { ScheduleResult, AlgorithmName, algorithmColors } from '@/lib/diskScheduler';
import { TrendingDown, TrendingUp, Clock, Zap, Activity, Target } from 'lucide-react';

interface MetricsCardProps {
  algorithm: AlgorithmName;
  result: ScheduleResult;
  index: number;
  bestMetrics: {
    totalSeekDistance: number;
    avgSeekTime: number;
    maxLatency: number;
    throughput: number;
  };
}

export function MetricsCard({ algorithm, result, index, bestMetrics }: MetricsCardProps) {
  const isBestSeek = result.totalSeekDistance === bestMetrics.totalSeekDistance;
  const isBestAvg = result.avgSeekTime === bestMetrics.avgSeekTime;
  const isBestLatency = result.maxLatency === bestMetrics.maxLatency;
  const isBestThroughput = result.throughput === bestMetrics.throughput;

  const color = algorithmColors[algorithm];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card 
        variant="metric"
        className="overflow-hidden"
        style={{ borderLeftColor: color, borderLeftWidth: '3px' }}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 
              className="font-mono font-semibold text-lg"
              style={{ color }}
            >
              {algorithm}
            </h3>
            {algorithm === 'AI' && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-accent/20 text-accent">
                ML-Based
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MetricItem
              icon={<Activity className="w-4 h-4" />}
              label="Total Seek"
              value={result.totalSeekDistance.toFixed(0)}
              unit="cylinders"
              isBest={isBestSeek}
            />
            <MetricItem
              icon={<Target className="w-4 h-4" />}
              label="Avg Seek"
              value={result.avgSeekTime.toFixed(2)}
              unit="per req"
              isBest={isBestAvg}
            />
            <MetricItem
              icon={<Clock className="w-4 h-4" />}
              label="Max Latency"
              value={result.maxLatency.toFixed(0)}
              unit="time units"
              isBest={isBestLatency}
            />
            <MetricItem
              icon={<Zap className="w-4 h-4" />}
              label="Throughput"
              value={result.throughput.toFixed(2)}
              unit="req/1000t"
              isBest={isBestThroughput}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface MetricItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  isBest: boolean;
}

function MetricItem({ icon, label, value, unit, isBest }: MetricItemProps) {
  return (
    <div className={`p-2 rounded-lg ${isBest ? 'bg-accent/10 border border-accent/30' : 'bg-muted/30'}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <span className={isBest ? 'text-accent' : 'text-muted-foreground'}>
          {icon}
        </span>
        <span className="text-xs text-muted-foreground">{label}</span>
        {isBest && (
          <TrendingUp className="w-3 h-3 text-accent ml-auto" />
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`font-mono font-semibold ${isBest ? 'text-accent' : 'text-foreground'}`}>
          {value}
        </span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}
