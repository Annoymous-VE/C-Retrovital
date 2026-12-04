import { ThreeLoader } from './ThreeLoader';

export function LoadingState({
  message = 'Loading…',
  size = 'md',
}: {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  return <ThreeLoader message={message} size={size} />;
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border border-[#B54E33]/40 bg-[#B54E33]/10 p-4 text-sm text-[#153534]"
      role="alert"
    >
      <strong className="font-semibold text-[#B54E33]">Something went wrong: </strong>
      {message}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-[#153534]/10 bg-white p-10 text-center text-[#4E5653]">
      {message}
    </div>
  );
}
