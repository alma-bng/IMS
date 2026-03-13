'use client';

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot, User, Send, Wallet, TrendingUp, AlertTriangle, Loader2, Truck } from "lucide-react";
import { getAssistantResponse } from "@/app/actions/assistant";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import type { Product, Sale, Supplier, PurchaseOrder } from "@/lib/types";

type Message = {
    type: 'user' | 'assistant';
    content: React.ReactNode;
};

export default function AssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        { type: 'assistant', content: 'Hello! I am your AI-powered Inventory Management Assistant. How can I help you today?' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const viewportRef = useRef<HTMLDivElement>(null);

    const firestore = useFirestore();

    // Fetch live data for the AI assistant's context
    const productsRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
    const { data: products } = useCollection<Product>(productsRef);

    const salesRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'sales'), orderBy('createdAt', 'desc'), limit(20)) : null, [firestore]);
    const { data: sales } = useCollection<Sale>(salesRef);

    const suppliersRef = useMemoFirebase(() => firestore ? collection(firestore, 'suppliers') : null, [firestore]);
    const { data: suppliers } = useCollection<Supplier>(suppliersRef);

    const purchaseOrdersRef = useMemoFirebase(() => firestore ? query(collection(firestore, 'purchaseOrders'), orderBy('createdAt', 'desc'), limit(20)) : null, [firestore]);
    const { data: purchaseOrders } = useCollection<PurchaseOrder>(purchaseOrdersRef);

    useEffect(() => {
        if (viewportRef.current) {
            viewportRef.current.scrollTo({
                top: viewportRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages, isLoading]);

    const handleSendMessage = async (message: string) => {
        if (!message.trim() || isLoading) return;

        const userMessage: Message = { type: 'user', content: message };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);
        
        const plainContext = {
            products: products?.map(p => ({ ...p, createdAt: p.createdAt?.toDate ? p.createdAt.toDate().toISOString() : p.createdAt, updatedAt: p.updatedAt?.toDate ? p.updatedAt.toDate().toISOString() : p.updatedAt })),
            sales: sales?.map(s => ({ ...s, createdAt: s.createdAt?.toDate ? s.createdAt.toDate().toISOString() : s.createdAt })),
            suppliers: suppliers?.map(s => ({ ...s, createdAt: s.createdAt?.toDate ? s.createdAt.toDate().toISOString() : s.createdAt })),
            purchaseOrders: purchaseOrders?.map(po => ({ ...po, createdAt: po.createdAt?.toDate ? po.createdAt.toDate().toISOString() : po.createdAt, orderDate: po.orderDate?.toDate ? po.orderDate.toDate().toISOString() : po.orderDate })),
        };
        
        const result = await getAssistantResponse(message, plainContext);

        let assistantMessageContent: React.ReactNode;
        if (result.error) {
            assistantMessageContent = ( <p className="text-destructive">Sorry, something went wrong: {result.error}</p> );
        } else {
            assistantMessageContent = result.response;
        }
        
        const assistantResponse: Message = { type: 'assistant', content: assistantMessageContent };
        setMessages(prev => [...prev, assistantResponse]);
        setIsLoading(false);
    };

    const QuickQueryButton = ({ query, icon: Icon }: { query: string, icon: React.FC<any> }) => (
        <Button variant="outline" className="justify-start text-left h-auto py-3" onClick={() => handleSendMessage(query)}>
            <Icon className="mr-3 h-5 w-5 text-primary" />
            <span className="text-sm">{query}</span>
        </Button>
    );

    return (
        <div className="flex h-[calc(100vh-5rem)] flex-col bg-muted/20">
            <div className="flex-1 overflow-y-auto" ref={viewportRef}>
                    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
                        {messages.map((message, index) => (
                            <div key={index} className={cn("flex items-start gap-4", message.type === 'user' ? 'justify-end' : '')}>
                                {message.type === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                                        <Bot className="h-5 w-5" />
                                    </div>
                                )}
                                <div className={cn(
                                    "max-w-xl space-y-1 p-4 rounded-lg shadow-sm",
                                    message.type === 'user' 
                                        ? 'bg-primary text-primary-foreground rounded-br-none' 
                                        : 'bg-background rounded-bl-none'
                                )}>
                                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                                </div>
                                {message.type === 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-background border flex items-center justify-center flex-shrink-0">
                                        <User className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex items-start gap-4">
                                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                                    <Bot className="h-5 w-5" />
                                </div>
                                <div className="max-w-xl space-y-1 p-4 rounded-lg bg-background rounded-bl-none flex items-center gap-2 text-muted-foreground shadow-sm">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Assistant is thinking...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {messages.length <= 1 && !isLoading && (
                        <div className="max-w-3xl mx-auto px-4 py-8">
                             <div className="text-center pb-8">
                                <Bot className="mx-auto h-12 w-12 text-muted-foreground/50" />
                                <h2 className="mt-4 text-2xl font-semibold">How can I help you?</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <QuickQueryButton query="What's my total inventory value?" icon={Wallet} />
                                <QuickQueryButton query="What were my top 5 recent sales?" icon={TrendingUp} />
                                <QuickQueryButton query="Which items are low on stock?" icon={AlertTriangle} />
                                <QuickQueryButton query="Summarize all active suppliers" icon={Truck} />
                            </div>
                        </div>
                    )}
            </div>

            <div className="bg-background/80 backdrop-blur-sm border-t">
                <div className="max-w-3xl mx-auto p-4">
                    <div className="relative">
                        <Textarea
                            placeholder="Ask about inventory, sales, suppliers, or anything else..."
                            className="pr-16 min-h-[52px] resize-none"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage(inputValue);
                                }
                            }}
                            disabled={isLoading}
                        />
                        <Button size="icon" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => handleSendMessage(inputValue)} disabled={!inputValue.trim() || isLoading}>
                            <Send className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
