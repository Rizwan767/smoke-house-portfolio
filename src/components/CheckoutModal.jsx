import { useState } from 'react';
import { CheckCircle, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export function CheckoutModal({isOpen, onClose}) {
  const {cart, cartTotal, settings, createOrder} = useShop();
  const [completed, setCompleted] = useState(null);
  const close = () => { setCompleted(null); onClose(); };
  if (!isOpen) return null;
  const confirm = () => setCompleted(createOrder({name:'Demo visitor',phone:'',address:'',notes:'Synthetic demo order',deliveryType:'pickup',paymentMethod:'demo'}));
  return <div role="dialog" aria-modal="true" aria-label="Demo checkout" className="fixed inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-4">
    <div className="w-full max-w-md rounded-3xl bg-smoke-900 border border-slate-700 p-6 text-white">
      <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{completed?'Demo order created':'Demo checkout'}</h2><button onClick={close} aria-label="Close checkout"><X/></button></div>
      {completed ? <div className="space-y-4"><CheckCircle className="text-emerald-400" size={38}/><p>Reference: {completed.id}</p><p className="text-slate-400 text-sm">This is a session-only preview. No order was transmitted or payment taken.</p><button onClick={close} className="w-full py-3 rounded-xl bg-amber-500 font-bold text-black">Return to catalogue</button></div> :
        <div className="space-y-4">
          <p className="text-sm text-slate-400">Preview your order without entering personal information or payment details.</p>
          {cart.map(item=><div key={item.cartItemId} className="flex justify-between text-sm border-b border-slate-800 pb-2"><span>{item.name} · {item.size} × {item.quantity}</span><span>{settings.currencySymbol}{item.price*item.quantity}</span></div>)}
          <div className="flex justify-between font-bold text-lg"><span>Total</span><span className="text-amber-400">{settings.currencySymbol}{cartTotal}</span></div>
          <button disabled={!cart.length} onClick={confirm} className="w-full py-3 rounded-xl bg-amber-500 font-bold text-black disabled:opacity-40">Create demo order</button>
        </div>}
    </div>
  </div>;
}
