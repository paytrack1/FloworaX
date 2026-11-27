import React, { useState } from 'react';
import FAlert from '../components/FAlert';
import FSpinner from '../components/FSpinner';
import { X, CheckCircle, CreditCard, Smartphone, Banknote, HandCoins } from 'lucide-react';
import { useStore } from '../store/useStore';

const OFFERING_TYPES = [
  'Tithe',
  'Offering',
  'Seed',
  'Building fund',
  'Welfare',
  'Partnership',
  'Donation',
  'Other',
];

const NewSale = ({ onBack }) => {
  const { addSale, user } = useStore();

  const [offeringType, setOfferingType] = useState('Offering');
  const [receivedFrom, setReceivedFrom] = useState('');
  const [total, setTotal] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [saleError, setSaleError] = useState('');
  const [saving, setSaving] = useState(false);

  const cleanReference = (raw) => {
    return raw
      .replace(/session\s*id\s*:/gi, '')
      .replace(/rrn\s*:/gi, '')
      .replace(/ref\s*:/gi, '')
      .replace(/reference\s*:/gi, '')
      .trim();
  };

  const handleReferenceChange = (e) => {
    setReference(cleanReference(e.target.value));
  };

  const isInvalid = (!total || total <= 0) || (paymentMethod !== 'cash' && !reference);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isInvalid) {
      setSaleError('Please enter an amount. For transfer or POS, a reference is required.');
      return;
    }
    setSaving(true);
    try {
      const totalNum = parseFloat(total);
      await addSale({
        itemName: receivedFrom.trim()
          ? `${offeringType} — ${receivedFrom.trim()}`
          : offeringType,
        total: totalNum,
        paymentMethod,
        reference: paymentMethod === 'cash' ? null : cleanReference(reference),
        status: 'completed',
        profit: totalNum,
      });
      onBack();
    } catch (err) {
      console.error('Offering save failed:', err);
      setSaleError('Could not save this offering. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] z-[100] relative">
      <div className="bg-white p-6 flex justify-between items-center border-b border-slate-100">
        <div>
          <h2 className="text-xl font-black text-[#0F172A]">Record Offering</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {user?.businessName || 'Church'} giving
          </p>
        </div>
        <button
          onClick={onBack}
          className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 overflow-y-auto pb-32">
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Offering type</label>
          <div className="flex flex-wrap gap-2">
            {OFFERING_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOfferingType(type)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  offeringType === type
                    ? 'bg-[#185FA5] text-white border-[#185FA5]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Received from (optional)</label>
          <input
            type="text"
            value={receivedFrom}
            onChange={(e) => setReceivedFrom(e.target.value)}
            className="w-full p-4 rounded-2xl border border-slate-200 focus:border-[#185FA5] outline-none font-bold"
            placeholder="e.g. Sister Grace, or leave blank for the general offering"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Amount (₦)</label>
          <input
            type="number"
            required
            min="0"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full p-4 text-3xl font-black rounded-2xl border border-slate-200 focus:border-[#185FA5] outline-none"
            placeholder="0.00"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-500 ml-1">How was it received?</label>
          <div className="grid grid-cols-3 gap-3">
            {['cash', 'transfer', 'pos'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`py-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  paymentMethod === m
                    ? 'border-[#185FA5] bg-blue-50 text-[#185FA5]'
                    : 'border-transparent bg-white text-slate-400'
                }`}
              >
                {m === 'cash' && <Banknote size={24} />}
                {m === 'transfer' && <Smartphone size={24} />}
                {m === 'pos' && <CreditCard size={24} />}
                <span className="text-[10px] font-black uppercase">{m}</span>
              </button>
            ))}
          </div>
        </div>

        {paymentMethod !== 'cash' && (
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-red-500">
              Reference / Session ID (required)
            </label>
            <input
              required
              value={reference}
              onChange={handleReferenceChange}
              className="w-full p-4 rounded-2xl border-2 border-red-50 focus:border-[#185FA5] outline-none font-mono"
              placeholder="Paste the transfer or POS reference..."
            />
            {reference && (
              <p className="text-[10px] text-green-600 font-mono ml-1">
                Cleaned: {reference}
              </p>
            )}
          </div>
        )}
      </form>

      <FAlert type="error" message={saleError} onDismiss={() => setSaleError('')} />

      <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-100 z-50">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className={`w-full py-5 rounded-[2rem] font-black text-white shadow-xl transition-all flex items-center justify-center gap-2 ${
            isInvalid || saving ? 'bg-slate-300' : 'bg-[#185FA5] active:scale-95'
          }`}
        >
          {saving ? <FSpinner size="sm" /> : (
            <>
              {total ? <CheckCircle size={20} /> : <HandCoins size={20} />}
              <span>SAVE OFFERING</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default NewSale;
