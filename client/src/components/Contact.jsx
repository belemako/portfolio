import { Copy, Mail, MessageCircle, Phone } from 'lucide-react';
import { copyText } from '../lib/ui.js';
import Section from './Section.jsx';
import ContactForm from './ContactForm.jsx';
import { GitHubIcon, LinkedInIcon } from './icons.jsx';
import { openChat } from '../lib/api.js';

export default function Contact({ profile }) {
  const { contact } = profile;
  const channels = [
    { icon: Mail, label: contact.email, href: `mailto:${contact.email}`, copy: contact.email },
    { icon: Phone, label: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` },
    { icon: LinkedInIcon, label: 'linkedin.com/in/belema-debela', href: contact.linkedin, external: true },
    { icon: GitHubIcon, label: 'github.com/belemako', href: contact.github, external: true },
  ];

  return (
    <Section id="contact" eyebrow="06. Contact" title="Let's work together">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="reveal lg:col-span-2">
          <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Whether you have an internship, a research role, or a project in mind, or just want to say hi, my inbox is open. Messages
            sent here go straight to my email.
          </p>
          <ul className="mt-8 space-y-4">
            {channels.map(({ icon: Icon, label, href, external, copy }) => (
              <li key={href} className="flex items-center gap-2">
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="group flex items-center gap-3 text-zinc-700 hover:text-indigo-600 dark:text-zinc-300 dark:hover:text-indigo-400"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white shadow-sm group-hover:border-indigo-200 group-hover:bg-indigo-50 dark:border-transparent dark:bg-zinc-800 dark:shadow-none dark:group-hover:bg-indigo-500/10">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  {label}
                </a>
                {copy && (
                  <button
                    onClick={() => copyText(copy, 'Email copied')}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-indigo-600 dark:hover:bg-zinc-800"
                    aria-label="Copy email"
                    title="Copy email"
                  >
                    <Copy size={15} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button onClick={() => openChat()} className="btn-ghost mt-8">
            <MessageCircle size={16} /> Or chat with my AI assistant
          </button>
        </div>
        <div className="reveal lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
