import React, { useState, useEffect } from 'react';
import { Smartphone, X, Copy, Check, Wifi, ExternalLink, QrCode } from 'lucide-react';

interface PhoneConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PhoneConnectModal: React.FC<PhoneConnectModalProps> = ({ isOpen, onClose }) => {
  const [mobileUrl, setMobileUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    // Fetch network info from backend
    fetch('/api/network-info')
      .then(res => res.json())
      .then(data => {
        if (data.mobileHttpsUrl) {
          setMobileUrl(data.mobileHttpsUrl);
        } else if (data.mobilePosUrl) {
          setMobileUrl(data.mobilePosUrl);
        } else if (window.location.protocol === 'https:') {
          setMobileUrl(window.location.origin);
        } else {
          setMobileUrl(`https://${window.location.hostname}:5443`);
        }
      })
      .catch(() => {
        if (window.location.protocol === 'https:') {
          setMobileUrl(window.location.origin);
        } else {
          const host = window.location.hostname === 'localhost' ? '192.168.0.103' : window.location.hostname;
          setMobileUrl(`https://${host}:5443`);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!mobileUrl) return;
    navigator.clipboard.writeText(mobileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(mobileUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                মোবাইল ফোনে POS ওপেন করুন
              </h3>
              <p className="text-[11px] text-slate-400">
                ফোনকে বারকোড স্ক্যানার ও ক্যাশ মেশিন হিসেবে ব্যবহার করুন
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center">
          {/* QR Code Container */}
          <div className="p-3 bg-slate-50 border-2 border-dashed border-blue-200 rounded-2xl shadow-inner mb-4 flex flex-col items-center">
            {isLoading ? (
              <div className="w-56 h-56 flex items-center justify-center text-slate-400 text-xs font-mono">
                QR কোড লোড হচ্ছে...
              </div>
            ) : (
              <img
                src={qrImageUrl}
                alt="Mobile POS QR Code"
                className="w-52 h-52 rounded-xl object-contain shadow-xs bg-white"
              />
            )}
            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mt-2 flex items-center gap-1">
              <QrCode className="h-3 w-3" />
              <span>ফোনের ক্যামেরা দিয়ে স্ক্যান করুন</span>
            </span>
          </div>

          {/* Quick Steps */}
          <div className="w-full text-left bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2 mb-4 text-xs">
            <div className="flex items-start gap-2 text-slate-700">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                ১
              </span>
              <span>
                ফোন এবং কম্পিউটার <strong>একই ওয়াইফাই (Wi-Fi)</strong> অথবা হটস্পটে যুক্ত রাখুন।
              </span>
            </div>

            <div className="flex items-start gap-2 text-slate-700">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                ২
              </span>
              <span>
                ফোনের সাধারণ ক্যামেরা দিয়ে উপরের <strong>QR কোডটি স্ক্যান</strong> করে ওপেন করুন।
              </span>
            </div>

            <div className="flex items-start gap-2 text-slate-700">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                ৩
              </span>
              <span>
                ফোনে <strong>"ক্যামেরা দিয়ে স্ক্যান"</strong> বাটনে চাপ দিন — ব্যাস, আপনার ফোনই এখন দোকানে POS মেশিন!
              </span>
            </div>
          </div>

          {/* Direct URL Box */}
          <div className="w-full flex items-center gap-2 p-2 bg-slate-100 rounded-xl border border-slate-200">
            <div className="flex-1 font-mono text-xs text-slate-800 font-bold truncate px-2 text-left">
              {mobileUrl || 'http://192.168.0.103:5000'}
            </div>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
              <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow"
          >
            বুঝেছি, বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
