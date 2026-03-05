
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Bot, MessageSquare, X, Send, Wallet, TrendingUp, AlertTriangle } from "lucide-react";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {!isOpen && (
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50 animate-chat-widget-in"
          onClick={() => setIsOpen(true)}
          aria-label="Open chat"
        >
          <MessageSquare className="h-8 w-8" />
        </Button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 animate-chat-widget-in">
          <Card className="w-96 shadow-2xl rounded-xl flex flex-col h-[60vh] max-h-[700px]">
            <CardHeader className="flex flex-row items-start bg-primary text-primary-foreground p-4 rounded-t-xl">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Bot className="h-7 w-7" />
                  <span className="absolute -bottom-1 -right-1 block h-3 w-3 rounded-full border-2 border-primary bg-green-500" />
                </div>
                <div>
                  <CardTitle className="text-base">IMS Assistant</CardTitle>
                  <CardDescription className="text-primary-foreground/80 text-xs">Online • Powered by AI</CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-7 w-7 text-primary-foreground hover:bg-primary/80"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-6 flex-1 overflow-y-auto bg-background">
              <div className="flex items-end gap-2">
                <div className="max-w-xs space-y-1">
                  <div className="rounded-lg bg-muted p-3 text-sm">
                    <p>How can I help you today?</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Just now</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">QUICK INSIGHTS</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="h-auto py-1 px-3">
                    <Wallet className="mr-2 h-3 w-3" /> Check KES Stock Value
                  </Button>
                  <Button variant="outline" size="sm" className="h-auto py-1 px-3">
                    <TrendingUp className="mr-2 h-3 w-3" /> M-Pesa Sales Today
                  </Button>
                  <Button variant="outline" size="sm" className="h-auto py-1 px-3">
                    <AlertTriangle className="mr-2 h-3 w-3" /> Low Stock Items
                  </Button>
                </div>
              </div>
            </CardContent>
            <div className="border-t p-4 bg-background rounded-b-xl">
              <div className="relative">
                <Textarea
                  placeholder="Ask a question in natural language..."
                  className="pr-12 min-h-[48px] resize-none"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                  <Button size="icon" className="w-8 h-8">
                      <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
                <p className="text-xs text-muted-foreground text-center pt-2">
                  Press Enter to send
                </p>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
