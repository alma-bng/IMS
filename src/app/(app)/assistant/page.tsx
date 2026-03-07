
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function AssistantPage() {
    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <Card className="max-w-xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="text-primary" />
                        IMS Assistant has moved!
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">
                        The AI Assistant is now available as a chat widget on every page.
                        Click the chat icon in the bottom-right corner to start a conversation.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
