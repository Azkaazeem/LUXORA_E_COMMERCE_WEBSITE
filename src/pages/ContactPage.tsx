import { useState } from 'react';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { validateEmailFormat } from '../utils/validation';
import { WarningBanner } from '../components/WarningBanner';

interface ContactPageProps {
  onToast: (title: string, tone: 'success' | 'error' | 'info', description?: string) => void;
}

export function ContactPage({ onToast }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailWarning, setEmailWarning] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateEmailFormat(email);
    if (err) {
      setEmailWarning(err);
      return;
    }
    setEmailWarning('');
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: { name, email, subject, message },
      });
      onToast(
        'Message sent',
        'success',
        'Thank you for reaching out. Our team has received your inquiry.'
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      if (msg && /email|domain|gmail/i.test(msg)) {
        setEmailWarning(msg);
      } else {
        onToast('Could not send message', 'error', msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="max-w-[1100px] mx-auto px-5 py-12 space-y-12">
      <section className="text-center max-w-2xl mx-auto">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-indigo-600 mb-3">
          Get In Touch
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Have a question or just want to say hi? We would love to hear from you. Send us a message and we will respond as soon as possible.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="https://wa.me/923161132149"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white rounded-2xl p-8 text-center border border-slate-100 hover:border-indigo-500 shadow-[0_8px_20px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1"
        >
          <MessageCircle className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900 mb-1">WhatsApp</h2>
          <p className="text-sm text-slate-500 mb-2">Chat with us instantly</p>
          <span className="text-sm font-bold text-indigo-600 tabular-nums">+92 316 1132 149</span>
        </a>

        <a
          href="mailto:azkaazeem804@gmail.com"
          className="bg-white rounded-2xl p-8 text-center border border-slate-100 hover:border-indigo-500 shadow-[0_8px_20px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1"
        >
          <Mail className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900 mb-1">Email Us</h2>
          <p className="text-sm text-slate-500 mb-2">We reply within 24 hours</p>
          <span className="text-sm font-bold text-indigo-600 break-all">azkaazeem804@gmail.com</span>
        </a>

        <div className="bg-white rounded-2xl p-8 text-center border border-slate-100 shadow-[0_8px_20px_rgba(0,0,0,0.04)]">
          <MapPin className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900 mb-1">Our Office</h2>
          <p className="text-sm text-slate-500 mb-2">Karachi, Pakistan</p>
          <span className="text-sm font-bold text-indigo-600">Luxora HQ, Suite 104</span>
        </div>
      </section>

      <section className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-100 shadow-[0_8px_25px_rgba(0,0,0,0.05)] max-w-3xl mx-auto">
        <h2 className="font-display font-bold text-2xl text-slate-900 text-center mb-6">
          Send us a Message
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              aria-label="Your Name"
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none"
            />
            <div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailWarning) setEmailWarning('');
                }}
                placeholder="Your Real Email"
                aria-label="Your Email"
                className={`w-full px-4 py-3 text-sm border rounded-xl focus:bg-white focus:ring-4 outline-none ${
                  emailWarning || (email.includes('@') && validateEmailFormat(email))
                    ? 'border-amber-400 bg-amber-50/40 focus:border-amber-500 focus:ring-amber-100'
                    : 'border-slate-200 bg-slate-50 focus:border-indigo-600 focus:ring-indigo-100'
                }`}
              />
              {(emailWarning || (email.includes('@') && validateEmailFormat(email))) && (
                <WarningBanner
                  message={emailWarning || validateEmailFormat(email)!}
                  compact
                />
              )}
            </div>
          </div>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            aria-label="Subject"
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none"
          />
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help you?"
            aria-label="Message"
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none resize-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </section>
    </main>
  );
}
