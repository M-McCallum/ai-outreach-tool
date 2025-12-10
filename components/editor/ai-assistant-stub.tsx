"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Wand2 } from "lucide-react";

export function AIAssistantStub() {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle>AI Email Assistant</CardTitle>
        </div>
        <CardDescription>
          Let AI help you write compelling emails
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-primary/10 rounded-lg p-4 text-center">
          <Wand2 className="h-8 w-8 mx-auto text-primary mb-2" />
          <p className="font-semibold text-primary">Coming Soon</p>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered email generation is under development
          </p>
        </div>

        <div className="space-y-2 opacity-50">
          <Label htmlFor="prompt">Describe your email</Label>
          <Textarea
            id="prompt"
            placeholder="e.g., Write a follow-up email for a SaaS product demo..."
            disabled
            rows={3}
          />
        </div>

        <div className="space-y-2 opacity-50">
          <Label htmlFor="tone">Tone</Label>
          <select
            id="tone"
            disabled
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm opacity-50"
          >
            <option>Professional</option>
            <option>Friendly</option>
            <option>Casual</option>
          </select>
        </div>

        <Button disabled className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Email
        </Button>
      </CardContent>
    </Card>
  );
}
