"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ArrowRight } from "lucide-react";

interface ColumnMapperProps {
  headers: string[];
  preview: Record<string, string>[];
  onMappingComplete: (mapping: Record<string, string>) => void;
}

const FIELD_OPTIONS = [
  { value: "", label: "Skip this column" },
  { value: "email", label: "Email (required)" },
  { value: "firstName", label: "First Name" },
  { value: "lastName", label: "Last Name" },
  { value: "company", label: "Company" },
  { value: "jobTitle", label: "Job Title" },
];

// Common header name patterns for auto-detection
const AUTO_DETECT_PATTERNS: Record<string, RegExp[]> = {
  email: [/email/i, /e-mail/i, /mail/i],
  firstName: [/first.?name/i, /first/i, /fname/i, /given.?name/i],
  lastName: [/last.?name/i, /last/i, /lname/i, /surname/i, /family.?name/i],
  company: [/company/i, /organization/i, /org/i, /employer/i],
  jobTitle: [/title/i, /job/i, /position/i, /role/i],
};

function autoDetectField(header: string): string {
  const normalizedHeader = header.toLowerCase().trim();

  for (const [field, patterns] of Object.entries(AUTO_DETECT_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(normalizedHeader)) {
        return field;
      }
    }
  }

  return "";
}

export function ColumnMapper({
  headers,
  preview,
  onMappingComplete,
}: ColumnMapperProps) {
  const [error, setError] = useState<string | null>(null);

  // Initialize mappings with auto-detected values
  const [mappings, setMappings] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    const usedFields = new Set<string>();

    headers.forEach((header) => {
      const detectedField = autoDetectField(header);
      if (detectedField && !usedFields.has(detectedField)) {
        initial[header] = detectedField;
        usedFields.add(detectedField);
      } else {
        initial[header] = "";
      }
    });

    return initial;
  });

  const handleMappingChange = (header: string, value: string) => {
    setMappings((prev) => ({
      ...prev,
      [header]: value,
    }));
    setError(null);
  };

  const handleContinue = () => {
    // Validate that email is mapped
    const emailMapped = Object.values(mappings).includes("email");
    if (!emailMapped) {
      setError("Email field is required. Please map a column to Email.");
      return;
    }

    // Create reverse mapping (field -> csv column)
    const reverseMapping: Record<string, string> = {};
    Object.entries(mappings).forEach(([header, field]) => {
      if (field) {
        reverseMapping[field] = header;
      }
    });

    onMappingComplete(reverseMapping);
  };

  // Get available options for each select (prevent duplicate mappings)
  const getAvailableOptions = (currentHeader: string) => {
    const usedFields = new Set(
      Object.entries(mappings)
        .filter(([h, f]) => h !== currentHeader && f)
        .map(([, f]) => f)
    );

    return FIELD_OPTIONS.filter(
      (opt) => !opt.value || !usedFields.has(opt.value) || mappings[currentHeader] === opt.value
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Map Your Columns</CardTitle>
        <CardDescription>
          Match your CSV columns to the prospect fields. We&apos;ve auto-detected some columns for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          {headers.map((header) => (
            <div
              key={header}
              className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center"
            >
              <div className="space-y-1">
                <Label className="text-sm font-medium">{header}</Label>
                {preview[0] && (
                  <p className="text-xs text-muted-foreground truncate">
                    {preview[0][header]}
                  </p>
                )}
              </div>

              <ArrowRight className="h-4 w-4 text-muted-foreground" />

              <select
                data-testid={`mapping-${header}`}
                value={mappings[header]}
                onChange={(e) => handleMappingChange(header, e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {getAvailableOptions(header).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={handleContinue}>
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
