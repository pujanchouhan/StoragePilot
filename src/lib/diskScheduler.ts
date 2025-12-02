export interface DiskRequest {
  id: number;
  cylinder: number;
  arrivalTime: number;
  priority?: number;
}

export interface ScheduleResult {
  sequence: number[];
  totalSeekDistance: number;
  avgSeekTime: number;
  maxLatency: number;
  throughput: number;
  headPositions: number[];
  waitTimes: number[];
}

export interface DiskConfig {
  totalCylinders: number;
  seekTimePerCylinder: number;
  initialHeadPosition: number;
  direction: 'up' | 'down';
}

const defaultConfig: DiskConfig = {
  totalCylinders: 200,
  seekTimePerCylinder: 1,
  initialHeadPosition: 50,
  direction: 'up',
};

// FCFS - First Come First Serve
export function fcfs(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const sequence = requests.map(r => r.cylinder);
  return calculateMetrics(sequence, config);
}

// SSTF - Shortest Seek Time First
export function sstf(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const pending = [...requests];
  const sequence: number[] = [];
  let currentPos = config.initialHeadPosition;

  while (pending.length > 0) {
    let minDistance = Infinity;
    let minIndex = 0;

    for (let i = 0; i < pending.length; i++) {
      const distance = Math.abs(pending[i].cylinder - currentPos);
      if (distance < minDistance) {
        minDistance = distance;
        minIndex = i;
      }
    }

    sequence.push(pending[minIndex].cylinder);
    currentPos = pending[minIndex].cylinder;
    pending.splice(minIndex, 1);
  }

  return calculateMetrics(sequence, config);
}

// SCAN - Elevator Algorithm
export function scan(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const cylinders = requests.map(r => r.cylinder);
  const sequence: number[] = [];
  let direction = config.direction;
  const currentPos = config.initialHeadPosition;

  const left = cylinders.filter(c => c < currentPos).sort((a, b) => b - a);
  const right = cylinders.filter(c => c >= currentPos).sort((a, b) => a - b);

  if (direction === 'up') {
    sequence.push(...right);
    if (right.length > 0 || left.length > 0) {
      if (right[right.length - 1] !== config.totalCylinders - 1) {
        sequence.push(config.totalCylinders - 1);
      }
    }
    sequence.push(...left);
  } else {
    sequence.push(...left);
    if (left.length > 0 || right.length > 0) {
      if (left[left.length - 1] !== 0) {
        sequence.push(0);
      }
    }
    sequence.push(...right);
  }

  return calculateMetrics(sequence.filter(c => cylinders.includes(c) || c === 0 || c === config.totalCylinders - 1), config);
}

// C-SCAN - Circular SCAN
export function cscan(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const cylinders = requests.map(r => r.cylinder);
  const sequence: number[] = [];
  const currentPos = config.initialHeadPosition;

  const left = cylinders.filter(c => c < currentPos).sort((a, b) => a - b);
  const right = cylinders.filter(c => c >= currentPos).sort((a, b) => a - b);

  sequence.push(...right);
  if (right.length > 0 && right[right.length - 1] !== config.totalCylinders - 1) {
    sequence.push(config.totalCylinders - 1);
  }
  if (left.length > 0 && left[0] !== 0) {
    sequence.push(0);
  }
  sequence.push(...left);

  return calculateMetrics(sequence.filter(c => cylinders.includes(c) || c === 0 || c === config.totalCylinders - 1), config);
}

// LOOK
export function look(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const cylinders = requests.map(r => r.cylinder);
  const sequence: number[] = [];
  let direction = config.direction;
  const currentPos = config.initialHeadPosition;

  const left = cylinders.filter(c => c < currentPos).sort((a, b) => b - a);
  const right = cylinders.filter(c => c >= currentPos).sort((a, b) => a - b);

  if (direction === 'up') {
    sequence.push(...right);
    sequence.push(...left);
  } else {
    sequence.push(...left);
    sequence.push(...right);
  }

  return calculateMetrics(sequence, config);
}

// AI Heuristic Scheduler - combines SSTF with fairness and predictive elements
export function aiScheduler(requests: DiskRequest[], config: DiskConfig = defaultConfig): ScheduleResult {
  const pending = requests.map((r, i) => ({ ...r, waitTime: 0, index: i }));
  const sequence: number[] = [];
  let currentPos = config.initialHeadPosition;
  let currentTime = 0;

  // Weights for the heuristic
  const seekWeight = 0.6;
  const waitWeight = 0.3;
  const batchWeight = 0.1;

  while (pending.length > 0) {
    // Calculate scores for each pending request
    const scores = pending.map(req => {
      const seekDistance = Math.abs(req.cylinder - currentPos);
      const normalizedSeek = seekDistance / config.totalCylinders;
      const normalizedWait = req.waitTime / (currentTime + 1);
      
      // Batch bonus: prefer requests close to other pending requests
      const nearbyRequests = pending.filter(
        p => p.id !== req.id && Math.abs(p.cylinder - req.cylinder) < 20
      ).length;
      const batchBonus = nearbyRequests / pending.length;

      // Lower score is better
      const score = seekWeight * normalizedSeek 
                  - waitWeight * normalizedWait 
                  - batchWeight * batchBonus;
      
      return { req, score };
    });

    // Select request with lowest score
    scores.sort((a, b) => a.score - b.score);
    const selected = scores[0].req;

    const seekTime = Math.abs(selected.cylinder - currentPos) * config.seekTimePerCylinder;
    currentTime += seekTime;
    
    // Update wait times for remaining requests
    pending.forEach(r => {
      if (r.id !== selected.id) {
        r.waitTime += seekTime;
      }
    });

    sequence.push(selected.cylinder);
    currentPos = selected.cylinder;
    
    const index = pending.findIndex(p => p.id === selected.id);
    pending.splice(index, 1);
  }

  return calculateMetrics(sequence, config);
}

function calculateMetrics(sequence: number[], config: DiskConfig): ScheduleResult {
  const headPositions: number[] = [config.initialHeadPosition];
  const waitTimes: number[] = [];
  let totalSeekDistance = 0;
  let currentPos = config.initialHeadPosition;
  let currentTime = 0;
  let maxLatency = 0;

  for (let i = 0; i < sequence.length; i++) {
    const seekDistance = Math.abs(sequence[i] - currentPos);
    totalSeekDistance += seekDistance;
    const seekTime = seekDistance * config.seekTimePerCylinder;
    currentTime += seekTime;
    
    waitTimes.push(currentTime);
    maxLatency = Math.max(maxLatency, currentTime);
    
    currentPos = sequence[i];
    headPositions.push(currentPos);
  }

  const avgSeekTime = sequence.length > 0 ? totalSeekDistance / sequence.length : 0;
  const throughput = currentTime > 0 ? sequence.length / currentTime : 0;

  return {
    sequence,
    totalSeekDistance,
    avgSeekTime,
    maxLatency,
    throughput: throughput * 1000, // requests per 1000 time units
    headPositions,
    waitTimes,
  };
}

// Workload generators
export function generatePoissonWorkload(
  count: number,
  cylinders: number,
  lambda: number = 1
): DiskRequest[] {
  const requests: DiskRequest[] = [];
  let time = 0;

  for (let i = 0; i < count; i++) {
    // Poisson inter-arrival time (exponential distribution)
    const interArrival = -Math.log(1 - Math.random()) / lambda;
    time += interArrival;
    
    requests.push({
      id: i,
      cylinder: Math.floor(Math.random() * cylinders),
      arrivalTime: time,
    });
  }

  return requests;
}

export function generateBurstyWorkload(
  count: number,
  cylinders: number,
  burstSize: number = 5,
  burstInterval: number = 50
): DiskRequest[] {
  const requests: DiskRequest[] = [];
  let time = 0;
  let id = 0;

  while (id < count) {
    // Generate burst
    const batchCount = Math.min(burstSize, count - id);
    for (let i = 0; i < batchCount; i++) {
      requests.push({
        id: id++,
        cylinder: Math.floor(Math.random() * cylinders),
        arrivalTime: time + Math.random() * 2,
      });
    }
    time += burstInterval;
  }

  return requests;
}

export function generateHotspotWorkload(
  count: number,
  cylinders: number,
  hotspots: number[] = [],
  hotspotProbability: number = 0.7
): DiskRequest[] {
  const requests: DiskRequest[] = [];
  const spots = hotspots.length > 0 
    ? hotspots 
    : [Math.floor(cylinders * 0.25), Math.floor(cylinders * 0.75)];

  for (let i = 0; i < count; i++) {
    let cylinder: number;
    if (Math.random() < hotspotProbability) {
      // Select from hotspot with some variance
      const spot = spots[Math.floor(Math.random() * spots.length)];
      cylinder = Math.max(0, Math.min(cylinders - 1, spot + Math.floor((Math.random() - 0.5) * 20)));
    } else {
      cylinder = Math.floor(Math.random() * cylinders);
    }

    requests.push({
      id: i,
      cylinder,
      arrivalTime: i,
    });
  }

  return requests;
}

export function generateUniformWorkload(count: number, cylinders: number): DiskRequest[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    cylinder: Math.floor(Math.random() * cylinders),
    arrivalTime: i,
  }));
}

export type AlgorithmName = 'FCFS' | 'SSTF' | 'SCAN' | 'C-SCAN' | 'LOOK' | 'AI';
export type WorkloadType = 'uniform' | 'poisson' | 'bursty' | 'hotspot';

export const algorithms: Record<AlgorithmName, (requests: DiskRequest[], config: DiskConfig) => ScheduleResult> = {
  'FCFS': fcfs,
  'SSTF': sstf,
  'SCAN': scan,
  'C-SCAN': cscan,
  'LOOK': look,
  'AI': aiScheduler,
};

export const algorithmColors: Record<AlgorithmName, string> = {
  'FCFS': 'hsl(187, 85%, 53%)',
  'SSTF': 'hsl(160, 84%, 39%)',
  'SCAN': 'hsl(38, 92%, 50%)',
  'C-SCAN': 'hsl(280, 65%, 60%)',
  'LOOK': 'hsl(340, 82%, 52%)',
  'AI': 'hsl(142, 71%, 45%)',
};

export const workloadGenerators: Record<WorkloadType, (count: number, cylinders: number) => DiskRequest[]> = {
  'uniform': generateUniformWorkload,
  'poisson': (count, cylinders) => generatePoissonWorkload(count, cylinders, 1),
  'bursty': (count, cylinders) => generateBurstyWorkload(count, cylinders, 5, 50),
  'hotspot': (count, cylinders) => generateHotspotWorkload(count, cylinders),
};
