import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Send, Trash2, Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatMessage } from "@/components/ChatMessage";
import { StarterQuestions } from "@/components/StarterQuestions";
import { VirtualAvatar } from "@/components/VirtualAvatar";
import { streamChat, ChatError } from "@/lib/chatClient";

const STORAGE_KEY = "ask-me:transcript";

export const AskMe = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);

  // Restore prior in-tab session (sessionStorage, not localStorage — fresh tab = fresh chat)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) setMessages(JSON.parse(stored));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* ignore */
    }
  }, [messages]);

  // Auto-scroll to bottom on new content
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, streamingContent]);

  // Auto-grow textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [input]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMessage = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsStreaming(true);
    setStreamingContent("");

    let accumulated = "";
    try {
      await streamChat(nextMessages, {
        onToken: (token) => {
          accumulated += token;
          setStreamingContent(accumulated);
        },
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: accumulated },
      ]);
    } catch (err) {
      const message =
        err instanceof ChatError
          ? err.message
          : "Something went wrong reaching the agent. Try again in a moment.";
      // Render the failure as a visible assistant message so the user always
      // sees a response. Keep the user's message on screen (don't wipe the
      // conversation — that looked like a refresh).
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: message, isError: true },
      ]);
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setStreamingContent("");
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const isEmpty = messages.length === 0 && !isStreaming;

  // Drive the avatar from existing chat state: waiting for the first token →
  // "thinking"; tokens arriving → "speaking"; otherwise "idle".
  const avatarState = !isStreaming
    ? "idle"
    : streamingContent
      ? "speaking"
      : "thinking";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main" className="flex-1 pt-28 pb-16">
        <div className="wrap max-w-[56rem]">
          <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <VirtualAvatar state={avatarState} size={88} />
            <div>
              <h1 className="text-4xl font-extrabold tracking-[-0.03em] md:text-5xl">Ask Virtual Johnson</h1>
              <p className="mt-3 max-w-[36rem] leading-relaxed text-muted-foreground">
                An AI that has read my CV, blog posts and projects. Ask about my experience, my stack, or anything I've built.
              </p>
            </div>
          </header>

          <div className="sheet mt-8 flex h-[62vh] min-h-[26rem] flex-col">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 md:px-6">
              <p className="readout text-muted-foreground">
                <span
                  className={`mr-2 inline-block h-2 w-2 rounded-full align-[1px] ${isStreaming ? "bg-live" : "bg-border"}`}
                  aria-hidden="true"
                />
                {isStreaming ? (streamingContent ? "Replying" : "Thinking") : "Ready"} · RAG over CV and posts
              </p>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>

            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-6 md:px-6" aria-live="polite">
              {isEmpty ? (
                // mt-auto, not justify-end: bottom-aligned when there's room, but on a short
                // phone screen the overflow stays scrollable instead of spilling out of reach.
                <div className="flex min-h-full flex-col gap-5">
                  <p className="mt-auto max-w-[34rem] text-muted-foreground">
                    Start with one of these, or type your own question below. Any language works.
                  </p>
                  <StarterQuestions onPick={sendMessage} disabled={isStreaming} />
                </div>
              ) : (
                <>
                  {messages.map((m, i) => (
                    <ChatMessage key={i} role={m.role} content={m.content} isError={m.isError} />
                  ))}
                  {isStreaming && <ChatMessage role="assistant" content={streamingContent} isStreaming />}
                </>
              )}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-border p-3 md:p-4">
              <label htmlFor="ask-input" className="sr-only">Your question</label>
              <div className="flex items-end gap-2">
                <textarea
                  id="ask-input"
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything…"
                  rows={1}
                  disabled={isStreaming}
                  className="field flex-1 resize-none"
                />
                <button type="submit" disabled={isStreaming || !input.trim()} aria-label="Send message" className="key key-primary h-11 w-11 !p-0">
                  <Send size={17} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>

          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Answers are AI-generated and can be wrong. For anything important,{" "}
              <Link to="/#contact" className="font-semibold text-primary underline">send me a message</Link>.
            </span>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};
