import React from "react";
import { PageHeader } from "../components/shared/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { User, Bell, Shield, Paintbrush } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      <PageHeader
        title="Settings"
        description="Manage your account settings, preferences, and security."
      />

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:w-[400px]">
          <TabsTrigger value="profile" className="gap-2"><User className="h-4 w-4"/> Profile</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="h-4 w-4"/> Alerts</TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2"><Paintbrush className="h-4 w-4"/> UI</TabsTrigger>
          <TabsTrigger value="security" className="gap-2"><Shield className="h-4 w-4"/> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 animate-in fade-in-50">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details and public profile.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">First Name</label>
                  <Input defaultValue="Admin" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Name</label>
                  <Input defaultValue="User" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address</label>
                <Input defaultValue="admin@cmpnion.com" type="email" />
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4 animate-in fade-in-50">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what alerts you want to receive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium text-sm">Email Notifications</h4>
                  <p className="text-xs text-muted-foreground">Receive daily summaries of hotel activity.</p>
                </div>
                <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-primary rounded-full absolute right-0.5 top-0.5" />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium text-sm">Push Notifications</h4>
                  <p className="text-xs text-muted-foreground">Real-time alerts for new orders and requests.</p>
                </div>
                <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-primary rounded-full absolute right-0.5 top-0.5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4 animate-in fade-in-50">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the dashboard looks on your device.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="border-2 border-primary rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer bg-card">
                  <div className="h-10 w-full bg-background rounded-md border" />
                  <span className="text-sm font-medium">Light</span>
                </div>
                <div className="border-2 border-transparent hover:border-border rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer bg-slate-950">
                  <div className="h-10 w-full bg-slate-900 rounded-md border border-slate-800" />
                  <span className="text-sm font-medium text-slate-200">Dark</span>
                </div>
                <div className="border-2 border-transparent hover:border-border rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer bg-gradient-to-br from-slate-100 to-slate-900">
                  <div className="h-10 w-full bg-background rounded-md border" />
                  <span className="text-sm font-medium">System</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4 animate-in fade-in-50">
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your password and security settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Password</label>
                <Input type="password" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">New Password</label>
                <Input type="password" />
              </div>
              <Button variant="destructive">Update Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
