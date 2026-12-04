interface ShinyTextProps {
  text: string;
  className?: string;
}

/**
 * Subtle metallic sheen sweep over dark-surface badges and pills.
 */
export function ShinyText({ text, className = '' }: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent animate-shiny-text ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(110deg, #D6B979 0%, #D6B979 40%, #FFF7DC 50%, #D6B979 60%, #D6B979 100%)',
      }}
    >
      {text}
    </span>
  );
}
