'use client';

import React, { useState, useRef, useEffect } from 'react';
import { chatbotService } from '@/lib/api-services';
import { ChatMessage, ChatbotResponse } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, X, Send, MessageCircle } from 'lucide-react';

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const toggle = () => setOpen((v) => !v);

  const send = async () => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { role: 'user', content: text.trim(), timestamp: new Date().toISOString() } as any;
    setMessages((m) => [...m, userMsg]);
    setText('');
    setSending(true);
    try {
      const res: ChatbotResponse = await chatbotService.sendMessage(userMsg.content as string);
      // If backend returned a proper reply use it, otherwise treat as error
      if (res && (res.reply || typeof res === 'string')) {
        const botMsg: ChatMessage = { role: 'assistant', content: (res.reply as string) ?? String(res), timestamp: new Date().toISOString() } as any;
        setMessages((m) => [...m, botMsg]);
      } else {
        throw new Error('Empty chatbot response');
      }
    } catch (err: any) {
      // Try to extract a helpful message from axios-style error objects
      let msg = 'Sorry, something went wrong.';
      try {
        const data = err?.response?.data ?? err?.data ?? null;
        if (data) {
          if (typeof data === 'string') msg = data;
          else if (data.reply) msg = data.reply;
          else if (data.detail) msg = data.detail;
          else if (data.message) msg = data.message;
          else msg = JSON.stringify(data);
        } else if (err?.message) {
          msg = err.message;
        }
      } catch (e) {
        // fallback to generic
      }

      const errMsg: ChatMessage = { role: 'assistant', content: msg, timestamp: new Date().toISOString() } as any;
      setMessages((m) => [...m, errMsg]);
      console.error('Chat send error', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      {/* Floating button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="flex items-end">
          {open && (
            <div className="w-80 md:w-96 bg-white shadow-lg rounded-lg overflow-hidden mb-3">
              <div className="flex items-center justify-between px-3 py-2 bg-blue-600 text-white">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  <span className="font-medium">Chat Assistant</span>
                </div>
                <button onClick={toggle} aria-label="Close chat">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div ref={listRef} className="h-64 overflow-auto p-3 space-y-2 bg-slate-50">
                {messages.length === 0 && <div className="text-sm text-slate-500">Say hi — ask about jobs, programs, or your profile.</div>}
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-900 border'} px-3 py-2 rounded-md max-w-[80%] shadow-sm`}>
                      <div className="text-sm whitespace-pre-wrap">{m.content}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t bg-white">
                <div className="flex gap-2">
                  <Input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
                  />
                  <Button onClick={send} disabled={sending}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={toggle}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg flex items-center justify-center"
            aria-label="Open chat"
            title="Chat Assistant"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatWidget;
