"use client";

import { useState } from "react";
import { createId } from "@paralleldrive/cuid2";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit, Clock, Mail } from "lucide-react";

interface Step {
  id: string;
  order: number;
  subject: string;
  body: string;
  delayHours: number;
}

interface SequenceBuilderProps {
  steps: Step[];
  onStepsChange: (steps: Step[]) => void;
}

function formatDelay(hours: number): string {
  if (hours === 0) return "Immediately";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  if (remainingHours === 0) return `${days} day${days === 1 ? "" : "s"}`;
  return `${days} day${days === 1 ? "" : "s"} ${remainingHours} hour${remainingHours === 1 ? "" : "s"}`;
}

export function SequenceBuilder({ steps, onStepsChange }: SequenceBuilderProps) {
  const [editingStep, setEditingStep] = useState<Step | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const addStep = () => {
    const newStep: Step = {
      id: createId(),
      order: steps.length + 1,
      subject: "",
      body: "",
      delayHours: steps.length === 0 ? 0 : 24,
    };
    onStepsChange([...steps, newStep]);
  };

  const deleteStep = (id: string) => {
    const filtered = steps.filter((s) => s.id !== id);
    // Re-order remaining steps
    const reordered = filtered.map((s, index) => ({
      ...s,
      order: index + 1,
    }));
    onStepsChange(reordered);
  };

  const openEditDialog = (step: Step) => {
    setEditingStep({ ...step });
    setIsDialogOpen(true);
  };

  const saveStep = () => {
    if (!editingStep) return;

    const updated = steps.map((s) =>
      s.id === editingStep.id ? editingStep : s
    );
    onStepsChange(updated);
    setIsDialogOpen(false);
    setEditingStep(null);
  };

  return (
    <div className="space-y-4">
      {steps.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Mail className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No steps yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your first email step to start building your sequence.
            </p>
            <Button onClick={addStep}>
              <Plus className="mr-2 h-4 w-4" />
              Add Step
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id}>
                {/* Delay indicator between steps */}
                {index > 0 && (
                  <div className="flex items-center justify-center py-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                      <Clock className="h-3 w-3" />
                      <span>Wait {formatDelay(step.delayHours)}</span>
                    </div>
                  </div>
                )}

                {/* Step card */}
                <Card>
                  <CardHeader className="py-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        Step {step.order}
                      </CardTitle>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`edit-step-${step.id}`}
                          onClick={() => openEditDialog(step)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`delete-step-${step.id}`}
                          onClick={() => deleteStep(step.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="py-3 pt-0">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">
                        {step.subject || "(No subject)"}
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {step.body || "(No body)"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={addStep} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Step
          </Button>
        </>
      )}

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Step {editingStep?.order}</DialogTitle>
            <DialogDescription>
              Configure the email content and timing for this step.
            </DialogDescription>
          </DialogHeader>
          {editingStep && (
            <div className="space-y-4 py-4">
              {editingStep.order > 1 && (
                <div className="space-y-2">
                  <Label htmlFor="delay">Wait before sending (hours)</Label>
                  <Input
                    id="delay"
                    type="number"
                    min="0"
                    max="720"
                    value={editingStep.delayHours}
                    onChange={(e) =>
                      setEditingStep({
                        ...editingStep,
                        delayHours: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="subject">Subject Line</Label>
                <Input
                  id="subject"
                  placeholder="Enter email subject..."
                  value={editingStep.subject}
                  onChange={(e) =>
                    setEditingStep({ ...editingStep, subject: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Email Body</Label>
                <Textarea
                  id="body"
                  placeholder="Enter email content..."
                  rows={8}
                  value={editingStep.body}
                  onChange={(e) =>
                    setEditingStep({ ...editingStep, body: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={saveStep}>Save Changes</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
