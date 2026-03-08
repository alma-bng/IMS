
'use client';

import React from 'react';
import { useAuthContext } from '@/components/app/auth-provider';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { AuditLog } from '@/lib/types';
import { format } from 'date-fns';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, AlertTriangle } from "lucide-react";
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function AuditLogPage() {
    const { role: currentUserRole, isProfileLoading } = useAuthContext();
    const firestore = useFirestore();

    const canViewPage = !isProfileLoading && (currentUserRole === 'admin' || currentUserRole === 'super_admin');

    const auditLogsRef = useMemoFirebase(() => {
        if (!firestore || !canViewPage) return null;
        return query(collection(firestore, 'auditLogs'), orderBy('createdAt', 'desc'));
    }, [firestore, canViewPage]);

    const { data: logs, isLoading } = useCollection<AuditLog>(auditLogsRef);

    if (isProfileLoading) {
        return (
          <div className="flex h-[80vh] w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        );
    }
    
    if (!canViewPage) {
        return (
            <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle />
                            Access Denied
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>You do not have the required permissions to view this page.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

  return (
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Audit Log</h2>
            <p className="text-muted-foreground">A record of all significant actions taken within the system.</p>
          </div>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Changes made by administrators are logged here for security and review.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Timestamp</TableHead>
                            <TableHead>Actor</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            [...Array(10)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-32 rounded-full" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                </TableRow>
                            ))
                        ) : logs && logs.length > 0 ? (
                            logs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell>{log.createdAt ? format(log.createdAt.toDate(), 'PPpp') : 'N/A'}</TableCell>
                                    <TableCell className="font-medium">{log.actorEmail}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="font-mono">{log.action}</Badge>
                                    </TableCell>
                                    <TableCell>{log.details}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No audit logs found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}

    
