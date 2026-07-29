import React from "react";
import { PageHeader } from "../components/shared/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { MessageSquare, Phone, Mail, HelpCircle, FileText } from "lucide-react";

export function Support() {
  return (
    <div className="space-y-6 pb-10 max-w-5xl mx-auto">
      <PageHeader
        title="Help & Support"
        description="Need assistance? We're here to help you resolve any issues."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Send us a Message</CardTitle>
              <CardDescription>Fill out the form below and our team will get back to you within 24 hours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input placeholder="Your Name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input placeholder="your.email@example.com" type="email" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input placeholder="What do you need help with?" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <textarea 
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Describe your issue in detail..."
                />
              </div>
              <Button className="w-full sm:w-auto">
                <MessageSquare className="mr-2 h-4 w-4" />
                Send Message
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="bg-primary/5 border-primary/10">
              <CardContent className="p-6 flex flex-col items-center text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Documentation</h3>
                <p className="text-sm text-muted-foreground">Read our detailed guides and API documentation.</p>
                <Button variant="link" className="mt-2">View Docs &rarr;</Button>
              </CardContent>
            </Card>
            <Card className="bg-primary/5 border-primary/10">
              <CardContent className="p-6 flex flex-col items-center text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <HelpCircle className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">FAQs</h3>
                <p className="text-sm text-muted-foreground">Find quick answers to common questions.</p>
                <Button variant="link" className="mt-2">View FAQs &rarr;</Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Reach out to us directly.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-secondary rounded-lg">
                  <Phone className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Phone Support</h4>
                  <p className="text-sm text-muted-foreground mt-1">+1 (800) 123-4567</p>
                  <p className="text-xs text-muted-foreground mt-1">Mon-Fri, 9AM-5PM EST</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 bg-secondary rounded-lg">
                  <Mail className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Email Support</h4>
                  <p className="text-sm text-muted-foreground mt-1">support@cmpnion.com</p>
                  <p className="text-xs text-muted-foreground mt-1">24/7 Response within 24h</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
