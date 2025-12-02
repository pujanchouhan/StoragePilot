import { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ControlPanel } from '@/components/ControlPanel';
import { DiskVisualization } from '@/components/DiskVisualization';
import { MetricsCard } from '@/components/MetricsCard';
import { ComparisonChart } from '@/components/ComparisonChart';
import { RequestTable } from '@/components/RequestTable';
import {
  AlgorithmName,
  WorkloadType,
  ScheduleResult,
  DiskRequest,
  DiskConfig,
  algorithms,
  workloadGenerators,
} from '@/lib/diskScheduler';
import { HardDrive, Activity, Brain } from 'lucide-react';

const Index = () => {
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<AlgorithmName[]>(['FCFS', 'SSTF', 'AI']);
  const [workloadType, setWorkloadType] = useState<WorkloadType>('uniform');
  const [requestCount, setRequestCount] = useState(20);
  const [cylinders, setCylinders] = useState(200);
  const [headPosition, setHeadPosition] = useState(50);
  const [requests, setRequests] = useState<DiskRequest[]>([]);
  const [results, setResults] = useState<Record<AlgorithmName, ScheduleResult>>({} as any);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const handleToggleAlgorithm = useCallback((algo: AlgorithmName) => {
    setSelectedAlgorithms(prev =>
      prev.includes(algo)
        ? prev.filter(a => a !== algo)
        : [...prev, algo]
    );
  }, []);

  const config: DiskConfig = useMemo(() => ({
    totalCylinders: cylinders,
    seekTimePerCylinder: 1,
    initialHeadPosition: headPosition,
    direction: 'up',
  }), [cylinders, headPosition]);

  const handleRun = useCallback(() => {
    setIsRunning(true);
    
    // Generate requests
    const newRequests = workloadGenerators[workloadType](requestCount, cylinders);
    setRequests(newRequests);

    // Run all selected algorithms
    const newResults: Record<AlgorithmName, ScheduleResult> = {} as any;
    selectedAlgorithms.forEach(algo => {
      newResults[algo] = algorithms[algo](newRequests, config);
    });
    
    setResults(newResults);
    setHasRun(true);
    
    setTimeout(() => setIsRunning(false), 3500);
  }, [workloadType, requestCount, cylinders, selectedAlgorithms, config]);

  const handleReset = useCallback(() => {
    setRequests([]);
    setResults({} as any);
    setHasRun(false);
    setIsRunning(false);
  }, []);

  const bestMetrics = useMemo(() => {
    if (selectedAlgorithms.length === 0 || !hasRun) {
      return { totalSeekDistance: 0, avgSeekTime: 0, maxLatency: 0, throughput: 0 };
    }

    return {
      totalSeekDistance: Math.min(...selectedAlgorithms.map(a => results[a]?.totalSeekDistance || Infinity)),
      avgSeekTime: Math.min(...selectedAlgorithms.map(a => results[a]?.avgSeekTime || Infinity)),
      maxLatency: Math.min(...selectedAlgorithms.map(a => results[a]?.maxLatency || Infinity)),
      throughput: Math.max(...selectedAlgorithms.map(a => results[a]?.throughput || 0)),
    };
  }, [results, selectedAlgorithms, hasRun]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 shadow-glow">
                <HardDrive className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  <span className="text-gradient">DiskSched</span>
                  <span className="text-foreground">.AI</span>
                </h1>
                <p className="text-xs text-muted-foreground">
                  AI-Powered Disk Scheduling Simulator
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Activity className="w-4 h-4 text-accent" />
                <span>6 Algorithms</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Brain className="w-4 h-4 text-primary" />
                <span>ML Heuristics</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar - Controls */}
          <aside className="col-span-12 lg:col-span-3">
            <ControlPanel
              selectedAlgorithms={selectedAlgorithms}
              onToggleAlgorithm={handleToggleAlgorithm}
              workloadType={workloadType}
              onWorkloadChange={setWorkloadType}
              requestCount={requestCount}
              onRequestCountChange={setRequestCount}
              cylinders={cylinders}
              onCylindersChange={setCylinders}
              headPosition={headPosition}
              onHeadPositionChange={setHeadPosition}
              onRun={handleRun}
              onReset={handleReset}
              isRunning={isRunning}
            />
          </aside>

          {/* Main Content Area */}
          <div className="col-span-12 lg:col-span-9 space-y-6">
            {/* Visualization */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card variant="glow" className="overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    Head Movement Trajectory
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-[450px]">
                    {hasRun ? (
                      <DiskVisualization
                        results={results}
                        selectedAlgorithms={selectedAlgorithms}
                        totalCylinders={cylinders}
                        isAnimating={isRunning}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <div className="text-center space-y-3">
                          <HardDrive className="w-16 h-16 mx-auto opacity-20" />
                          <p>Configure parameters and run simulation</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Metrics Cards */}
            {hasRun && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                {selectedAlgorithms.map((algo, index) => 
                  results[algo] ? (
                    <MetricsCard
                      key={algo}
                      algorithm={algo}
                      result={results[algo]}
                      index={index}
                      bestMetrics={bestMetrics}
                    />
                  ) : null
                )}
              </div>
            )}

            {/* Charts */}
            {hasRun && (
              <ComparisonChart
                results={results}
                selectedAlgorithms={selectedAlgorithms}
              />
            )}

            {/* Request Table */}
            {hasRun && requests.length > 0 && (
              <RequestTable requests={requests} />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6">
        <div className="container mx-auto px-4">
          <p className="text-center text-xs text-muted-foreground">
            Disk Scheduling Simulator • Classical Algorithms + AI Heuristics • Built for Research & Education
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
