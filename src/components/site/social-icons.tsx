// أيقونات التواصل الاجتماعي — SVG مضمّنة
// (أيقونات العلامات التجارية غير متوفرة في lucide-react الحديثة)

export function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M13.5 21v-7.2h2.4l.36-2.8H13.5V9.2c0-.81.22-1.36 1.39-1.36h1.48V5.35c-.26-.03-1.14-.11-2.16-.11-2.14 0-3.61 1.3-3.61 3.7V11H8.2v2.8h2.4V21h2.9z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 3c.35 1.9 1.62 3.4 3.9 3.6v3.03c-1.5.06-2.8-.35-3.9-1.12v6.34c0 3.66-2.77 6.15-6.13 6.15-3.32 0-5.97-2.6-5.97-5.9 0-3.45 2.96-5.97 6.42-5.77v3.2c-.3-.06-.6-.09-.9-.09-1.6 0-2.86 1.24-2.86 2.77 0 1.5 1.2 2.7 2.7 2.7 1.6 0 2.83-1.16 2.83-2.98V3h3.9z" />
    </svg>
  );
}
