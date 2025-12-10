"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SequenceBuilder } from "@/components/campaigns/sequence-builder";
import { ArrowLeft, ArrowRight, Check, Save } from "lucide-react";

interface Step {
  id: string;
  order: number;
  subject: string;
  body: string;
  delayHours: number;
}

type WizardStep = "details" | "sequence" | "schedule" | "review";

export default function NewCampaignPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<WizardStep>("details");
  const [isSaving, setIsSaving] = useState(false);

  // Campaign details
  const [name, setName] = useState("");
  const [dailyLimit, setDailyLimit] = useState(50);
  const [trackOpens, setTrackOpens] = useState(true);
  const [trackClicks, setTrackClicks] = useState(true);

  // Sequence
  const [steps, setSteps] = useState<Step[]>([]);

  // Schedule
  const [sendDays, setSendDays] = useState([1, 2, 3, 4, 5]); // Mon-Fri
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(17);
  const [timezone] = useState("America/New_York");

  const wizardSteps: WizardStep[] = ["details", "sequence", "schedule", "review"];
  const currentIndex = wizardSteps.indexOf(currentStep);

  const canProceed = () => {
    switch (currentStep) {
      case "details":
        return name.trim().length > 0;
      case "sequence":
        return steps.length > 0 && steps.every((s) => s.subject && s.body);
      case "schedule":
        return sendDays.length > 0 && startHour < endHour;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentIndex < wizardSteps.length - 1) {
      setCurrentStep(wizardSteps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentStep(wizardSteps[currentIndex - 1]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);

    // TODO: Save campaign to database
    const campaign = {
      name,
      dailyLimit,
      trackOpens,
      trackClicks,
      steps,
      schedule: {
        days: sendDays,
        startHour,
        endHour,
        timezone,
      },
    };

    console.log("Saving campaign:", campaign);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsSaving(false);
    router.push("/campaigns");
  };

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/campaigns">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Campaign</h1>
          <p className="text-muted-foreground">
            Create a new email campaign sequence
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2">
        {wizardSteps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep === s
                  ? "bg-primary text-primary-foreground"
                  : currentIndex > i
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {currentIndex > i ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            {i < wizardSteps.length - 1 && (
              <div
                className={`w-12 h-0.5 ${
                  currentIndex > i ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      {currentStep === "details" && (
        <Card>
          <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
            <CardDescription>
              Set up the basic details for your campaign
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Campaign Name</Label>
              <Input
                id="name"
                placeholder="e.g., Q4 Outreach Campaign"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dailyLimit">Daily Sending Limit</Label>
              <Input
                id="dailyLimit"
                type="number"
                min="1"
                max="500"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(parseInt(e.target.value) || 50)}
                className="max-w-xs"
              />
              <p className="text-sm text-muted-foreground">
                Maximum emails to send per day
              </p>
            </div>

            <div className="space-y-4">
              <Label>Tracking Options</Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="trackOpens"
                  checked={trackOpens}
                  onCheckedChange={(checked) => setTrackOpens(checked === true)}
                />
                <label htmlFor="trackOpens" className="text-sm">
                  Track email opens
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="trackClicks"
                  checked={trackClicks}
                  onCheckedChange={(checked) => setTrackClicks(checked === true)}
                />
                <label htmlFor="trackClicks" className="text-sm">
                  Track link clicks
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === "sequence" && (
        <Card>
          <CardHeader>
            <CardTitle>Email Sequence</CardTitle>
            <CardDescription>
              Build your email sequence with multiple follow-up steps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SequenceBuilder steps={steps} onStepsChange={setSteps} />
          </CardContent>
        </Card>
      )}

      {currentStep === "schedule" && (
        <Card>
          <CardHeader>
            <CardTitle>Sending Schedule</CardTitle>
            <CardDescription>
              Configure when emails should be sent
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Send on these days</Label>
              <div className="flex gap-2">
                {dayLabels.map((day, index) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      if (sendDays.includes(index)) {
                        setSendDays(sendDays.filter((d) => d !== index));
                      } else {
                        setSendDays([...sendDays, index].sort());
                      }
                    }}
                    className={`w-12 h-10 rounded-md text-sm font-medium ${
                      sendDays.includes(index)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="startHour">Start Time</Label>
                <Input
                  id="startHour"
                  type="number"
                  min="0"
                  max="23"
                  value={startHour}
                  onChange={(e) => setStartHour(parseInt(e.target.value) || 9)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endHour">End Time</Label>
                <Input
                  id="endHour"
                  type="number"
                  min="0"
                  max="23"
                  value={endHour}
                  onChange={(e) => setEndHour(parseInt(e.target.value) || 17)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Timezone</Label>
              <p className="text-sm text-muted-foreground">{timezone}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === "review" && (
        <Card>
          <CardHeader>
            <CardTitle>Review Campaign</CardTitle>
            <CardDescription>
              Review your campaign settings before saving
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Campaign Name</h4>
                <p className="text-lg font-medium">{name}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Daily Limit</h4>
                <p>{dailyLimit} emails per day</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Tracking</h4>
                <p>
                  Opens: {trackOpens ? "Yes" : "No"}, Clicks: {trackClicks ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Email Steps</h4>
                <p>{steps.length} step(s) in sequence</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Schedule</h4>
                <p>
                  {sendDays.map((d) => dayLabels[d]).join(", ")}, {startHour}:00 - {endHour}:00
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentIndex === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {currentStep === "review" ? (
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save Campaign"}
          </Button>
        ) : (
          <Button onClick={handleNext} disabled={!canProceed()}>
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
