
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Mail, Lock, Eye, ShieldCheck, Smartphone, UserCog, Building2 } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4 font-body">
            <div className="grid w-full max-w-5xl grid-cols-1 md:grid-cols-2 overflow-hidden rounded-2xl shadow-2xl bg-card">
                {/* Left Panel */}
                <div className="bg-primary text-primary-foreground p-8 md:p-12 flex flex-col justify-between">
                    <div className="flex flex-col justify-between flex-grow">
                        <div>
                            <div className="flex items-center gap-3 mb-8">
                                <div className="bg-white/90 p-2 rounded-lg">
                                    <Building2 className="h-8 w-8 text-primary" />
                                </div>
                                <span className="text-2xl font-bold">IMS Kenya</span>
                            </div>
                            <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl">Smart Inventory & POS Management</h1>
                            <p className="mt-4 text-primary-foreground/80 max-w-md">
                                Empowering Kenyan businesses with real-time stock tracking, supplier management, and seamless point-of-sale solutions.
                            </p>
                        </div>
                        <div className="space-y-4 mt-10">
                            <div className="flex items-center gap-4 rounded-lg bg-white/10 p-4 border border-white/20">
                                <ShieldCheck className="h-6 w-6 shrink-0" />
                                <span className="font-medium">Secure Multi-role Access Control</span>
                            </div>
                            <div className="flex items-center gap-4 rounded-lg bg-white/10 p-4 border border-white/20">
                                <Smartphone className="h-6 w-6 shrink-0" />
                                <span className="font-medium">Localized M-Pesa Integration Ready</span>
                            </div>
                        </div>
                    </div>
                     <p className="text-sm text-primary-foreground/60 mt-12">
                        © 2024 IMS Solutions Ltd. Nairobi, Kenya
                    </p>
                </div>

                {/* Right Panel - Login Form */}
                <div className="bg-card text-card-foreground p-8 md:p-12 flex flex-col justify-center">
                    <div className="mx-auto w-full max-w-sm">
                        <div className="space-y-2 mb-8">
                            <h2 className="text-2xl font-bold md:text-3xl">Welcome Back</h2>
                            <p className="text-muted-foreground">Please enter your credentials to access the dashboard</p>
                        </div>

                        <form className="space-y-6">
                            <div>
                                <Label htmlFor="email">Username or Email</Label>
                                <div className="relative mt-2">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input id="email" type="email" placeholder="e.g. juma@business.co.ke" className="pl-10" required />
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link href="#" className="text-sm text-primary hover:underline font-medium">
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="relative mt-2">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input id="password" type="password" defaultValue="••••••••" className="pl-10 pr-10" required />
                                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                        <Eye className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="role">Access Role</Label>
                                <div className="mt-2">
                                     <Select>
                                        <SelectTrigger className="w-full text-muted-foreground">
                                            <div className="flex items-center gap-3">
                                                <UserCog className="h-5 w-5" />
                                                <SelectValue placeholder="Select your role" />
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="super_admin">Super Admin</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                            <SelectItem value="inventory_manager">Inventory Manager</SelectItem>
                                            <SelectItem value="cashier">Cashier</SelectItem>
                                            <SelectItem value="finance">Finance</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <Button type="submit" className="w-full" size="lg" asChild>
                                <Link href="/dashboard">
                                    Sign In to Dashboard
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Link>
                            </Button>
                        </form>

                        <p className="mt-8 text-center text-sm text-muted-foreground">
                            New branch? <Link href="#" className="font-semibold text-primary hover:underline">Contact System Admin</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
