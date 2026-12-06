import React, { useState } from 'react';
import { Send, Ticket, Copy, Check, ArrowDownRight, ArrowUpRight, Clock, QrCode, ScanLine, Download, X, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import WalletQrScanner from './WalletQrScanner';
import TransactionStatementModal from './TransactionStatementModal';
import { money } from '../utils/format';
import { SkeletonBalance, SkeletonTxList } from './Skeleton';

export default function Dashboard({ user, wallets, history, loading, onOpenSend, onOpenCoupon, onScanRecipient, onRedoPayment, onRefresh }) {
  const [copied, setCopied] = useState(false);
  const [footerView, setFooterView] = useState(null); // null | 'qr' | 'scan'
  const [statementTransaction, setStatementTransaction] = useState(null);
  const [hideBalance, setHideBalance] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');    // all | sent | received | deposit
  const [dateFilter, setDateFilter] = useState('all');    // all | 7d | 30d

  const closeFooter = () => setFooterView(null);
  const openStatement = (tx) => setStatementTransaction(tx);

  const downloadQr = () => {
    const svg = document.querySelector('.dashboard-page .qr-code-frame svg');
    if (!svg) return;
    const image = new Image();
    const serialized = new XMLSerializer().serializeToString(svg);
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 800;
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#101215';
      context.font = '700 40px Arial, sans-serif';
      context.textAlign = 'center';
      context.fillText('YugCoin', canvas.width / 2, 64);
      context.fillStyle = '#8a919b';
      context.font = '500 20px Arial, sans-serif';
      context.fillText('Scan to send YUG', canvas.width / 2, 98);
      context.drawImage(image, 160, 130, 400, 400);
      context.fillStyle = '#101215';
      context.font = '700 26px Arial, sans-serif';
      context.fillText(receiveIdentifier, canvas.width / 2, 610);
      context.fillStyle = '#8a919b';
      context.font = '500 18px monospace';
      context.fillText(user?.name || '—', canvas.width / 2, 660);
      const link = document.createElement('a');
      link.download = `yugcoin-receive-${username || 'qr'}.jpeg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
  };

  const activeWallet = wallets.find(w => w.currency === 'YUG') || { balance: 0, walletAddress: user?.walletAddress || 'N/A' };
  const username = user?.username || user?.email?.split('@')[0] || '';
  const receiveIdentifier = username ? `@${username}` : user?.walletAddress || 'N/A';
  const qrPaymentPayload = username ? `YUGCOIN|${encodeURIComponent(username)}` : user?.walletAddress || '';

  // Only the user's own movements — a wallet shows your money, not the ledger.
  const myHistory = (history || []).filter(tx =>
    tx.sourceAddress === user?.walletAddress || tx.destinationAddress === user?.walletAddress
  );

  // Statement filters: type + date range
  const now = Date.now();
  const rangeStart = dateFilter === '7d' ? now - 7 * 864e5 : dateFilter === '30d' ? now - 30 * 864e5 : 0;
  const filteredHistory = myHistory.filter(tx => {
    if (rangeStart && new Date(tx.createdAt).getTime() < rangeStart) return false;
    if (typeFilter === 'sent') return tx.sourceAddress === user?.walletAddress && tx.type !== 'DEPOSIT' && tx.type !== 'SYSTEM_INITIALIZATION';
    if (typeFilter === 'deposit') return tx.type === 'DEPOSIT' || tx.type === 'SYSTEM_INITIALIZATION';
    if (typeFilter === 'received') return tx.sourceAddress !== user?.walletAddress && tx.type !== 'DEPOSIT' && tx.type !== 'SYSTEM_INITIALIZATION';
    return true;
  });

  const handleCopy = () => {
    if (user?.walletAddress) {
      navigator.clipboard.writeText(receiveIdentifier);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="dashboard-page page-enter w-full">
      <section className="dashboard-summary" aria-labelledby="dashboard-balance-title">
        <div className="dashboard-summary-top">
          <div>
            <p className="dashboard-eyebrow" id="dashboard-balance-title">Available balance</p>
            <p className="dashboard-handle">{receiveIdentifier}</p>
          </div>
          <div className="dashboard-balance-controls">
            <button
              type="button"
              onClick={onRefresh}
              className="dashboard-icon-button"
              aria-label="Refresh balance"
              title="Refresh balance"
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              onClick={() => setHideBalance(v => !v)}
              className="dashboard-icon-button"
              aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
              title={hideBalance ? 'Show balance' : 'Hide balance'}
            >
              {hideBalance ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {loading ? (
          <div style={{ marginTop: '0.75rem' }}><SkeletonBalance /></div>
        ) : (
          <div className="dashboard-balance-row">
            <h1 className="dashboard-balance">
              {hideBalance ? '••••' : money(activeWallet.balance)}
            </h1>
            <span className="dashboard-currency">YUG</span>
          </div>
        )}
      </section>

      <section className="dashboard-actions" aria-label="Wallet actions">
        <button type="button" className="dashboard-action dashboard-action-primary" onClick={onOpenSend}>
          <Send size={17} /> <span>Send</span>
        </button>
        <button
          type="button"
          className="dashboard-action"
          onClick={() => setFooterView(footerView === 'qr' ? null : 'qr')}
          aria-expanded={footerView === 'qr'}
        >
          <QrCode size={17} /> <span>Receive</span>
        </button>
        <button type="button" className="dashboard-action" onClick={onOpenCoupon}>
          <Ticket size={17} /> <span>Redeem</span>
        </button>
      </section>

      {footerView === 'qr' && (
        <section className="dashboard-receive animate-slide-in" aria-label="Receive YUG">
          <div className="qr-receive-card dashboard-receive-card">
            <div className="qr-receive-copy dashboard-receive-copy">
              <div className="dashboard-receive-heading">
                <div>
                  <span className="qr-receive-label">Receive YUG</span>
                  <strong>Scan to pay</strong>
                </div>
                <button type="button" className="scanner-close" onClick={closeFooter} aria-label="Close QR code"><X size={16} /></button>
              </div>
              <p>Share your QR code or handle to receive YUG.</p>
              <button type="button" className="scan-address-button" onClick={downloadQr}>
                <Download size={15} /> Download
              </button>
            </div>
            <div className="qr-receive-visual">
              <div className="qr-code-frame">
                <QRCodeSVG value={qrPaymentPayload} size={132} fgColor="#111827" bgColor="#ffffff" level="M" includeMargin />
              </div>
              <div className="qr-identity-details">
                <p>{receiveIdentifier}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {footerView === 'scan' && (
        <section className="dashboard-receive animate-slide-in" aria-label="Scan a wallet QR code">
          <WalletQrScanner
            onClose={closeFooter}
            onScan={(address) => {
              closeFooter();
              onScanRecipient(address);
            }}
          />
        </section>
      )}

      <hr className="section-divider dashboard-divider" />

      <section className="dashboard-activity" aria-labelledby="dashboard-activity-title">
        <div className="dashboard-activity-header">
          <h2 className="font-bold" id="dashboard-activity-title">Activity</h2>
          <div className="activity-filters">
            <div className="activity-filter-group" role="group" aria-label="Filter by type">
              {[['all', 'All'], ['sent', 'Sent'], ['received', 'Received'], ['deposit', 'Deposits']].map(([value, label]) => (
                <button key={value} type="button" data-active={typeFilter === value} onClick={() => setTypeFilter(value)}>{label}</button>
              ))}
            </div>
            <div className="activity-filter-group" role="group" aria-label="Filter by date">
              {[['all', 'Any time'], ['7d', '7 days'], ['30d', '30 days']].map(([value, label]) => (
                <button key={value} type="button" data-active={dateFilter === value} onClick={() => setDateFilter(value)}>{label}</button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <SkeletonTxList />
        ) : filteredHistory.length === 0 ? (
          <div className="dashboard-empty-state">
            <Clock size={34} style={{ opacity: 0.25, marginBottom: '0.75rem' }} />
            <p>{myHistory.length === 0 ? 'No transactions yet. Send or receive YUG to get started.' : 'No transactions match these filters.'}</p>
          </div>
        ) : (
          <ul className="flex flex-col" style={{ listStyle: 'none', gap: 0, padding: 0, margin: 0 }}>
            {filteredHistory.map((tx, idx) => {
              const isSender = tx.sourceAddress === user?.walletAddress;
              const label = tx.type === 'DEPOSIT' ? 'Deposit' : (isSender ? 'Sent' : 'Received');
              const counterparty = isSender
                ? (tx.destinationUsername ? `@${tx.destinationUsername}` : tx.destinationAddress)
                : (tx.sourceUsername ? `@${tx.sourceUsername}` : tx.sourceAddress);
              const color = isSender ? 'var(--danger)' : 'var(--primary)';
              const Icon = isSender ? ArrowUpRight : ArrowDownRight;
              return (
                <li key={tx.transactionId || idx}>
                  <button
                    type="button"
                    onClick={() => openStatement(tx)}
                    className="dashboard-transaction-button"
                    aria-label={`View ${label.toLowerCase()} transaction ${money(tx.amount)} YUG`}
                  >
                    <div className="dashboard-transaction-main">
                      <div className="dashboard-transaction-icon" style={{ color }}>
                        <Icon size={18} />
                      </div>
                      <div className="dashboard-transaction-description">
                        <span className="font-bold">{label}</span>
                        <span className="dashboard-transaction-meta">
                          <span className="dashboard-counterparty">{counterparty || '—'}</span>
                          <span>·</span>
                          <Clock size={11} />
                          <span>{new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        </span>
                      </div>
                    </div>
                    <div className="dashboard-transaction-amount">
                      <span className="font-extrabold" style={{ color }}>
                        {isSender ? '\u2212' : '+'}{money(tx.amount)} YUG
                      </span>
                      {isSender && tx.fee > 0 && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Fee {money(tx.fee)}</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <nav className="wallet-footer" aria-label="Wallet quick actions">
        <button type="button" className="wallet-footer-btn" data-active={footerView === 'qr'} aria-expanded={footerView === 'qr'} onClick={() => setFooterView(footerView === 'qr' ? null : 'qr')}>
          <QrCode size={20} /> My Code
        </button>
        <button type="button" className="wallet-footer-btn" onClick={handleCopy}>
          {copied ? <Check size={20} color="var(--primary)" /> : <Copy size={20} />} {copied ? 'Copied' : 'Copy ID'}
        </button>
        <button type="button" className="wallet-footer-btn" data-active={footerView === 'scan'} aria-expanded={footerView === 'scan'} onClick={() => setFooterView(footerView === 'scan' ? null : 'scan')}>
          <ScanLine size={20} /> Scan
        </button>
      </nav>

      {statementTransaction && (
        <TransactionStatementModal
          transaction={statementTransaction}
          walletAddress={user?.walletAddress}
          user={user}
          onClose={() => setStatementTransaction(null)}
          onRedo={(draft) => { setStatementTransaction(null); onRedoPayment(draft); }}
        />
      )}
    </div>
  );
}
