export function LoadingState({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="py-12 text-center text-[#343A38]/75 flex flex-col items-center gap-3" role="status">
      <div
        className="h-6 w-6 animate-spin rounded-full border-2 border-[#183B3A]/20 border-t-[#183B3A]"
        aria-hidden="true"
      />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border border-[#D77D61]/40 bg-[#D77D61]/10 p-4 text-sm text-[#183B3A]"
      role="alert"
    >
      <strong className="font-semibold text-[#D77D61]">Something went wrong: </strong>
      {message}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-[#183B3A]/10 bg-white p-10 text-center text-[#343A38]/80">
      {message}
    </div>
  );
}
