export type TShippingAddress = {
    city?: string;
    address?: string;
    comment?: string;
};

export const parseShippingAddress = (raw: unknown): TShippingAddress | null => {
    if (!raw) return null;
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? (parsed as TShippingAddress) : { address: raw };
        } catch {
            return { address: raw }; // plain text address
        }
    }
    return raw as TShippingAddress;
};

export const formatShippingAddress = (raw: unknown): string => {
    const a = parseShippingAddress(raw);
    if (!a) return '';
    return [a.city, a.address].filter(Boolean).join(', ');
};