// Shared by the dealer page, form, popup and admin.
export const DEALER_PATH = '/become-a-dealer';

// Offered in the form. Commercial vehicles were dropped from the range (client, 24 Dec 2026).
export const DEALER_CATEGORIES = [
  { value: 'electric_scooters', label: 'Electric Scooters' },
  { value: 'three_wheelers', label: 'Three-Wheelers' },
  { value: 'multiple', label: 'Both' }
];

// Labels for every value an enquiry may hold, including ones no longer offered.
export const DEALER_CATEGORY_LABELS = {
  ...Object.fromEntries(DEALER_CATEGORIES.map((c) => [c.value, c.label])),
  commercial_vehicles: 'Commercial Vehicles (no longer offered)',
  multiple: 'Multiple Categories'
};

export const SHOWROOM_OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'planning', label: 'Planning to open one' }
];

// TODO(client): confirm these brackets with Balaji EV Motors before launch. They describe the
// applicant's own budget — they are not a stated dealership investment requirement.
export const INVESTMENT_RANGES = ['Up to ₹5 lakh', '₹5 – 10 lakh', '₹10 – 25 lakh', 'Above ₹25 lakh', 'Prefer to discuss'];

export const BUSINESS_TYPES = ['Proprietorship', 'Partnership firm', 'Private limited company', 'LLP', 'Not registered yet', 'Other'];
export const EXPERIENCE_OPTIONS = ['No business experience yet', 'Less than 2 years', '2 – 5 years', '5 – 10 years', 'More than 10 years'];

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
