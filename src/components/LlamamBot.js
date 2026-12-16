"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, Paperclip, Send, X } from 'lucide-react';

const HIDDEN_AI_PREFIXES = ['/hq.molim.a9el', '/admin.amr.a9el', '/dashboard.a9el.amr'];

const SITE_ROUTE_LABELS = {
  '/scholarships': 'صفحة المنح',
  '/first-steps': 'خطوتك الأولى',
  '/majors': 'دليل التخصصات',
  '/quiz': 'اكتشف تخصصك',
  '/library': 'المكتبة والأدلة',
  '/training': 'البرامج التدريبية',
  '/molim-apply': 'صفحة التطوع',
  '/partnerships': 'صفحة الشراكات',
  '/contribute': 'المساهمة معنا',
  '/ambassadors': 'سفراء مُلم',
  '/stories': 'قصص المقبولين',
  '/faq': 'الأسئلة الشائعة',
  '/about': 'عن مُلم',
  '/contact': 'تواصل معنا',
  '/services': 'الخدمات الطلابية',
};

const KNOWN_ROUTE_REGEX =
  '\\/(?:scholarships|first-steps|majors|quiz|library|training|molim-apply|partnerships|contribute|ambassadors|stories|faq|about|contact|services|scholarship)(?:[?#][^\\s)»"\'،.]*)?';

function cleanPlainText(segment) {
  return segment
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/(^|\s)__([^_\n]+)__(?=\s|$|[.,،!؟:])/g, '$1$2')
    .replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,،!؟:])/g, '$1$2')
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,،!؟:])/g, '$1$2')
    .replace(/[*_`]/g, '');
}

function renderInlineTokens(text, onNavigate, keyPrefix) {
  const tokenPattern = new RegExp(
    `(\\[[^\\]]+\\]\\((?:\\/|https?:\\/\\/)[^)\\s]+\\))|(\\*\\*[^*\\n]+\\*\\*)|(https?:\\/\\/[^\\s)»"']+)|(${KNOWN_ROUTE_REGEX})`,
    'g'
  );

  const nodes = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = cleanPlainText(text.slice(lastIndex, match.index));
      if (plain) nodes.push(plain);
    }

    const fullMatch = match[0];

    if (match[1]) {
      // [label](url)
      const linkMatch = fullMatch.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = cleanPlainText(linkMatch[1]);
        const url = linkMatch[2].trim();
        if (url.startsWith('/')) {
          nodes.push(
            <Link
              key={`${keyPrefix}-lnk-${idx++}`}
              href={url}
              className="llamam-inline-link"
              onClick={onNavigate}
            >
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={`${keyPrefix}-ext-${idx++}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="llamam-inline-link"
            >
              {label}
            </a>
          );
        }
      }
    } else if (match[2]) {
      // **bold**
      const inner = cleanPlainText(fullMatch.slice(2, -2));
      nodes.push(<strong key={`${keyPrefix}-b-${idx++}`}>{inner}</strong>);
    } else if (match[3]) {
      // bare https:// URL
      const url = fullMatch.replace(/[.,،!؟:]+$/, '');
      const trailing = fullMatch.slice(url.length);
      nodes.push(
        <a
          key={`${keyPrefix}-url-${idx++}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="llamam-inline-link"
        >
          {url}
        </a>
      );
      if (trailing) nodes.push(trailing);
    } else if (match[4]) {
      // bare internal site route like /molim-apply
      const pathOnly = fullMatch.split(/[?#]/)[0];
      const label = SITE_ROUTE_LABELS[pathOnly] || fullMatch;
      nodes.push(
        <Link
          key={`${keyPrefix}-rt-${idx++}`}
          href={fullMatch}
          className="llamam-inline-link"
          onClick={onNavigate}
        >
          {label}
        </Link>
      );
    }

    lastIndex = tokenPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    const tail = cleanPlainText(text.slice(lastIndex));
    if (tail) nodes.push(tail);
  }

  return nodes;
}

function renderAiMessage(text, onNavigate) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];

  lines.forEach((rawLine, lineIdx) => {
    const trimmed = rawLine.trim();

    // تجاهل خطوط الفواصل العشوائية مثل --- أو ___ أو ***
    if (/^[-_*]{3,}$/.test(trimmed)) {
      return;
    }

    if (lineIdx > 0) {
      elements.push(<br key={`br-${lineIdx}`} />);
    }

    // إزالة # من العناوين وتحويلها لنص عريض نظيف
    const headingMatch = rawLine.match(/^\s*#{1,6}\s+(.*)$/);
    if (headingMatch) {
      elements.push(
        <strong key={`h-${lineIdx}`}>
          {renderInlineTokens(headingMatch[1], onNavigate, `h-${lineIdx}`)}
        </strong>
      );
      return;
    }

    // تحويل القوائم التي تبدأ بـ * أو - إلى •
    const bulletMatch = rawLine.match(/^\s*[-*]\s+(.*)$/);
    if (bulletMatch) {
      elements.push(
        <React.Fragment key={`li-${lineIdx}`}>
          {'• '}
          {renderInlineTokens(bulletMatch[1], onNavigate, `li-${lineIdx}`)}
        </React.Fragment>
      );
      return;
    }

    elements.push(
      <React.Fragment key={`p-${lineIdx}`}>
        {renderInlineTokens(rawLine, onNavigate, `p-${lineIdx}`)}
      </React.Fragment>
    );
  });

  return elements;
}

export default function LlamamBot() {
  const pathname = usePathname() || '';
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [history, setHistory] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const msgCounterRef = useRef(0);

  const nextId = (suffix = '') => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}${suffix}`;
  };

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
    }
  }, [isOpen]);

  const handleBotClick = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text:
            'مرحباً! أنا لمام، مساعدك الذكي في منصة مُلم 🎓\n' +
            'يمكنني مساعدتك في:\n' +
            '• اختيار المنحة المناسبة وشروطها\n' +
            '• كتابة السيرة الذاتية وخطاب الحافز\n' +
            '• اختبارات اللغة والتطوع في مُلم\n' +
            '• تحليل الصور والمستندات\n\n' +
            '⚠️ الحد الأقصى 15 رسالة لكل محادثة، انتقِ أسئلتك بعناية.',
        },
      ]);
    }
  };

  const clearAttachment = () => {
    setAttachedFile(null);
    setFilePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('-err'),
          sender: 'ai',
          text: 'عذراً، حجم الصورة كبير جداً. الحد الأقصى هو 5 ميجابايت.',
        },
      ]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setAttachedFile(file);
    setFilePreview(file.name);
  };

  const handleSendMessage = async (textToSend = inputValue) => {
    if (isTyping) return;

    const trimmedText = textToSend.trim();
    if (!trimmedText && !attachedFile) return;

    const userMsgCount = history.filter((m) => m.role === 'user').length;
    if (userMsgCount >= 15) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('-limit'),
          sender: 'ai',
          text: '⚠️ وصلت للحد الأقصى (15 رسالة). يرجى تحديث الصفحة لبدء محادثة جديدة.',
        },
      ]);
      return;
    }

    const displayUserText = trimmedText || (attachedFile ? '📎 تم إرفاق صورة' : '');
    const userMsgId = nextId('-user');

    setMessages((prev) => [...prev, { id: userMsgId, sender: 'user', text: displayUserText }]);
    setInputValue('');
    setIsTyping(true);

    let userContent;
    if (attachedFile) {
      try {
        const dataUrl = await fileToBase64(attachedFile);
        userContent = [
          { type: 'image_url', image_url: { url: dataUrl } },
          { type: 'text', text: trimmedText || 'حلل هذه الصورة' },
        ];
        clearAttachment();
      } catch (err) {
        console.error('File conversion error:', err);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId('-err'),
            sender: 'ai',
            text: 'عذراً، فشل تحويل الصورة. يرجى المحاولة بصورة أخرى.',
          },
        ]);
        clearAttachment();
        setIsTyping(false);
        return;
      }
    } else {
      userContent = trimmedText;
    }

    const updatedHistory = [...history, { role: 'user', content: userContent }];
    setHistory(updatedHistory);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: updatedHistory }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let serverErrorMsg = '';
        try {
          const errJson = await response.json();
          if (errJson.error) serverErrorMsg = errJson.error;
        } catch {}
        throw new Error(serverErrorMsg || `HTTP ${response.status}`);
      }

      setIsTyping(false);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let replyBuffer = '';

      const aiResponseId = nextId('-ai');
      setMessages((prev) => [...prev, { id: aiResponseId, sender: 'ai', text: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        replyBuffer += decoder.decode(value, { stream: true });
        const latestText = replyBuffer;
        setMessages((prev) =>
          prev.map((m) => (m.id === aiResponseId ? { ...m, text: latestText } : m))
        );
      }

      setHistory((prev) => [...prev, { role: 'assistant', content: replyBuffer }]);
    } catch (err) {
      setIsTyping(false);

      if (err.name === 'AbortError') {
        return;
      }

      console.error('Llamam Error:', err);

      const userFriendlyError =
        err.message && !err.message.startsWith('HTTP') && !err.message.includes('fetch')
          ? err.message
          : 'عذراً، حدث خطأ في الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى.';

      setMessages((prev) => [
        ...prev,
        {
          id: nextId('-err'),
          sender: 'ai',
          text: userFriendlyError,
        },
      ]);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (HIDDEN_AI_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const quickQuestions = [
    'كيف أكتب خطاب حافز قوي؟',
    'أفضل طريقة لكتابة CV احترافي',
    'ما هي شروط التطوع في مُلم؟',
  ];

  return (
    <>
      <button
        type="button"
        className="llamam-button"
        onClick={handleBotClick}
        aria-label={isOpen ? 'إغلاق لمام' : 'فتح مساعد لمام الذكي'}
      >
        {isOpen ? <X size={18} /> : <Bot size={19} />}
        <span>لمام</span>
      </button>

      {isOpen && (
        <div className="llamam-chat-box" role="dialog" aria-label="مساعد لمام الذكي">
          <div className="llamam-header">
            <div className="llamam-header__brand">
              <div className="llamam-header__titles">
                <span className="llamam-header__name">لمام</span>
                <span className="llamam-header__sub">مساعد مُلم الذكي</span>
              </div>
            </div>

            <div className="llamam-header__actions">
              <Link
                href="/login"
                className="llamam-header__link"
                onClick={() => setIsOpen(false)}
              >
                تسجيل الدخول
              </Link>
              <button
                type="button"
                className="llamam-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="llamam-messages-area">
            {messages.map((msg) => (
              <div key={msg.id} className={`llamam-msg ${msg.sender}`}>
                {msg.sender === 'ai'
                  ? renderAiMessage(msg.text, () => setIsOpen(false))
                  : msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="llamam-typing">
                <span className="llamam-dot" />
                <span className="llamam-dot" />
                <span className="llamam-dot" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="llamam-quick-container">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="llamam-quick-btn"
                  onClick={() => handleSendMessage(q)}
                  disabled={isTyping}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="llamam-footer">
            {filePreview && (
              <div className="llamam-preview-pill">
                <span className="truncate">📎 {filePreview}</span>
                <button
                  type="button"
                  onClick={clearAttachment}
                  className="llamam-preview-remove"
                  aria-label="إزالة المرفق"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            <div className="llamam-input-row">
              <label
                htmlFor="llamam-file"
                className="llamam-attach-btn"
                style={{ cursor: isTyping ? 'not-allowed' : 'pointer', opacity: isTyping ? 0.5 : 1 }}
                title="إرفاق صورة"
              >
                <Paperclip size={18} />
              </label>
              <input
                id="llamam-file"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={isTyping}
              />
              <input
                type="text"
                className="llamam-input-field"
                placeholder="اسألني عن المنح، السيرة الذاتية، التطوع..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isTyping && handleSendMessage()}
                disabled={isTyping}
              />
              <button
                type="button"
                className="llamam-send-btn"
                onClick={() => handleSendMessage()}
                disabled={isTyping || (!inputValue.trim() && !attachedFile)}
                aria-label="إرسال"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
