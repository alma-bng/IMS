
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
  BarChartBig,
  PackagePlus,
  ShoppingCart,
  Download,
  ListFilter,
} from "lucide-react";

type UserRole = "Admin" | "Cashier" | "Inventory Manager" | "Finance";

type User = {
  id: string;
  name: string;
  position: string;
  email: string;
  role: UserRole;
  lastLogin: string;
  avatar: string;
  avatarFallback: string;
};

const usersData: User[] = [
  {
    id: "user-1",
    name: "John Kamau",
    position: "Branch Manager",
    email: "j.kamau@imskenya.co.ke",
    role: "Admin",
    lastLogin: "Today, 09:14 AM",
    avatar: "https://picsum.photos/seed/u1/40/40",
    avatarFallback: "JK",
  },
  {
    id: "user-2",
    name: "Sarah Otieno",
    position: "Lead Cashier",
    email: "s.otieno@imskenya.co.ke",
    role: "Cashier",
    lastLogin: "Yesterday, 06:45 PM",
    avatar: "https://picsum.photos/seed/u2/40/40",
    avatarFallback: "SO",
  },
  {
    id: "user-3",
    name: "David Maina",
    position: "Warehouse Head",
    email: "d.maina@imskenya.co.ke",
    role: "Inventory Manager",
    lastLogin: "Oct 24, 11:20 AM",
    avatar: "https://picsum.photos/seed/u3/40/40",
    avatarFallback: "DM",
  },
  {
    id: "user-4",
    name: "Anita Wambui",
    position: "Sales Associate",
    email: "a.wambui@imskenya.co.ke",
    role: "Cashier",
    lastLogin: "Oct 23, 04:30 PM",
    avatar: "https://picsum.photos/seed/u4/40/40",
    avatarFallback: "AW",
  },
    {
    id: "user-5",
    name: "Peter Mutua",
    position: "Financial Analyst",
    email: "p.mutua@imskenya.co.ke",
    role: "Finance",
    lastLogin: "Oct 21, 09:00 AM",
    avatar: "https://picsum.photos/seed/u5/40/40",
    avatarFallback: "PM",
  },
];

const getRoleBadge = (role: UserRole) => {
  switch (role) {
    case "Admin":
      return <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">{role}</Badge>;
    case "Cashier":
      return <Badge className="bg-chart-2/10 text-chart-2 border-chart-2/20 hover:bg-chart-2/20">{role}</Badge>;
    case "Inventory Manager":
        return <Badge className="bg-chart-5/10 text-chart-5 border-chart-5/20 hover:bg-chart-5/20">{role}</Badge>;
    case "Finance":
        return <Badge className="bg-chart-4/10 text-chart-4 border-chart-4/20 hover:bg-chart-4/20">{role}</Badge>;
    default:
      return <Badge variant="outline">{role}</Badge>;
  }
};

const permissions = [
    { name: "POS Access", roles: ["ADMIN", "CASHIER"], icon: <ShoppingCart className="h-5 w-5 text-primary" /> },
    { name: "Financial Reports", roles: ["ADMIN"], icon: <BarChartBig className="h-5 w-5 text-primary" /> },
    { name: "Stock Adjustments", roles: ["ADMIN", "INV MANAGER"], icon: <PackagePlus className="h-5 w-5 text-primary" /> },
]

export default function UsersPage() {
  return (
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
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add New User
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Staff"
          value="24"
          description={<span className="text-chart-2 font-medium">+2 this month</span>}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Active Now"
          value="8"
          description={<span>Online</span>}
          icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Open Shifts"
          value="12"
          description={<span>Across all branches</span>}
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Pending Roles"
          value="2"
          description={<span className="text-destructive font-medium">Awaiting approval</span>}
          icon={<UserCog className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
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
                {usersData.map((user) => (
                  <TableRow key={user.id} className="cursor-pointer">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person face" />
                            <AvatarFallback>{user.avatarFallback}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.position}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </TableCell>
                    <TableCell>
                      {getRoleBadge(user.role)}
                    </TableCell>
                    <TableCell>{user.lastLogin}</TableCell>
                    <TableCell className="text-right">
                         <Button variant="ghost" size="icon">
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
                    Showing <strong>5</strong> of <strong>24</strong> members
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1">
                    <Button variant="outline" size="sm">Previous</Button>
                    <Button variant="default" size="sm">1</Button>
                    <Button variant="outline" size="sm">2</Button>
                    <Button variant="outline" size="sm">Next</Button>
                </div>
            </CardFooter>
        </Card>
        
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-base">Role Permissions Overview</CardTitle>
                        <Button variant="link" size="sm">View Detailed Matrix</Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {permissions.map(p => (
                        <div key={p.name} className="flex items-center justify-between rounded-lg border p-3">
                           <div className="flex items-center gap-3">
                                {p.icon}
                                <span className="font-medium">{p.name}</span>
                           </div>
                           <div className="flex gap-1">
                            {p.roles.map(r => (
                                <Badge key={r} variant="outline" className="text-xs">{r}</Badge>
                            ))}
                           </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
             <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle className="text-base">Audit Log Access</CardTitle>
                    <CardDescription>Track who changed what. View the detailed history of permission modifications and role assignments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full">
                        <History className="mr-2 h-4 w-4" />
                        View Audit Logs
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
