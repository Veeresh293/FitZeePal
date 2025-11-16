
import React, { useState } from 'react';
import { SubscriptionTier } from '../types';
import { XIcon, CreditCardIcon } from './icons';

interface PaymentModalProps {
  tier: SubscriptionTier;
  onClose: () => void;
  onSuccess: () => void;
}

const tierDetails: Record<SubscriptionTier, { name: string; price: string; }> = {
    free: { name: 'Free', price: '$0' },
    premium: { name: 'Premium', price: '$1.00/month' },
    'premium+': { name: 'Premium+', price: '$2.99/month' },
};

const PaymentModal: React.FC<PaymentModalProps> = ({ tier, onClose, onSuccess }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);
        // Simulate API call
        setTimeout(() => {
            setIsProcessing(false);
            onSuccess();
        }, 2000);
    };

    const tierInfo = tierDetails[tier];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
                <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700 disabled:opacity-50" disabled={isProcessing}>
                    <XIcon className="w-6 h-6" />
                </button>
                <div className="text-center">
                    <CreditCardIcon className="w-10 h-10 mx-auto text-green-500 mb-3" />
                    <h2 className="text-2xl font-bold text-gray-800">Upgrade to {tierInfo.name}</h2>
                    <p className="text-gray-600 mb-6">You'll be charged <span className="font-bold">{tierInfo.price}</span>. Complete your secure payment below.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="cardName" className="block text-sm font-medium text-gray-700">Name on Card</label>
                            <input type="text" id="cardName" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="John Doe" required disabled={isProcessing} />
                        </div>
                        <div>
                            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700">Card Number</label>
                            <input type="text" id="cardNumber" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="•••• •••• •••• 1234" required disabled={isProcessing} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700">Expiry</label>
                                <input type="text" id="expiryDate" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="MM / YY" required disabled={isProcessing}/>
                            </div>
                            <div>
                                <label htmlFor="cvc" className="block text-sm font-medium text-gray-700">CVC</label>
                                <input type="text" id="cvc" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="123" required disabled={isProcessing}/>
                            </div>
                        </div>
                    </div>
                    <div className="mt-8">
                        <button type="submit" disabled={isProcessing} className="w-full px-6 py-3 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 disabled:bg-green-300 transition-colors flex items-center justify-center">
                            {isProcessing ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </>
                            ) : (
                                `Pay ${tierInfo.price}`
                            )}
                        </button>
                    </div>
                    <div className="mt-4 text-center text-xs text-gray-400">
                        <p>This is a simulated payment form. In a real application, this would be handled by a secure payment gateway like Stripe or PayPal to protect user data.</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;