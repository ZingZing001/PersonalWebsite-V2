import ReactMarkdown from "react-markdown";
import { AlertTriangle } from "lucide-react";
import pfp from "@/assets/Profile_Pic.jpg";

const Face = () => (
  <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-border">
    <img src={pfp} alt="" className="h-full w-full object-cover" style={{ transform: "scale(1.7)", transformOrigin: "50% 18%" }} />
  </div>
);

export const ChatMessage = ({ role, content, isStreaming = false, isError = false }) => {
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-[2px] bg-foreground px-4 py-2.5 leading-relaxed text-background md:max-w-[75%]">
          {content}
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex gap-3" role="alert">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-live">
          <AlertTriangle className="h-4 w-4 text-foreground" aria-hidden="true" />
        </div>
        <p className="max-w-[85%] whitespace-pre-wrap rounded-[2px] border border-live bg-live/10 px-4 py-2.5 leading-relaxed md:max-w-[75%]">
          {content}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Face />
      <div className="max-w-[85%] rounded-[2px] border border-border bg-background px-4 py-2.5 md:max-w-[75%]">
        {content ? (
          <div className="prose prose-sm max-w-none text-foreground dark:prose-invert md:prose-base prose-p:my-2 prose-p:leading-relaxed prose-ul:my-2 prose-li:my-1 prose-strong:text-foreground prose-a:text-primary prose-code:before:content-none prose-code:after:content-none">
            <ReactMarkdown>{content}</ReactMarkdown>
            {isStreaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-live align-middle" aria-hidden="true" />}
          </div>
        ) : (
          <p className="readout flex items-center gap-1.5 py-1 text-muted-foreground">
            Thinking
            {[0, 1, 2].map((i) => (
              <span key={i} className="avatar-dot inline-block h-1 w-1 rounded-full bg-foreground" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </p>
        )}
      </div>
    </div>
  );
};
