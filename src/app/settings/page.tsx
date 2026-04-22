import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, ShieldCheck, UploadCloud, UserCircle2 } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">AI-JOB Settings</h1>
      
      {/* User Settings */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserCircle2 size={18} /> Account settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
               <label className="text-sm font-medium text-gray-700">Full name</label>
               <Input defaultValue="Said M" />
            </div>
             <div className="space-y-1">
               <label className="text-sm font-medium text-gray-700">Email</label>
               <Input defaultValue="said@example.com" disabled />
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700">Save changes</Button>
        </CardContent>
      </Card>

      {/* Media Uploads */}
      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UploadCloud size={18} /> Uploads</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
             <div>
                <h4 className="font-medium">Profile photo</h4>
                <p className="text-sm text-gray-500">Upload a clear, professional avatar</p>
             </div>
             <Button variant="outline">Choose file</Button>
          </div>
          
          <div className="flex items-center justify-between">
             <div>
                <h4 className="font-medium">CV / Resume</h4>
                <p className="text-sm text-gray-500">Upload PDF or DOCX for AI analysis</p>
             </div>
             <Button variant="outline">Choose file</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell size={18} /> Notifications</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-gray-600">Control email and in-app notifications.</p>
          <Button variant="outline">Manage</Button>
        </CardContent>
      </Card>

      <Card className="aj-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ShieldCheck size={18} /> Security</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-gray-600">Update password and secure account access.</p>
          <Button variant="outline">Open</Button>
        </CardContent>
      </Card>

    </div>
  );
}
