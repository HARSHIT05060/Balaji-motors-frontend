// Step-by-step help for each Admin page, opened from the "?" button in the page header.
// `before` lists what must exist first; each step has a title, what to do, and optional tips.
// Matched by the longest path prefix (see guideFor).

const PRODUCT_STEPS = [
  {
    title: 'Basic Info',
    body: 'Type the Product Name exactly as the manufacturer writes it (e.g. "Lithino Pro" — the website adds "Tunwal" in front). Choose the Category and the Brand, and keep Product Type as "Vehicle" for scooters and three-wheelers.',
    tips: [
      'Leave URL Slug and SKU empty — they are created automatically from the name.',
      'Short Description: one line shown under the name, e.g. "Lightweight, efficient, city-ready."',
      'Key Highlights: type a point and press Enter for each one (e.g. "Reverse gear").'
    ]
  },
  {
    title: 'Pricing',
    body: 'Enter the Ex-Showroom Price (₹) from the manufacturer\'s price list. If the model has more than one build (different battery or wheel size), you can skip this and add each build\'s price in the Specifications tab instead — the lowest is shown as "from".',
    tips: [
      'Price Label is the small text next to the price, e.g. "Ex-showroom, from".',
      'Only fill On-Road Price and EMI if you are sure of them — leave them empty otherwise.'
    ]
  },
  {
    title: 'Specifications',
    body: 'Fill in the key numbers: range (the upper figure, used for sorting), "Range as shown" (e.g. 60–70 km), top speed, battery type, charging time, brakes, tyres and load. Leave anything the manufacturer doesn\'t publish empty — the website then says "Not published by the manufacturer" instead of guessing.',
    tips: [
      'Builds & ex-showroom prices: click "Add Build" for each version you sell (e.g. "Lithium-ion 30 Ah"), with its battery, range, charging time and price.',
      'Battery & Charging Info and Warranty Info are short paragraphs shown on the product page.',
      'A yellow box at the top lists anything that still needs confirming. Click "Mark resolved" once you have checked it.'
    ]
  },
  {
    title: 'Product Images',
    body: 'Upload the photos (you can select several at once). The first photo — or the one you mark with the ★ star — is the main photo used on cards, the homepage and in Google.',
    tips: [
      'Best results: a cut-out photo on a transparent background (PNG or WebP) for the main image — the website places it on its own lit stage.',
      'Set each photo\'s type (front, side, rear, detail…) and write a short description in the alt text, e.g. "Tunwal Lithino Pro — side view".',
      'Use the arrows to change the order.'
    ]
  },
  {
    title: 'Variants & Colours (optional)',
    body: 'After the product is saved once, you can add the colours you actually stock: a Variant Name, the Colour Name and its colour code.',
    tips: ['Only add colours you can really supply — they are shown to customers.']
  },
  {
    title: 'Video & Brochure (optional)',
    body: 'Paste a YouTube link for an official video, and upload the PDF brochure if you have one. The Download button appears on the website automatically.'
  },
  {
    title: 'Publish',
    body: 'Choose the Availability, and tick "Featured Product" to show it on the homepage. Then use the buttons at the top: "Save & Publish" puts it on the website; "Save Draft" keeps it hidden while you work.',
    tips: [
      'The website updates within a few seconds of saving.',
      'Search engine details (title, description, keywords, share image) are created automatically from the product — there is nothing to fill in.',
      'To take a product off the website without deleting it, set the status to "Archived" and click "Save as Archived" at the top.'
    ]
  }
];

export const GUIDES = {
  '/admin': {
    title: 'Using the admin panel',
    intro: 'Everything you need to run the website day to day.',
    steps: [
      { title: 'Check new leads every day', body: 'The dashboard shows the newest enquiries and test-ride bookings. Open Enquiries or Test Ride Bookings in the menu to call customers back and record what happened.' },
      { title: 'Keep the catalogue up to date', body: 'Products holds every vehicle on the website: prices, specifications, photos. Categories and Brands are the groups products belong to — create those first when you add something new.' },
      { title: 'Change the homepage banner', body: 'Homepage Banners controls the big banner at the top of the homepage.' },
      { title: 'Need help on a page?', body: 'Every page has a ? button at the top right with step-by-step instructions for that page.' }
    ]
  },
  '/admin/products/new': {
    title: 'Adding a new product',
    intro: 'Work through the tabs from left to right, then save.',
    before: [
      { text: 'The product\'s Category must exist (e.g. "Electric Scooters").', href: '/admin/categories', link: 'Open Categories' },
      { text: 'The product\'s Brand must exist (e.g. "Tunwal E-Motors").', href: '/admin/brands', link: 'Open Brands' },
      { text: 'Have the photos and the manufacturer\'s price list and specifications ready.' }
    ],
    steps: PRODUCT_STEPS
  },
  '/admin/products/': {
    title: 'Editing a product',
    intro: 'Change anything, then click Save — the website updates within a few seconds.',
    steps: PRODUCT_STEPS
  },
  '/admin/products': {
    title: 'Managing products',
    intro: 'Every vehicle on the website is listed here.',
    before: [{ text: 'To add a product, its Category and Brand must already exist.', href: '/admin/categories', link: 'Open Categories' }],
    steps: [
      { title: 'Add a product', body: 'Click "Add Product" at the top right and follow the guide on that page (it has its own ? button).' },
      { title: 'Find and edit', body: 'Search by name or SKU, or filter by status. Click the pencil to edit a product, or the arrow to see it on the website.' },
      { title: 'Show or hide', body: 'Published products are on the website. Draft and Archived products are hidden. Change the status in the Publish tab of the product.' },
      { title: 'Delete only by mistake', body: 'Deleting removes the product and its colours for good. To stop selling a model, open it, set its status to Archived in the Publish tab and click "Save as Archived".' }
    ]
  },
  '/admin/categories': {
    title: 'Categories',
    intro: 'Categories group the vehicles on the website (e.g. Electric Scooters, Three-Wheelers) and each gets its own page and filter.',
    steps: [
      { title: 'Add a category', body: 'Click "Add Category", type the Category Name and a one-line Description. Leave the Slug empty — it is made from the name.' },
      { title: 'Image and order', body: 'Upload a Category Image (a cut-out vehicle photo works best). Display Order sets the order on the website — lower numbers come first.' },
      { title: 'Active', body: 'Keep "Active" ticked to show the category. A category with no published products is hidden unless you tick "Show on website even if no published products exist".' },
      { title: 'Then add products', body: 'Products are assigned to a category in their Basic Info tab.', tips: ['Create the category before you add its products.'] }
    ]
  },
  '/admin/brands': {
    title: 'Brands',
    intro: 'The manufacturer of each product. Tunwal E-Motors is already set up.',
    steps: [
      { title: 'Add a brand', body: 'Only needed if you start selling another manufacturer\'s vehicles. Click "Add Brand", type the Brand Name, a short Description and its website.' },
      { title: 'Logo', body: 'Upload the brand\'s logo if you have it.' },
      { title: 'Then add products', body: 'Choose the brand in each product\'s Basic Info tab.', tips: ['Create the brand before you add its products.'] }
    ]
  },
  '/admin/variants': {
    title: 'Colour variants',
    intro: 'A list of every colour variant across all products.',
    before: [{ text: 'Colours are added from inside a product: open the product → "Variants & Colours" tab.', href: '/admin/products', link: 'Open Products' }],
    steps: [
      { title: 'Add a colour', body: 'Open the product, go to "Variants & Colours", fill in the Variant Name, Colour Name and colour code, then click add.' },
      { title: 'Only real colours', body: 'Add only colours you can actually supply — they are shown to customers on the product page.' }
    ]
  },
  '/admin/banners': {
    title: 'Homepage banners',
    intro: 'The big banner at the top of the homepage. Three are ready to use (Hero 1, 2 and 3) and you can add more. Only one is shown at a time — the one marked "Live on homepage".',
    steps: [
      {
        title: 'Add a banner',
        body: 'Click "Add Banner". Give it a Name (only you see it, e.g. "Diwali offer") and a Heading. A new banner starts as a Draft, so nothing changes on the website yet.'
      },
      {
        title: 'Choose what it shows',
        body: '"Full photo" shows your uploaded image behind the text. "Rotating models" shows the featured vehicles one by one with their specs — your image is then only a preview here.',
        tips: ['Uploading an image switches the banner to "Full photo" for you.', 'Featured vehicles are chosen in each product\'s Publish tab.']
      },
      {
        title: 'Upload the images',
        body: 'Upload a computer image (wide, about 2400 × 1200 px) and, if you have one, a phone image (tall, about 1080 × 1500 px). Keep the left side of the computer image and the bottom of the phone image calm — the text sits there.'
      },
      {
        title: 'Text and buttons',
        body: 'Small text above the heading, the Heading, a Subtitle and up to two buttons. A button link is a page of this site, e.g. /electric-vehicles or /book-test-ride.'
      },
      {
        title: 'Put it on the homepage',
        body: 'Save, then press "Show on homepage" on the banner. It becomes live and the previous one is kept ready for later. The website updates within a few seconds.',
        tips: ['"Show from" / "Show until" dates are optional — use them for offers that should start or stop by themselves.']
      }
    ]
  },
  '/admin/gallery': {
    title: 'Gallery photos',
    intro: 'The photos on the Gallery page. The first 12 also appear on the homepage. The gallery holds up to 100 photos.',
    steps: [
      {
        title: 'Add photos',
        body: 'Choose what the photos show (Showroom, Delivery…), then drop the photos on the upload box or click it. You can select many at once.',
        tips: ['Large phone photos are made smaller automatically, so the website stays fast.', 'New photos go to the front, just after the pinned ones.']
      },
      {
        title: 'Change the order',
        body: 'Drag a photo to its new place, or use the arrows under it. The order is saved by itself.'
      },
      {
        title: 'Pin the best ones',
        body: 'Click the pin on a photo to keep it at the very front. Click it again to unpin. Pinned photos can be reordered among themselves.'
      },
      {
        title: 'Delete or hide several at once',
        body: 'Tick the photos (or "Select all"), then use the bar that appears: Pin, Unpin, Show, Hide or Delete. To select a range, tick the first one, then hold Shift and tick the last one.',
        tips: ['Hidden photos still count towards the 100.', 'Deleting cannot be undone.']
      },
      { title: 'When the gallery is full', body: 'At 100 photos, uploading stops. Delete photos you no longer need to make room.' }
    ]
  },
  '/admin/enquiries': {
    title: 'Enquiries (leads)',
    intro: 'Every "Get best price", contact and callback request from the website.',
    steps: [
      { title: 'Call new leads quickly', body: 'New enquiries have the status "New". Open one to see the customer\'s details, the model and build they asked about, and their message.' },
      { title: 'Record what happened', body: 'After calling, set the Status (Contacted → Converted when they buy, or Closed), add an Internal Note about the call and set a Follow-up Date if needed.' },
      { title: 'Search', body: 'Search by name, phone or enquiry ID, or filter by status.' }
    ]
  },
  '/admin/dealer-enquiries': {
    title: 'Dealer applications',
    intro: 'Every dealership application sent from the "Become a Dealer" page on the website.',
    steps: [
      { title: 'Review new applications', body: 'New applications have the status "New". Click a row to see the applicant\'s contact details and location. Older applications also show the business details that the form used to ask for.' },
      {
        title: 'Call and record it',
        body: 'Use the Call, WhatsApp or email buttons. Then set the Status — Contacted, Under Discussion, Approved, Rejected or Closed — and add an Internal Note about the conversation. Notes and every status change are kept in the History.',
        tips: ['Applicants never see notes or statuses.']
      },
      { title: 'Search and filter', body: 'Search by name, mobile number, city or application ID, or use the status buttons at the top (each shows how many applications it has).' },
      { title: 'Export to Excel', body: '"Export to Excel (CSV)" downloads the applications in the current view — all of them, or only the filtered status / search — as a file Excel opens directly.' }
    ]
  },
  '/admin/bookings': {
    title: 'Test-ride bookings',
    intro: 'Test rides booked from the website.',
    steps: [
      { title: 'Confirm the ride', body: 'New bookings have the status "New". Call the customer to confirm the date and time, then set the status to "Contacted" or "Scheduled".' },
      { title: 'After the ride', body: 'Mark it "Completed" (or "Cancelled"). If they want a price, follow up from Enquiries.' }
    ]
  }
};

export function guideFor(pathname = '') {
  const key = Object.keys(GUIDES)
    .filter((k) => (k.endsWith('/') ? pathname.startsWith(k) && pathname !== k.slice(0, -1) : pathname === k || pathname.startsWith(`${k}/`)))
    .sort((a, b) => b.length - a.length)[0];
  return key ? GUIDES[key] : GUIDES['/admin'];
}
