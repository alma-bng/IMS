
'use client';

import React, { useState, useEffect } from 'react';
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFirestore, updateDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { useAuthContext } from '@/components/app/auth-provider';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { ThemeSwitcher } from "@/components/app/theme-switcher";
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';
import type { StoreSettings } from '@/lib/types';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});

const storeSchema = z.object({
    storeName: z.string().min(1, 'Store name is required'),
    storeAddress: z.string().min(1, 'Store address is required'),
});

const notificationSchema = z.object({
  notifications: z.object({
    stockAlerts: z.boolean().default(false),
    weeklyReports: z.boolean().default(false),
  }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type StoreFormValues = z.infer<typeof storeSchema>;
type NotificationFormValues = z.infer<typeof notificationSchema>;

export default function SettingsPage() {
  const { profile, isProfileLoading, user, role } = useAuthContext();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingStore, setIsSavingStore] = useState(false);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);

  // Profile Form
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  // Store Settings Form
  const storeSettingsRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'store') : null, [firestore]);
  const { data: storeSettings, isLoading: isStoreSettingsLoading } = useDoc<StoreSettings>(storeSettingsRef);
  const storeForm = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
  });

  // Notification Form
  const notificationForm = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationSchema),
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
      });
      notificationForm.reset({
        notifications: {
          stockAlerts: profile.notifications?.stockAlerts ?? false,
          weeklyReports: profile.notifications?.weeklyReports ?? false,
        }
      });
    }
  }, [profile, profileForm, notificationForm]);

  useEffect(() => {
    if (storeSettings) {
        storeForm.reset({
            storeName: storeSettings.storeName || '',
            storeAddress: storeSettings.storeAddress || '',
        });
    } else if (!isStoreSettingsLoading) {
        // If loading is finished and there are no settings, reset to empty.
        storeForm.reset({
            storeName: '',
            storeAddress: '',
        });
    }
  }, [storeSettings, isStoreSettingsLoading, storeForm]);


  const onProfileSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    if (!firestore || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save profile. User not found.' });
        return;
    }
    setIsSavingProfile(true);
    const userDocRef = doc(firestore, 'userProfiles', user.uid);
    updateDocumentNonBlocking(userDocRef, { ...data, updatedAt: serverTimestamp() });
    toast({ title: 'Profile Updated', description: 'Your changes have been successfully saved.' });
    setIsSavingProfile(false);
  };

  const onStoreSubmit: SubmitHandler<StoreFormValues> = async (data) => {
    if (!firestore || role !== 'super_admin' || !storeSettingsRef) {
        toast({ variant: 'destructive', title: 'Error', description: 'You do not have permission to perform this action.' });
        return;
    }
    setIsSavingStore(true);
    try {
      await setDoc(storeSettingsRef, data, { merge: true });
      toast({ title: 'Store Settings Updated', description: 'The store details have been saved.' });
    } catch (error: any) {
      console.error("Failed to save store settings:", error);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: error.message || "An unexpected error occurred."
      });
    } finally {
      setIsSavingStore(false);
    }
  };
  
  const onNotificationSubmit: SubmitHandler<NotificationFormValues> = async (data) => {
    if (!firestore || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save preferences. User not found.' });
      return;
    }
    setIsSavingNotifications(true);
    const userDocRef = doc(firestore, 'userProfiles', user.uid);
    const updateData = {
        'notifications.stockAlerts': data.notifications.stockAlerts,
        'notifications.weeklyReports': data.notifications.weeklyReports,
        updatedAt: serverTimestamp()
    };
    updateDocumentNonBlocking(userDocRef, updateData);
    toast({ title: 'Preferences Updated', description: 'Your notification settings have been saved.' });
    setIsSavingNotifications(false);
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">
          Manage your account settings, store preferences, and notification settings.
        </p>
      </div>
      <Separator />
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="store">Store</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                  This is how others will see you on the site.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isProfileLoading ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-16" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-16" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-12" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                ) : (
                    <>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input id="firstName" {...profileForm.register('firstName')} />
                            {profileForm.formState.errors.firstName && <p className="text-sm font-medium text-destructive mt-1">{profileForm.formState.errors.firstName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input id="lastName" {...profileForm.register('lastName')} />
                             {profileForm.formState.errors.lastName && <p className="text-sm font-medium text-destructive mt-1">{profileForm.formState.errors.lastName.message}</p>}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" defaultValue={profile?.email} disabled />
                    </div>
                    </>
                )}
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isSavingProfile || isProfileLoading}>
                    {isSavingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
              </CardFooter>
            </Card>
          </form>
        </TabsContent>
        <TabsContent value="store">
          <form onSubmit={storeForm.handleSubmit(onStoreSubmit)}>
              <Card>
                <CardHeader>
                  <CardTitle>Store</CardTitle>
                  <CardDescription>
                    Manage your store's information and settings. Only Super Admins can edit these details.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isStoreSettingsLoading ? (
                         <div className="space-y-4">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                    ) : (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="store-name">Store Name</Label>
                            <Input id="store-name" {...storeForm.register('storeName')} disabled={role !== 'super_admin'} />
                             {storeForm.formState.errors.storeName && <p className="text-sm font-medium text-destructive mt-1">{storeForm.formState.errors.storeName.message}</p>}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="store-address">Store Address</Label>
                            <Input id="store-address" {...storeForm.register('storeAddress')} disabled={role !== 'super_admin'} />
                             {storeForm.formState.errors.storeAddress && <p className="text-sm font-medium text-destructive mt-1">{storeForm.formState.errors.storeAddress.message}</p>}
                          </div>
                        </>
                    )}
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isSavingStore || isStoreSettingsLoading || role !== 'super_admin'}>
                    {isSavingStore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </Card>
          </form>
        </TabsContent>
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize the look and feel of your application.
              </CardDescription>
            </CardHeader>
            <CardContent>
               <div className="space-y-2">
                <Label>Theme</Label>
                 <p className="text-sm text-muted-foreground pb-2">
                    Select a theme for your dashboard.
                 </p>
                 <ThemeSwitcher />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="notifications">
          <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)}>
            <Card>
                <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                    Configure how you receive notifications.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     {isProfileLoading ? (
                        <div className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <Skeleton className="h-4 w-4" />
                                <Skeleton className="h-4 w-48" />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Skeleton className="h-4 w-4" />
                                <Skeleton className="h-4 w-52" />
                            </div>
                        </div>
                    ) : (
                        <>
                        <div className="flex items-center space-x-2">
                            <Controller
                                control={notificationForm.control}
                                name="notifications.stockAlerts"
                                render={({ field }) => (
                                    <Checkbox
                                    id="stockAlerts"
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <Label htmlFor="stockAlerts">Email me about critical stock alerts</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Controller
                                control={notificationForm.control}
                                name="notifications.weeklyReports"
                                render={({ field }) => (
                                    <Checkbox
                                    id="weeklyReports"
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                            <Label htmlFor="weeklyReports">Send me weekly performance reports</Label>
                        </div>
                        </>
                    )}
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isSavingNotifications || isProfileLoading}>
                      {isSavingNotifications && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Preferences
                  </Button>
                </CardFooter>
            </Card>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
