import { Mail, MessageCircle, CheckCircle2, ExternalLink } from 'lucide-react';

export default function ForwardBanner({ message, forward, className = '' }) {
  if (!message && !forward) return null;

  return (
    <div
      className={`rounded-2xl border border-emerald-600/25 bg-emerald-50/85 p-4 text-left space-y-3 ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
        <p className="text-sm text-emerald-800 leading-relaxed">{message}</p>
      </div>

      {forward && (
        <div className="pt-2 border-t border-emerald-600/15 space-y-2">
          <p className="text-xs font-medium text-emerald-800">
            Saved in database and Admin inbox. You can also send a copy directly:
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={forward.gmailComposeUrl || forward.gmailUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-900  text-white text-xs font-medium transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Send to Gmail
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <a
              href={forward.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-700  text-white text-xs font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp {forward.societyPhone}
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
