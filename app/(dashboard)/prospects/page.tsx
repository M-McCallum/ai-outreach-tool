import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Users, Upload } from "lucide-react";

export default function ProspectsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prospects</h1>
          <p className="text-muted-foreground">
            Manage your prospect lists and contacts
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/prospects/import">
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Import CSV
            </Button>
          </Link>
          <Link href="/prospects/lists">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New List
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Prospects</CardTitle>
          <CardDescription>View and manage all your prospects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No prospects yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Import prospects from a CSV file to get started.
            </p>
            <Link href="/prospects/import">
              <Button className="mt-4">
                <Upload className="mr-2 h-4 w-4" />
                Import Prospects
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
