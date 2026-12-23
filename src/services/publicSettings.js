// Public catalogue settings only. Connection credentials and authentication never belong here.
export const PUBLIC_SETTINGS_KEYS = ['shopName', 'tagline', 'phone', 'whatsapp', 'cleanWhatsApp', 'address', 'googleMapsUrl', 'hours', 'currencySymbol', 'deliveryNotes', 'upiId'];
export const publicSettings = (settings) => Object.fromEntries(PUBLIC_SETTINGS_KEYS.filter(key => typeof settings?.[key] === 'string').map(key => [key, settings[key]]));
