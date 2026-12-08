export const PAYMENT_METHODS = [
  { id: 'phonepe', name: 'PhonePe', detail: 'UPI app', mark: 'Pe', markClass: 'bg-purple-700 text-white' },
  { id: 'google_pay', name: 'Google Pay', detail: 'UPI app', mark: 'G', markClass: 'bg-white text-blue-700' },
  { id: 'paytm', name: 'Paytm', detail: 'UPI app', mark: 'paytm', markClass: 'bg-sky-100 text-sky-700' },
  { id: 'bhim_upi', name: 'BHIM UPI', detail: 'Any UPI app', mark: 'UPI', markClass: 'bg-green-light text-green-deep' },
  { id: 'card', name: 'Debit / credit card', detail: 'Visa, Mastercard, RuPay', mark: '•••', markClass: 'bg-cream-dark text-gray-700' },
  { id: 'netbanking', name: 'Net banking', detail: 'Choose your bank', mark: '₹', markClass: 'bg-cream-dark text-green-deep' },
];

export const PAYMENT_METHOD_NAMES = Object.fromEntries(
  PAYMENT_METHODS.map(({ id, name }) => [id, name])
);

