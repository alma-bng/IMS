
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthContext } from '@/components/app/auth-provider';
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, serverTimestamp } from 'firebase/firestore';
import type { UserProfile, UserRole } from '@/lib/types';
import { ALL_ROLES } from '@/lib/roles';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { KpiCard } from "@/components/app/kpi-card";
import {
  Users,
  UserCheck,
  Clock,
  UserCog,
  Plus,
  Pencil,
  History,
  BarChart2,
  PackagePlus,
  ShoppingCart,
  Download,
  ListFilter,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const getRoleUi = (role: UserRole) => {
    const roleDetails = ALL_ROLES.find(r => r.value === role);
    const label = roleDetails ? roleDetails.label : role;
    
    // Custom colors from the image
    switch (role) {
        case 'super_admin':
        case 'admin':
            return <Badge className="bg-blue-100 text-blue-800 border-transparent hover:bg-blue-200 capitalize font-medium">{label}</Badge>;
        case 'cashier':
            return <Badge className="bg-green-100 text-green-800 border-transparent hover:bg-green-200 capitalize font-medium">{label}</Badge>;
        case 'inventory_manager':
            return <Badge className="bg-yellow-100 text-yellow-800 border-transparent hover:bg-yellow-200 capitalize font-medium">{label}</Badge>;
        case 'finance':
            return <Badge className="bg-purple-100 text-purple-800 border-transparent hover:bg-purple-200 capitalize font-medium">{label}</Badge>;
        default:
            return <Badge variant="outline" className="capitalize">{label}</Badge>;
    }
};

const getPositionByRole = (role: UserRole) => {
    switch (role) {
        case 'super_admin':
        case 'admin':
            return 'Branch Manager';
        case 'cashier':
            return 'Sales Associate';
        case 'inventory_manager':
            return 'Warehouse Head';
        case 'finance':
            return 'Financial Analyst';
        default:
            return 'Staff';
    }
};

const permissions = [
    { name: "POS Access", roles: ["ADMIN", "CASHIER"], icon: <ShoppingCart className="h-5 w-5 text-primary" /> },
    { name: "Financial Reports", roles: ["ADMIN", "FINANCE"], icon: <BarChart2 className="h-5 w-5 text-primary" /> },
    { name: "Stock Adjustments", roles: ["ADMIN", "INV MANAGER"], icon: <PackagePlus className="h-5 w-5 text-primary" /> },
]

export default function UsersPage() {
    const { role: currentUserRole, isProfileLoading, profile } = useAuthContext();
    const firestore = useFirestore();
    const [page, setPage] = useState(1);
    const rowsPerPage = 5;
    const { toast } = useToast();

    // Dialog State
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

    const canViewPage = !isProfileLoading && (currentUserRole === 'admin' || currentUserRole === 'super_admin');

    const usersRef = useMemoFirebase(() => {
        if (!firestore || !canViewPage) return null;
        return query(collection(firestore, 'userProfiles'), orderBy('createdAt', 'desc'));
    }, [firestore, canViewPage]);

    const { data: users, isLoading } = useCollection<UserProfile>(usersRef);

    const totalPages = users ? Math.ceil(users.length / rowsPerPage) : 1;
    const paginatedUsers = users?.slice((page - 1) * rowsPerPage, page * rowsPerPage);

    const handleOpenDialog = (user: UserProfile) => {
        setEditingUser(user);
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setEditingUser(null);
        setIsDialogOpen(false);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!firestore || !editingUser || !profile) return;

        const formData = new FormData(event.currentTarget);
        const userDocRef = doc(firestore, "userProfiles", editingUser.id);
        
        const oldRole = editingUser.role;
        const newRole = formData.get('role') as UserRole;
        
        const updatedData = {
            firstName: formData.get('firstName') as string,
            lastName: formData.get('lastName') as string,
            role: newRole,
            updatedAt: serverTimestamp(),
        };

        updateDocumentNonBlocking(userDocRef, updatedData);

        if (oldRole !== newRole) {
            // Also update the separate role document for cross-service rules
            const roleDocRef = doc(firestore, "userRoles", editingUser.id);
            updateDocumentNonBlocking(roleDocRef, { role: newRole });

            const auditLogsCollection = collection(firestore, "auditLogs");
            const newLogRef = doc(auditLogsCollection);
            const auditLogData = {
                id: newLogRef.id,
                actorId: profile.id,
                actorEmail: profile.email,
                action: 'USER_ROLE_UPDATE',
                target: {
                    type: 'UserProfile',
                    id: editingUser.id,
                    displayName: editingUser.email,
                },
                details: `Changed role of ${editingUser.email} from '${oldRole}' to '${newRole}'`,
                createdAt: serverTimestamp(),
            };
            setDocumentNonBlocking(newLogRef, auditLogData, {});
        }

        toast({ title: "User Updated", description: `${updatedData.firstName} ${updatedData.lastName}'s profile has been updated.` });
        handleCloseDialog();
    };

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
    <>
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">User & Role Management</h2>
            <p className="text-muted-foreground">Configure staff access levels, assign roles, and manage system permissions.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline">
              <UserCog className="mr-2 h-4 w-4" />
              Edit Permissions
            </Button>
            <Button disabled>
              <Plus className="mr-2 h-4 w-4" />
              Add New User
            </Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            title="TOTAL STAFF"
            value={users?.length.toString() || '0'}
            description={<span className="text-chart-2 font-medium">+2 this month</span>}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            isLoading={isLoading}
          />
          <KpiCard
            title="ACTIVE NOW"
            value="8"
            description={<span>Online</span>}
            icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
          />
          <KpiCard
            title="OPEN SHIFTS"
            value="12"
            description={<span>Across all branches</span>}
            icon={<Clock className="h-4 w-4 text-muted-foreground" />}
          />
          <KpiCard
            title="PENDING ROLES"
            value="2"
            description={<span className="text-destructive font-medium">Awaiting approval</span>}
            icon={<UserCog className="h-4 w-4 text-muted-foreground" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                  <CardTitle>Staff Members</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                      <ListFilter className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                  </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name & Position</TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead>Assigned Role</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                      [...Array(5)].map((_, i) => (
                          <TableRow key={i}>
                              <TableCell>
                                  <div className="flex items-center gap-3">
                                      <Skeleton className="h-9 w-9 rounded-full" />
                                      <div className="space-y-1">
                                          <Skeleton className="h-4 w-24" />
                                          <Skeleton className="h-3 w-20" />
                                      </div>
                                  </div>
                              </TableCell>
                              <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                              <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                              <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                          </TableRow>
                      ))
                  ) : paginatedUsers?.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                              <AvatarImage src="/assets/user.png" alt={`${user.firstName} ${user.lastName}`} />
                              <AvatarFallback>{user.firstName?.[0]}{user.lastName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                              <p className="font-semibold">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-muted-foreground">{getPositionByRole(user.role)}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                      </TableCell>
                      <TableCell>
                        {getRoleUi(user.role)}
                      </TableCell>
                      <TableCell>{user.createdAt ? format(user.createdAt.toDate(), 'PPp') : 'N/A'}</TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(user)}>
                              <Pencil className="h-4 w-4 text-muted-foreground"/>
                          </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="justify-between pt-6">
                  <div className="text-sm text-muted-foreground">
                      Showing <strong>{(page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, users?.length || 0)}</strong> of <strong>{users?.length || 0}</strong> members
                  </div>
                  <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
                      <span className="px-2 text-sm">
                        Page {page} of {totalPages}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</Button>
                  </div>
              </CardFooter>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-base font-bold">Role Permissions Overview</CardTitle>
                        <Button variant="link" size="sm">View Detailed Matrix</Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {permissions.map(p => (
                        <div key={p.name} className="flex items-center justify-between rounded-lg border p-3">
                           <div className="flex items-center gap-3">
                                {p.icon}
                                <span className="font-medium text-sm">{p.name}</span>
                           </div>
                           <div className="flex gap-1">
                            {p.roles.map(r => (
                                <Badge key={r} variant="outline" className="text-xs font-mono">{r}</Badge>
                            ))}
                           </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
             <Card className="bg-muted/30 relative overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-base font-bold">Audit Log Access</CardTitle>
                    <CardDescription>Track who changed what. View the detailed history of permission modifications and role assignments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full" asChild>
                        <Link href="/users/audit-log">
                            <History className="mr-2 h-4 w-4" />
                            View Audit Logs
                        </Link>
                    </Button>
                </CardContent>
                 <History className="absolute -right-4 -bottom-6 h-32 w-32 text-border" />
            </Card>
        </div>
    </div>

    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit User Profile</DialogTitle>
            <DialogDescription>
              Modify the user's details and role. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" name="firstName" defaultValue={editingUser?.firstName} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" name="lastName" defaultValue={editingUser?.lastName} required />
              </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={editingUser?.email} disabled />
            </div>
             <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select name="role" defaultValue={editingUser?.role}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_ROLES.map(r => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}

    
