'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { chatbotService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage, ChatbotAction, ChatbotResponse } from '@/lib/types';
import { Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ChatPage() {
  useAuthGuard(['job_seeker', 'student']);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<ChatbotResponse | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const router = useRouter();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage = text.trim();
    setInput('');
    setErrorMessage(null);

    if (process.env.NODE_ENV !== 'production') {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      console.log('Chatbot outgoing message:', userMessage);
      console.log('Chatbot API base URL:', apiBase);
    }

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        content: userMessage,
      },
    ]);

    setLoading(true);
    try {
      const response = await chatbotService.sendMessage(userMessage);

      if (process.env.NODE_ENV !== 'production') {
        console.log('Chatbot response:', response);
      }

      setLastResponse(response);

      if (process.env.NODE_ENV !== 'production') {
        console.log('Chatbot intent:', response.intent);
        console.log('Chatbot meta source:', response.meta?.source);
        console.log('Chatbot actions:', response.actions);
      }
      // Sanitize assistant reply using helper
      const cleanReply = sanitizeText(String(response.reply || ''));

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: cleanReply,
        },
      ]);
    } catch (error: any) {
      const status = error?.response?.status;
      const detail = error?.response?.data?.detail;
      let message = 'Failed to send message. Please try again.';

      if (!error?.response) {
        message = 'Cannot reach server. Check backend URL and CORS.';
      } else if (status === 401 || status === 403) {
        message = 'Session expired. Please log in again.';
      } else if (detail) {
        message = typeof detail === 'string' ? detail : JSON.stringify(detail);
      }

      setErrorMessage(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Extract readable summaries from raw object-like strings (JSON or Python repr)
  const sanitizeText = (rawText: string) => {
    let text = String(rawText || '');

    // Match {...} blocks non-greedy across lines
    const blocks = text.match(/\{[\s\S]*?\}/g) || [];
    for (const block of blocks) {
      let replacement = block;
      // Try to parse as JSON after normalizing single quotes -> double quotes
      try {
        // Normalize Python-style reprs to JSON-like strings:
        // - convert single quotes to double quotes
        // - remove trailing commas before closing braces/brackets
        // - convert True/False/None to true/false/null
        let normalized = block.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ');
        normalized = normalized.replace(/'/g, '"');
        normalized = normalized.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
        normalized = normalized.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null');
        // Quote unquoted keys: { key: 1 } -> { "key": 1 }
        normalized = normalized.replace(/([,{\s])(\w+)\s*:/g, '$1"$2":');
        const parsed = JSON.parse(normalized);
        if (parsed && typeof parsed === 'object') {
          // Job-like object
          if (parsed.job_title || parsed.match_percentage) {
            const title = parsed.job_title || parsed.title || parsed.job || parsed.program || parsed.program_name;
            const pct = parsed.match_percentage !== undefined ? ` (${parsed.match_percentage}% match)` : '';
            const desc = parsed.description ? ` — ${parsed.description}` : '';
            replacement = `${title || 'Recommendation'}${pct}${desc}`;
          } else if (parsed.program || parsed.program_name) {
            const title = parsed.program || parsed.program_name;
            const desc = parsed.description ? ` — ${parsed.description}` : '';
            replacement = `${title}${desc}`;
          } else if (parsed.text || parsed.label) {
            replacement = parsed.text || parsed.label;
          } else {
            replacement = JSON.stringify(parsed);
          }
        }
      } catch (_e) {
        // Fallback regex extraction for common keys in Python repr
        const jobMatch = block.match(/job_title\s*[:=]\s*['\"]([^'\"]+)['\"]/i);
        if (jobMatch) {
          const title = jobMatch[1];
          const pctMatch = block.match(/match_percentage\s*[:=]\s*(\d+)/i);
          const pct = pctMatch ? ` (${pctMatch[1]}% match)` : '';
          const descMatch = block.match(/description\s*[:=]\s*['\"]([^'\"]+)['\"]/i);
          const desc = descMatch ? ` — ${descMatch[1]}` : '';
          replacement = `${title}${pct}${desc}`;
        } else {
          const progMatch = block.match(/program\s*[:=]\s*['\"]([^'\"]+)['\"]/i);
          if (progMatch) {
            const title = progMatch[1];
            const descMatch = block.match(/description\s*[:=]\s*['\"]([^'\"]+)['\"]/i);
            const desc = descMatch ? ` — ${descMatch[1]}` : '';
            replacement = `${title}${desc}`;
          }
        }
      }

      text = text.replace(block, replacement);
    }

    // Also sanitize lines that are standalone dict-like strings (one per line)
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i].trim();
      if (ln.startsWith('{') && ln.endsWith('}')) {
        lines[i] = sanitizeText(ln);
      }
    }
    text = lines.join('\n');

    return text;
  };

  const handleSend = async () => {
    await sendMessage(input);
  };

  const handleSuggestionClick = async (suggestion: string) => {
    await sendMessage(suggestion);
  };

  const handleActionClick = (action: ChatbotAction) => {
    if (action.type === 'navigate' && action.payload?.path) {
      const rawPath = String(action.payload.path);
      // Remap backend paths to actual frontend routes
      const pathMap: Record<string, string> = {
        '/resume': '/app/profile',
        '/profile': '/app/profile',
        '/programs/recommended': '/app/jobseeker/programs',
        '/jobs/recommended': '/app/jobseeker/jobs/recommended',
        '/jobs': '/app/jobseeker/jobs',
        '/programs': '/app/jobseeker/programs',
        '/notifications': '/app/jobseeker/notifications',
        '/chat': '/app/jobseeker/chat',
      };
      const targetPath = pathMap[rawPath] || rawPath;
      router.push(targetPath);
      return;
    }

    toast({
      title: 'Action not supported',
      description: action.label,
    });
  };

  return (
    <div className="h-screen flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Career Assistant</h1>
        <p className="text-slate-600 mt-2">Get career advice and job search guidance</p>
      </div>

      {/* Chat Container */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-md px-4 py-3 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                <p className="text-sm">{message.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 text-slate-900 px-4 py-3 rounded-lg flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-slate-200 p-4 bg-slate-50">
          {errorMessage && (
            <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          {lastResponse?.suggestions?.length ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {lastResponse.suggestions.map((suggestion) => {
                // Suggestions can sometimes be returned as JSON-like strings
                // (or Python repr with single quotes). Try to extract a clean
                // display text. If parsing fails, fall back to the raw string.
                let suggestionText = String(suggestion);
                try {
                  // Normalize single quotes to double quotes for JSON.parse
                  const normalized = suggestionText.trim().startsWith('{')
                    ? suggestionText.replace(/'/g, '"')
                    : suggestionText;
                  const maybe = JSON.parse(normalized);
                  if (maybe && typeof maybe === 'object') {
                    if (typeof maybe.text === 'string') suggestionText = maybe.text;
                    else if (typeof maybe.label === 'string') suggestionText = maybe.label;
                  }
                } catch (_e) {
                  // best-effort: try to extract text:value using regex for common Python repr
                  const m = suggestionText.match(/text\s*[:=]\s*['\"]([^'\"]+)['\"]/i);
                  if (m && m[1]) suggestionText = m[1];
                }

                return (
                  <button
                    key={`suggest-${suggestionText}-${Math.random()}`}
                    type="button"
                    className="text-xs rounded-full border border-slate-200 px-3 py-1 text-slate-600 hover:border-blue-300 hover:text-blue-700"
                    onClick={() => handleSuggestionClick(suggestionText)}
                    disabled={loading}
                  >
                    {suggestionText}
                  </button>
                );
              })}
            </div>
          ) : null}

          {lastResponse?.actions?.length ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {lastResponse.actions.map((action, index) => (
                <Button
                  key={`action-${index}`}
                  type="button"
                  variant="outline"
                  onClick={() => handleActionClick(action)}
                  disabled={loading}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          ) : null}

          <div className="flex gap-3">
            <Input
              placeholder="Ask me anything about your career..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={loading}
              className="flex-1"
            />
            <Button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-slate-600 mt-2">
            💡 Try asking: "What skills are most in-demand?" or "How do I improve my resume?"
          </p>
        </div>
      </Card>
    </div>
  );
}
