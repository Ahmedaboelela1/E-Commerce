export const policies = {
    'return-refund-policy': {en: 'Return & Refund Policy', ar: 'سياسة الاسترجاع والاستبدال'},
    'shipping-delivery-policy': {en: 'Shipping & Delivery', ar: 'سياسة الشحن والتوصيل'},
    'payment-policy': {en: 'Payment Policy', ar: 'سياسة الدفع'},
    'terms-conditions': {en: 'Terms & Conditions', ar: 'الشروط والأحكام'},
    'privacy-policy': {en: 'Privacy Policy', ar: 'سياسة الخصوصية'},
};

export type Policy = keyof typeof policies;
export const slugs = Object.keys(policies) as Policy[];
export const checkoutPolicies: Policy[] = ['terms-conditions', 'return-refund-policy', 'privacy-policy', 'shipping-delivery-policy'];
