"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Bot, MessageSquare, X, Send, Wallet, TrendingUp, AlertTriangle, Loader2 } from "lucide-react";
import { getAssistantResponse } from "@/app/actions/assistant";
import { cn } from "@/lib/utils";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import type { Product, Sale, Supplier, PurchaseOrder } from "@/lib/types";


type Message = {
    type: 'user' | 'assistant';
    content: React.ReactNode;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { type: 'assistant', content: 'How can I help you today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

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
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (message?: string) => {
    const messageToSend = message || inputValue;
    if (!messageToSend.trim() || isLoading) return;

    const userMessage: Message = { type: 'user', content: messageToSend };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    const plainContext = {
      products: products?.map(p => ({ ...p, createdAt: p.createdAt?.toDate ? p.createdAt.toDate().toISOString() : p.createdAt, updatedAt: p.updatedAt?.toDate ? p.updatedAt.toDate().toISOString() : p.updatedAt })),
      sales: sales?.map(s => ({ ...s, createdAt: s.createdAt?.toDate ? s.createdAt.toDate().toISOString() : s.createdAt })),
      suppliers: suppliers?.map(s => ({ ...s, createdAt: s.createdAt?.toDate ? s.createdAt.toDate().toISOString() : s.createdAt })),
      purchaseOrders: purchaseOrders?.map(po => ({ ...po, createdAt: po.createdAt?.toDate ? po.createdAt.toDate().toISOString() : po.createdAt, orderDate: po.orderDate?.toDate ? po.orderDate.toDate().toISOString() : po.orderDate })),
    };
    
    const result = await getAssistantResponse(messageToSend, plainContext);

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

  const handleQuickQuery = (query: string) => {
    if (isOpen) {
      handleSendMessage(query);
    } else {
      setIsOpen(true);
      // We will send the message once the widget is open via useEffect
      setInputValue(query);
    }
  }

  useEffect(() => {
      if (isOpen && inputValue && messages.length === 1) {
          handleSendMessage(inputValue);
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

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
            <CardContent ref={scrollAreaRef} className="p-4 space-y-6 flex-1 overflow-y-auto bg-background">
                {messages.map((message, index) => (
                     <div key={index} className={cn("flex items-end gap-2", message.type === 'user' ? 'justify-end' : '')}>
                        {message.type === 'assistant' && (
                            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                <Bot className="h-5 w-5 text-primary" />
                            </div>
                        )}
                        <div className={cn(
                            "max-w-[85%] space-y-1", 
                            message.type === 'user' ? 'text-right' : ''
                        )}>
                            <div className={cn(
                                "rounded-lg p-3 text-sm whitespace-pre-wrap",
                                message.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                            )}>
                                {message.content}
                            </div>
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex items-end gap-2">
                        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                            <Bot className="h-5 w-5 text-primary" />
                        </div>
                        <div className="max-w-xs space-y-1">
                            <div className="rounded-lg bg-muted p-3 text-sm flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Assistant is thinking...</span>
                            </div>
                        </div>
                    </div>
                )}
                 {messages.length <=1 && !isLoading && (
                    <div className="pt-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-2">QUICK INSIGHTS</p>
                        <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="h-auto py-1 px-3" onClick={() => handleQuickQuery("What's my total inventory value?")}>
                            <Wallet className="mr-2 h-3 w-3" /> Check KES Stock Value
                        </Button>
                        <Button variant="outline" size="sm" className="h-auto py-1 px-3" onClick={() => handleQuickQuery("What were my top 5 recent sales?")}>
                            <TrendingUp className="mr-2 h-3 w-3" /> Recent Sales
                        </Button>
                        <Button variant="outline" size="sm" className="h-auto py-1 px-3" onClick={() => handleQuickQuery("Which items are low on stock?")}>
                            <AlertTriangle className="mr-2 h-3 w-3" /> Low Stock Items
                        </Button>
                        </div>
                    </div>
                )}
            </CardContent>
            <div className="border-t p-4 bg-background rounded-b-xl">
              <div className="relative">
                <Textarea
                  placeholder="Ask a question..."
                  className="pr-12 min-h-[48px] resize-none"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                    }
                  }}
                  disabled={isLoading}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                  <Button size="icon" className="w-8 h-8" onClick={() => handleSendMessage()} disabled={!inputValue.trim() || isLoading}>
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
