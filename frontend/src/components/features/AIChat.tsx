import { useState, useRef, useEffect } from 'react';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Input } from '@components/ui/input';
import { Label } from '@components/ui/label';
import { Textarea } from '@components/ui/textarea';
import { Send, Bot, User, Loader2, Settings } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@components/ui/dialog';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIConfig {
  apiHost: string;
  apiKey: string;
  model: string;
}

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState<AIConfig>({
    apiHost: localStorage.getItem('ai_api_host') || 'http://localhost:11434',
    apiKey: localStorage.getItem('ai_api_key') || '',
    model: localStorage.getItem('ai_model') || 'llama2',
  });
  const [tempConfig, setTempConfig] = useState(config);
  const [configOpen, setConfigOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const saveConfig = () => {
    setConfig(tempConfig);
    localStorage.setItem('ai_api_host', tempConfig.apiHost);
    localStorage.setItem('ai_api_key', tempConfig.apiKey);
    localStorage.setItem('ai_model', tempConfig.model);
    setConfigOpen(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Detect API type based on host
      const isOllama = config.apiHost.includes('localhost') ||
                       config.apiHost.includes('127.0.0.1') ||
                       config.apiHost.includes('ollama');

      let response;

      if (isOllama) {
        // Ollama API
        response = await fetch(`${config.apiHost}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: config.model,
            messages: messages
              .concat(userMessage)
              .map((m) => ({ role: m.role, content: m.content })),
            stream: false,
          }),
        });
      } else {
        // OpenAI-compatible API
        response = await fetch(`${config.apiHost}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(config.apiKey && { Authorization: `Bearer ${config.apiKey}` }),
          },
          body: JSON.stringify({
            model: config.model,
            messages: messages
              .concat(userMessage)
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        });
      }

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      let assistantContent = '';

      if (isOllama) {
        assistantContent = data.message?.content || 'No response';
      } else {
        assistantContent = data.choices?.[0]?.message?.content || 'No response';
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('AI Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}. Please check your API configuration.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card className="flex h-[600px] flex-col rounded-2xl">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="size-4" />
          AI Assistant
        </CardTitle>
        <Dialog open={configOpen} onOpenChange={setConfigOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Settings className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>AI Configuration</DialogTitle>
              <DialogDescription>
                Configure your AI API settings. Works with OpenAI, Anthropic, or local models like Ollama.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="api-host">API Host</Label>
                <Input
                  id="api-host"
                  placeholder="http://localhost:11434 or https://api.openai.com"
                  value={tempConfig.apiHost}
                  onChange={(e) => setTempConfig({ ...tempConfig, apiHost: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  For Ollama: http://localhost:11434
                  <br />
                  For OpenAI: https://api.openai.com
                  <br />
                  For Anthropic: https://api.anthropic.com
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key (optional for local)</Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="sk-..."
                  value={tempConfig.apiKey}
                  onChange={(e) => setTempConfig({ ...tempConfig, apiKey: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Not required for Ollama or other local models
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model Name</Label>
                <Input
                  id="model"
                  placeholder="llama2, gpt-4, claude-3-opus-20240229"
                  value={tempConfig.model}
                  onChange={(e) => setTempConfig({ ...tempConfig, model: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Examples: llama2, mistral, gpt-4, gpt-3.5-turbo, claude-3-opus-20240229
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfigOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveConfig}>Save Configuration</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col overflow-hidden p-3">
        <div className="mb-3 flex-1 space-y-3 overflow-y-auto rounded-lg bg-muted/30 p-3">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Bot className="mb-3 size-12 text-muted-foreground" />
              <h3 className="text-sm font-medium">Start a conversation</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Ask questions about the video, course material, or anything else
              </p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Bot className="size-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    <p className="mt-1 text-xs opacity-70">
                      {message.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {message.role === 'user' && (
                    <div className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                      <User className="size-4" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Bot className="size-4" />
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-2">
                    <Loader2 className="size-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div className="flex gap-2">
          <Textarea
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="h-[44px] w-[44px] shrink-0 p-0"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
