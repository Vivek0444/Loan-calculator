"use client";

import { useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { sendAdvisorMessageAction } from "@/app/actions/advisor-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ADVISOR_DISCLAIMER } from "@/lib/advisor/guardrails";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "What's my approval chance?",
  "How can I improve my score?",
  "What documents do I need?",
  "Which lenders match me?",
];

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm your LoanPilot AI advisor. Ask me about your eligibility score, how to improve it, " +
    "documents you'll need, or the lenders matched to your profile.",
};

export function ChatWindow({ resultId }: { resultId?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  };

  const sendMessage = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || sending) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    setError(null);
    scrollToBottom();

    const result = await sendAdvisorMessageAction({
      messages: nextMessages.filter((message) => message !== WELCOME_MESSAGE),
      resultId,
    });

    setSending(false);

    if (!result.success || !result.reply) {
      setError(result.error ?? "Something went wrong. Please try again.");
      return;
    }

    setMessages([...nextMessages, { role: "assistant", content: result.reply }]);
    scrollToBottom();
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <Card className="flex h-[70vh] flex-col overflow-hidden">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn("flex items-start gap-3", message.role === "user" && "flex-row-reverse")}
          >
            <div
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full",
                message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
              )}
            >
              {message.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
            </div>
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line",
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground",
              )}
            >
              {message.content}
            </div>
          </div>
        ))}

        {sending ? (
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
              <Bot className="size-4" />
            </div>
            <div className="rounded-2xl bg-secondary px-4 py-2.5 text-sm text-muted-foreground">
              Thinking...
            </div>
          </div>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>

      {messages.length <= 1 ? (
        <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3 sm:px-6">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendMessage(prompt)}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {prompt}
            </button>
          ))}
        </div>
      ) : null}

      <CardContent className="border-t border-border p-3 sm:p-4">
        <form onSubmit={onSubmit} className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about your eligibility, documents, EMI..."
            rows={1}
            className="max-h-32 min-h-10 resize-none"
          />
          <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label="Send message">
            <Send className="size-4" />
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">{ADVISOR_DISCLAIMER}</p>
      </CardContent>
    </Card>
  );
}
