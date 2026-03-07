
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, BarChart2, AlertTriangle, Truck, FileText, Trash2, Send, Mic, Paperclip, ThumbsUp, ThumbsDown, Copy, Bot } from "lucide-react";
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { getAssistantResponse } from '@/app/actions/assistant';

const chartData = [
  { name: 'MON', volume: 28000 },
  { name: 'TUE', volume: 35000 },
  { name: 'WED', volume: 42000 },
  { name: 'THU', volume: 38000 },
  { name: 'FRI', volume: 51000 },
  { name: 'SAT', volume: 45000 },
  { name: 'SUN', volume: 32000 },
];

type Message = {
    type: 'user' | 'assistant';
    content: React.ReactNode;
    chart?: boolean;
    timestamp?: string;
};

export default function AssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            type: 'assistant',
            content: "Welcome to the IMS Assistant. I can help you with insights into your sales, inventory, and suppliers. What would you like to know?",
            timestamp: "Just now",
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMessageContent = inputValue;
        setIsSending(true);
        const userMessage: Message = { type: 'user', content: userMessageContent, timestamp: 'Just now' };
        setMessages(prev => [...prev, userMessage]);

        setInputValue('');
        
        const result = await getAssistantResponse(userMessageContent);

        let assistantMessageContent: React.ReactNode;

        if (result.error) {
            assistantMessageContent = (
                <div className="space-y-2 text-destructive">
                    <p>Sorry, something went wrong.</p>
                    <p className="text-xs">{result.error}</p>
                </div>
            );
        } else {
            assistantMessageContent = result.response;
        }
        
        const assistantResponse: Message = {
            type: 'assistant',
            content: assistantMessageContent,
            timestamp: 'Just now',
        };

        setMessages(prev => [...prev, assistantResponse]);
        setIsSending(false);
    };

    return (
        <div className="flex h-full bg-card">
            {/* Left Sidebar */}
            <aside className="w-80 border-r flex flex-col p-4 space-y-6 bg-background">
                <Button size="lg" className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    New Analysis
                </Button>
                <div className="flex-1 space-y-4 overflow-y-auto">
                    <h3 className="text-xs font-semibold text-muted-foreground tracking-wider">RECENT CONVERSATIONS</h3>
                    <nav className="space-y-1">
                        <a href="#" className="flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-primary transition-all hover:text-primary">
                            <BarChart2 className="h-4 w-4" />
                            Sales Trends
                        </a>
                        <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                            <AlertTriangle className="h-4 w-4" />
                            Inventory Alerts
                        </a>
                        <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                            <Truck className="h-4 w-4" />
                            Supplier Audit
                        </a>
                         <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                            <FileText className="h-4 w-4" />
                            Monthly Report
                        </a>
                    </nav>
                     <h3 className="text-xs font-semibold text-muted-foreground tracking-wider pt-4">SUGGESTED QUERIES</h3>
                     <div className="space-y-2">
                        <div className="border rounded-lg p-3 text-sm text-muted-foreground cursor-pointer hover:bg-muted" onClick={() => setInputValue('Top selling items in the last 7 days')}>"Top selling items in the last 7 days"</div>
                        <div className="border rounded-lg p-3 text-sm text-muted-foreground cursor-pointer hover:bg-muted" onClick={() => setInputValue('Which products are low on stock?')}>"Which products are low on stock?"</div>
                        <div className="border rounded-lg p-3 text-sm text-muted-foreground cursor-pointer hover:bg-muted" onClick={() => setInputValue('Summarize sales for this week')}>"Summarize sales for this week"</div>
                     </div>
                </div>
                <Button variant="outline" className="w-full">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear History
                </Button>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {messages.map((message, index) => (
                        <div key={index}>
                            {message.type === 'user' ? (
                               <div className="flex items-end justify-end gap-3">
                                    <div className="max-w-xl space-y-1">
                                        <div className="rounded-2xl bg-primary p-3 text-primary-foreground">
                                            <p className="text-sm">{message.content}</p>
                                        </div>
                                        <p className="text-xs text-muted-foreground text-right">{message.timestamp}</p>
                                    </div>
                               </div>
                            ) : (
                                <div className="flex items-start gap-3">
                                    <Avatar className="w-8 h-8 border">
                                        <AvatarFallback><Bot className="w-4 h-4 text-primary"/></AvatarFallback>
                                    </Avatar>
                                    <div className="max-w-2xl space-y-2">
                                        <div className="rounded-2xl border bg-background p-4 space-y-4">
                                            <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                                            {message.chart && (
                                            <Card>
                                                    <CardHeader>
                                                        <CardTitle className="text-base flex items-center gap-2">
                                                            <BarChart2 className="w-4 h-4" />
                                                            Weekly M-Pesa Volume (KES)
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="h-48 pl-2">
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <BarChart data={chartData}>
                                                                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                                                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value)/1000}k`} />
                                                                <Tooltip
                                                                    cursor={{fill: 'hsl(var(--muted))'}}
                                                                    contentStyle={{
                                                                        background: "hsl(var(--card))",
                                                                        borderColor: "hsl(var(--border))",
                                                                        borderRadius: "var(--radius)"
                                                                    }}
                                                                />
                                                                <Bar dataKey="volume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                                            </BarChart>
                                                        </ResponsiveContainer>
                                                    </CardContent>
                                            </Card>
                                            )}
                                            <Separator />
                                            <div className="flex items-center justify-between">
                                                <div className="flex gap-2">
                                                    <Button variant="outline" size="sm"><FileText className="mr-2 h-3 w-3"/>Export PDF</Button>
                                                    <Button variant="outline" size="sm"><Send className="mr-2 h-3 w-3"/>Share Report</Button>
                                                </div>
                                                <div className="flex gap-1">
                                                    <Button variant="ghost" size="icon" className="w-8 h-8"><ThumbsUp className="w-4 h-4"/></Button>
                                                    <Button variant="ghost" size="icon" className="w-8 h-8"><ThumbsDown className="w-4 h-4"/></Button>
                                                    <Button variant="ghost" size="icon" className="w-8 h-8"><Copy className="w-4 h-4"/></Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {isSending && (
                        <div className="flex items-start gap-3">
                            <Avatar className="w-8 h-8 border">
                                <AvatarFallback><Bot className="w-4 h-4 text-primary"/></AvatarFallback>
                            </Avatar>
                            <div className="max-w-2xl space-y-2">
                                <div className="rounded-2xl border bg-background p-4 space-y-4">
                                   <div className="flex items-center gap-2 text-muted-foreground">
                                        <Bot className="w-5 h-5 animate-pulse" />
                                        <span className="text-sm italic">Assistant is typing...</span>
                                   </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="border-t bg-background/95">
                    <div className="p-4">
                        <div className="relative max-w-3xl mx-auto">
                            <Textarea
                                placeholder="Ask anything about your inventory, sales, or suppliers..."
                                className="pr-28 pl-10 min-h-[48px] resize-none"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage();
                                    }
                                }}
                            />
                            <div className="absolute left-3 top-3">
                                <Button variant="ghost" size="icon" className="w-7 h-7"><Paperclip className="w-4 h-4"/></Button>
                            </div>
                            <div className="absolute right-3 top-3 flex items-center">
                                <Button variant="ghost" size="icon" className="w-7 h-7"><Mic className="w-4 h-4"/></Button>
                                <Button size="icon" className="w-8 h-8" onClick={handleSendMessage} disabled={!inputValue.trim() || isSending}>
                                    <Send className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground text-center pb-2">
                        AI-GENERATED RESPONSES CAN SOMETIMES BE INACCURATE. ALWAYS VERIFY CRITICAL BUSINESS DATA.
                    </p>
                </div>
            </main>
        </div>
    );
}
