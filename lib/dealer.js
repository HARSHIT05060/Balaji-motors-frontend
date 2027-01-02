// Shared by the dealer page, form, popup and admin.
export const DEALER_PATH = '/become-a-dealer';

// Labels for answers in applications sent before the form was shortened (client, 30 Dec 2026).
export const DEALER_CATEGORY_LABELS = {
  electric_scooters: 'Electric Scooters',
  three_wheelers: 'Three-Wheelers',
  commercial_vehicles: 'Commercial Vehicles (no longer offered)',
  multiple: 'Multiple Categories'
};

export const SHOWROOM_OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'planning', label: 'Planning to open one' }
];

export const DEALER_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'under_discussion', label: 'Under Discussion' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'closed', label: 'Closed' }
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry'
];

// Popup bookkeeping. sessionStorage: dismissed in this visit. localStorage: already applied.
export const POPUP_DISMISSED_KEY = 'bev_dealer_popup_dismissed';
export const DEALER_APPLIED_KEY = 'bev_dealer_applied';
export const markDealerApplied = () => {
  try { localStorage.setItem(DEALER_APPLIED_KEY, String(Date.now())); } catch (_) { /* private mode */ }
};
