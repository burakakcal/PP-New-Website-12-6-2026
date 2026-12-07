import React, { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { GLOBAL_CONTENT } from '../lib/catalog';
import { useApp } from '../lib/store';

interface ChatWidgetProps {
  footerBottomRef: React.RefObject<HTMLDivElement | null>;
}

interface ChatMsg {
  id: number;
  from: 'agent' | 'user';
  text: string;
  action?: { label: string; href: string };
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ footerBottomRef }) => {
  const { path, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const [liftPx, setLiftPx] = useState(0);
  const isConfigurator = path === '/configure/' || path === '/configurator/';

  useEffect(() => {
    const onOpenChat = () => setOpen(true);
    window.addEventListener('pp:open-chat', onOpenChat);
    return () => window.removeEventListener('pp:open-chat', onOpenChat);
  }, []);

  // Pre-chat form state
  const [started, setStarted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 1,
      from: 'agent',
      text: GLOBAL_CONTENT.chat.greeting,
    },
  ]);

  // Client-required behavior: Chat bubble must lift up so it NEVER covers footer social or Google buttons
  useEffect(() => {
    const updateLift = () => {
      const el = footerBottomRef.current;
      if (!el) {
        setLiftPx(0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight;
      if (rect.top < viewportH) {
        const overlap = Math.max(0, viewportH - rect.top + 18);
        setLiftPx(overlap);
      } else {
        setLiftPx(0);
      }
    };

    updateLift();
    window.addEventListener('scroll', updateLift, { passive: true });
    window.addEventListener('resize', updateLift);
    return () => {
      window.removeEventListener('scroll', updateLift);
      window.removeEventListener('resize', updateLift);
    };
  }, [footerBottomRef]);

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStarted(true);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        from: 'agent',
        text: `Thanks ${name.trim()}! How can our Barrie, Ontario team help today? Ask about custom branding, wheelchair-accessible lecterns, CAD/USD quotes, or lead times.`,
      },
    ]);
  };

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();

    let reply =
      'Thanks for reaching out! Our podium specialists can prepare a custom mockup and quote for your space. Would you like to explore the interactive configurator or our Product Finder?';
    let action: { label: string; href: string } | undefined = {
      label: 'Open Product Finder',
      href: '/find-your-podium/',
    };

    if (lower.includes('accessible') || lower.includes('wheelchair') || lower.includes('height')) {
      reply =
        'Our Aluminum Motorized Accessible Lectern adjusts smoothly from 27″ to 40″ via touch button or Bluetooth app. You can test the interactive height diagram on our Accessible page.';
      action = { label: 'Explore Accessible Collection', href: '/accessible/' };
    } else if (lower.includes('logo') || lower.includes('brand') || lower.includes('custom') || lower.includes('config')) {
      reply =
        'You can preview your JPEG/PNG logo directly on a podium, pick finishes, and select AV accessories in our 5-step Configurator. Production never begins until you sign off on our team’s proof.';
      action = { label: 'Launch Podium Configurator', href: '/configure/' };
    } else if (lower.includes('digital') || lower.includes('screen') || lower.includes('monitor')) {
      reply =
        'Our Digital Podiums feature integrated commercial displays so you can update logos, sponsor graphics, and event branding effortlessly between sessions.';
      action = { label: 'Explore Digital Podiums', href: '/digital/' };
    } else if (lower.includes('price') || lower.includes('usd') || lower.includes('cad') || lower.includes('quote')) {
      reply =
        'We support both CAD and USD pricing—use the flag switcher in the top header anytime to toggle currencies. Every podium ships fully assembled from our Canadian facility.';
      action = { label: 'Request a Custom Quote', href: '/contact-us/' };
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: 'user', text: clean },
      { id: Date.now() + 1, from: 'agent', text: reply, action },
    ]);
    setInput('');
  };

  if (isConfigurator && !open) {
    return null;
  }

  return (
    <div
      className="fixed right-4 sm:right-6 z-40 transition-transform duration-200 ease-out"
      style={{
        bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
        transform: `translateY(-${liftPx}px)`,
      }}
    >
      {/* Open Tidio-styled Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="Podium Pros Live Chat"
          className="mb-3 w-[calc(100vw-32px)] max-w-[360px] rounded-2xl overflow-hidden bg-[#F8F9FA] text-[#10112A] border border-[#D8E0EA] shadow-[0_24px_60px_-15px_rgba(16,17,42,0.45)]"
        >
          {/* Header */}
          <div className="bg-[#136EB4] text-[#F8F9FA] px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-base leading-tight">Podium Pros Support</p>
              <p className="text-xs text-[#F8F9FA]/85 mt-0.5">Typically replies in minutes</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 max-h-[340px] overflow-y-auto space-y-3 bg-[#EEF2F6]/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.from === 'user'
                      ? 'bg-[#136EB4] text-[#F8F9FA] rounded-br-sm'
                      : 'bg-[#F8F9FA] text-[#10112A] border border-[#D8E0EA] rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.action && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(m.action!.href);
                    }}
                    className="mt-1.5 text-xs font-semibold text-[#136EB4] hover:text-[#2490E3] underline cursor-pointer"
                  >
                    {m.action.label} →
                  </button>
                )}
              </div>
            ))}

            {!started && (
              <form
                onSubmit={handleStartChat}
                className="bg-[#F8F9FA] border border-[#D8E0EA] rounded-xl p-3.5 space-y-2.5"
                noValidate
              >
                <p className="text-xs font-semibold text-[#10112A]">
                  Before we start, please introduce yourself:
                </p>
                <div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full h-9 px-3 rounded-lg border border-[#D8E0EA] bg-[#F8F9FA] text-sm focus:border-[#2490E3] focus:outline-none"
                  />
                  {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full h-9 px-3 rounded-lg border border-[#D8E0EA] bg-[#F8F9FA] text-sm focus:border-[#2490E3] focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
                <p className="text-[11px] text-[#10112A]/65 leading-snug">
                  By continuing, you consent to this chat being saved for quality assurance.
                </p>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#136EB4] hover:bg-[#2490E3] text-[#F8F9FA] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Start chat
                </button>
              </form>
            )}
          </div>

          {/* Input when chat started */}
          {started && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t border-[#D8E0EA] bg-[#F8F9FA] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 h-9 px-3 rounded-full border border-[#D8E0EA] text-sm focus:border-[#2490E3] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#136EB4] text-[#F8F9FA] flex items-center justify-center hover:bg-[#2490E3] cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="px-4 py-2 text-[11px] text-center text-[#10112A]/55 bg-[#F8F9FA] border-t border-[#D8E0EA]/60">
            Powered by Tidio
          </div>
        </div>
      )}

      {/* Launcher Button + Tooltip (hidden on configurator so it never obstructs action controls) */}
      {!isConfigurator && (
        <div className="flex items-center justify-end gap-3">
          {!open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="hidden sm:inline-flex items-center px-4 py-2.5 rounded-full bg-[#F8F9FA] text-[#10112A] text-sm font-semibold shadow-lg border border-[#D8E0EA] hover:border-[#2490E3] transition-colors cursor-pointer"
            >
              {GLOBAL_CONTENT.chat.tooltip}
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close live chat' : 'Open live chat'}
            className="w-[68px] h-[68px] sm:w-[92px] sm:h-[92px] rounded-full bg-[#136EB4] hover:bg-[#2490E3] text-[#F8F9FA] shadow-[0_14px_34px_-8px_rgba(16,17,42,0.45)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer"
          >
            {open ? (
              <X className="w-7 h-7" />
            ) : (
              <>
                <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
                <span className="text-xs sm:text-sm font-semibold leading-none">
                  {GLOBAL_CONTENT.chat.launcherLabel}
                </span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
