import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DiskRequest } from '@/lib/diskScheduler';
import { Database } from 'lucide-react';

interface RequestTableProps {
  requests: DiskRequest[];
}

export function RequestTable({ requests }: RequestTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card variant="gradient">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="w-4 h-4 text-primary" />
            Request Queue
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {requests.length} requests
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[300px] overflow-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-mono text-xs w-16">ID</TableHead>
                  <TableHead className="font-mono text-xs">Cylinder</TableHead>
                  <TableHead className="font-mono text-xs">Arrival</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req, index) => (
                  <TableRow key={req.id} className="hover:bg-secondary/50">
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{req.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div 
                          className="h-2 rounded-full bg-primary/60"
                          style={{ width: `${(req.cylinder / 200) * 100}%`, maxWidth: '80px' }}
                        />
                        <span className="font-mono text-sm">{req.cylinder}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      t={req.arrivalTime.toFixed(1)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
