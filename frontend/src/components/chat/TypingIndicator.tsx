export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-2">
      <span className="h-2.5 w-2.5 animate-[bounce_1.4s_infinite] rounded-full bg-accent-300/90 [animation-delay:-0.2s]" />
      <span className="h-2.5 w-2.5 animate-[bounce_1.4s_infinite] rounded-full bg-accent-300/70 [animation-delay:-0.1s]" />
      <span className="h-2.5 w-2.5 animate-[bounce_1.4s_infinite] rounded-full bg-accent-300/50" />
    </div>
  );
}