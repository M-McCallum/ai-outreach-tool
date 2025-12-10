"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { FileUploadZone } from "@/components/prospects/file-upload-zone";
import { ColumnMapper } from "@/components/prospects/column-mapper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";

type ImportStep = "upload" | "map" | "review" | "complete";

interface ParsedData {
  headers: string[];
  rows: Record<string, string>[];
}

export default function ImportProspectsPage() {
  const router = useRouter();
  const [step, setStep] = useState<ImportStep>("upload");
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [mapping, setMapping] = useState<Record<string, string> | null>(null);
  const [listName, setListName] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields || [];
        const rows = results.data as Record<string, string>[];
        setParsedData({ headers, rows });
        setStep("map");
      },
      error: (error) => {
        console.error("Parse error:", error);
      },
    });
  }, []);

  const handleMappingComplete = useCallback((mappingResult: Record<string, string>) => {
    setMapping(mappingResult);
    setStep("review");
  }, []);

  const handleImport = async () => {
    if (!parsedData || !mapping || !listName.trim()) return;

    setIsImporting(true);

    // Transform data according to mapping
    const prospects = parsedData.rows.map((row) => ({
      email: row[mapping.email] || "",
      firstName: mapping.firstName ? row[mapping.firstName] : undefined,
      lastName: mapping.lastName ? row[mapping.lastName] : undefined,
      company: mapping.company ? row[mapping.company] : undefined,
      jobTitle: mapping.jobTitle ? row[mapping.jobTitle] : undefined,
    }));

    // TODO: Send to API endpoint
    console.log("Importing prospects:", { listName, prospects });

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setStep("complete");
    setIsImporting(false);
  };

  const getPreviewData = () => {
    if (!parsedData || !mapping) return [];

    return parsedData.rows.slice(0, 5).map((row) => ({
      email: row[mapping.email] || "",
      firstName: mapping.firstName ? row[mapping.firstName] : "-",
      lastName: mapping.lastName ? row[mapping.lastName] : "-",
      company: mapping.company ? row[mapping.company] : "-",
      jobTitle: mapping.jobTitle ? row[mapping.jobTitle] : "-",
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/prospects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Import Prospects</h1>
          <p className="text-muted-foreground">
            Upload a CSV file to import prospects
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2">
        {["upload", "map", "review", "complete"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === s
                  ? "bg-primary text-primary-foreground"
                  : ["upload", "map", "review", "complete"].indexOf(step) > i
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {["upload", "map", "review", "complete"].indexOf(step) > i ? (
                <Check className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </div>
            {i < 3 && (
              <div
                className={`w-12 h-0.5 ${
                  ["upload", "map", "review", "complete"].indexOf(step) > i
                    ? "bg-primary"
                    : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      {step === "upload" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload CSV File</CardTitle>
            <CardDescription>
              Upload a CSV file containing your prospects. The file should have headers in the first row.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadZone onFileSelect={handleFileSelect} />
          </CardContent>
        </Card>
      )}

      {step === "map" && parsedData && (
        <ColumnMapper
          headers={parsedData.headers}
          preview={parsedData.rows.slice(0, 3)}
          onMappingComplete={handleMappingComplete}
        />
      )}

      {step === "review" && parsedData && mapping && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Review Import</CardTitle>
              <CardDescription>
                Review the mapped data before importing. {parsedData.rows.length} prospects will be imported.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="listName">List Name</Label>
                <Input
                  id="listName"
                  placeholder="e.g., Q4 2024 Leads"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                />
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Preview (first 5 rows)</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-2 text-left">Email</th>
                        <th className="px-4 py-2 text-left">First Name</th>
                        <th className="px-4 py-2 text-left">Last Name</th>
                        <th className="px-4 py-2 text-left">Company</th>
                        <th className="px-4 py-2 text-left">Job Title</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getPreviewData().map((row, i) => (
                        <tr key={i} className="border-t">
                          <td className="px-4 py-2">{row.email}</td>
                          <td className="px-4 py-2">{row.firstName}</td>
                          <td className="px-4 py-2">{row.lastName}</td>
                          <td className="px-4 py-2">{row.company}</td>
                          <td className="px-4 py-2">{row.jobTitle}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("map")}>
                  Back
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={!listName.trim() || isImporting}
                >
                  {isImporting ? "Importing..." : `Import ${parsedData.rows.length} Prospects`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === "complete" && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-4">
              <Check className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Import Complete!</h3>
            <p className="text-muted-foreground mb-6">
              Your prospects have been successfully imported.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/prospects">
                <Button>View Prospects</Button>
              </Link>
              <Button variant="outline" onClick={() => {
                setStep("upload");
                setParsedData(null);
                setMapping(null);
                setListName("");
              }}>
                Import More
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
