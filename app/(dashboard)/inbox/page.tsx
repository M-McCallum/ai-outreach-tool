import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox } from "lucide-react";

export default function InboxPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inbox</h1>
        <p className="text-muted-foreground">
          View and manage email replies
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Replies</CardTitle>
          <CardDescription>Responses from your prospects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Inbox className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No replies yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Email replies from your campaigns will appear here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
