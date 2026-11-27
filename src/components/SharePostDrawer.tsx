import React, {useState} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Lock,
  MessageCircleHeart,
  Share2,
  X,
} from 'lucide-react';
import {Post} from '../types/lunora';
import {ResilientImage} from './ResilientImage';

interface SharePostDrawerProps {
  post: Post | null;
  onClose: () => void;
  onShareViaWhisper: (post: Post) => void;
  onNotify: (message: string) => void;
}

export const SharePostDrawer: React.FC<SharePostDrawerProps> = ({
  post,
  onClose,
  onShareViaWhisper,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  if (!post) return null;

  const baseOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://lunora.app';
  const shareUrl = `${baseOrigin}/?post=${encodeURIComponent(post.id)}`;
  const shareText = post.quoteText
    ? `«${post.quoteText}» — عبر LUNORA`
    : `${post.caption} — ${post.creator.name} على LUNORA`;

  const copyToClipboard = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = shareUrl;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      onNotify('تم نسخ رابط المنشور');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onNotify('تعذر النسخ التلقائي، يمكنكِ نسخ الرابط يدوياً');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `LUNORA · ${post.creator.name}`,
          text: shareText,
          url: shareUrl,
        });
        onNotify('تمت المشاركة بنجاح');
        onClose();
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          return;
        }
      }
    }
    await copyToClipboard();
  };

  const externalApps = [
    {
      name: 'واتساب',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
      accent: 'from-[#A78BFA]/20 to-[#C4B5FD]/15',
    },
    {
      name: 'تيليجرام',
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
      accent: 'from-[#8B5CF6]/20 to-[#F5C2E7]/15',
    },
    {
      name: 'منصة X',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      accent: 'from-[#C4B5FD]/20 to-[#F472B6]/15',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مشاركة المنشور"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-dock relative flex max-h-[86vh] w-full flex-col overflow-hidden rounded-t-3xl md:max-w-md md:rounded-3xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(196,181,253,0.22),transparent)]"
        />

        <div className="relative z-10 flex justify-center pt-3 md:hidden">
          <span className="h-1.5 w-10 rounded-full bg-[#D4C2FC]/30" />
        </div>

        <header className="relative z-10 flex items-center justify-between border-b border-[#D4C2FC]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#A78BFA]/25 to-[#F5C2E7]/20 text-[#C4B5FD]">
              <Share2 className="h-4 w-4" strokeWidth={2} />
            </span>
            <h2 className="font-display text-base font-semibold text-white">
              مشاركة المنشور
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المشاركة"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#C4B5FD]/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="relative z-10 flex flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center gap-3 rounded-2xl border border-[#D4C2FC]/12 bg-[#120B22]/85 p-3">
            {post.image ? (
              <ResilientImage
                src={post.image}
                alt={post.caption}
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#271845] text-xs font-medium text-[#F5C2E7]">
                اقتباس
              </div>
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 text-xs font-medium text-white">
                {post.caption || post.quoteText}
              </p>
              <span className="mt-0.5 block text-[11px] text-[#C4B5FD]/75">
                {post.creator.name} · {post.category}
              </span>
            </div>
          </div>

          {post.isCloseCircleOnly && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#F5C2E7]/25 bg-[#261638]/75 px-3.5 py-2.5 text-xs text-[#F5C2E7]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">
                هذا المنشور ضمن «الدائرة المقربة» — يُرجى مراعاة خصوصية صاحبته عند مشاركته خارج التطبيق.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-[#C4B5FD]/80">
              رابط المنشور
            </span>
            <div className="flex items-center gap-2 rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22]/90 p-1.5 pr-3">
              <span
                dir="ltr"
                className="flex-1 truncate text-left text-xs text-[#E9E2FA]/85"
              >
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={copyToClipboard}
                className={`flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-all duration-150 active:scale-95 ${
                  copied
                    ? 'bg-[#A78BFA]/30 text-white border border-[#C4B5FD]/40'
                    : 'bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>نسخ الرابط</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-medium text-[#C4B5FD]/80">
              مشاركة عبر التطبيقات
            </span>

            <div className="grid grid-cols-3 gap-2.5">
              {externalApps.map((app) => (
                <a
                  key={app.name}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl border border-[#D4C2FC]/15 bg-gradient-to-br ${app.accent} px-2 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#C4B5FD]/40`}
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  <span className="whitespace-nowrap">{app.name}</span>
                </a>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-4 text-xs font-medium text-white transition-colors hover:border-[#C4B5FD]/45 hover:bg-[#241940]"
              >
                <Share2 className="h-4 w-4 text-[#C4B5FD]" />
                <span className="whitespace-nowrap">خيارات الجهاز</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onShareViaWhisper(post);
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#D4C2FC]/20 bg-[#1B1330]/85 px-4 text-xs font-medium text-[#F5C2E7] transition-colors hover:border-[#F5C2E7]/45 hover:bg-[#241940]"
              >
                <MessageCircleHeart className="h-4 w-4" />
                <span className="whitespace-nowrap">مشاركة كهمسة</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
