/* ============================================================
   Businesses for sale.
   Every listing here gets a card on /buy-a-business/ and its own
   detail page at /buy-a-business/<slug>/.

   SAMPLE_DATA = true while these are made-up listings for design
   review: the pages show a "sample listings" notice and ask search
   engines not to index them. Replace LISTINGS with real data and set
   SAMPLE_DATA = false before going live.
   ============================================================ */

export const SAMPLE_DATA = true;

export type Status = 'New' | 'Available' | 'Under offer';
export type RealEstate = 'Leased' | 'Owned (included)' | 'Owned (optional)';

export interface Listing {
  id: string;                 // shown to buyers, e.g. "TBA-IN-1001"
  slug: string;               // address: /buy-a-business/<slug>/
  title: string;
  industry: string;           // must match a key in INDUSTRIES
  city: string;
  state: string;
  askingPrice: number;        // rupees
  revenue: number;            // annual revenue, rupees
  cashFlow: number;           // annual cash flow (EBITDA), rupees
  established: number;
  employees: number;
  realEstate: RealEstate;
  status: Status;
  listedOn: string;           // YYYY-MM-DD
  summary: string;            // one or two lines for the card
  overview: string[];         // paragraphs for the detail page
  highlights: string[];
  facilities: string;
  support: string;
  financing: string;
  reasonForSelling: string;
}

/** Industry name -> icon and card colour (hue in degrees). */
export const INDUSTRIES: Record<string, { icon: string; hue: number }> = {
  'Manufacturing': { icon: 'factory', hue: 152 },
  'Food & Beverage': { icon: 'utensils', hue: 28 },
  'Healthcare': { icon: 'heart', hue: 196 },
  'Education': { icon: 'cap', hue: 262 },
  'IT & Software': { icon: 'cpu', hue: 218 },
  'Logistics': { icon: 'truck', hue: 180 },
  'Hospitality': { icon: 'bed', hue: 340 },
  'Automotive': { icon: 'car', hue: 8 },
  'Pharma & Chemicals': { icon: 'pill', hue: 128 },
  'Textiles & Apparel': { icon: 'shirt', hue: 300 },
  'Franchise resale': { icon: 'store', hue: 42 },
  'Retail': { icon: 'bag', hue: 16 },
};

export const LISTINGS: Listing[] = [
  {
    id: 'TBA-IN-1001', slug: 'precision-cnc-components-manufacturer-ahmedabad',
    title: 'Precision CNC components manufacturer',
    industry: 'Manufacturing', city: 'Ahmedabad', state: 'Gujarat',
    askingPrice: 85_000_000, revenue: 210_000_000, cashFlow: 24_000_000,
    established: 2008, employees: 64, realEstate: 'Owned (included)', status: 'New', listedOn: '2026-12-12',
    summary: 'ISO-certified machining unit supplying automotive and pump OEMs, with long-standing repeat customers.',
    overview: [
      'An ISO 9001-certified precision engineering company producing turned and milled components for automotive, pump and valve manufacturers across western India.',
      'Around 70% of revenue comes from customers of more than five years. The plant runs two shifts and has room for a third without further investment in the building.',
    ],
    highlights: ['18 CNC turning and VMC machines', 'Top five customers are established OEMs', 'Owned 22,000 sq ft factory included in the sale', 'Experienced plant manager willing to stay on'],
    facilities: 'Owned 22,000 sq ft factory on a 1-acre plot in an industrial estate, with an in-house quality lab.',
    support: 'Owner available for a 6-month handover, including customer introductions.',
    financing: 'Partial seller financing considered for a qualified buyer.',
    reasonForSelling: 'Promoter is retiring; no family successor in the business.',
  },
  {
    id: 'TBA-IN-1002', slug: 'south-indian-restaurant-chain-pune',
    title: 'Multi-outlet South Indian restaurant chain',
    industry: 'Food & Beverage', city: 'Pune', state: 'Maharashtra',
    askingPrice: 32_000_000, revenue: 96_000_000, cashFlow: 10_500_000,
    established: 2014, employees: 78, realEstate: 'Leased', status: 'Available', listedOn: '2026-12-05',
    summary: 'Four busy dine-in outlets with a central kitchen and strong delivery-app ratings.',
    overview: [
      'A well-known regional brand with four dine-in outlets in high-footfall Pune neighbourhoods, supported by a central kitchen that standardises quality.',
      'Delivery apps contribute about a third of sales, with ratings above 4.3 at every outlet.',
    ],
    highlights: ['Four outlets with long leases in place', 'Central kitchen with capacity for eight outlets', 'Registered brand name and recipes included', 'Stable kitchen team with low turnover'],
    facilities: 'Leased outlets of 1,200 to 2,000 sq ft each, plus a leased 3,000 sq ft central kitchen.',
    support: '3-month handover covering suppliers, staff and operating systems.',
    financing: 'Not offered.',
    reasonForSelling: 'Founders are relocating overseas.',
  },
  {
    id: 'TBA-IN-1003', slug: 'nabl-accredited-diagnostic-centre-jaipur',
    title: 'NABL-accredited diagnostic centre',
    industry: 'Healthcare', city: 'Jaipur', state: 'Rajasthan',
    askingPrice: 67_500_000, revenue: 114_000_000, cashFlow: 21_000_000,
    established: 2011, employees: 42, realEstate: 'Leased', status: 'Available', listedOn: '2026-11-28',
    summary: 'Pathology and imaging centre with a strong doctor referral network and corporate tie-ups.',
    overview: [
      'A NABL-accredited diagnostic centre offering pathology, ultrasound and digital X-ray, with collection points across the city.',
      'Around 40% of revenue comes from doctor referrals and 25% from corporate and insurance tie-ups.',
    ],
    highlights: ['NABL accreditation in place', 'Six collection points across Jaipur', 'Recently upgraded analysers', 'Corporate health-check contracts'],
    facilities: 'Leased 4,500 sq ft ground-floor premises on a main road, with parking.',
    support: 'Owner-pathologist can continue as a consultant for up to 12 months.',
    financing: 'Equipment loans transferable subject to lender approval.',
    reasonForSelling: 'Owner wants to focus on a new hospital project.',
  },
  {
    id: 'TBA-IN-1004', slug: 'preschool-network-bengaluru',
    title: 'Established preschool network (5 centres)',
    industry: 'Education', city: 'Bengaluru', state: 'Karnataka',
    askingPrice: 41_000_000, revenue: 68_000_000, cashFlow: 13_500_000,
    established: 2013, employees: 55, realEstate: 'Leased', status: 'Under offer', listedOn: '2026-11-20',
    summary: 'Five well-reviewed preschool and daycare centres with full enrolment and waitlists.',
    overview: [
      'A preschool and daycare brand with five centres in residential parts of Bengaluru, known for its play-based curriculum.',
      'Enrolment has been above 90% for three years, and three centres have waitlists.',
    ],
    highlights: ['Own curriculum and teacher training programme', 'Strong parent reviews and referrals', 'Centre heads with 5+ years in the business', 'Room to add a sixth centre'],
    facilities: 'Five leased independent houses adapted for early-years teaching, each with an outdoor play area.',
    support: 'Founder will support the transition for one academic year.',
    financing: 'Not offered.',
    reasonForSelling: 'Founder is stepping back for personal reasons.',
  },
  {
    id: 'TBA-IN-1005', slug: 'b2b-saas-and-it-services-hyderabad',
    title: 'B2B SaaS and IT services company',
    industry: 'IT & Software', city: 'Hyderabad', state: 'Telangana',
    askingPrice: 120_000_000, revenue: 155_000_000, cashFlow: 36_000_000,
    established: 2012, employees: 88, realEstate: 'Leased', status: 'New', listedOn: '2026-12-10',
    summary: 'Profitable software firm with a subscription product and annual maintenance contracts.',
    overview: [
      'A software company combining its own subscription product for distribution businesses with custom development and support contracts.',
      'More than half of revenue is recurring, with customers in India, the Middle East and Southeast Asia.',
    ],
    highlights: ['55% recurring subscription revenue', 'Clients in 6 countries', 'Experienced delivery leads in place', 'Clean, well-documented codebase'],
    facilities: 'Leased 9,000 sq ft office in a technology park.',
    support: 'Founders available for a 12-month earn-out and transition.',
    financing: 'Earn-out structure considered.',
    reasonForSelling: 'Founders want to pursue a new venture.',
  },
  {
    id: 'TBA-IN-1006', slug: 'cold-chain-logistics-operator-surat',
    title: 'Cold-chain logistics operator',
    industry: 'Logistics', city: 'Surat', state: 'Gujarat',
    askingPrice: 98_000_000, revenue: 260_000_000, cashFlow: 29_000_000,
    established: 2010, employees: 120, realEstate: 'Owned (optional)', status: 'Available', listedOn: '2026-11-15',
    summary: 'Temperature-controlled warehousing and transport serving dairy, pharma and food brands.',
    overview: [
      'A cold-chain business with a temperature-controlled warehouse and a fleet of refrigerated trucks serving dairy, pharmaceutical and packaged-food companies.',
      'Long-term contracts with national brands provide steady, predictable volumes.',
    ],
    highlights: ['32 refrigerated vehicles with GPS tracking', '5,000-pallet temperature-controlled warehouse', 'Contracts with national FMCG and pharma brands', 'Warehouse land available to buy separately'],
    facilities: 'Owned warehouse (available to buy or lease) near the national highway.',
    support: '6-month handover including client relationships.',
    financing: 'Vehicle loans transferable subject to lender approval.',
    reasonForSelling: 'Group is refocusing on its core manufacturing business.',
  },
  {
    id: 'TBA-IN-1007', slug: 'boutique-heritage-hotel-goa',
    title: 'Boutique heritage hotel (18 rooms)',
    industry: 'Hospitality', city: 'North Goa', state: 'Goa',
    askingPrice: 145_000_000, revenue: 52_000_000, cashFlow: 16_000_000,
    established: 2006, employees: 34, realEstate: 'Owned (included)', status: 'Available', listedOn: '2026-11-08',
    summary: 'Restored Portuguese-era villa hotel with high occupancy and excellent guest reviews.',
    overview: [
      'An 18-room boutique hotel in a restored Portuguese-era villa, a short drive from the beach, with a restaurant and pool.',
      'Average occupancy is around 78%, with most bookings from repeat guests and online travel platforms.',
    ],
    highlights: ['Freehold property included in the price', 'Rated 4.7+ on major travel platforms', 'Licensed restaurant and bar', 'Space approved for 6 more rooms'],
    facilities: 'Owned 0.8-acre heritage property with pool, restaurant and garden.',
    support: 'Owner will introduce key travel partners and staff.',
    financing: 'Not offered.',
    reasonForSelling: 'Owners are retiring.',
  },
  {
    id: 'TBA-IN-1008', slug: 'multi-brand-car-service-workshop-gurugram',
    title: 'Multi-brand car service workshop',
    industry: 'Automotive', city: 'Gurugram', state: 'Haryana',
    askingPrice: 24_000_000, revenue: 71_000_000, cashFlow: 8_200_000,
    established: 2015, employees: 30, realEstate: 'Leased', status: 'Available', listedOn: '2026-11-02',
    summary: 'Busy multi-brand workshop with insurance tie-ups and a large repeat customer base.',
    overview: [
      'A multi-brand car service and body-shop workshop with cashless insurance tie-ups and corporate fleet contracts.',
      'Handles around 600 vehicles a month, with a strong base of repeat retail customers.',
    ],
    highlights: ['Cashless tie-ups with 9 insurers', 'Paint booth and modern diagnostic equipment', 'Corporate fleet service contracts', 'Online booking system in place'],
    facilities: 'Leased 12,000 sq ft workshop on a main road with customer lounge.',
    support: '3-month handover.',
    financing: 'Not offered.',
    reasonForSelling: 'Owner is moving into a dealership business.',
  },
  {
    id: 'TBA-IN-1009', slug: 'pharmaceutical-distribution-business-vadodara',
    title: 'Pharmaceutical distribution business',
    industry: 'Pharma & Chemicals', city: 'Vadodara', state: 'Gujarat',
    askingPrice: 72_000_000, revenue: 480_000_000, cashFlow: 20_500_000,
    established: 2005, employees: 46, realEstate: 'Leased', status: 'Available', listedOn: '2026-10-25',
    summary: 'Authorised distributor for leading pharma companies, supplying chemists and hospitals.',
    overview: [
      'A licensed pharmaceutical distributor holding authorised stockist agreements with leading pharma companies, supplying over 1,500 chemists and 40 hospitals.',
      'Operations run on a modern inventory and billing system with temperature-controlled storage.',
    ],
    highlights: ['Agreements with 22 pharma companies', 'Over 1,500 active retail accounts', 'Temperature-controlled storage', 'Own delivery fleet'],
    facilities: 'Leased 8,000 sq ft warehouse with cold storage.',
    support: 'Owner available for up to 9 months to transfer principal relationships.',
    financing: 'Working-capital facilities may be transferable.',
    reasonForSelling: 'Promoter is retiring.',
  },
  {
    id: 'TBA-IN-1010', slug: 'export-cotton-apparel-unit-tiruppur',
    title: 'Export-oriented cotton apparel unit',
    industry: 'Textiles & Apparel', city: 'Tiruppur', state: 'Tamil Nadu',
    askingPrice: 110_000_000, revenue: 340_000_000, cashFlow: 31_000_000,
    established: 2009, employees: 210, realEstate: 'Owned (included)', status: 'Available', listedOn: '2026-10-18',
    summary: 'Knitwear manufacturer exporting to European retailers, with compliance certifications in place.',
    overview: [
      'A vertically integrated knitwear unit producing cotton apparel for European retail brands, from knitting to finishing.',
      'Holds the social and environmental compliance certifications that international buyers require.',
    ],
    highlights: ['80% export revenue', 'Key buyer certifications in place', 'Owned factory with solar power', 'Capacity of 250,000 pieces a month'],
    facilities: 'Owned 60,000 sq ft factory with rooftop solar.',
    support: '12-month transition with buyer introductions.',
    financing: 'Partial seller financing considered.',
    reasonForSelling: 'Family is consolidating around another business.',
  },
  {
    id: 'TBA-IN-1011', slug: 'premium-bakery-cafe-franchise-mumbai',
    title: 'Premium bakery and café franchise outlet',
    industry: 'Franchise resale', city: 'Mumbai', state: 'Maharashtra',
    askingPrice: 13_500_000, revenue: 39_000_000, cashFlow: 4_800_000,
    established: 2018, employees: 16, realEstate: 'Leased', status: 'New', listedOn: '2026-12-14',
    summary: 'Profitable outlet of a national bakery-café brand in a high-footfall suburb.',
    overview: [
      'A franchise outlet of a well-known national bakery-café brand, located on a high-footfall street in a western suburb of Mumbai.',
      'The franchisor supports the transfer and provides ongoing training, supply and marketing.',
    ],
    highlights: ['Franchise agreement with 7 years remaining', 'Strong weekend and delivery sales', 'Trained team in place', 'Franchisor-approved transfer process'],
    facilities: 'Leased 1,100 sq ft outlet with seating for 28.',
    support: 'Franchisor training plus a 1-month handover from the owner.',
    financing: 'Not offered.',
    reasonForSelling: 'Owner is relocating to another city.',
  },
  {
    id: 'TBA-IN-1012', slug: 'home-decor-retail-stores-kolkata',
    title: 'Home décor retail stores (3 outlets)',
    industry: 'Retail', city: 'Kolkata', state: 'West Bengal',
    askingPrice: 36_000_000, revenue: 125_000_000, cashFlow: 11_000_000,
    established: 2012, employees: 38, realEstate: 'Leased', status: 'Available', listedOn: '2026-10-09',
    summary: 'Three well-located home furnishing stores with an online store and loyal customers.',
    overview: [
      'A home furnishings and décor retailer with three stores in prime Kolkata locations and a growing online store.',
      'Sources from established Indian manufacturers and runs its own private-label range.',
    ],
    highlights: ['Three stores in prime locations', 'Private-label range with healthy margins', 'Online store contributing 15% of sales', 'Customer loyalty programme'],
    facilities: 'Three leased stores of 2,500 to 4,000 sq ft, plus a leased warehouse.',
    support: '4-month handover covering suppliers and staff.',
    financing: 'Not offered.',
    reasonForSelling: 'Owners are pursuing other investments.',
  },
];

/* ---------- helpers ---------- */

/** ₹8.5 Cr, ₹48 Cr, ₹82 L */
export function inr(amount: number): string {
  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return '₹' + (cr >= 100 ? Math.round(cr) : Number(cr.toFixed(cr >= 10 ? 1 : 2))).toString() + ' Cr';
  }
  const lakh = amount / 100_000;
  return '₹' + Number(lakh.toFixed(lakh >= 10 ? 0 : 1)).toString() + ' L';
}

export function bySlug(slug: string): Listing | undefined {
  return LISTINGS.find((l) => l.slug === slug);
}

/** Up to `n` other listings, same industry first. */
export function similar(listing: Listing, n = 3): Listing[] {
  const others = LISTINGS.filter((l) => l.slug !== listing.slug);
  const same = others.filter((l) => l.industry === listing.industry);
  const rest = others.filter((l) => l.industry !== listing.industry && l.state === listing.state);
  const fill = others.filter((l) => !same.includes(l) && !rest.includes(l));
  return [...same, ...rest, ...fill].slice(0, n);
}
