import React from 'react';
import { BookOpen, HelpCircle, Github, Mail, ExternalLink, Globe } from 'lucide-react';

const PAGES = {
  about: {
    icon: BookOpen,
    eyebrow: 'PROJECT',
    title: 'About YugCoin',
    intro: 'An open-source learning project exploring wallet accounts, transfers, QR flows, and ledger integrity.',
    sections: [
      {
        heading: 'Project overview',
        items: [
          'Create an account and view a demo YUG balance.',
          'Send wallet-to-wallet transfers with notes and receipts.',
          'Generate or scan wallet QR codes and review transaction history.',
          'Inspect ledger records and integrity checks.',
        ],
      },
      {
        heading: 'How it works',
        items: [
          'The React app connects to an Express API over authenticated REST requests.',
          'Wallet activity is recorded in a MongoDB-backed double-entry ledger.',
          'Socket.IO delivers live updates to connected wallets.',
        ],
      },
      {
        heading: 'Contribute',
        items: [
          'Browse the issue tracker and propose changes through a pull request.',
          'Use the repository README to run the frontend and backend locally.',
          'Good starting points include dashboard accessibility, payment requests, and documentation.',
        ],
      },
    ],
    links: [
      { href: 'https://github.com/drj7zz/yugcoin', label: 'Source code on GitHub', icon: Github },
      { href: 'https://github.com/drj7zz/yugcoin/issues', label: 'Open issues', icon: Github },
      { href: 'mailto:giridirghraj@gmail.com', label: 'Email the team', icon: Mail },
      { href: 'https://yugcoin-frontend.onrender.com', label: 'Live app', icon: Globe },
    ],
  },
  support: {
    icon: HelpCircle,
    eyebrow: 'HELP & SAFETY',
    title: 'Support',
    intro: 'Quick guidance for setting up a wallet, making transfers, using QR tools, and protecting your account.',
    sections: [
      {
        heading: 'Getting started',
        items: [
          'Create an account with email or Google sign-in.',
          'Choose a username so others can find your wallet.',
          'Set a four-digit transfer PIN; you will need it when sending funds.',
        ],
      },
      {
        heading: 'Wallet and QR tools',
        items: [
          'Send to a username or wallet ID, add a note, and confirm with your PIN.',
          'Receive by sharing your username or wallet QR code. Never share your PIN.',
          'QR scanning needs camera permission; uploading a QR image is an alternative.',
        ],
      },
      {
        heading: 'Account safety',
        items: [
          'Wallet and profile data requires an authenticated account.',
          'Your session token and remembered email are stored in this browser.',
          'Passwords are hashed on the server; do not share your transfer PIN.',
        ],
      },
      {
        heading: 'Troubleshooting',
        items: [
          'Check your PIN in Profile & Security if a transfer is rejected.',
          'Passwords need at least eight characters with uppercase, lowercase, and a number.',
          'If camera scanning is unavailable, enter a wallet ID or username manually.',
        ],
      },
    ],
    links: [
      { href: 'https://github.com/drj7zz/yugcoin#readme', label: 'Full documentation', icon: ExternalLink },
      { href: 'https://github.com/drj7zz/yugcoin#qr-scanner-notes', label: 'QR scanner notes', icon: ExternalLink },
      { href: 'mailto:giridirghraj@gmail.com', label: 'Contact support', icon: Mail },
    ],
  },
};

export default function InfoView({ topic }) {
  const pageKey = topic === 'contribute' ? 'about' : ['help', 'privacy'].includes(topic) ? 'support' : topic;
  const page = PAGES[pageKey] || PAGES.about;
  const Icon = page.icon;

  return (
    <div className="info-view page-enter animate-slide-in">
      <section className="info-hero">
        <div className="info-hero-icon"><Icon size={26} /></div>
        <div>
          <span className="info-eyebrow">{page.eyebrow}</span>
          <h1 className="hero-title" style={{ fontSize: '2.4rem', marginTop: '0.25rem' }}>{page.title}</h1>
          <p className="info-intro">{page.intro}</p>
        </div>
      </section>

      {page.sections.map((section, index) => (
        <section className="info-section" key={section.heading}>
          <span className="info-section-index">{String(index + 1).padStart(2, '0')}</span>
          <div>
            <h2>{section.heading}</h2>
            <ul>
              {section.items.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>
      ))}

      {page.links?.length > 0 && (
        <div className="info-links">
          {page.links.map(link => {
            const LinkIcon = link.icon || ExternalLink;
            return (
              <a key={link.href + link.label} href={link.href} target="_blank" rel="noreferrer" className="info-link">
                <LinkIcon size={16} /> {link.label}
              </a>
            );
          })}
        </div>
      )}

      <p className="info-footer-note">YugCoin © {new Date().getFullYear()}</p>
    </div>
  );
}
