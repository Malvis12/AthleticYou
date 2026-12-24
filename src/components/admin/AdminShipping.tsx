import React, { useState } from 'react';
import { Truck, Search, Check, Edit2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const AdminShipping: React.FC = () => {
  const { shippingStates, updateShippingState, storeSettings, updateStoreSettings } = useStore();
  const [search, setSearch] = useState('');
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editFee, setEditFee] = useState<number>(0);
  const [editDays, setEditDays] = useState<string>('');
  const [savedCode, setSavedCode] = useState<string | null>(null);
  const [togglingFreeShipping, setTogglingFreeShipping] = useState(false);

  const handleToggleFreeShipping = async () => {
    setTogglingFreeShipping(true);
    await updateStoreSettings({ freeShippingEnabled: !storeSettings.freeShippingEnabled });
    setTogglingFreeShipping(false);
  };

  const startEdit = (code: string, currentFee: number, currentDays: string) => {
    setEditingCode(code);
    setEditFee(currentFee);
    setEditDays(currentDays);
  };

  const saveEdit = (code: string) => {
    updateShippingState(code, editFee, editDays);
    setEditingCode(null);
    setSavedCode(code);
    setTimeout(() => setSavedCode(null), 2000);
  };

  const filteredStates = shippingStates.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Global Free Shipping Toggle */}
      <div
        className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          storeSettings.freeShippingEnabled
            ? 'bg-emerald-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/5'
            : 'bg-onyx-surface/80 border-white/8'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              storeSettings.freeShippingEnabled
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-zinc-400 border border-white/10'
            }`}
          >
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-heading font-black text-sm sm:text-base text-white uppercase tracking-wide">
                Storewide Free Shipping
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                  storeSettings.freeShippingEnabled
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-800 text-zinc-400 border border-white/10'
                }`}
              >
                {storeSettings.freeShippingEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {storeSettings.freeShippingEnabled
                ? 'All customer orders currently receive ₦0 Free Shipping nationwide. State rates below are preserved and will resume when turned off.'
                : 'Turn on to offer ₦0 Free Shipping on all orders nationwide, overriding individual state delivery fees.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleFreeShipping}
          disabled={togglingFreeShipping}
          aria-pressed={storeSettings.freeShippingEnabled}
          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none ${
            storeSettings.freeShippingEnabled ? 'bg-emerald-500' : 'bg-zinc-700'
          } ${togglingFreeShipping ? 'opacity-60' : ''}`}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
              storeSettings.freeShippingEnabled ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-heading font-black text-white">NIGERIAN LOGISTICS & SHIPPING RATES</h2>
          <p className="text-xs text-zinc-400">Configure delivery fees (₦) and estimated transit windows per state.</p>
        </div>

        <div className="relative max-w-xs">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search state (e.g. Lagos, Abuja, Rivers)..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-onyx-surface border border-white/8 text-white placeholder-zinc-500 text-xs focus:border-brand-purple transition-colors"
          />
        </div>
      </div>

      {/* Mobile Shipping Rate Cards */}
      <div className="md:hidden space-y-3">
        {filteredStates.map((st) => {
          const isEditing = editingCode === st.code;

          return (
            <div
              key={st.code}
              className="p-4 rounded-2xl bg-onyx-surface/80 border border-white/8 space-y-3 shadow-lg"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-white text-sm">
                  <Truck className="w-4 h-4 text-brand-purple-light shrink-0" />
                  <span>{st.name}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 font-mono text-[10px] font-bold text-zinc-400">
                  {st.code}
                </span>
              </div>

              {isEditing ? (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1 font-bold">
                      Delivery Fee (₦)
                    </label>
                    <input
                      type="number"
                      value={editFee}
                      onChange={(e) => setEditFee(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black border border-brand-purple text-white text-sm font-price font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1 font-bold">
                      Estimated Delivery Window
                    </label>
                    <input
                      type="text"
                      value={editDays}
                      onChange={(e) => setEditDays(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-black border border-brand-purple text-white text-sm"
                    />
                  </div>
                  <button
                    onClick={() => saveEdit(st.code)}
                    className="w-full min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Rate</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
                  <div>
                    <div className="font-price font-extrabold text-white text-base">
                      ₦{st.fee.toLocaleString()}
                    </div>
                    <div className="text-xs text-zinc-400">{st.deliveryDays}</div>
                  </div>
                  <button
                    onClick={() => startEdit(st.code, st.fee, st.deliveryDays)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-mono text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {savedCode === st.code ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">Saved</span>
                      </>
                    ) : (
                      <>
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-onyx-surface/80 border border-white/8 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/50 border-b border-white/8 text-zinc-400 font-mono uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-bold">State Name</th>
                <th className="py-3.5 px-4 font-bold">Code</th>
                <th className="py-3.5 px-4 font-bold">Delivery Fee (₦)</th>
                <th className="py-3.5 px-4 font-bold">Estimated Delivery Window</th>
                <th className="py-3.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {filteredStates.map((st) => {
                const isEditing = editingCode === st.code;

                return (
                  <tr key={st.code} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <Truck className="w-4 h-4 text-brand-purple-light shrink-0" />
                      <span>{st.name}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-zinc-400 font-bold">
                      {st.code}
                    </td>

                    <td className="py-3.5 px-4">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editFee}
                          onChange={(e) => setEditFee(Number(e.target.value))}
                          className="px-2.5 py-1 rounded bg-black border border-brand-purple text-white text-xs font-price font-bold w-28"
                        />
                      ) : (
                        <span className="font-price font-bold text-white text-sm">
                          ₦{st.fee.toLocaleString()}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-zinc-400">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editDays}
                          onChange={(e) => setEditDays(e.target.value)}
                          className="px-2.5 py-1 rounded bg-black border border-brand-purple text-white text-xs w-44"
                        />
                      ) : (
                        <span>{st.deliveryDays}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {isEditing ? (
                        <button
                          onClick={() => saveEdit(st.code)}
                          className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => startEdit(st.code, st.fee, st.deliveryDays)}
                          className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center ml-auto transition-colors cursor-pointer"
                          title="Edit Shipping Rate"
                        >
                          {savedCode === st.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Edit2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
