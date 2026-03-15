
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, Mail, Lock, Eye, EyeOff, ShieldCheck, Smartphone, UserCog, UserPlus, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { ALL_ROLES } from '@/lib/roles';
import type { UserRole } from '@/lib/roles';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const loginSchema = z.object({
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(1, { message: 'Password is required' }),
});

const signupSchema = z.object({
    firstName: z.string().min(1, { message: 'First name is required' }),
    lastName: z.string().min(1, { message: 'Last name is required' }),
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
    role: z.enum(['super_admin', 'admin', 'inventory_manager', 'cashier', 'finance'], {
        errorMap: () => ({ message: "Please select a role" })
    }),
});

type LoginFields = z.infer<typeof loginSchema>;
type SignupFields = z.infer<typeof signupSchema>;

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const auth = useAuth();
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();

    const loginForm = useForm<LoginFields>({ resolver: zodResolver(loginSchema) });
    const signupForm = useForm<SignupFields>({ resolver: zodResolver(signupSchema) });

    const onLoginSubmit: SubmitHandler<LoginFields> = async (data) => {
        setIsLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
            const user = userCredential.user;

            const userProfileRef = doc(firestore, "userProfiles", user.uid);
            const userProfileSnap = await getDoc(userProfileRef);

            if (userProfileSnap.exists()) {
                const userProfile = userProfileSnap.data();
                toast({ title: 'Login Successful', description: 'Welcome back!' });

                if (userProfile.role === 'cashier') {
                    router.push('/pos');
                } else {
                    router.push('/dashboard');
                }
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Login Failed',
                    description: 'User profile not found.',
                });
                await signOut(auth);
            }
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: error.message || 'An unknown error occurred.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const onSignupSubmit: SubmitHandler<SignupFields> = async (data) => {
        setIsLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
            const user = userCredential.user;

            const userProfile = {
                id: user.uid,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                role: data.role,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };

            await setDoc(doc(firestore, "userProfiles", user.uid), userProfile);
            
            const userRole = { role: data.role };
            await setDoc(doc(firestore, "userRoles", user.uid), userRole);

            toast({ title: 'Account Created', description: 'You can now sign in.' });
            setIsSignUp(false);
            loginForm.reset();
            signupForm.reset();

        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Sign-up Failed',
                description: error.message || 'Could not create account.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => setIsPasswordVisible(prev => !prev);


    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4 font-body">
            <div className="grid w-full max-w-5xl grid-cols-1 md:grid-cols-2 overflow-hidden rounded-2xl shadow-2xl bg-card">
                {/* Left Panel */}
                <div className="bg-primary text-primary-foreground p-8 md:p-12 flex flex-col justify-between">
                    <div className="flex flex-col justify-between flex-grow">
                        <div>
                            <div className="mb-8">
                                <Image src="/assets/IMS_LOGO.png" alt="IMS Logo" width={100} height={100} />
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
                        © 2026 IMS Solutions Ltd. Nairobi, Kenya
                    </p>
                </div>

                {/* Right Panel - Form */}
                <div className="bg-card text-card-foreground p-8 md:p-12 flex flex-col justify-center">
                    <div className="mx-auto w-full max-w-sm">
                        {isSignUp ? (
                             <>
                                <div className="space-y-2 mb-8">
                                    <h2 className="text-2xl font-bold md:text-3xl">Create an Account</h2>
                                    <p className="text-muted-foreground">Fill in the details to get started.</p>
                                </div>
                                <form className="space-y-4" onSubmit={signupForm.handleSubmit(onSignupSubmit)}>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="firstName">First Name</Label>
                                            <Input id="firstName" {...signupForm.register('firstName')} />
                                            {signupForm.formState.errors.firstName && <p className="text-destructive text-xs mt-1">{signupForm.formState.errors.firstName.message}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="lastName">Last Name</Label>
                                            <Input id="lastName" {...signupForm.register('lastName')} />
                                            {signupForm.formState.errors.lastName && <p className="text-destructive text-xs mt-1">{signupForm.formState.errors.lastName.message}</p>}
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="email-signup">Email</Label>
                                        <div className="relative mt-2">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input id="email-signup" type="email" {...signupForm.register('email')} className="pl-10"/>
                                        </div>
                                        {signupForm.formState.errors.email && <p className="text-destructive text-xs mt-1">{signupForm.formState.errors.email.message}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="password-signup">Password</Label>
                                        <div className="relative mt-2">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input id="password-signup" type={isPasswordVisible ? 'text' : 'password'} {...signupForm.register('password')} className="pl-10 pr-10" />
                                            <Button type="button" variant="ghost" size="icon" onClick={togglePasswordVisibility} className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:bg-transparent">
                                                {isPasswordVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                            </Button>
                                        </div>
                                        {signupForm.formState.errors.password && <p className="text-destructive text-xs mt-1">{signupForm.formState.errors.password.message}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="role">Access Role</Label>
                                        <Controller
                                            control={signupForm.control}
                                            name="role"
                                            render={({ field }) => (
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <SelectTrigger className="w-full text-muted-foreground">
                                                        <div className="flex items-center gap-3">
                                                            <UserCog className="h-5 w-5" />
                                                            <SelectValue placeholder="Select a role" />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {ALL_ROLES.map(r => (
                                                            <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                        {signupForm.formState.errors.role && <p className="text-destructive text-xs mt-1">{signupForm.formState.errors.role.message}</p>}
                                    </div>
                                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                                        {isLoading ? <Loader2 className="animate-spin" /> : "Create Account"}
                                    </Button>
                                </form>
                                <p className="mt-8 text-center text-sm text-muted-foreground">
                                    Already have an account? <Button variant="link" className="p-0 h-auto" onClick={() => setIsSignUp(false)}>Sign In</Button>
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="space-y-2 mb-8">
                                    <h2 className="text-2xl font-bold md:text-3xl">Welcome Back</h2>
                                    <p className="text-muted-foreground">Please enter your credentials to access the dashboard</p>
                                </div>
                                <form className="space-y-6" onSubmit={loginForm.handleSubmit(onLoginSubmit)}>
                                    <div>
                                        <Label htmlFor="email-login">Email</Label>
                                        <div className="relative mt-2">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input id="email-login" type="email" placeholder="e.g. juma@business.co.ke" className="pl-10" {...loginForm.register('email')} />
                                        </div>
                                         {loginForm.formState.errors.email && <p className="text-destructive text-xs mt-1">{loginForm.formState.errors.email.message}</p>}
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="password-login">Password</Label>
                                            <Link href="#" className="text-sm text-primary hover:underline font-medium">
                                                Forgot password?
                                            </Link>
                                        </div>
                                        <div className="relative mt-2">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input id="password-login" type={isPasswordVisible ? 'text' : 'password'} className="pl-10 pr-10" {...loginForm.register('password')} />
                                            <Button type="button" variant="ghost" size="icon" onClick={togglePasswordVisibility} className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:bg-transparent">
                                                {isPasswordVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                            </Button>
                                        </div>
                                        {loginForm.formState.errors.password && <p className="text-destructive text-xs mt-1">{loginForm.formState.errors.password.message}</p>}
                                    </div>

                                    <Button type="submit" className="w-full gap-2" size="lg" disabled={isLoading}>
                                         {isLoading ? <Loader2 className="animate-spin" /> : "Sign In to Dashboard"}
                                        {!isLoading && <ArrowRight className="h-5 w-5" />}
                                    </Button>
                                </form>
                                <p className="mt-8 text-center text-sm text-muted-foreground">
                                    No account yet? <Button variant="link" className="p-0 h-auto" onClick={() => setIsSignUp(true)}>Create one now</Button>
                                </p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
