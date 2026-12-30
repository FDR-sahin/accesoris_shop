import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Supplier, PaymentMethod } from '../../../types';
import { 
  Users, 
  Plus, 
  DollarSign, 
  Phone, 
  MapPin, 
  Mail, 
  Building2, 
  CheckCircle2, 
  Receipt,
  Truck,
  MessageSquare
} from 'lucide-react';
import { Card } from '../../common/Card';
import { Button } from '../../common/Button';
import { Badge } from '../../common/Badge';
import { Modal } from '../../common/Modal';
import { Input, Select } from '../../common/Input';

export const SupplierList: React.FC = () => {
  const { suppliers, saveSupplier, recordSupplierPayment, formatMoney, lang, setActiveAdminTab, settings } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  // New Supplier form
  const [newSupplier, setNewSupplier] = useState<Partial<Supplier>>({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    address: '',
  });

  // Payment form
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [paymentNote, setPaymentNote] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplier.companyName || !newSupplier.phone) return;
    saveSupplier(newSupplier);
    setIsCreateModalOpen(false);
    setNewSupplier({ name: '', companyName: '', phone: '', email: '', address: '' });
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier || paymentAmount <= 0) return;

    recordSupplierPayment(selectedSupplier.id, paymentAmount, paymentMethod, paymentNote);
    setIsPaymentModalOpen(false);
    setSelectedSupplier(null);
    setPaymentAmount(0);
    setPaymentNote('');
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-100 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'মহাজন ও সরবরাহকারী খাতা (Suppliers & Payables)' : 'Suppliers & Accounts Payable'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'bn'
              ? 'ভেন্ডর ডিরেক্টরি, মোট ক্রয়, পরিশোধিত টাকা এবং বকেয়া দেনা রিকনসিলেশন'
              : 'Supplier contact directory, procurement history, and outstanding trade payables.'}
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => setIsCreateModalOpen(true)}
        >
          {lang === 'bn' ? 'নতুন মহাজন এন্ট্রি' : 'Add New Supplier'}
        </Button>
      </div>

      {/* Supplier Cards / Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Company & Contact</th>
                <th className="py-3 px-4">Contact Details</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4 text-right">Total Purchased</th>
                <th className="py-3 px-4 text-right">Total Paid</th>
                <th className="py-3 px-4 text-right">Pending Payable (দেনা)</th>
                <th className="py-3 px-4 text-right">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {suppliers.map(sup => (
                <tr key={sup.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{sup.companyName}</p>
                    <p className="text-[11px] text-slate-500">{sup.name}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    <p className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span>{sup.phone}</span>
                    </p>
                    {sup.email && (
                      <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" />
                        <span>{sup.email}</span>
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500 max-w-xs truncate">
                    {sup.address || '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                    {formatMoney(sup.totalPurchased)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                    {formatMoney(sup.totalPaid)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-sm">
                    {sup.currentDue > 0 ? (
                      <span className="text-rose-600">+{formatMoney(sup.currentDue)}</span>
                    ) : (
                      <span className="text-slate-400 text-xs">Clear (৳0)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {/* WhatsApp Button */}
                      <button
                        type="button"
                        onClick={() => {
                          let cleanPhone = sup.phone.replace(/[^0-9]/g, '');
                          if (cleanPhone.startsWith('0')) cleanPhone = '88' + cleanPhone;
                          else if (!cleanPhone.startsWith('880')) cleanPhone = '880' + cleanPhone;

                          const message = encodeURIComponent(
                            `আসসালামু আলাইকুম ${sup.name || sup.companyName},\nআমরা ${settings.shopName}-এর পক্ষ থেকে যোগাযোগ করছি।\n\nআমাদের দোকানের জন্য কিছু নতুন মালামাল অর্ডার করতে চাচ্ছি। অনুগ্রহ করে জানাবেন আপনাদের কাছে রেডি স্টক আছে কিনা।\n\nধন্যবাদান্তে,\n${settings.shopName}\nফোন: ${settings.phone}`
                          );
                          window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                        title="মহাজনের হোয়াটসঅ্যাপে মেসেজ পাঠান"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </button>

                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Truck className="h-3.5 w-3.5" />}
                        onClick={() => setActiveAdminTab('purchases')}
                      >
                        {lang === 'bn' ? 'মাল অর্ডার' : 'Order Stock'}
                      </Button>

                      <Button
                        variant={sup.currentDue > 0 ? 'primary' : 'outline'}
                        size="sm"
                        icon={<DollarSign className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setSelectedSupplier(sup);
                          setPaymentAmount(sup.currentDue);
                          setIsPaymentModalOpen(true);
                        }}
                      >
                        {lang === 'bn' ? 'টাকা পরিশোধ' : 'Pay Due'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Supplier Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={lang === 'bn' ? 'নতুন মহাজন / সরবরাহকারী যুক্ত করুন' : 'Add New Supplier'}
          subtitle="Register vendor profile for purchase tracking and accounts payable"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button variant="primary" size="sm" onClick={handleCreateSubmit}>
                {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Supplier'}
              </Button>
            </div>
          }
        >
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <Input
              label={lang === 'bn' ? 'প্রতিষ্ঠানের নাম (Company / Factory)' : 'Company / Factory Name'}
              required
              value={newSupplier.companyName || ''}
              onChange={e => setNewSupplier({ ...newSupplier, companyName: e.target.value })}
              placeholder="e.g. Apex Leathercraft Ltd."
            />
            <Input
              label={lang === 'bn' ? 'যোগাযোগকারী ব্যক্তি (Contact Person)' : 'Contact Person'}
              value={newSupplier.name || ''}
              onChange={e => setNewSupplier({ ...newSupplier, name: e.target.value })}
              placeholder="e.g. Haji Nurul Huda"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'}
                required
                value={newSupplier.phone || ''}
                onChange={e => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                placeholder="+880 1711-..."
              />
              <Input
                label={lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                type="email"
                value={newSupplier.email || ''}
                onChange={e => setNewSupplier({ ...newSupplier, email: e.target.value })}
                placeholder="supplier@mail.com"
              />
            </div>
            <Input
              label={lang === 'bn' ? 'ঠিকানা / কারখানা লোকেশন' : 'Factory / Office Address'}
              value={newSupplier.address || ''}
              onChange={e => setNewSupplier({ ...newSupplier, address: e.target.value })}
              placeholder="e.g. Hazaribagh Tannery Estate, Savar"
            />
          </form>
        </Modal>
      )}

      {/* Supplier Payment Modal */}
      {isPaymentModalOpen && selectedSupplier && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title={lang === 'bn' ? 'মহাজনকে পাওনা টাকা পরিশোধ' : 'Settle Supplier Payable'}
          subtitle={`Disbursing payment to ${selectedSupplier.companyName} (Current Due: ${formatMoney(selectedSupplier.currentDue)})`}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="outline" size="sm" onClick={() => setIsPaymentModalOpen(false)}>
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button variant="primary" size="sm" onClick={handlePaymentSubmit}>
                {lang === 'bn' ? 'পেমেন্ট নিশ্চিত করুন' : 'Confirm Payment'}
              </Button>
            </div>
          }
        >
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <Input
              label={lang === 'bn' ? 'পরিশোধের পরিমাণ (৳)' : 'Payment Amount (৳)'}
              type="number"
              min="1"
              max={selectedSupplier.currentDue || undefined}
              required
              value={paymentAmount || ''}
              onChange={e => setPaymentAmount(Number(e.target.value))}
            />

            <Select
              label={lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
              options={[
                { value: 'BANK_TRANSFER', label: 'Bank Transfer / Cheque' },
                { value: 'CASH', label: 'Cash Outflow' },
                { value: 'BKASH', label: 'bKash Merchant Disbursal' },
              ]}
            />

            <Input
              label={lang === 'bn' ? 'ব্যাংক চেক / ট্রানজ্যাকশন রেফারেন্স' : 'Cheque / Transaction Reference'}
              value={paymentNote}
              onChange={e => setPaymentNote(e.target.value)}
              placeholder="e.g. EBL Cheque #499201 settled"
            />
          </form>
        </Modal>
      )}
    </div>
  );
};
