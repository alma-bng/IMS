"use client";

import { useState } from 'react';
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
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  Shield,
  UserCheck,
  UserX,
  Upload,
  UserPlus,
  Filter,
  X,
  ShieldCheck,
  Clock,
  ChevronRight,
} from "lucide-react";

type UserRole = "ADMINISTRATOR" | "MANAGER" | "CASHIER";

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "Active" | "Inactive";
  lastLogin: string;
  avatar: string;
  permissions: {
    inventory: { read: boolean; write: boolean; delete: boolean };
    pos: { read: boolean; write: boolean; delete: boolean };
    analytics: { read: boolean; write: boolean; delete: boolean };
  };
  security: {
    twoFactorEnabled: boolean;
  };
};

const usersData: User[] = [
  {
    id: "user-1",
    name: "Jane Doe",
    email: "jane.doe@retailims.com",
    role: "ADMINISTRATOR",
    status: "Active",
    lastLogin: "2 mins ago",
    avatar: "https://picsum.photos/seed/u1/40/40",
    permissions: {
      inventory: { read: true, write: true, delete: true },
      pos: { read: true, write: true, delete: true },
      analytics: { read: true, write: true, delete: true },
    },
    security: { twoFactorEnabled: true },
  },
  {
    id: "user-2",
    name: "Marcus Smith",
    email: "m.smith@retailims.com",
    role: "MANAGER",
    status: "Active",
    lastLogin: "1 hour ago",
    avatar: "https://picsum.photos/seed/u2/40/40",
    permissions: {
      inventory: { read: true, write: true, delete: false },
      pos: { read: true, write: true, delete: false },
      analytics: { read: true, write: false, delete: false },
    },
    security: { twoFactorEnabled: true },
  },
  {
    id: "user-3",
    name: "Alice Lawson",
    email: "a.lawson@retailims.com",
    role: "CASHIER",
    status: "Active",
    lastLogin: "Yesterday",
    avatar: "https://picsum.photos/seed/u3/40/40",
    permissions: {
      inventory: { read: false, write: false, delete: false },
      pos: { read: true, write: true, delete: false },
      analytics: { read: false, write: false, delete: false },
    },
    security: { twoFactorEnabled: false },
  },
  {
    id: "user-4",
    name: "Robert Brown",
    email: "r.brown@retailims.com",
    role: "CASHIER",
    status: "Inactive",
    lastLogin: "12 days ago",
    avatar: "https://picsum.photos/seed/u4/40/40",
    permissions: {
      inventory: { read: false, write: false, delete: false },
      pos: { read: false, write: false, delete: false },
      analytics: { read: false, write: false, delete: false },
    },
    security: { twoFactorEnabled: false },
  },
];

const getRoleBadgeVariant = (role: UserRole) => {
  switch (role) {
    case "ADMINISTRATOR":
      return "default";
    case "MANAGER":
      return "secondary";
    case "CASHIER":
      return "outline";
  }
};

const UserDetails = ({ user, onClose }: { user: User, onClose: () => void }) => {
    const [permissions, setPermissions] = useState(user.permissions);
    const [twoFactor, setTwoFactor] = useState(user.security.twoFactorEnabled);

    const handlePermissionChange = (module: keyof User['permissions'], permission: keyof User['permissions']['inventory'], value: boolean) => {
        setPermissions(prev => ({
            ...prev,
            [module]: {
                ...prev[module],
                [permission]: value
            }
        }))
    }
  return (
    <Card className="flex flex-col h-fit sticky top-20">
      <CardHeader className="flex flex-row items-start justify-between">
        <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div>
                <CardTitle>{user.name}</CardTitle>
                <CardDescription>Regional Manager (West)</CardDescription>
            </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 space-y-6">
        <div>
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-sm">Module Permissions</h4>
                <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className="bg-primary/10 text-primary">RBAC ACTIVE</Badge>
            </div>
            <div className="space-y-2 rounded-lg border p-3">
                <div className="grid grid-cols-4 items-center text-xs text-muted-foreground font-medium">
                    <span className="col-span-1">MODULE</span>
                    <span className="text-center">READ</span>
                    <span className="text-center">WRITE</span>
                    <span className="text-center">DELETE</span>
                </div>
                <Separator />
                {Object.entries(permissions).map(([module, perms]) => (
                    <div key={module} className="grid grid-cols-4 items-center text-sm">
                        <span className="font-medium capitalize col-span-1">{module === 'pos' ? 'POS Sales' : module}</span>
                        {Object.entries(perms).map(([perm, value]) => (
                            <div key={perm} className="flex justify-center">
                                <Checkbox checked={value} onCheckedChange={(checked) => handlePermissionChange(module as keyof User['permissions'], perm as keyof User['permissions']['inventory'], !!checked)} />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>

        <div>
            <h4 className="font-semibold text-sm mb-2">Security Settings</h4>
            <div className="space-y-2 rounded-lg border p-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Enforce 2FA</span>
                    </div>
                    <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
                </div>
                 <Separator />
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Session Timeout</span>
                    </div>
                    <span className="text-sm text-muted-foreground">30 mins</span>
                </div>
            </div>
        </div>

      </CardContent>
      <CardHeader className="flex-row gap-2 pt-0">
          <Button variant="destructive" className="w-full">Deactivate</Button>
          <Button className="w-full">Save Changes</Button>
      </CardHeader>
    </Card>
  )
}

export default function UsersPage() {
    const [selectedUser, setSelectedUser] = useState<User | null>(usersData[1]);

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-y-4 space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User & Access Control</h2>
          <p className="text-muted-foreground">Manage organizational structure and role-based permissions.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Export Log
          </Button>
          <Button>
            <UserPlus className="mr-2 h-4 w-4" />
            Add New User
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Admins"
          value="08"
          description={<span className="text-chart-2 font-medium">+2 this mo</span>}
          icon={<Shield className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Managers"
          value="12"
          description={<span>Steady</span>}
          icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Cashiers"
          value="104"
          description={<span className="text-chart-2 font-medium">+12 new</span>}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Inactive"
          value="05"
          description={<span className="text-destructive font-medium">Needs review</span>}
          icon={<UserX className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Showing 1 to {usersData.length} of 124 users</CardDescription>
            </div>
            <Button variant="ghost" size="icon">
                <Filter className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersData.map((user) => (
                  <TableRow key={user.id} onClick={() => setSelectedUser(user)} className="cursor-pointer">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person face" />
                            <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${user.status === 'Active' ? 'bg-green-500' : 'bg-muted-foreground'}`}></span>
                            <span>{user.status}</span>
                        </div>
                    </TableCell>
                    <TableCell>{user.lastLogin}</TableCell>
                    <TableCell>
                        <ChevronRight className="h-4 w-4 text-muted-foreground"/>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <div className="lg:col-span-1">
            {selectedUser ? (
                <UserDetails user={selectedUser} onClose={() => setSelectedUser(null)} />
            ) : (
                <Card className="flex items-center justify-center h-full border-dashed">
                    <p className="text-muted-foreground">Select a user to see details</p>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
