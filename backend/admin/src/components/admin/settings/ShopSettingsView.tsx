import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Settings, 
  Store, 
  Receipt, 
  ShieldAlert, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  Sliders 
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Input } from '../../common/Input';
import { ShopSettings } from '../../../types';

export const ShopSettingsView: React.FC = () => {
  const { settings, updateSettings, resetAllDemoData, lang, hasPermission } = useApp();

  const [formState, setFormState] = useState<ShopSettings>({ ...settings });
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const canManage = hasPermission('settings:manage');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formState);
  };

  const handleConfirmReset = () => {
    resetAllDemoData();
    setShowResetConfirm(false);
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'দোকানের মূল কনফিগারেশন ও সেটিংস' : 'Shop Profile & ERP Settings'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn'
              ? 'দোকানের নাম, ঠিকানা, রসিদের ফুটার নোট, ভ্যাট হার এবং কারেন্সি সিম্বল'
              : 'Business branding, thermal invoice footer text, tax rules, and system resets.'}
          </p>
        </div>

        {canManage && (
          <Button
            variant="primary"
            size="sm"
            icon={<Save className="h-4 w-4" />}
            onClick={handleSave}
          >
            {lang === 'bn' ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save Changes'}
          </Button>
        )}
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Business Profile (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            title={lang === 'bn' ? 'দোকান ও ব্র্যান্ডের পরিচিতি' : 'Boutique Profile & Branding'}
            subtitle="Appears on invoice printouts, receipts, and public web showcase"
          >
            <div className="space-y-4">
              <Input
                label={lang === 'bn' ? 'দোকানের নাম' : 'Shop / Boutique Name'}
                required
                disabled={!canManage}
                value={formState.shopName}
                onChange={e => setFormState({ ...formState, shopName: e.target.value })}
              />

              <Input
                label={lang === 'bn' ? 'ট্যাগলাইন / স্লোগান' : 'Tagline / Slogan'}
                disabled={!canManage}
                value={formState.tagline}
                onChange={e => setFormState({ ...formState, tagline: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={lang === 'bn' ? 'অফিসিয়াল ফোন নম্বর' : 'Helpline Phone'}
                  disabled={!canManage}
                  value={formState.phone}
                  onChange={e => setFormState({ ...formState, phone: e.target.value })}
                />
                <Input
                  label={lang === 'bn' ? 'অফিসিয়াল ইমেইল' : 'Email Address'}
                  type="email"
                  disabled={!canManage}
                  value={formState.email}
                  onChange={e => setFormState({ ...formState, email: e.target.value })}
                />
              </div>

              <Input
                label={lang === 'bn' ? 'শোরুমের পূর্ণ ঠিকানা' : 'Showroom Address'}
                disabled={!canManage}
                value={formState.address}
                onChange={e => setFormState({ ...formState, address: e.target.value })}
              />
            </div>
          </Card>

          {/* Receipt Customization */}
          <Card
            title={lang === 'bn' ? 'বিক্রয় রসিদের নিয়মাবলী' : 'Receipt & Invoice Policy Notes'}
            subtitle="Printed at the bottom of customer thermal POS receipts"
          >
            <div className="space-y-4">
              <Input
                label={lang === 'bn' ? 'রসিদের ফুটার বার্তা' : 'Receipt Footer Message'}
                disabled={!canManage}
                value={formState.receiptFooterNote}
                onChange={e => setFormState({ ...formState, receiptFooterNote: e.target.value })}
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  {lang === 'bn' ? 'রিটার্ন ও এক্সচেঞ্জ শর্তাবলী' : 'Return & Exchange Policy Terms'}
                </label>
                <textarea
                  rows={3}
                  disabled={!canManage}
                  value={formState.terms}
                  onChange={e => setFormState({ ...formState, terms: e.target.value })}
                  className="w-full text-xs p-3 rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Currency & System Resets (1 Col) */}
        <div className="space-y-6">
          <Card
            title={lang === 'bn' ? 'আর্থিক পরামিতি' : 'Financial Rules & Currency'}
            subtitle="Applied across all checkouts and valuations"
          >
            <div className="space-y-4">
              <Input
                label={lang === 'bn' ? 'মুদ্রার প্রতীক (Currency Symbol)' : 'Currency Symbol'}
                disabled={!canManage}
                value={formState.currency}
                onChange={e => setFormState({ ...formState, currency: e.target.value })}
                helperText="Use ৳ for Bangladeshi Taka, $ for USD, or £ for GBP"
              />

              <Input
                label={lang === 'bn' ? 'ভ্যাট শতাংশ (VAT Rate %)' : 'Default Sales VAT (%)'}
                type="number"
                min="0"
                max="100"
                disabled={!canManage}
                value={formState.vatPercentage}
                onChange={e => setFormState({ ...formState, vatPercentage: Number(e.target.value) })}
                helperText="Set 0 if VAT is exempted"
              />

              <Input
                label={lang === 'bn' ? 'লো-স্টক সতর্কবার্তা লিমিট' : 'Global Reorder Threshold (Pcs)'}
                type="number"
                min="1"
                disabled={!canManage}
                value={formState.lowStockThreshold}
                onChange={e => setFormState({ ...formState, lowStockThreshold: Number(e.target.value) })}
                helperText="Triggers low stock badge on dashboard"
              />
            </div>
          </Card>

          {/* Danger Zone: Factory Reset */}
          <Card
            title={
              <div className="flex items-center gap-2 text-rose-600">
                <ShieldAlert className="h-4 w-4" />
                <span>{lang === 'bn' ? 'সিস্টেম রিসেট' : 'Factory Reset'}</span>
              </div>
            }
            subtitle="Restore fresh mock accessories, suppliers, and transaction ledger"
          >
            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'bn'
                ? 'যদি আপনি ডেমো ডাটা রিসেট করে শুরু থেকে ফ্রেশ টেস্ট করতে চান, তাহলে নিচের বাটনে ক্লিক করুন।'
                : 'Resets all local modifications and restores the pristine initial seed dataset.'}
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100">
              {showResetConfirm ? (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
                  <p className="text-xs font-bold text-rose-900">
                    {lang === 'bn' ? 'আপনি কি নিশ্চিত?' : 'Are you sure?'}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="danger" size="sm" onClick={handleConfirmReset}>
                      {lang === 'bn' ? 'হ্যাঁ, রিসেট করুন' : 'Confirm Reset'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowResetConfirm(false)}>
                      {lang === 'bn' ? 'না' : 'Cancel'}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => setShowResetConfirm(true)}
                >
                  {lang === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট করুন' : 'Reset to Initial Seeds'}
                </Button>
              )}
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
};
