/**
 * VolunteerConnect — Vanilla ES6+ Civic Action, Aid & Supply Coordination App
 * Zero dependencies. Uses Supabase for live civic data and localStorage when unavailable.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'volunteerconnect_state_v1';
  const PUBLIC_SIGNUP_ROLES = ['volunteer', 'donor', 'beneficiary'];
  const STAFF_SIGNIN_ROLES = ['super_admin', 'organization', 'auditor', 'warehouse'];

  /* ========================================================================
     1. Seed Data & Role Definitions
     ======================================================================== */
  const ROLE_META = {
    volunteer: {
      label: 'Volunteer',
      badge: 'Volunteer',
      desc: 'Browse approved shifts, apply for roles, track Application IDs & withdraw anytime.'
    },
    organization: {
      label: 'Organization',
      badge: 'Organizer',
      desc: 'Publish civic events, define shift capacities, and accept or reject applicants.'
    },
    super_admin: {
      label: 'Super Admin',
      badge: 'Super Admin',
      desc: 'Vet and approve or reject organization events before they go live.'
    },
    beneficiary: {
      label: 'Beneficiary',
      badge: 'Beneficiary',
      desc: 'Submit financial aid requests with story, target goal, and verification proof.'
    },
    auditor: {
      label: 'Auditor',
      badge: 'Auditor',
      desc: 'Inspect proof documents and verify or reject financial aid campaigns.'
    },
    warehouse: {
      label: 'Warehouse Manager',
      badge: 'Warehouse Ops',
      desc: 'Oversee drop-off hubs, inspect incoming bookings, and mark supplies received.'
    },
    donor: {
      label: 'Donor',
      badge: 'Donor',
      desc: 'Fund audited aid campaigns and download or print official contribution receipts.'
    }
  };

  function createSeedState() {
    return {
      currentUserId: null,
      nextIds: {
        user: 20,
        event: 10,
        shift: 40,
        app: 1007,
        campaign: 206,
        donation: 4004,
        booking: 2005
      },
      users: [
        {
          id: 'u-vol-1',
          name: 'Maya Lin',
          email: 'maya@volunteerconnect.org',
          password: 'demo',
          role: 'volunteer',
          orgName: '',
          phone: '(503) 555-0142'
        },
        {
          id: 'u-org-1',
          name: 'Jordan Mercer',
          email: 'ops@riverdalecivic.org',
          password: 'demo',
          role: 'organization',
          orgName: 'Riverdale Civic Alliance',
          phone: '(503) 555-0198'
        },
        {
          id: 'u-org-2',
          name: 'Camille Brooks',
          email: 'team@harborviewpantry.org',
          password: 'demo',
          role: 'organization',
          orgName: 'Harborview Community Pantry',
          phone: '(206) 555-0174'
        },
        {
          id: 'u-admin-1',
          name: 'Elena Rostova',
          email: 'admin@volunteerconnect.org',
          password: 'demo',
          role: 'super_admin',
          orgName: 'VolunteerConnect Governance',
          phone: '(503) 555-0100'
        },
        {
          id: 'u-ben-1',
          name: 'Samuel Okafor',
          email: 'samuel.okafor@community.org',
          password: 'demo',
          role: 'beneficiary',
          orgName: '',
          phone: '(312) 555-0188'
        },
        {
          id: 'u-aud-1',
          name: 'Priya Nair',
          email: 'auditor@volunteerconnect.org',
          password: 'demo',
          role: 'auditor',
          orgName: 'Civic Audit Board',
          phone: '(617) 555-0166'
        },
        {
          id: 'u-wh-1',
          name: 'Marcus Vance',
          email: 'warehouse@volunteerconnect.org',
          password: 'demo',
          role: 'warehouse',
          orgName: 'Central Logistics Network',
          phone: '(503) 555-0133'
        },
        {
          id: 'u-don-1',
          name: 'Clara Sterling',
          email: 'clara.sterling@donor.org',
          password: 'demo',
          role: 'donor',
          orgName: '',
          phone: '(415) 555-0151'
        }
      ],
      events: [
        {
          id: 'evt-1',
          title: 'Riverside Urban Canopy & Trail Restoration',
          category: 'Environment',
          location: 'Portland, OR',
          venue: 'Willamette Riverfront Park, North Trailhead',
          date: '2026-12-12',
          timeWindow: '08:30 AM – 01:00 PM',
          organizerId: 'u-org-1',
          organizerName: 'Riverdale Civic Alliance',
          status: 'approved',
          adminNote: 'Safety plan and municipal park permit verified.',
          shortDescription: 'Plant 180 native cedar saplings and stabilize stormwater mulch paths along the riverfront greenway.',
          about: 'Join neighbors, arborists, and watershed stewards for a crisp morning restoring 1.4 miles of riparian buffer along the Willamette River. Every shift receives a 15-minute tool safety briefing, gloves, and warm cider at midday. Your work directly reduces urban heat islands and protects salmon habitat.',
          requirements: [
            'Age 16+ (14+ with guardian)',
            'Comfortable Outdoors',
            'Bring your own water',
            'Closed-toe sturdy shoes'
          ],
          shifts: [
            { id: 'sh-1', name: 'Native Tree Planting Crew', time: '08:30 AM – 11:30 AM', capacity: 10 },
            { id: 'sh-2', name: 'Trail Mulching & Signage', time: '09:30 AM – 01:00 PM', capacity: 6 },
            { id: 'sh-3', name: 'Tool Check-In & Hydration Station', time: '08:15 AM – 12:30 PM', capacity: 4 }
          ]
        },
        {
          id: 'evt-2',
          title: 'Winter Harvest Mobile Food Pantry',
          category: 'Food Security',
          location: 'Seattle, WA',
          venue: 'Oakwood Civic Center Courtyard',
          date: '2026-12-14',
          timeWindow: '09:00 AM – 02:30 PM',
          organizerId: 'u-org-2',
          organizerName: 'Harborview Community Pantry',
          status: 'approved',
          adminNote: 'Food handling protocols and cold-chain storage confirmed.',
          shortDescription: 'Pack fresh produce boxes and coordinate welcoming curbside pickups for 320 local households.',
          about: 'Our Winter Harvest Pantry connects regional organic farms with families facing seasonal grocery strain. Volunteers sort rescued produce, assemble balanced pantry crates, greet guests with dignity, and support homebound deliveries across three zip codes.',
          requirements: [
            'Age 18+ for crate loading',
            'Able to lift 20 lbs (packing role)',
            'Warm layers recommended',
            'Valid license for delivery shift'
          ],
          shifts: [
            { id: 'sh-4', name: 'Produce Sorting & Box Packing', time: '09:00 AM – 12:00 PM', capacity: 12 },
            { id: 'sh-5', name: 'Family Check-In & Hospitality', time: '10:30 AM – 02:00 PM', capacity: 6 },
            { id: 'sh-6', name: 'Homebound Delivery Drivers', time: '12:00 PM – 02:30 PM', capacity: 5 }
          ]
        },
        {
          id: 'evt-3',
          title: 'Saturday Youth STEM & Reading Mentors',
          category: 'Education',
          location: 'Austin, TX',
          venue: 'Eastside Public Library — Learning Commons',
          date: '2026-12-19',
          timeWindow: '10:00 AM – 01:30 PM',
          organizerId: 'u-org-1',
          organizerName: 'Riverdale Civic Alliance',
          status: 'approved',
          adminNote: 'Library partnership MOU and youth safeguarding approved.',
          shortDescription: 'Coach elementary readers and guide hands-on weekend robotics kits at the Eastside Library.',
          about: 'Consistent Saturday mentorship builds lasting confidence in young learners. Volunteers pair one-on-one with K–5 students for literacy games or assist middle schoolers assembling beginner solar circuits and micro-rovers. Curriculum guides are provided on arrival.',
          requirements: [
            'Age 18+',
            'Youth safeguarding briefing on site',
            'Patient & encouraging communicator',
            'Full 3-hour shift commitment'
          ],
          shifts: [
            { id: 'sh-7', name: 'K–5 Reading Buddies', time: '10:00 AM – 12:30 PM', capacity: 8 },
            { id: 'sh-8', name: 'Middle School Robotics Lab', time: '10:30 AM – 01:30 PM', capacity: 6 }
          ]
        },
        {
          id: 'evt-4',
          title: 'Community Wellness & Blood Pressure Fair',
          category: 'Healthcare',
          location: 'Boston, MA',
          venue: 'Harborview Clinic Plaza',
          date: '2026-12-20',
          timeWindow: '09:30 AM – 03:00 PM',
          organizerId: 'u-org-2',
          organizerName: 'Harborview Community Pantry',
          status: 'approved',
          adminNote: 'Clinical nurse supervision confirmed.',
          shortDescription: 'Support multilingual check-in, wayfinding, and winter hygiene kit assembly alongside volunteer nurses.',
          about: 'Preventative screenings are most effective when clinics feel approachable and barrier-free. Non-clinical volunteers keep guest flow calm and welcoming, assist with Spanish/Cantonese/Haitian Creole wayfinding, and pack take-home wellness kits.',
          requirements: [
            'Age 16+',
            'Masks provided at check-in',
            'Bring your own water',
            'Friendly, calm demeanor'
          ],
          shifts: [
            { id: 'sh-9', name: 'Welcome & Registration Desk', time: '09:30 AM – 01:00 PM', capacity: 5 },
            { id: 'sh-10', name: 'Multilingual Wayfinding', time: '10:00 AM – 02:30 PM', capacity: 4 },
            { id: 'sh-11', name: 'Winter Care Kit Assembly', time: '11:00 AM – 03:00 PM', capacity: 8 }
          ]
        },
        {
          id: 'evt-5',
          title: 'Winter Warmth Coat & Blanket Sorting Drive',
          category: 'Disaster Relief',
          location: 'Chicago, IL',
          venue: 'Central Logistics Annex, Bay 4',
          date: '2026-12-16',
          timeWindow: '01:00 PM – 05:00 PM',
          organizerId: 'u-org-1',
          organizerName: 'Riverdale Civic Alliance',
          status: 'approved',
          adminNote: 'Warehouse safety walkthrough verified.',
          shortDescription: 'Inspect, size, and bundle donated winter coats and thermal blankets for emergency warming shelters.',
          about: 'Before cold snaps arrive, thousands of donated coats need quick quality checks, size tagging, and palletization so warming centers can distribute them immediately. Hot tea and snacks are stocked in the break room.',
          requirements: [
            'Age 14+ with guardian',
            'Comfortable standing',
            'Closed-toe shoes',
            'Bring your own water'
          ],
          shifts: [
            { id: 'sh-12', name: 'Garment Inspection & Sizing', time: '01:00 PM – 04:00 PM', capacity: 10 },
            { id: 'sh-13', name: 'Pallet Packing & Dispatch Prep', time: '02:00 PM – 05:00 PM', capacity: 6 }
          ]
        },
        {
          id: 'evt-6',
          title: 'Neighborhood Solar Lantern Assembly Workshop',
          category: 'Community',
          location: 'Portland, OR',
          venue: 'Northgate Community Makerspace',
          date: '2026-12-22',
          timeWindow: '11:00 AM – 03:00 PM',
          organizerId: 'u-org-1',
          organizerName: 'Riverdale Civic Alliance',
          status: 'pending',
          adminNote: '',
          shortDescription: 'Assemble and test 200 rechargeable solar emergency lanterns for seniors and storm-preparedness kits.',
          about: 'Volunteers work in small assembly tables to snap together weather-resistant solar lanterns, test battery hold, and pack bilingual charging cards for neighborhood resilience hubs.',
          requirements: [
            'Age 16+',
            'No prior electronics skill needed',
            'Bring your own water'
          ],
          shifts: [
            { id: 'sh-14', name: 'Lantern Assembly Table', time: '11:00 AM – 02:00 PM', capacity: 10 },
            { id: 'sh-15', name: 'Quality Test & Kit Packing', time: '12:00 PM – 03:00 PM', capacity: 6 }
          ]
        }
      ],
      applications: [
        {
          id: 'APP-1001',
          eventId: 'evt-1',
          shiftId: 'sh-1',
          userId: 'u-vol-1',
          fullName: 'Maya Lin',
          email: 'maya@volunteerconnect.org',
          phone: '(503) 555-0142',
          reason: 'I grew up walking the Willamette trail and want to help restore native shade trees.',
          status: 'accepted',
          createdAt: '2026-11-28T10:15:00Z'
        },
        {
          id: 'APP-1002',
          eventId: 'evt-3',
          shiftId: 'sh-7',
          userId: 'u-vol-1',
          fullName: 'Maya Lin',
          email: 'maya@volunteerconnect.org',
          phone: '(503) 555-0142',
          reason: 'Excited to mentor elementary students in reading comprehension.',
          status: 'pending',
          createdAt: '2026-12-01T14:20:00Z'
        },
        {
          id: 'APP-1003',
          eventId: 'evt-2',
          shiftId: 'sh-4',
          userId: 'u-vol-1',
          fullName: 'Maya Lin',
          email: 'maya@volunteerconnect.org',
          phone: '(503) 555-0142',
          reason: 'Available to help pack crates before work.',
          status: 'cancelled',
          createdAt: '2026-11-25T09:00:00Z'
        },
        {
          id: 'APP-1004',
          eventId: 'evt-1',
          shiftId: 'sh-1',
          userId: null,
          fullName: 'Devon Alvarez',
          email: 'devon.alvarez@example.org',
          phone: '(503) 555-0191',
          reason: 'Master gardener trainee eager to assist with sapling placement.',
          status: 'pending',
          createdAt: '2026-12-02T16:40:00Z'
        },
        {
          id: 'APP-1005',
          eventId: 'evt-1',
          shiftId: 'sh-2',
          userId: null,
          fullName: 'Hannah Kim',
          email: 'hannah.kim@example.org',
          phone: '(503) 555-0177',
          reason: 'Enjoy outdoor trail maintenance and teamwork.',
          status: 'accepted',
          createdAt: '2026-12-02T18:05:00Z'
        },
        {
          id: 'APP-1006',
          eventId: 'evt-2',
          shiftId: 'sh-5',
          userId: null,
          fullName: 'Tariq Hassan',
          email: 'tariq.h@example.org',
          phone: '(206) 555-0129',
          reason: 'Fluent in Arabic and English; happy to welcome families at check-in.',
          status: 'pending',
          createdAt: '2026-12-03T11:30:00Z'
        }
      ],
      campaigns: [
        {
          id: 'CMP-201',
          title: 'Emergency Insulin & Cold-Storage Voucher Fund',
          category: 'Medical Aid',
          beneficiaryId: 'u-ben-1',
          beneficiaryName: 'Oakridge Free Clinic Collective',
          location: 'Chicago, IL',
          story: 'Following a compressor failure at our neighborhood clinic, 42 uninsured diabetic patients need immediate 30-day insulin bridge vouchers and portable thermal coolers.',
          targetAmount: 4500,
          raisedAmount: 3150,
          donorCount: 38,
          proofFilename: 'clinic_pharmacy_quote_nov2026.pdf',
          status: 'approved',
          auditorNote: 'Pharmacy invoice and 501(c)(3) clinic license verified.',
          createdAt: '2026-11-20T09:00:00Z'
        },
        {
          id: 'CMP-202',
          title: 'Winter Roof & Furnace Repair for Senior Home',
          category: 'Housing Stability',
          beneficiaryId: 'u-ben-1',
          beneficiaryName: 'Mrs. Evelyn Morales Household',
          location: 'Portland, OR',
          story: 'November windstorms tore shingles above the kitchen and disabled the pilot assembly on a 74-year-old retired teacher’s furnace. Funds go directly to licensed contractor materials.',
          targetAmount: 3200,
          raisedAmount: 2480,
          donorCount: 29,
          proofFilename: 'licensed_hvac_roof_estimate_2026.pdf',
          status: 'approved',
          auditorNote: 'Contractor bid, property residency, and storm photo inspection passed.',
          createdAt: '2026-11-24T13:15:00Z'
        },
        {
          id: 'CMP-203',
          title: 'Bilingual Classroom Kits & Winter Shoes Drive',
          category: 'Youth & Education',
          beneficiaryId: 'u-ben-1',
          beneficiaryName: 'Lincoln Elementary Family Council',
          location: 'Austin, TX',
          story: 'Supplying 85 newcomer students with waterproof winter shoes, backpacks, and bilingual dictionaries ahead of the December cold front.',
          targetAmount: 2800,
          raisedAmount: 1625,
          donorCount: 21,
          proofFilename: 'school_counselor_roster_verified.pdf',
          status: 'approved',
          auditorNote: 'School principal letter and itemized vendor quote verified.',
          createdAt: '2026-11-29T10:45:00Z'
        },
        {
          id: 'CMP-204',
          title: 'Post-Surgery Mobility Ramp & Grocery Support',
          category: 'Medical Aid',
          beneficiaryId: 'u-ben-1',
          beneficiaryName: 'Samuel Okafor',
          location: 'Chicago, IL',
          story: 'After knee surgery kept me off warehouse shifts for six weeks, I need a modular porch ramp to safely attend physical therapy and bridge one month of groceries.',
          targetAmount: 1850,
          raisedAmount: 0,
          donorCount: 0,
          proofFilename: 'okafor_discharge_summary_quote.pdf',
          status: 'pending',
          auditorNote: '',
          createdAt: '2026-12-03T15:10:00Z'
        },
        {
          id: 'CMP-205',
          title: 'Community Childcare Co-op Heat Pump Replacement',
          category: 'Community Relief',
          beneficiaryId: 'u-ben-1',
          beneficiaryName: 'Maple Street Early Learning Co-op',
          location: 'Seattle, WA',
          story: 'Our sliding-scale toddler classroom lost heating reliability last week. Replacing the heat pump keeps 24 working-parent childcare spots open through winter.',
          targetAmount: 5400,
          raisedAmount: 0,
          donorCount: 0,
          proofFilename: 'maplest_hvac_diagnostic_report.pdf',
          status: 'pending',
          auditorNote: '',
          createdAt: '2026-12-04T09:30:00Z'
        }
      ],
      donations: [
        {
          id: 'RCP-4001',
          campaignId: 'CMP-201',
          campaignTitle: 'Emergency Insulin & Cold-Storage Voucher Fund',
          beneficiaryName: 'Oakridge Free Clinic Collective',
          donorUserId: 'u-don-1',
          donorName: 'Clara Sterling',
          donorEmail: 'clara.sterling@donor.org',
          amount: 250,
          message: 'Grateful for the clinic’s work keeping neighbors healthy.',
          createdAt: '2026-11-30T17:20:00Z'
        },
        {
          id: 'RCP-4002',
          campaignId: 'CMP-202',
          campaignTitle: 'Winter Roof & Furnace Repair for Senior Home',
          beneficiaryName: 'Mrs. Evelyn Morales Household',
          donorUserId: 'u-vol-1',
          donorName: 'Maya Lin',
          donorEmail: 'maya@volunteerconnect.org',
          amount: 75,
          message: 'Wishing Mrs. Morales a warm and safe December!',
          createdAt: '2026-12-01T11:05:00Z'
        }
      ],
      hubs: [
        {
          id: 'hub-1',
          name: 'Riverdale Northside Depot',
          city: 'Portland, OR',
          address: '1420 N Mississippi Ave, Bay B, Portland, OR 97227',
          hours: 'Tue – Sun, 8:30 AM – 6:30 PM',
          acceptedItems: ['Non-perishable Food', 'Winter Coats', 'Solar Lanterns', 'Hygiene Kits'],
          notes: 'Covered loading dock available; 15-minute curb parking in front of Bay B.',
          status: 'open'
        },
        {
          id: 'hub-2',
          name: 'Oakwood Pantry Logistics Hub',
          city: 'Seattle, WA',
          address: '845 Rainier Ave S, Suite 104, Seattle, WA 98144',
          hours: 'Mon – Sat, 9:00 AM – 5:30 PM',
          acceptedItems: ['Canned Goods', 'Baby Formula & Diapers', 'Blankets', 'Clean Cookware'],
          notes: 'Refrigerated intake available for sealed dairy/produce during morning slots.',
          status: 'open'
        },
        {
          id: 'hub-3',
          name: 'Eastside Library & Youth Annex',
          city: 'Austin, TX',
          address: '2110 E Cesar Chavez St, Austin, TX 78702',
          hours: 'Wed – Sun, 10:00 AM – 6:00 PM',
          acceptedItems: ['School Supplies', 'Children’s Books', 'Backpacks', 'STEM Kits'],
          notes: 'Ring the side courtyard bell for wheeled cart assistance.',
          status: 'open'
        },
        {
          id: 'hub-4',
          name: 'Central Bay 4 Warmth Warehouse',
          city: 'Chicago, IL',
          address: '3318 W Fulton Market, Dock 4, Chicago, IL 60624',
          hours: 'Daily, 8:00 AM – 7:00 PM',
          acceptedItems: ['Winter Coats', 'Thermal Blankets', 'Medical First-Aid', 'Socks & Gloves'],
          notes: 'Pickup van dispatches twice daily within 8 miles for bulk donations.',
          status: 'open'
        }
      ],
      hubBookings: [
        {
          id: 'HUB-2001',
          hubId: 'hub-1',
          hubName: 'Riverdale Northside Depot',
          userId: 'u-vol-1',
          contactName: 'Maya Lin',
          contactPhone: '(503) 555-0142',
          type: 'drop-off',
          date: '2026-12-08',
          timeSlot: '09:00 AM – 11:00 AM',
          items: '12 insulated winter jackets and 4 boxes of hygiene kits',
          pickupAddress: '',
          status: 'scheduled',
          receivedAt: null,
          receivedBy: null,
          createdAt: '2026-12-03T10:00:00Z'
        },
        {
          id: 'HUB-2002',
          hubId: 'hub-4',
          hubName: 'Central Bay 4 Warmth Warehouse',
          userId: 'u-don-1',
          contactName: 'Clara Sterling',
          contactPhone: '(415) 555-0151',
          type: 'pickup',
          date: '2026-12-09',
          timeSlot: '02:00 PM – 04:00 PM',
          items: '8 sealed cases of thermal blankets & wool socks',
          pickupAddress: '412 N Halsted St, Apt 3B, Chicago, IL',
          status: 'scheduled',
          receivedAt: null,
          receivedBy: null,
          createdAt: '2026-12-03T16:45:00Z'
        },
        {
          id: 'HUB-2003',
          hubId: 'hub-2',
          hubName: 'Oakwood Pantry Logistics Hub',
          userId: null,
          contactName: 'Nadia Patel',
          contactPhone: '(206) 555-0118',
          type: 'drop-off',
          date: '2026-12-04',
          timeSlot: '11:30 AM – 01:30 PM',
          items: '40 lbs dry lentils, rice, and infant formula',
          pickupAddress: '',
          status: 'received',
          receivedAt: '2026-12-04T12:15:00Z',
          receivedBy: 'Marcus Vance',
          createdAt: '2026-12-02T09:10:00Z'
        }
      ]
    };
  }

  /* ========================================================================
     2. State Persistence & Reactive Helpers
     ======================================================================== */
  let state = loadState();
  let currentRoute = parseHashRoute();
  let lastListRoute = { name: 'opportunities' };
  let authMode = 'login'; // 'login' | 'signup'
  let portalTab = null;
  let supabaseProfileUser = null;
  let authSessionChecked = !(window.sb && window.sb.auth);
  let authFeedback = null; // { type: 'error' | 'info' | 'success', message: string } | null
  let staffAuthFeedback = null;
  const initialAuthCallbackParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  let passwordRecoveryMode =
    initialAuthCallbackParams.get('type') === 'recovery' ||
    initialAuthCallbackParams.has('error_code');
  let passwordRecoverySessionAvailable = false;
  let passwordRecoveryFeedback = initialAuthCallbackParams.has('error_code')
    ? {
        type: 'error',
        message:
          initialAuthCallbackParams.get('error_description') ||
          'This recovery link is invalid or expired. Request a fresh reset email.'
      }
    : null;
  let prefillLoginEmail = '';
  let liveEvents = [];
  let liveApplications = [];
  let usingSupabaseEvents = false;
  let eventsDataReady = !(window.sb && typeof window.sb.from === 'function');
  let liveCampaigns = [];
  let liveDonations = [];
  let usingSupabaseCampaigns = hasSupabaseData();
  let liveHubs = [];
  let liveHubBookings = [];
  let usingSupabaseHubs = hasSupabaseData();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.events) || !Array.isArray(parsed.users)) {
        throw new Error('Invalid state shape');
      }
      return parsed;
    } catch {
      const seeded = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function hasSupabaseData() {
    return Boolean(window.sb && typeof window.sb.from === 'function');
  }

  function shouldUseSupabaseEvents() {
    const user = getCurrentUser();
    if (user && user.isSupabase) return true;
    return usingSupabaseEvents;
  }

  function ensureSupabaseEventsAvailable() {
    if (hasSupabaseData()) return true;
    showToast(
      'Event Service Unavailable',
      'Supabase is unavailable. No event changes were saved locally.',
      'error'
    );
    return false;
  }

  function getEventsList() {
    return shouldUseSupabaseEvents() ? liveEvents : state.events;
  }

  function getApplicationsList() {
    return shouldUseSupabaseEvents() ? liveApplications : state.applications;
  }

  function normalizeSupabaseRequirements(raw) {
    if (Array.isArray(raw)) return raw.map((r) => String(r).trim()).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) {
      const trimmed = raw.trim();
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) return parsed.map((r) => String(r).trim()).filter(Boolean);
        } catch {
          // fall through to comma split
        }
      }
      return trimmed.split(/[,\n]/).map((r) => r.trim()).filter(Boolean);
    }
    return [];
  }

  function normalizeSupabaseShift(s) {
    const timeText =
      s.time_window ||
      s.time ||
      (s.start_time && s.end_time ? `${s.start_time} – ${s.end_time}` : s.start_time || 'Flexible');
    return {
      id: s.id,
      eventId: s.event_id,
      name: s.title || s.role_name || s.name || 'Volunteer Shift',
      time: timeText,
      capacity: Number(s.total_slots ?? s.capacity ?? 0)
    };
  }

  function normalizeSupabaseEvent(ev, shiftsByEventId) {
    const about = ev.about || ev.description || ev.short_description || '';
    const shortDesc =
      ev.short_description ||
      (about.length > 140 ? `${about.slice(0, 137)}...` : about);
    return {
      id: ev.id,
      title: ev.title || 'Untitled Event',
      category: ev.category || 'Community',
      location: ev.location || 'TBD',
      venue: ev.venue || ev.location || '',
      date: ev.event_date || ev.date || '',
      timeWindow: ev.time_window || ev.time || '',
      organizerId: ev.organizer_id || ev.created_by || '',
      organizerName: ev.organizer_name || 'Community Organizer',
      status: String(ev.status || 'pending').toLowerCase(),
      adminNote: ev.admin_note || '',
      shortDescription: shortDesc,
      about,
      requirements: normalizeSupabaseRequirements(ev.requirements),
      shifts: shiftsByEventId.get(String(ev.id)) || []
    };
  }

  function normalizeSupabaseApplication(a) {
    return {
      id: a.id,
      eventId: a.event_id,
      shiftId: a.shift_id,
      userId: a.volunteer_id || a.user_id || null,
      fullName: a.full_name || '',
      email: a.email || '',
      phone: a.phone || '',
      reason: a.motivation || a.reason || '',
      status: String(a.status || 'pending').toLowerCase(),
      createdAt: a.created_at || new Date().toISOString()
    };
  }

  async function loadSupabaseEventsData(options = {}) {
    if (!hasSupabaseData()) {
      usingSupabaseEvents = false;
      return false;
    }

    try {
      const user = getCurrentUser();

      // 1. Load approved events from public.events
      const { data: approvedRows, error: approvedErr } = await window.sb
        .from('events')
        .select('*')
        .eq('status', 'approved');

      if (approvedErr) {
        console.warn(
          '[VolunteerConnect] Failed to load public.events from Supabase:',
          approvedErr.message
        );
        usingSupabaseEvents = false;
        return false;
      }

      const eventMap = new Map();
      (approvedRows || []).forEach((row) => eventMap.set(row.id, row));

      // If logged in via Supabase as organization or super_admin, also fetch pending/rejected events for portal
      if (user && user.isSupabase && (user.role === 'organization' || user.role === 'super_admin')) {
        try {
          const extraQuery =
            user.role === 'super_admin'
              ? window.sb.from('events').select('*')
              : window.sb.from('events').select('*').eq('organizer_id', user.id);
          const { data: extraRows, error: extraErr } = await extraQuery;
          if (!extraErr && Array.isArray(extraRows)) {
            extraRows.forEach((row) => eventMap.set(row.id, row));
          }
        } catch {
          // Non-fatal if RLS limits non-approved visibility
        }
      }

      const mergedEventRows = [...eventMap.values()];
      const eventIds = mergedEventRows.map((e) => e.id);

      // 2. Load shifts from public.event_shifts
      const shiftsByEventId = new Map();
      if (eventIds.length > 0) {
        const { data: shiftRows, error: shiftErr } = await window.sb
          .from('event_shifts')
          .select('*')
          .in('event_id', eventIds);
        if (shiftErr) {
          console.warn('[VolunteerConnect] Failed to load public.event_shifts:', shiftErr.message);
        } else {
          (shiftRows || []).forEach((s) => {
            const norm = normalizeSupabaseShift(s);
            const key = String(norm.eventId);
            if (!shiftsByEventId.has(key)) shiftsByEventId.set(key, []);
            shiftsByEventId.get(key).push(norm);
          });
        }
      }

      // 3. Load accepted rows from public.applications for live remaining slot calculations
      const appMap = new Map();
      const { data: acceptedRows, error: acceptedErr } = await window.sb
        .from('applications')
        .select('id, event_id, shift_id, status')
        .eq('status', 'accepted');
      if (acceptedErr) {
        console.warn('[VolunteerConnect] Failed to load accepted applications:', acceptedErr.message);
      } else {
        (acceptedRows || []).forEach((a) => appMap.set(a.id, normalizeSupabaseApplication(a)));
      }

      // 4. Load volunteer's own or organization's applications when logged in
      if (user && user.isSupabase) {
        try {
          const { data: myAppRows, error: myAppErr } = await window.sb
            .from('applications')
            .select('*')
            .eq('volunteer_id', user.id);
          if (!myAppErr && Array.isArray(myAppRows)) {
            myAppRows.forEach((a) => appMap.set(a.id, normalizeSupabaseApplication(a)));
          }
        } catch {
          // Non-fatal if restricted
        }

        if (user.role === 'organization' && eventIds.length > 0) {
          const orgEventIds = mergedEventRows
            .filter((e) => (e.organizer_id || e.created_by) === user.id)
            .map((e) => e.id);
          if (orgEventIds.length > 0) {
            try {
              const { data: orgAppRows, error: orgAppErr } = await window.sb
                .from('applications')
                .select('*')
                .in('event_id', orgEventIds);
              if (!orgAppErr && Array.isArray(orgAppRows)) {
                orgAppRows.forEach((a) => appMap.set(a.id, normalizeSupabaseApplication(a)));
              }
            } catch {
              // Non-fatal if restricted
            }
          }
        }
      }

      liveEvents = mergedEventRows
        .map((ev) => normalizeSupabaseEvent(ev, shiftsByEventId))
        .sort((a, b) => String(a.date).localeCompare(String(b.date)));
      liveApplications = [...appMap.values()];
      usingSupabaseEvents = true;
      return true;
    } catch (err) {
      console.warn('[VolunteerConnect] Supabase events load error:', err);
      usingSupabaseEvents = false;
      return false;
    } finally {
      eventsDataReady = true;
      if (!options.skipRender) {
        renderApp();
      }
    }
  }

  function shouldUseSupabaseCampaigns() {
    return usingSupabaseCampaigns && hasSupabaseData();
  }

  function shouldUseSupabaseHubs() {
    return usingSupabaseHubs && hasSupabaseData();
  }

  function getCampaignsList() {
    return shouldUseSupabaseCampaigns() ? liveCampaigns : state.campaigns;
  }

  function getDonationsList() {
    return shouldUseSupabaseCampaigns() ? liveDonations : state.donations;
  }

  function getHubsList() {
    return shouldUseSupabaseHubs() ? liveHubs : state.hubs;
  }

  function getHubBookingsList() {
    return shouldUseSupabaseHubs() ? liveHubBookings : state.hubBookings;
  }

  function normalizeSupabaseCampaign(c, donationAgg) {
    const agg = donationAgg.get(String(c.id)) || { sum: 0, count: 0 };
    return {
      id: c.id,
      title: c.title || 'Financial Aid Campaign',
      category: c.category || 'Community Relief',
      beneficiaryId: c.beneficiary_id || null,
      beneficiaryName: c.beneficiary_name || 'Community Beneficiary',
      location: c.location || 'Local Community',
      story: c.story || c.description || '',
      targetAmount: Number(c.target_amount ?? c.goal_amount ?? 0),
      raisedAmount: Math.max(Number(c.raised_amount ?? 0), agg.sum),
      donorCount: Math.max(Number(c.donor_count ?? 0), agg.count),
      proofFilename: c.proof_filename || c.proof_url || 'verified_proof.pdf',
      status: String(c.status || 'pending_audit').toLowerCase(),
      auditorNote: c.auditor_note || '',
      createdAt: c.created_at || new Date().toISOString()
    };
  }

  function normalizeSupabaseDonation(d, campaignMap) {
    const cmp = campaignMap.get(String(d.campaign_id));
    const code = d.receipt_code || d.id;
    return {
      id: code,
      dbId: d.id,
      receiptCode: code,
      campaignId: d.campaign_id,
      campaignTitle: d.campaign_title || (cmp ? cmp.title : 'Verified Aid Campaign'),
      beneficiaryName: d.beneficiary_name || (cmp ? cmp.beneficiary_name : 'Community Beneficiary'),
      donorUserId: d.donor_id || d.donor_user_id || null,
      donorName: d.donor_name || 'Community Donor',
      donorEmail: d.donor_email || '',
      amount: Number(d.amount || 0),
      message: d.message || '',
      createdAt: d.created_at || new Date().toISOString()
    };
  }

  function normalizeSupabaseHub(h) {
    return {
      id: h.id,
      name: h.name || 'Community Hub',
      city: h.city || '',
      address: h.address || '',
      hours: h.hours || '',
      acceptedItems: normalizeSupabaseRequirements(h.accepted_items || h.acceptedItems),
      notes: h.notes || '',
      status: String(h.status || 'open').toLowerCase()
    };
  }

  function normalizeSupabaseHubBooking(b, hubMap) {
    const hub = hubMap.get(String(b.hub_id));
    return {
      id: b.booking_code || b.id,
      dbId: b.id,
      hubId: b.hub_id,
      hubName: b.hub_name || (hub ? hub.name : 'Drop-Off Hub'),
      userId: b.user_id || null,
      contactName: b.contact_name || '',
      contactPhone: b.contact_phone || '',
      type: b.booking_type || b.type || 'drop-off',
      date: b.booking_date || b.date || '',
      timeSlot: b.time_slot || b.timeSlot || '',
      items: b.items_summary || b.items || '',
      pickupAddress: b.pickup_address || '',
      status: String(b.status || 'confirmed').toLowerCase(),
      receivedAt: b.received_at || null,
      receivedBy: b.received_by || null,
      createdAt: b.created_at || new Date().toISOString()
    };
  }

  async function loadSupabaseCivicData(options = {}) {
    if (!hasSupabaseData()) {
      usingSupabaseCampaigns = false;
      usingSupabaseHubs = false;
      return;
    }

    usingSupabaseCampaigns = true;
    usingSupabaseHubs = true;
    liveCampaigns = [];
    liveDonations = [];
    liveHubs = [];
    liveHubBookings = [];

    const user = getCurrentUser();

    // A. Load aid_campaigns + donations
    const cmpMap = new Map();
    try {
      const { data: approvedCmpRows, error: cmpErr } = await window.sb
        .from('aid_campaigns')
        .select('*')
        .eq('status', 'approved');

      if (cmpErr) {
        console.warn('[VolunteerConnect] Failed to load public.aid_campaigns:', cmpErr.message);
      } else {
        (approvedCmpRows || []).forEach((r) => cmpMap.set(String(r.id), r));

        if (user) {
          try {
            let extraCmpQuery = null;
            if (user.role === 'auditor' || user.role === 'super_admin') {
              extraCmpQuery = window.sb.from('aid_campaigns').select('*');
            } else if (user.role === 'beneficiary') {
              extraCmpQuery = window.sb
                .from('aid_campaigns')
                .select('*')
                .eq(user.isSupabase ? 'beneficiary_id' : 'beneficiary_name', user.isSupabase ? user.id : user.name);
            }
            if (extraCmpQuery) {
              const { data: extraRows, error: extraErr } = await extraCmpQuery;
              if (!extraErr && Array.isArray(extraRows)) {
                extraRows.forEach((r) => cmpMap.set(String(r.id), r));
              } else if (extraErr) {
                console.warn('[VolunteerConnect] Failed to load private aid campaign rows:', extraErr.message);
              }
            }
          } catch (err) {
            console.warn('[VolunteerConnect] Error loading private aid campaign rows:', err);
          }
        }
      }
    } catch (err) {
      console.warn('[VolunteerConnect] Error loading aid_campaigns:', err);
    }

    let donationRows = [];
    try {
      const { data: donData, error: donErr } = await window.sb.from('donations').select('*');
      if (donErr) {
        console.warn('[VolunteerConnect] Failed to load public.donations:', donErr.message);
      } else if (Array.isArray(donData)) {
        donationRows = donData;
      }
    } catch (err) {
      console.warn('[VolunteerConnect] Error loading public.donations:', err);
    }

    const donationAgg = new Map();
    donationRows.forEach((d) => {
      const key = String(d.campaign_id);
      const cur = donationAgg.get(key) || { sum: 0, count: 0 };
      cur.sum += Number(d.amount || 0);
      cur.count += 1;
      donationAgg.set(key, cur);
    });

    liveDonations = donationRows
      .map((d) => normalizeSupabaseDonation(d, cmpMap))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    liveCampaigns = [...cmpMap.values()]
      .map((c) => normalizeSupabaseCampaign(c, donationAgg))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    usingSupabaseCampaigns = true;

    // B. Load hubs + hub_bookings
    try {
      const { data: hubRows, error: hubErr } = await window.sb.from('hubs').select('*');
      if (hubErr) {
        console.warn('[VolunteerConnect] Failed to load public.hubs:', hubErr.message);
      } else {
        const hubMap = new Map();
        (hubRows || []).forEach((h) => hubMap.set(String(h.id), h));
        liveHubs = (hubRows || []).map(normalizeSupabaseHub);

        let bookingRows = [];
        if (user) {
          try {
            const bkQuery =
              user.role === 'warehouse' || user.role === 'super_admin'
                ? window.sb.from('hub_bookings').select('*')
                : user.isSupabase
                ? window.sb.from('hub_bookings').select('*').eq('user_id', user.id)
                : window.sb.from('hub_bookings').select('*').eq('contact_name', user.name);
            const { data: bkData, error: bkErr } = await bkQuery;
            if (bkErr) {
              console.warn('[VolunteerConnect] Failed to load public.hub_bookings:', bkErr.message);
            } else if (Array.isArray(bkData)) {
              bookingRows = bkData;
            }
          } catch (err) {
            console.warn('[VolunteerConnect] Error loading public.hub_bookings:', err);
          }
        }
        liveHubBookings = bookingRows
          .map((b) => normalizeSupabaseHubBooking(b, hubMap))
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        usingSupabaseHubs = true;
      }
    } catch (err) {
      console.warn('[VolunteerConnect] Error loading hubs/hub_bookings:', err);
    }

    if (!options.skipRender) {
      renderApp();
    }
  }

  function hasSupabaseAuth() {
    return Boolean(window.sb && window.sb.auth && typeof window.sb.from === 'function');
  }

  function normalizeProfileRole(rawRole) {
    const clean = String(rawRole || 'volunteer')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
    if (clean === 'warehouse_manager') return 'warehouse';
    if (clean === 'superadmin') return 'super_admin';
    return ROLE_META[clean] ? clean : 'volunteer';
  }

  function formatAuthError(error) {
    if (!error) return 'An unexpected authentication error occurred.';
    const msg = String(error.message || error.error_description || error);
    const lower = msg.toLowerCase();
    if (lower.includes('invalid login credentials')) {
      return 'Incorrect email or password. Please check your credentials and try again.';
    }
    if (lower.includes('email not confirmed')) {
      return 'Your email address is not confirmed yet. Please check your inbox and click the confirmation link before logging in.';
    }
    if (lower.includes('user already registered') || lower.includes('already exists')) {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (lower.includes('password') && lower.includes('6')) {
      return 'Password must be at least 6 characters long.';
    }
    if (lower.includes('rate limit') || lower.includes('too many requests')) {
      return 'Too many requests right now. Please wait a moment and try again.';
    }
    return msg;
  }

  function buildNormalizedSupabaseUser(authUser, profileRow, fallbackProfile) {
    const meta = (authUser && authUser.user_metadata) || {};
    const row = profileRow || {};
    const fb = fallbackProfile || {};
    const metadataRole = normalizeProfileRole(meta.role);
    const role = row.role
      ? normalizeProfileRole(row.role)
      : fb.role
      ? normalizeProfileRole(fb.role)
      : PUBLIC_SIGNUP_ROLES.includes(metadataRole)
      ? metadataRole
      : 'volunteer';
    const fullName =
      row.full_name || fb.full_name || meta.full_name || meta.name || authUser.email || 'Member';
    const email = row.email || fb.email || authUser.email || '';
    const phone = row.phone || fb.phone || meta.phone || '';
    const orgName =
      role === 'organization' ? meta.org_name || fb.org_name || fullName : '';

    return {
      id: authUser.id,
      name: fullName,
      full_name: fullName,
      email,
      phone,
      role,
      orgName,
      isSupabase: true
    };
  }

  async function loadProfileFromSupabase(authUser, fallbackProfile = null) {
    if (!authUser || !hasSupabaseAuth()) return null;
    try {
      const query = window.sb
        .from('profiles')
        .select('id, full_name, email, phone, role')
        .eq('id', authUser.id);
      const { data, error } =
        typeof query.maybeSingle === 'function' ? await query.maybeSingle() : await query.single();

      if (error) {
        console.warn('[VolunteerConnect] Could not load row from public.profiles:', error.message);
        return buildNormalizedSupabaseUser(authUser, null, fallbackProfile);
      }
      return buildNormalizedSupabaseUser(authUser, data, fallbackProfile);
    } catch (err) {
      console.warn('[VolunteerConnect] Error querying public.profiles:', err);
      return buildNormalizedSupabaseUser(authUser, null, fallbackProfile);
    }
  }

  async function applySupabaseSession(session, options = {}) {
    if (!session || !session.user) {
      supabaseProfileUser = null;
      return null;
    }
    const profileUser = options.profileRow
      ? buildNormalizedSupabaseUser(session.user, options.profileRow, options.fallbackProfile)
      : await loadProfileFromSupabase(session.user, options.fallbackProfile || null);
    supabaseProfileUser = profileUser;
    if (hasSupabaseData()) {
      await Promise.all([
        loadSupabaseEventsData({ skipRender: true }),
        loadSupabaseCivicData({ skipRender: true })
      ]);
    }
    if (!options.skipRender) {
      renderApp();
    }
    return profileUser;
  }

  async function initSupabaseAuth() {
    if (!hasSupabaseAuth()) {
      authSessionChecked = true;
      await Promise.all([loadSupabaseEventsData(), loadSupabaseCivicData()]);
      return;
    }

    try {
      const { data, error } = await window.sb.auth.getSession();
      if (error) {
        console.error('[VolunteerConnect] Failed to restore Supabase session:', error.message);
      } else if (data && data.session && data.session.user) {
        passwordRecoverySessionAvailable = passwordRecoveryMode;
        await applySupabaseSession(data.session, { skipRender: true });
      }
      await Promise.all([
        loadSupabaseEventsData({ skipRender: true }),
        loadSupabaseCivicData({ skipRender: true })
      ]);
    } catch (err) {
      console.error('[VolunteerConnect] Session initialization error:', err);
    } finally {
      authSessionChecked = true;
      renderApp();
    }

    if (typeof window.sb.auth.onAuthStateChange === 'function') {
      window.sb.auth.onAuthStateChange(async (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          passwordRecoveryMode = true;
          passwordRecoverySessionAvailable = true;
          passwordRecoveryFeedback = null;
          renderApp();
          return;
        }
        if (event === 'SIGNED_OUT' || !session || !session.user) {
          supabaseProfileUser = null;
          passwordRecoverySessionAvailable = false;
          await Promise.all([
            loadSupabaseEventsData({ skipRender: true }),
            loadSupabaseCivicData({ skipRender: true })
          ]);
          renderApp();
          return;
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          await applySupabaseSession(session);
        }
      });
    }
  }

  function getCurrentUser() {
    return supabaseProfileUser;
  }

  /* ========================================================================
     3. Formatting, Security & Domain Computation Helpers
     ======================================================================== */
  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateStr) {
    if (!dateStr) return 'TBD';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '';
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return isoStr;
    return dt.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  function getShiftAcceptedCount(shiftId) {
    return getApplicationsList().filter(
      (a) => String(a.shiftId) === String(shiftId) && a.status === 'accepted'
    ).length;
  }

  function getShiftRemainingSlots(shift) {
    const accepted = getShiftAcceptedCount(shift.id);
    return Math.max(0, Number(shift.capacity) - accepted);
  }

  function getEventTotalCapacity(event) {
    return event.shifts.reduce((sum, s) => sum + Number(s.capacity), 0);
  }

  function getEventRemainingSlots(event) {
    return event.shifts.reduce((sum, s) => sum + getShiftRemainingSlots(s), 0);
  }

  function getInitials(name) {
    if (!name) return 'VC';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  function badgeHTML(status) {
    const clean = String(status || 'pending').toLowerCase();
    const cssClass =
      clean === 'pending_audit'
        ? 'pending'
        : clean === 'confirmed'
        ? 'scheduled'
        : clean;
    const label =
      clean === 'pending_audit'
        ? 'Pending Audit'
        : clean === 'confirmed'
        ? 'Confirmed'
        : clean;
    return `<span class="badge badge-${escapeHTML(cssClass)}">${escapeHTML(label)}</span>`;
  }

  /**
   * Generates crisp, custom editorial SVG artwork per event category
   * so there are zero external broken image URLs.
   */
  function getEventArtworkSVG(category, title) {
    const palettes = {
      Environment: { bg: '#E3EFE8', accent: '#0F5132', secondary: '#74B490', sun: '#D97706' },
      'Food Security': { bg: '#FBF2E1', accent: '#B45309', secondary: '#0F5132', sun: '#F59E0B' },
      Education: { bg: '#E7EFF4', accent: '#0F5132', secondary: '#3B6E8C', sun: '#D97706' },
      Healthcare: { bg: '#E9F2EE', accent: '#0F5132', secondary: '#2E7D5B', sun: '#D97706' },
      'Disaster Relief': { bg: '#F7EDE2', accent: '#9A3412', secondary: '#0F5132', sun: '#D97706' },
      Community: { bg: '#EFECE4', accent: '#0F5132', secondary: '#526B5C', sun: '#D97706' }
    };
    const p = palettes[category] || palettes.Community;
    const label = escapeHTML(category || 'Civic Event');
    const safeTitle = escapeHTML((title || '').slice(0, 28));

    return `
      <svg viewBox="0 0 600 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeTitle}">
        <rect width="600" height="280" fill="${p.bg}"/>
        <circle cx="485" cy="76" r="46" fill="${p.sun}" opacity="0.22"/>
        <circle cx="485" cy="76" r="26" fill="${p.sun}" opacity="0.88"/>
        <path d="M0 220 Q150 155 310 205 T600 185 L600 280 L0 280 Z" fill="${p.secondary}" opacity="0.3"/>
        <path d="M0 245 Q190 190 380 232 T600 218 L600 280 L0 280 Z" fill="${p.accent}" opacity="0.88"/>
        <g fill="${p.accent}" opacity="0.9">
          <path d="M110 225 L132 145 L154 225 Z"/>
          <path d="M150 228 L168 164 L186 228 Z" opacity="0.75"/>
          <rect x="260" y="168" width="66" height="58" rx="8" fill="#FAF9F6" stroke="${p.accent}" stroke-width="3"/>
          <path d="M252 172 L293 136 L334 172 Z" fill="${p.sun}"/>
          <rect x="284" y="196" width="18" height="30" rx="3" fill="${p.accent}"/>
        </g>
        <text x="28" y="256" fill="#FAF9F6" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" letter-spacing="1.4" opacity="0.92">${label.toUpperCase()}</text>
      </svg>
    `;
  }

  /* ========================================================================
     4. Toast Notifications & Accessible Modal System
     ======================================================================== */
  function showToast(title, message, variant = 'emerald') {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = `toast ${variant === 'amber' ? 'toast-amber' : variant === 'error' ? 'toast-error' : ''}`;
    toast.innerHTML = `
      <div>
        <div class="toast-title">${escapeHTML(title)}</div>
        ${message ? `<div class="toast-msg">${escapeHTML(message)}</div>` : ''}
      </div>
    `;
    region.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 4200);
  }

  function openModal(title, bodyHTML) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHTML;
    backdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.add('hidden');
    document.body.style.overflow = '';
  }

  /* ========================================================================
     5. Routing & Navigation Chrome
     ======================================================================== */
  function parseHashRoute() {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash || hash === 'home') return { name: 'home' };
    if (hash.startsWith('event/')) {
      return { name: 'event-detail', id: decodeURIComponent(hash.slice('event/'.length)) };
    }
    if (hash.startsWith('event-detail/')) {
      return { name: 'event-detail', id: decodeURIComponent(hash.slice('event-detail/'.length)) };
    }
    const valid = ['opportunities', 'campaigns', 'hubs', 'about', 'auth', 'staff', 'portal'];
    if (valid.includes(hash)) return { name: hash };
    return { name: 'home' };
  }

  function navigate(routeName, id = null) {
    const normalizedRoute = routeName === 'event-detail' ? 'event' : routeName;
    const targetHash = id
      ? `#${normalizedRoute}/${encodeURIComponent(String(id))}`
      : `#${normalizedRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      currentRoute = parseHashRoute();
      renderApp();
    }
    closeMobileDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeMobileDrawer() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (btn && drawer) {
      btn.setAttribute('aria-expanded', 'false');
      drawer.classList.add('hidden');
      drawer.setAttribute('aria-hidden', 'true');
    }
  }

  function updateHeaderChrome() {
    const user = getCurrentUser();
    const portalItem = document.getElementById('nav-portal-item');
    const mobilePortalItem = document.getElementById('mobile-portal-item');
    const headerActions = document.getElementById('header-actions');
    const mobileActions = document.getElementById('mobile-drawer-actions');

    if (portalItem) portalItem.classList.toggle('hidden', !user);
    if (mobilePortalItem) mobilePortalItem.classList.toggle('hidden', !user);

    const activeName = currentRoute.name === 'event-detail' ? 'opportunities' : currentRoute.name;
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((el) => {
      el.classList.toggle('active', el.dataset.route === activeName);
    });

    if (user) {
      const roleInfo = ROLE_META[user.role] || { badge: user.role };
      const chipHTML = `
        <div class="user-chip" title="Signed in as ${escapeHTML(user.name)}">
          <span class="user-avatar">${escapeHTML(getInitials(user.name))}</span>
          <span class="user-chip-meta">
            <span class="user-chip-name">${escapeHTML(user.name)}</span>
            <span class="user-chip-role">${escapeHTML(roleInfo.badge)}</span>
          </span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-action="switch-role-nav">Account</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="logout">Sign Out</button>
      `;
      if (headerActions) headerActions.innerHTML = chipHTML;
      if (mobileActions) mobileActions.innerHTML = chipHTML;
    } else {
      const guestHTML = `
        <a href="#auth" class="btn btn-primary btn-sm" data-route="auth">Get Started / Login</a>
      `;
      if (headerActions) headerActions.innerHTML = guestHTML;
      if (mobileActions) mobileActions.innerHTML = guestHTML;
    }
  }

  /* ========================================================================
     6. Page Renderers
     ======================================================================== */
  function renderApp() {
    currentRoute = parseHashRoute();
    const user = getCurrentUser();

    if (currentRoute.name === 'portal' && !user) {
      if (!authSessionChecked) {
        updateHeaderChrome();
        const mainLoading = document.getElementById('main-content');
        if (mainLoading) {
          mainLoading.innerHTML = `
            <section class="section">
              <div class="container">
                <div class="empty-state">
                  <h3>Restoring Your Session...</h3>
                  <p>Loading your profile and workspace permissions.</p>
                </div>
              </div>
            </section>
          `;
        }
        return;
      }
      showToast('Sign In Required', 'Please sign in to access your Portal.', 'amber');
      currentRoute = { name: 'auth' };
      window.location.hash = '#auth';
    }

    if (currentRoute.name === 'home' || currentRoute.name === 'opportunities') {
      lastListRoute = { name: currentRoute.name };
    }

    updateHeaderChrome();

    const main = document.getElementById('main-content');
    if (!main) return;

    if (passwordRecoveryMode) {
      main.innerHTML = renderPasswordRecoveryPage();
      attachPasswordRecoveryListeners();
      return;
    }

    switch (currentRoute.name) {
      case 'home':
        main.innerHTML = renderHomePage();
        break;
      case 'opportunities':
        main.innerHTML = renderOpportunitiesPage();
        attachOpportunitiesListeners();
        break;
      case 'event-detail':
        main.innerHTML = renderEventDetailPage(currentRoute.id);
        attachEventDetailListeners(currentRoute.id);
        break;
      case 'campaigns':
        main.innerHTML = renderCampaignsPage();
        break;
      case 'hubs':
        main.innerHTML = renderHubsPage();
        break;
      case 'about':
        main.innerHTML = renderAboutPage();
        break;
      case 'auth':
        main.innerHTML = renderAuthPage();
        attachAuthListeners();
        break;
      case 'staff':
        main.innerHTML = renderStaffPage();
        attachStaffAuthListeners();
        break;
      case 'portal':
        main.innerHTML = renderPortalPage();
        attachPortalListeners();
        break;
      default:
        main.innerHTML = renderHomePage();
    }
  }

  /* ---------- HOME PAGE ---------- */
  function renderHomePage() {
    const approvedOpenEvents = getEventsList().filter(
      (e) => e.status === 'approved' && getEventRemainingSlots(e) > 0
    );
    const totalOpenSlots = approvedOpenEvents.reduce(
      (sum, e) => sum + getEventRemainingSlots(e),
      0
    );
    const verifiedCampaigns = getCampaignsList().filter((c) => c.status === 'approved');
    const totalAidRaised = verifiedCampaigns.reduce(
      (sum, c) => sum + Number(c.raisedAmount),
      0
    );
    const openHubsCount = getHubsList().filter((h) => h.status === 'open').length;

    const featured = approvedOpenEvents[0];
    const featuredEvents = approvedOpenEvents.slice(0, 3);

    return `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">Civic Coordination Platform</span>
            <h1 class="hero-title">Make a Difference <em>Together</em></h1>
            <p class="hero-desc">
              VolunteerConnect unites vetted local volunteer shifts, auditor-verified financial aid campaigns, and community drop-off hubs in one transparent neighborhood exchange.
            </p>
            <div class="hero-ctas">
              <a href="#auth" class="btn btn-primary btn-lg" data-route="auth">Get Started</a>
              <a href="#about" class="btn btn-outline btn-lg" data-route="about">Learn More</a>
              <a href="#opportunities" class="btn btn-ghost btn-lg" data-route="opportunities">Browse Opportunities &rarr;</a>
            </div>
            <div class="hero-metrics">
              <div class="metric-item">
                <div class="metric-value">${approvedOpenEvents.length}</div>
                <div class="metric-label">Approved Events</div>
              </div>
              <div class="metric-item">
                <div class="metric-value">${totalOpenSlots}</div>
                <div class="metric-label">Open Shift Slots</div>
              </div>
              <div class="metric-item">
                <div class="metric-value">${formatCurrency(totalAidRaised)}</div>
                <div class="metric-label">Verified Aid Raised</div>
              </div>
              <div class="metric-item">
                <div class="metric-value">${openHubsCount}</div>
                <div class="metric-label">Open Supply Hubs</div>
              </div>
            </div>
          </div>

          <div class="hero-preview-wrap">
            ${
              featured
                ? `
              <article class="hero-preview-card">
                <div class="hero-preview-media">
                  ${getEventArtworkSVG(featured.category, featured.title)}
                  <span class="hero-preview-badge">Featured Opportunity</span>
                </div>
                <div class="hero-preview-body">
                  <div class="hero-preview-meta">
                    <span>${escapeHTML(featured.location)}</span>
                    <span>${escapeHTML(formatDate(featured.date))}</span>
                  </div>
                  <h2 class="hero-preview-title">${escapeHTML(featured.title)}</h2>
                  <p class="hero-preview-desc">${escapeHTML(featured.shortDescription)}</p>
                  <div style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:5px;">
                      <span class="muted">Live Shift Availability</span>
                      <strong>${getEventRemainingSlots(featured)} of ${getEventTotalCapacity(featured)} slots open</strong>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${Math.round(
                        ((getEventTotalCapacity(featured) - getEventRemainingSlots(featured)) /
                          Math.max(1, getEventTotalCapacity(featured))) *
                          100
                      )}%"></div>
                    </div>
                  </div>
                  <div class="hero-preview-footer">
                    <span class="org-byline">By ${escapeHTML(featured.organizerName)}</span>
                    <a href="#event/${escapeHTML(featured.id)}" class="btn btn-primary btn-sm" data-route="event-detail" data-id="${escapeHTML(featured.id)}">More Details</a>
                  </div>
                </div>
              </article>
            `
                : `
              <div class="card card-pad">
                <h3>All Current Shifts Filled</h3>
                <p class="muted">Check back soon or sign in as an Organization to publish a new community event.</p>
              </div>
            `
            }
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Why Volunteer Connect?</span>
              <h2 class="section-title">Three Pillars of Trusted Civic Action</h2>
              <p class="section-subtitle">
                Every event is reviewed by a Super Admin, every aid campaign is audited against proof documents, and every supply box is tracked to receipt.
              </p>
            </div>
          </div>

          <div class="pillars-grid">
            <article class="card card-hover pillar-card">
              <div class="pillar-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
              </div>
              <h3 class="pillar-title">Find Opportunities</h3>
              <p class="pillar-text">
                Filter Super Admin-approved volunteer shifts by keyword, category, city, and date with live remaining capacity counts—no dead ends or overbooked rosters.
              </p>
              <a href="#opportunities" class="pillar-link" data-route="opportunities">Explore open shifts &rarr;</a>
            </article>

            <article class="card card-hover pillar-card">
              <div class="pillar-icon amber" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2L15 8.5L22 9.3L17 14L18.5 21L12 17.5L5.5 21L7 14L2 9.3L9 8.5L12 2Z"/>
                </svg>
              </div>
              <h3 class="pillar-title">Create Impact</h3>
              <p class="pillar-text">
                Support households and neighborhood clinics through Auditor-verified financial aid campaigns with live progress bars and instant printable receipts.
              </p>
              <a href="#campaigns" class="pillar-link" data-route="campaigns">View verified campaigns &rarr;</a>
            </article>

            <article class="card card-hover pillar-card">
              <div class="pillar-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
                </svg>
              </div>
              <h3 class="pillar-title">Coordinate Supplies</h3>
              <p class="pillar-text">
                Book scheduled Drop-Offs or curbside Pickups at vetted neighborhood warehouses with step-by-step packaging instructions and receipt confirmation.
              </p>
              <a href="#hubs" class="pillar-link" data-route="hubs">Find a Drop-Off Hub &rarr;</a>
            </article>
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow eyebrow-amber">Featured Opportunities</span>
              <h2 class="section-title">Open Shifts Near Communities</h2>
              <p class="section-subtitle">
                Only Super Admin-approved events with active remaining slots appear here.
              </p>
            </div>
            <a href="#opportunities" class="btn btn-outline" data-route="opportunities">View All Opportunities</a>
          </div>

          <div class="cards-grid-3">
            ${featuredEvents.map(renderEventCard).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderEventCard(event) {
    const remaining = getEventRemainingSlots(event);
    const total = getEventTotalCapacity(event);
    return `
      <article class="card card-hover event-card">
        <div class="event-card-media">
          ${getEventArtworkSVG(event.category, event.title)}
          <span class="event-cat-pill">${escapeHTML(event.category)}</span>
          <span class="event-slots-pill ${remaining <= 4 ? 'low' : ''}">${remaining} slot${remaining === 1 ? '' : 's'} left</span>
        </div>
        <div class="event-card-body">
          <div class="event-meta-row">
            <span class="meta-inline">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${escapeHTML(event.location)}
            </span>
            <span class="meta-inline">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              ${escapeHTML(formatDate(event.date))}
            </span>
          </div>
          <h3 class="event-card-title">${escapeHTML(event.title)}</h3>
          <p class="event-card-desc">${escapeHTML(event.shortDescription)}</p>
          <div class="event-card-footer">
            <span class="org-byline">${escapeHTML(event.organizerName)} &middot; ${total} cap</span>
            <a href="#event/${escapeHTML(event.id)}" class="btn btn-primary btn-sm" data-route="event-detail" data-id="${escapeHTML(event.id)}">More Details</a>
          </div>
        </div>
      </article>
    `;
  }

  /* ---------- OPPORTUNITIES SEARCH & FILTER ---------- */
  const opportunityFilters = {
    keyword: '',
    category: 'all',
    location: 'all',
    date: ''
  };

  function getFilteredOpportunities() {
    return getEventsList().filter((ev) => {
      if (ev.status !== 'approved') return false;
      if (getEventRemainingSlots(ev) <= 0) return false;

      if (opportunityFilters.category !== 'all' && ev.category !== opportunityFilters.category) {
        return false;
      }
      if (opportunityFilters.location !== 'all' && ev.location !== opportunityFilters.location) {
        return false;
      }
      if (opportunityFilters.date && ev.date !== opportunityFilters.date) {
        return false;
      }
      if (opportunityFilters.keyword.trim()) {
        const kw = opportunityFilters.keyword.trim().toLowerCase();
        const haystack = [
          ev.title,
          ev.shortDescription,
          ev.about,
          ev.organizerName,
          ev.location,
          ev.category,
          ...ev.requirements,
          ...ev.shifts.map((s) => s.name)
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(kw)) return false;
      }
      return true;
    });
  }

  function renderOpportunitiesPage() {
    const approvedPool = getEventsList().filter(
      (e) => e.status === 'approved' && getEventRemainingSlots(e) > 0
    );
    const categories = [...new Set(approvedPool.map((e) => e.category))].sort();
    const locations = [...new Set(approvedPool.map((e) => e.location))].sort();
    const filtered = getFilteredOpportunities();

    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Super Admin Vetted</span>
          <h1 class="page-title">Volunteer Opportunities</h1>
          <p class="page-lead">
            Every listing below has passed Super Admin review and currently has live open volunteer shift slots.
          </p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-grid">
              <div class="field-group">
                <label class="field-label" for="filter-keyword">Keyword</label>
                <input type="search" id="filter-keyword" class="input" placeholder="Search title, skill, organizer..." value="${escapeHTML(opportunityFilters.keyword)}" />
              </div>

              <div class="field-group">
                <label class="field-label" for="filter-category">Category</label>
                <select id="filter-category" class="select">
                  <option value="all">All Categories</option>
                  ${categories
                    .map(
                      (c) =>
                        `<option value="${escapeHTML(c)}" ${opportunityFilters.category === c ? 'selected' : ''}>${escapeHTML(c)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div class="field-group">
                <label class="field-label" for="filter-location">Location</label>
                <select id="filter-location" class="select">
                  <option value="all">All Locations</option>
                  ${locations
                    .map(
                      (loc) =>
                        `<option value="${escapeHTML(loc)}" ${opportunityFilters.location === loc ? 'selected' : ''}>${escapeHTML(loc)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div class="field-group">
                <label class="field-label" for="filter-date">Date</label>
                <input type="date" id="filter-date" class="input" value="${escapeHTML(opportunityFilters.date)}" />
              </div>

              <div>
                <button type="button" class="btn btn-outline" id="reset-filters-btn">Clear</button>
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
            <p class="small-note" id="opp-results-count">
              Showing <strong>${filtered.length}</strong> open approved opportunit${filtered.length === 1 ? 'y' : 'ies'}
            </p>
          </div>

          <div id="opportunities-grid">
            ${renderOpportunitiesGridHTML(filtered)}
          </div>
        </div>
      </section>
    `;
  }

  function renderOpportunitiesGridHTML(list) {
    if (!list.length) {
      return `
        <div class="empty-state">
          <h3>No matching open opportunities</h3>
          <p>Try clearing your date or keyword filters to view all Super Admin-approved events with available slots.</p>
          <button type="button" class="btn btn-primary" id="empty-reset-filters">Reset All Filters</button>
        </div>
      `;
    }
    return `<div class="cards-grid-3">${list.map(renderEventCard).join('')}</div>`;
  }

  function attachOpportunitiesListeners() {
    const kw = document.getElementById('filter-keyword');
    const cat = document.getElementById('filter-category');
    const loc = document.getElementById('filter-location');
    const dt = document.getElementById('filter-date');
    const resetBtn = document.getElementById('reset-filters-btn');

    const refreshGrid = () => {
      const filtered = getFilteredOpportunities();
      const grid = document.getElementById('opportunities-grid');
      const countEl = document.getElementById('opp-results-count');
      if (grid) grid.innerHTML = renderOpportunitiesGridHTML(filtered);
      if (countEl) {
        countEl.innerHTML = `Showing <strong>${filtered.length}</strong> open approved opportunit${filtered.length === 1 ? 'y' : 'ies'}`;
      }
      const emptyReset = document.getElementById('empty-reset-filters');
      if (emptyReset) {
        emptyReset.addEventListener('click', resetAll);
      }
    };

    const resetAll = () => {
      opportunityFilters.keyword = '';
      opportunityFilters.category = 'all';
      opportunityFilters.location = 'all';
      opportunityFilters.date = '';
      if (kw) kw.value = '';
      if (cat) cat.value = 'all';
      if (loc) loc.value = 'all';
      if (dt) dt.value = '';
      refreshGrid();
    };

    if (kw) {
      kw.addEventListener('input', (e) => {
        opportunityFilters.keyword = e.target.value;
        refreshGrid();
      });
    }
    if (cat) {
      cat.addEventListener('change', (e) => {
        opportunityFilters.category = e.target.value;
        refreshGrid();
      });
    }
    if (loc) {
      loc.addEventListener('change', (e) => {
        opportunityFilters.location = e.target.value;
        refreshGrid();
      });
    }
    if (dt) {
      dt.addEventListener('change', (e) => {
        opportunityFilters.date = e.target.value;
        refreshGrid();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', resetAll);
    }
    const emptyReset = document.getElementById('empty-reset-filters');
    if (emptyReset) {
      emptyReset.addEventListener('click', resetAll);
    }
  }

  /* ---------- EVENT DETAILS & LIVE SHIFT SLOTS ---------- */
  function renderEventDetailPage(eventId) {
    const event = getEventsList().find((e) => String(e.id) === String(eventId));
    if (!event && !eventsDataReady) {
      return `
        <section class="section">
          <div class="container">
            <div class="empty-state">
              <h3>Loading Event Details...</h3>
              <p>Fetching live shift availability and requirements.</p>
            </div>
          </div>
        </section>
      `;
    }
    if (!event) {
      return `
        <section class="section">
          <div class="container">
            <div class="empty-state">
              <h3>Event not found</h3>
              <p>This opportunity may have been removed or the link is invalid.</p>
              <a href="#opportunities" class="btn btn-primary" data-route="opportunities">Back to Opportunities</a>
            </div>
          </div>
        </section>
      `;
    }

    const user = getCurrentUser();
    const totalRemaining = getEventRemainingSlots(event);
    const openShifts = event.shifts.filter((s) => getShiftRemainingSlots(s) > 0);
    const backTarget = lastListRoute && lastListRoute.name ? lastListRoute.name : 'opportunities';

    return `
      <section class="section-tight">
        <div class="container">
          <div style="margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <a href="#${escapeHTML(backTarget)}" class="btn btn-outline btn-sm" data-route="${escapeHTML(backTarget)}">&larr; Back</a>
            <div class="inline-actions">
              ${badgeHTML(event.status)}
              <span class="hub-tag">${escapeHTML(event.category)}</span>
            </div>
          </div>

          <div class="detail-layout">
            <div>
              <div class="detail-hero-media">
                ${getEventArtworkSVG(event.category, event.title)}
              </div>

              <div class="detail-section">
                <h1 class="page-title" style="font-size:clamp(1.85rem,3vw,2.5rem);">${escapeHTML(event.title)}</h1>
                <div class="event-meta-row" style="font-size:0.94rem;margin-top:10px;">
                  <span class="meta-inline"><strong>Location:</strong> ${escapeHTML(event.venue || event.location)} (${escapeHTML(event.location)})</span>
                  <span class="meta-inline"><strong>Date:</strong> ${escapeHTML(formatDate(event.date))} &middot; ${escapeHTML(event.timeWindow || '')}</span>
                  <span class="meta-inline"><strong>Organizer:</strong> ${escapeHTML(event.organizerName)}</span>
                </div>
              </div>

              <div class="detail-section card card-pad">
                <h2>About the Event</h2>
                <p style="color:var(--ink-secondary);line-height:1.7;">${escapeHTML(event.about)}</p>
              </div>

              <div class="detail-section card card-pad">
                <h2>Requirements</h2>
                <div class="req-chips">
                  ${event.requirements
                    .map(
                      (req) => `
                    <span class="req-chip">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
                      ${escapeHTML(req)}
                    </span>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div class="detail-section">
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;">
                  <h2>Shift Roles &amp; Live Slots</h2>
                  <span class="small-note"><strong>${totalRemaining}</strong> total open slots remaining</span>
                </div>
                <div class="shift-list">
                  ${event.shifts
                    .map((shift) => {
                      const accepted = getShiftAcceptedCount(shift.id);
                      const remaining = getShiftRemainingSlots(shift);
                      const pct = Math.min(100, Math.round((accepted / Math.max(1, shift.capacity)) * 100));
                      return `
                        <div class="shift-card">
                          <div class="shift-card-top">
                            <div>
                              <div class="shift-name">${escapeHTML(shift.name)}</div>
                              <div class="shift-time">${escapeHTML(shift.time)}</div>
                            </div>
                            <span class="badge ${remaining > 0 ? 'badge-approved' : 'badge-cancelled'}">
                              ${remaining} of ${shift.capacity} open
                            </span>
                          </div>
                          <div class="progress-track">
                            <div class="progress-fill ${remaining <= 2 && remaining > 0 ? 'amber' : ''}" style="width:${pct}%"></div>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            </div>

            <aside class="card apply-panel">
              <span class="eyebrow" style="margin-bottom:10px;">Volunteer Registration</span>
              <h2 style="font-size:1.55rem;margin-bottom:6px;">Apply Now</h2>
              <p class="small-note" style="margin-bottom:18px;">
                Submit your shift application. Organizations review and accept volunteers up to each shift’s live capacity.
              </p>

              <div id="apply-confirmation"></div>

              ${
                event.status !== 'approved'
                  ? `<div class="empty-state" style="padding:24px;">
                       <h3>Event Not Yet Open</h3>
                       <p>This event is currently <strong>${escapeHTML(event.status)}</strong> and awaiting Super Admin approval.</p>
                     </div>`
                  : openShifts.length === 0
                  ? `<div class="empty-state" style="padding:24px;">
                       <h3>All Shifts Filled</h3>
                       <p>Every shift for this event has reached full capacity. Browse other open opportunities or check back if a volunteer withdraws.</p>
                       <a href="#opportunities" class="btn btn-primary btn-sm" data-route="opportunities">Find Other Events</a>
                     </div>`
                  : `
                <form id="apply-now-form" class="form-stack">
                  <div class="field-group">
                    <label class="field-label" for="app-full-name">Full Name</label>
                    <input type="text" id="app-full-name" class="input" required placeholder="e.g., Maya Lin" value="${escapeHTML(user ? user.name : '')}" />
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="app-email">Email Address</label>
                    <input type="email" id="app-email" class="input" required placeholder="you@example.org" value="${escapeHTML(user ? user.email : '')}" />
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="app-phone">Phone Number</label>
                    <input type="tel" id="app-phone" class="input" required placeholder="(555) 123-4567" value="${escapeHTML(user && user.phone ? user.phone : '')}" />
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="app-shift">Select Shift Role</label>
                    <select id="app-shift" class="select" required>
                      ${openShifts
                        .map(
                          (s) =>
                            `<option value="${escapeHTML(s.id)}">${escapeHTML(s.name)} (${getShiftRemainingSlots(s)} open · ${escapeHTML(s.time)})</option>`
                        )
                        .join('')}
                    </select>
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="app-reason">Why do you want to Join?</label>
                    <textarea id="app-reason" class="textarea" required placeholder="Share your interest, availability, or relevant experience..."></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Submit Application</button>
                </form>
              `
              }
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function attachEventDetailListeners(eventId) {
    const form = document.getElementById('apply-now-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const event = getEventsList().find((ev) => String(ev.id) === String(eventId));
      if (!event) return;

      const fullName = document.getElementById('app-full-name').value.trim();
      const email = document.getElementById('app-email').value.trim();
      const phone = document.getElementById('app-phone').value.trim();
      const shiftId = document.getElementById('app-shift').value;
      const reason = document.getElementById('app-reason').value.trim();

      if (!fullName || !email || !phone || !reason || !shiftId) {
        showToast('Missing Details', 'Please complete all required application fields.', 'error');
        return;
      }

      const shift = event.shifts.find((s) => String(s.id) === String(shiftId));
      if (!shift || getShiftRemainingSlots(shift) <= 0) {
        showToast('Shift Full', 'Please choose another shift with remaining open slots.', 'error');
        return;
      }

      const user = getCurrentUser();
      const submitBtn = form.querySelector('button[type="submit"]');
      let appId = '';

      if (shouldUseSupabaseEvents()) {
        if (!ensureSupabaseEventsAvailable()) return;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Submitting Application...';
        }
        try {
          const payload = {
            event_id: event.id,
            shift_id: shift.id,
            full_name: fullName,
            email,
            phone,
            motivation: reason,
            status: 'pending'
          };
          if (user && user.isSupabase) {
            payload.volunteer_id = user.id;
          }

          let insertedRow = null;
          const { data, error } = await window.sb
            .from('applications')
            .insert(payload)
            .select('*')
            .single();

          if (error) {
            // If anon insert succeeded without select privilege, retry plain insert
            const lowerErr = String(error.message || '').toLowerCase();
            if (!user && (lowerErr.includes('row-level security') || lowerErr.includes('permission'))) {
              const plainRes = await window.sb.from('applications').insert(payload);
              if (plainRes.error) {
                showToast('Application Failed', plainRes.error.message, 'error');
                return;
              }
              appId = 'Submitted';
            } else {
              showToast('Application Failed', error.message || 'Unable to submit application.', 'error');
              return;
            }
          } else if (data) {
            insertedRow = normalizeSupabaseApplication(data);
            appId = String(insertedRow.id);
            liveApplications.unshift(insertedRow);
          }

          await loadSupabaseEventsData({ skipRender: true });
        } catch (err) {
          showToast('Application Error', err.message || 'Unable to reach Supabase.', 'error');
          return;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Application';
          }
        }
      } else {
        appId = `APP-${state.nextIds.app++}`;
        const newApp = {
          id: appId,
          eventId: event.id,
          shiftId: shift.id,
          userId: user ? user.id : null,
          fullName,
          email,
          phone,
          reason,
          status: 'pending',
          createdAt: new Date().toISOString()
        };

        state.applications.unshift(newApp);
        saveState();
      }

      showToast('Application Submitted', `Tracking ID ${appId} created with status: pending.`);
      form.reset();
      if (user) {
        document.getElementById('app-full-name').value = user.name;
        document.getElementById('app-email').value = user.email;
        document.getElementById('app-phone').value = user.phone || '';
      }

      const confirmBox = document.getElementById('apply-confirmation');
      if (confirmBox) {
        confirmBox.innerHTML = `
          <div style="background:var(--emerald-soft);border:1px solid var(--emerald-border);border-radius:var(--radius-md);padding:14px;margin-bottom:16px;">
            <div style="font-weight:700;color:var(--emerald);margin-bottom:4px;">Application Received!</div>
            <p style="font-size:0.86rem;color:var(--ink-primary);margin-bottom:8px;">
              Your Application ID is <span class="mono-id">${escapeHTML(appId)}</span> (Status: <strong>pending</strong>).
            </p>
            ${
              user
                ? `<a href="#portal" class="btn btn-secondary btn-sm" data-route="portal">Track in Portal</a>`
                : `<a href="#auth" class="btn btn-secondary btn-sm" data-route="auth">Sign In as Volunteer to Track</a>`
            }
          </div>
        `;
      }
    });
  }

  /* ---------- VERIFIED FINANCIAL AID CAMPAIGNS ---------- */
  function renderCampaignsPage() {
    const approvedCampaigns = getCampaignsList().filter((c) => c.status === 'approved');
    const totalRaised = approvedCampaigns.reduce((sum, c) => sum + Number(c.raisedAmount), 0);
    const totalDonors = approvedCampaigns.reduce((sum, c) => sum + Number(c.donorCount), 0);

    return `
      <section class="page-banner">
        <div class="container" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:20px;">
          <div>
            <span class="eyebrow eyebrow-amber">Auditor Verified Aid</span>
            <h1 class="page-title">Verified Financial Aid Campaigns</h1>
            <p class="page-lead">
              Every campaign is audited against submitted quotes, invoices, or residency proof before opening for contributions.
            </p>
          </div>
          <div class="inline-actions">
            <button type="button" class="btn btn-outline" data-action="open-beneficiary-request">Submit Aid Request</button>
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="stats-row" style="grid-template-columns:repeat(3,minmax(0,1fr));">
            <div class="card stat-box">
              <div class="stat-box-label">Audited Active Campaigns</div>
              <div class="stat-box-val">${approvedCampaigns.length}</div>
            </div>
            <div class="card stat-box">
              <div class="stat-box-label">Total Verified Aid Raised</div>
              <div class="stat-box-val" style="color:var(--emerald);">${formatCurrency(totalRaised)}</div>
            </div>
            <div class="card stat-box">
              <div class="stat-box-label">Community Contributions</div>
              <div class="stat-box-val">${totalDonors}</div>
            </div>
          </div>

          ${
            approvedCampaigns.length === 0
              ? `<div class="empty-state"><h3>No active audited campaigns</h3><p>Check back soon as Auditors verify incoming requests.</p></div>`
              : `<div class="cards-grid-3">
                  ${approvedCampaigns.map(renderCampaignCard).join('')}
                </div>`
          }
        </div>
      </section>
    `;
  }

  function renderCampaignCard(c) {
    const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Math.max(1, Number(c.targetAmount))) * 100));
    return `
      <article class="card card-hover campaign-card">
        <div class="campaign-top">
          <span class="hub-tag">${escapeHTML(c.category)}</span>
          ${badgeHTML('approved')}
        </div>
        <div>
          <h3 style="font-size:1.25rem;margin-bottom:4px;">${escapeHTML(c.title)}</h3>
          <p class="small-note">${escapeHTML(c.beneficiaryName)} &middot; ${escapeHTML(c.location)}</p>
        </div>
        <p style="font-size:0.92rem;color:var(--ink-secondary);flex:1;">${escapeHTML(c.story)}</p>
        <div class="proof-chip" title="Auditor-inspected documentation">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
          Proof Verified: ${escapeHTML(c.proofFilename)}
        </div>
        <div>
          <div class="campaign-amounts">
            <span class="campaign-raised">${formatCurrency(c.raisedAmount)}</span>
            <span class="campaign-target">of ${formatCurrency(c.targetAmount)} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="small-note" style="margin-top:6px;">${c.donorCount} contribution${c.donorCount === 1 ? '' : 's'}</div>
        </div>
        <button type="button" class="btn btn-primary" data-action="open-donate-modal" data-campaign-id="${escapeHTML(c.id)}">
          Contribute &amp; Get Receipt
        </button>
      </article>
    `;
  }

  function openDonateModal(campaignId) {
    const campaign = getCampaignsList().find((c) => String(c.id) === String(campaignId));
    if (!campaign) return;
    const user = getCurrentUser();
    const remaining = Math.max(0, Number(campaign.targetAmount) - Number(campaign.raisedAmount));

    openModal(
      'Contribute to Verified Campaign',
      `
      <div style="margin-bottom:16px;">
        <div class="small-note">Campaign</div>
        <h3 style="font-size:1.18rem;">${escapeHTML(campaign.title)}</h3>
        <div class="small-note">${escapeHTML(campaign.beneficiaryName)} &middot; ${formatCurrency(remaining)} remaining to goal</div>
      </div>

      <form id="donate-form" class="form-stack">
        <div class="field-group">
          <label class="field-label">Select Amount (USD)</label>
          <div class="preset-amounts" id="preset-amounts">
            ${[25, 50, 100, 250]
              .map(
                (amt, idx) =>
                  `<button type="button" class="preset-btn ${idx === 1 ? 'active' : ''}" data-preset="${amt}">$${amt}</button>`
              )
              .join('')}
          </div>
          <input type="number" id="donate-amount" class="input" min="5" step="1" required value="50" />
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="donate-name">Donor Name</label>
            <input type="text" id="donate-name" class="input" required value="${escapeHTML(user ? user.name : '')}" placeholder="Your full name" />
          </div>
          <div class="field-group">
            <label class="field-label" for="donate-email">Receipt Email</label>
            <input type="email" id="donate-email" class="input" required value="${escapeHTML(user ? user.email : '')}" placeholder="you@example.org" />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="donate-message">Encouragement Note (Optional)</label>
          <input type="text" id="donate-message" class="input" placeholder="A brief note of support..." />
        </div>

        <button type="submit" class="btn btn-primary btn-lg">Complete Contribution &amp; Print Receipt</button>
      </form>
      `
    );

    const amountInput = document.getElementById('donate-amount');
    document.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        amountInput.value = btn.dataset.preset;
      });
    });

    document.getElementById('donate-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const amount = Number(amountInput.value);
      if (!amount || amount < 1) {
        showToast('Invalid Amount', 'Please enter a valid contribution amount.', 'error');
        return;
      }
      const donorName = document.getElementById('donate-name').value.trim();
      const donorEmail = document.getElementById('donate-email').value.trim();
      const message = document.getElementById('donate-message').value.trim();
      const submitBtn = e.target.querySelector('button[type="submit"]');

      if (shouldUseSupabaseCampaigns() && hasSupabaseData()) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Processing Contribution...';
        }
        try {
          const receiptToken =
            window.crypto && typeof window.crypto.randomUUID === 'function'
              ? window.crypto.randomUUID().replace(/-/g, '').toUpperCase()
              : `${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
          const receiptCode = `RCP-${receiptToken}`;
          const donationPayload = {
            campaign_id: campaign.id,
            receipt_code: receiptCode,
            donor_name: donorName,
            donor_email: donorEmail,
            amount,
            message: message || null
          };
          if (user && user.isSupabase) {
            donationPayload.donor_id = user.id;
          }

          const { error: donErr } = await window.sb.from('donations').insert(donationPayload);
          if (donErr) {
            showToast('Donation Failed', donErr.message || 'Could not record contribution.', 'error');
            return;
          }

          const { data: campaignRow, error: campaignReadErr } = await window.sb
            .from('aid_campaigns')
            .select('raised_amount')
            .eq('id', campaign.id)
            .single();
          let raisedUpdateError = campaignReadErr;
          let updatedRaised = Number(campaign.raisedAmount) + amount;
          if (!campaignReadErr) {
            const currentRaised =
              campaignRow && campaignRow.raised_amount != null
                ? Number(campaignRow.raised_amount)
                : Number(campaign.raisedAmount);
            updatedRaised = currentRaised + amount;
            const { error: cmpUpdErr } = await window.sb
              .from('aid_campaigns')
              .update({ raised_amount: updatedRaised })
              .eq('id', campaign.id);
            raisedUpdateError = cmpUpdErr;
          }
          if (raisedUpdateError) {
            console.error('[VolunteerConnect] Donation was recorded but raised_amount could not be updated:', raisedUpdateError.message);
          }

          campaign.raisedAmount = updatedRaised;
          campaign.donorCount = Number(campaign.donorCount) + 1;

          const receiptObj = {
            id: receiptCode,
            receiptCode,
            campaignId: campaign.id,
            campaignTitle: campaign.title,
            beneficiaryName: campaign.beneficiaryName,
            donorUserId: user ? user.id : null,
            donorName,
            donorEmail,
            amount,
            message,
            createdAt: new Date().toISOString()
          };
          await loadSupabaseCivicData({ skipRender: true });
          if (!liveDonations.some((donation) => donation.receiptCode === receiptCode)) {
            liveDonations.unshift(receiptObj);
          }

          showToast(
            raisedUpdateError ? 'Contribution Recorded' : 'Thank You!',
            raisedUpdateError
              ? `${formatCurrency(amount)} recorded as ${receiptCode}; campaign progress could not be synchronized.`
              : `Contribution of ${formatCurrency(amount)} recorded (${receiptCode}).`,
            raisedUpdateError ? 'amber' : 'emerald'
          );
          renderApp();
          openReceiptModal(receiptObj);
          return;
        } catch (err) {
          showToast('Contribution Error', err.message || 'Unable to complete contribution.', 'error');
          return;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Complete Contribution & Print Receipt';
          }
        }
      }

      campaign.raisedAmount = Number(campaign.raisedAmount) + amount;
      campaign.donorCount = Number(campaign.donorCount) + 1;

      const receiptId = `RCP-${state.nextIds.donation++}`;
      const donation = {
        id: receiptId,
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        beneficiaryName: campaign.beneficiaryName,
        donorUserId: user ? user.id : null,
        donorName,
        donorEmail,
        amount,
        message,
        createdAt: new Date().toISOString()
      };
      state.donations.unshift(donation);
      saveState();

      showToast('Thank You!', `Contribution of ${formatCurrency(amount)} recorded (${receiptId}).`);
      renderApp();
      openReceiptModal(donation);
    });
  }

  function openReceiptModal(donation) {
    openModal(
      'Official Contribution Receipt',
      `
      <div class="receipt-box receipt-print-area">
        <div class="receipt-header">
          <div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:1.22rem;color:var(--emerald);">VolunteerConnect</div>
            <div class="small-note">Auditor-Verified Civic Aid Receipt</div>
          </div>
          <div style="text-align:right;">
            <span class="mono-id">${escapeHTML(donation.id)}</span>
            <div class="small-note" style="margin-top:4px;">${escapeHTML(formatDateTime(donation.createdAt))}</div>
          </div>
        </div>

        <div class="receipt-row">
          <span class="muted">Donor</span>
          <strong>${escapeHTML(donation.donorName)}</strong>
        </div>
        <div class="receipt-row">
          <span class="muted">Email</span>
          <span>${escapeHTML(donation.donorEmail)}</span>
        </div>
        <div class="receipt-row">
          <span class="muted">Campaign</span>
          <strong>${escapeHTML(donation.campaignTitle)}</strong>
        </div>
        <div class="receipt-row">
          <span class="muted">Beneficiary</span>
          <span>${escapeHTML(donation.beneficiaryName)}</span>
        </div>
        <div class="receipt-row">
          <span class="muted">Verification Status</span>
          <span>${badgeHTML('approved')}</span>
        </div>
        ${
          donation.message
            ? `<div class="receipt-row"><span class="muted">Note</span><span>"${escapeHTML(donation.message)}"</span></div>`
            : ''
        }

        <div class="receipt-total">
          <span>Total Contributed</span>
          <span>${formatCurrency(donation.amount)}</span>
        </div>
      </div>

      <div class="inline-actions no-print" style="margin-top:18px;justify-content:flex-end;">
        <button type="button" class="btn btn-outline" data-action="close-modal">Close</button>
        <button type="button" class="btn btn-primary" data-action="print-receipt">Print Receipt</button>
      </div>
      `
    );
  }

  /* ---------- DROP-OFF HUBS DIRECTORY & BOOKING ---------- */
  function renderHubsPage() {
    const openHubs = getHubsList().filter((h) => h.status === 'open');
    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Supply Coordination</span>
          <h1 class="page-title">Drop-Off Hubs &amp; Pickups</h1>
          <p class="page-lead">
            View open neighborhood supply hubs, check accepted items, and book a Drop-Off or Pickup slot with step-by-step check-in instructions.
          </p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="cards-grid-2">
            ${openHubs
              .map(
                (hub) => `
              <article class="card card-hover hub-card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div>
                    <h2 style="font-size:1.35rem;margin-bottom:4px;">${escapeHTML(hub.name)}</h2>
                    <p class="small-note">${escapeHTML(hub.city)}</p>
                  </div>
                  ${badgeHTML(hub.status)}
                </div>

                <div style="font-size:0.92rem;display:flex;flex-direction:column;gap:6px;color:var(--ink-secondary);">
                  <div><strong>Address:</strong> ${escapeHTML(hub.address)}</div>
                  <div><strong>Hours:</strong> ${escapeHTML(hub.hours)}</div>
                  <div><strong>Dock Notes:</strong> ${escapeHTML(hub.notes)}</div>
                </div>

                <div>
                  <div class="small-note" style="margin-bottom:7px;font-weight:600;">Accepted Items</div>
                  <div class="hub-tags">
                    ${hub.acceptedItems.map((item) => `<span class="hub-tag">${escapeHTML(item)}</span>`).join('')}
                  </div>
                </div>

                <div style="margin-top:auto;padding-top:10px;">
                  <button type="button" class="btn btn-primary" data-action="open-hub-booking" data-hub-id="${escapeHTML(hub.id)}">
                    Schedule Drop-Off / Pickup
                  </button>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  function openHubBookingModal(hubId) {
    const hub = getHubsList().find((h) => String(h.id) === String(hubId));
    if (!hub) return;
    const user = getCurrentUser();
    const minDate = '2026-12-04';

    openModal(
      `Schedule at ${hub.name}`,
      `
      <p class="small-note" style="margin-bottom:14px;">${escapeHTML(hub.address)} &middot; ${escapeHTML(hub.hours)}</p>
      <form id="hub-booking-form" class="form-stack">
        <div class="field-group">
          <label class="field-label" for="hb-type">Logistics Method</label>
          <select id="hb-type" class="select" required>
            <option value="drop-off">Self Drop-Off at Hub</option>
            <option value="pickup">Curbside Van Pickup</option>
          </select>
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="hb-date">Preferred Date</label>
            <input type="date" id="hb-date" class="input" required min="${minDate}" value="2026-12-10" />
          </div>
          <div class="field-group">
            <label class="field-label" for="hb-slot">Time Window</label>
            <select id="hb-slot" class="select" required>
              <option value="09:00 AM – 11:00 AM">09:00 AM – 11:00 AM</option>
              <option value="11:30 AM – 01:30 PM">11:30 AM – 01:30 PM</option>
              <option value="02:00 PM – 04:00 PM">02:00 PM – 04:00 PM</option>
              <option value="04:30 PM – 06:00 PM">04:30 PM – 06:00 PM</option>
            </select>
          </div>
        </div>

        <div class="field-group hidden" id="hb-pickup-wrap">
          <label class="field-label" for="hb-pickup-address">Pickup Street Address</label>
          <input type="text" id="hb-pickup-address" class="input" placeholder="Street address, unit/apt, city" />
        </div>

        <div class="field-group">
          <label class="field-label" for="hb-items">Supply Items &amp; Estimated Quantity</label>
          <textarea id="hb-items" class="textarea" required placeholder="e.g., 6 winter coats (adult M-L) and 2 sealed cases of canned soup"></textarea>
        </div>

        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="hb-name">Contact Name</label>
            <input type="text" id="hb-name" class="input" required value="${escapeHTML(user ? user.name : '')}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="hb-phone">Contact Phone</label>
            <input type="tel" id="hb-phone" class="input" required value="${escapeHTML(user && user.phone ? user.phone : '')}" placeholder="(555) 234-5678" />
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-lg">Confirm Booking &amp; Get Instructions</button>
      </form>
      `
    );

    const typeSel = document.getElementById('hb-type');
    const pickupWrap = document.getElementById('hb-pickup-wrap');
    const pickupInput = document.getElementById('hb-pickup-address');

    typeSel.addEventListener('change', () => {
      const isPickup = typeSel.value === 'pickup';
      pickupWrap.classList.toggle('hidden', !isPickup);
      pickupInput.required = isPickup;
    });

    document.getElementById('hub-booking-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = typeSel.value;
      const date = document.getElementById('hb-date').value;
      const timeSlot = document.getElementById('hb-slot').value;
      const items = document.getElementById('hb-items').value.trim();
      const contactName = document.getElementById('hb-name').value.trim();
      const contactPhone = document.getElementById('hb-phone').value.trim();
      const pickupAddress = pickupInput.value.trim();
      const submitBtn = e.target.querySelector('button[type="submit"]');

      if (shouldUseSupabaseHubs() && hasSupabaseData()) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Confirming Booking...';
        }
        try {
          const bookingPayload = {
            hub_id: hub.id,
            contact_name: contactName,
            contact_phone: contactPhone,
            booking_type: type,
            booking_date: date,
            time_slot: timeSlot,
            items_summary: items,
            pickup_address: pickupAddress || null,
            status: 'confirmed'
          };
          if (user && user.isSupabase) {
            bookingPayload.user_id = user.id;
          }

          let inserted = null;
          const { data: bkData, error: bkErr } = await window.sb
            .from('hub_bookings')
            .insert(bookingPayload)
            .select('*')
            .single();

          if (bkErr) {
            showToast('Booking Failed', bkErr.message || 'Could not confirm booking.', 'error');
            return;
          } else {
            inserted = bkData;
          }

          const bookingObj = {
            id: (inserted && (inserted.booking_code || inserted.id)) || `HUB-${Date.now().toString(36).toUpperCase()}`,
            dbId: inserted ? inserted.id : null,
            hubId: hub.id,
            hubName: hub.name,
            userId: user ? user.id : null,
            contactName,
            contactPhone,
            type,
            date,
            timeSlot,
            items,
            pickupAddress,
            status: (inserted && inserted.status) || 'confirmed',
            receivedAt: null,
            receivedBy: null,
            createdAt: (inserted && inserted.created_at) || new Date().toISOString()
          };
          liveHubBookings.unshift(bookingObj);
          await loadSupabaseCivicData({ skipRender: true });
          if (!liveHubBookings.some((booking) => String(booking.id) === String(bookingObj.id))) {
            liveHubBookings.unshift(bookingObj);
          }

          showToast('Booking Confirmed', `Reference ${bookingObj.id} confirmed for ${formatDate(date)}.`);
          renderApp();
          openBookingInstructionsModal(bookingObj, hub);
          return;
        } catch (err) {
          showToast('Booking Error', err.message || 'Unable to create booking.', 'error');
          return;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Confirm Booking & Get Instructions';
          }
        }
      }

      const bookingId = `HUB-${state.nextIds.booking++}`;
      const booking = {
        id: bookingId,
        hubId: hub.id,
        hubName: hub.name,
        userId: user ? user.id : null,
        contactName,
        contactPhone,
        type,
        date,
        timeSlot,
        items,
        pickupAddress,
        status: 'scheduled',
        receivedAt: null,
        receivedBy: null,
        createdAt: new Date().toISOString()
      };

      state.hubBookings.unshift(booking);
      saveState();

      showToast('Booking Scheduled', `Reference ${bookingId} saved for ${formatDate(date)}.`);
      openBookingInstructionsModal(booking, hub);
    });
  }

  function openBookingInstructionsModal(booking, hub) {
    const isPickup = booking.type === 'pickup';
    const steps = isPickup
      ? [
          `Label all boxes or bags clearly with your Booking ID <strong>${escapeHTML(booking.id)}</strong> using a marker or tape.`,
          `Place sealed items near your front entrance or lobby 15 minutes before your window (<strong>${escapeHTML(formatDate(booking.date))}, ${escapeHTML(booking.timeSlot)}</strong>).`,
          `Our driver will call <strong>${escapeHTML(booking.contactPhone)}</strong> upon arrival at <strong>${escapeHTML(booking.pickupAddress)}</strong>.`,
          `Once scanned at <strong>${escapeHTML(booking.hubName)}</strong>, the Warehouse Manager updates your booking status to <em>received</em>.`
        ]
      : [
          `Pack and label your supplies with Booking ID <strong>${escapeHTML(booking.id)}</strong>.`,
          `Arrive at <strong>${escapeHTML(hub ? hub.address : booking.hubName)}</strong> during <strong>${escapeHTML(formatDate(booking.date))}, ${escapeHTML(booking.timeSlot)}</strong>.`,
          `Check in with the Dock Lead (${escapeHTML(hub ? hub.notes : 'ask for intake desk')}) and state your Booking ID.`,
          `The Warehouse Manager will verify the items and mark your drop-off as <em>received</em> in the hub log.`
        ];

    openModal(
      'Step-by-Step Logistics Instructions',
      `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <span class="mono-id">${escapeHTML(booking.id)}</span>
          <span style="margin-left:8px;">${badgeHTML(booking.status)}</span>
        </div>
        <span class="hub-tag">${isPickup ? 'Curbside Pickup' : 'Hub Drop-Off'}</span>
      </div>

      <p style="font-size:0.94rem;color:var(--ink-secondary);margin-bottom:8px;">
        <strong>Hub:</strong> ${escapeHTML(booking.hubName)}<br/>
        <strong>Items:</strong> ${escapeHTML(booking.items)}
      </p>

      <div class="steps-list">
        ${steps
          .map(
            (text, idx) => `
          <div class="step-row">
            <span class="step-num">${idx + 1}</span>
            <div>${text}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="inline-actions" style="justify-content:flex-end;margin-top:16px;">
        <button type="button" class="btn btn-primary" data-action="close-modal">Done</button>
      </div>
      `
    );
  }

  /* ---------- ABOUT PAGE ---------- */
  function renderAboutPage() {
    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Civic Governance &amp; Trust</span>
          <h1 class="page-title">About VolunteerConnect</h1>
          <p class="page-lead">
            Built for communities that demand transparency: every volunteer shift, financial aid campaign, and supply shipment follows an accountable multi-stakeholder lifecycle.
          </p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="cards-grid-3">
            <article class="card card-pad">
              <span class="eyebrow" style="margin-bottom:10px;">1. Vetted Events</span>
              <h3 style="font-size:1.28rem;margin-bottom:8px;">Organizations &amp; Super Admins</h3>
              <p class="pillar-text">
                Organizations design events with explicit requirements and shift capacities. Super Admins inspect and approve listings before any volunteer sees them, preventing unverified or unsafe postings.
              </p>
            </article>
            <article class="card card-pad">
              <span class="eyebrow eyebrow-amber" style="margin-bottom:10px;">2. Audited Aid</span>
              <h3 style="font-size:1.28rem;margin-bottom:8px;">Beneficiaries, Auditors &amp; Donors</h3>
              <p class="pillar-text">
                Beneficiaries submit needs alongside verifiable proof documents. Independent Auditors validate the evidence before Donors contribute and receive instant printable receipts.
              </p>
            </article>
            <article class="card card-pad">
              <span class="eyebrow" style="margin-bottom:10px;">3. Verified Logistics</span>
              <h3 style="font-size:1.28rem;margin-bottom:8px;">Drop-Off Hubs &amp; Warehouses</h3>
              <p class="pillar-text">
                Donors book timed drop-offs or pickups at neighborhood hubs with clear packaging steps, while Warehouse Managers log physical receipt so nothing goes unaccounted for.
              </p>
            </article>
          </div>

          <div class="card card-pad" style="margin-top:32px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:20px;">
            <div>
              <h2 style="font-size:1.55rem;margin-bottom:6px;">Test Every Stakeholder Perspective</h2>
              <p class="pillar-text">Sign in to access your account. Public accounts are available for volunteers, donors, and beneficiaries; organization and oversight access is assigned separately.</p>
            </div>
            <a href="#auth" class="btn btn-primary btn-lg" data-route="auth">Get Started</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderAuthFeedbackHTML(feedback = authFeedback) {
    if (!feedback || !feedback.message) return '';
    const styles =
      feedback.type === 'error'
        ? 'background:var(--status-rejected-bg);color:var(--status-rejected-fg);border:1px solid #FECACA;'
        : feedback.type === 'success'
        ? 'background:var(--status-approved-bg);color:var(--status-approved-fg);border:1px solid var(--emerald-border);'
        : 'background:var(--status-pending-bg);color:var(--status-pending-fg);border:1px solid var(--amber-border);';
    return `
      <div id="auth-feedback" role="alert" style="${styles}border-radius:var(--radius-sm);padding:11px 14px;font-size:0.88rem;font-weight:500;margin-bottom:16px;">
        ${escapeHTML(feedback.message)}
      </div>
    `;
  }

  /* ---------- AUTHENTICATION ---------- */
  function renderAuthPage() {
    const useSupabase = hasSupabaseAuth();

    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Account Access</span>
          <h1 class="page-title">Sign In or Create an Account</h1>
          <p class="page-lead">
            Sign in to your VolunteerConnect account or create an account as a volunteer, donor, or beneficiary.
          </p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container auth-layout">
          <div class="card card-pad">
            <div class="auth-tabs" role="tablist">
              <button type="button" class="auth-tab ${authMode === 'login' ? 'active' : ''}" data-auth-tab="login">Sign In</button>
              <button type="button" class="auth-tab ${authMode === 'signup' ? 'active' : ''}" data-auth-tab="signup">Create Account</button>
            </div>

            ${renderAuthFeedbackHTML()}
            ${
              useSupabase
                ? ''
                : `<p class="small-note" role="status" style="margin-bottom:16px;">Account authentication is currently unavailable. Please try again later.</p>`
            }

            ${
              authMode === 'login'
                ? `
              <form id="login-form" class="form-stack">
                <div class="field-group">
                  <label class="field-label" for="login-email">Email Address</label>
                  <input type="email" id="login-email" class="input" required placeholder="you@example.org" value="${escapeHTML(prefillLoginEmail)}" />
                </div>
                <div class="field-group">
                  <label class="field-label" for="login-password">Password</label>
                  <input type="password" id="login-password" class="input" required placeholder="Enter your password" />
                  <span class="small-note">Use the email address and password associated with your account.</span>
                </div>
                <button type="submit" class="btn btn-primary btn-lg" id="login-submit-btn" ${useSupabase ? '' : 'disabled'}>Sign In</button>
              </form>
            `
                : `
              <form id="signup-form" class="form-stack">
                <div class="field-group">
                  <label class="field-label" for="signup-role">Join As</label>
                  <select id="signup-role" class="select" required>
                    <option value="volunteer">Volunteer</option>
                    <option value="donor">Donor</option>
                    <option value="beneficiary">Beneficiary</option>
                  </select>
                </div>
                <div class="field-group">
                  <label class="field-label" for="signup-name">Full Name</label>
                  <input type="text" id="signup-name" class="input" required placeholder="Alex Rivera" />
                </div>
                <div class="form-row-2">
                  <div class="field-group">
                    <label class="field-label" for="signup-email">Email Address</label>
                    <input type="email" id="signup-email" class="input" required placeholder="alex@example.org" />
                  </div>
                  <div class="field-group">
                    <label class="field-label" for="signup-phone">Phone Number</label>
                    <input type="tel" id="signup-phone" class="input" required placeholder="(555) 019-2834" />
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label" for="signup-password">Password</label>
                  <input type="password" id="signup-password" class="input" required minlength="6" placeholder="Create a password (min 6 characters)" />
                </div>
                <button type="submit" class="btn btn-primary btn-lg" id="signup-submit-btn" ${useSupabase ? '' : 'disabled'}>Create Account</button>
              </form>
            `
            }
          </div>
          <p class="small-note" style="text-align:center;margin-top:16px;">
            Staff member? <a href="#staff" data-route="staff">Admin &amp; Moderator sign in</a>
          </p>
        </div>
      </section>
    `;
  }

  function renderStaffPage() {
    const useSupabase = hasSupabaseAuth();

    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Restricted Account Access</span>
          <h1 class="page-title">Admin &amp; Moderator Sign In</h1>
          <p class="page-lead">
            Staff access is verified against your authorized role in public.profiles. Visitor accounts cannot enter staff workspaces.
          </p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container auth-layout">
          <div class="card card-pad">
            <h2 style="font-size:1.35rem;margin-bottom:18px;">Staff Portal</h2>
            ${renderAuthFeedbackHTML(staffAuthFeedback)}
            ${
              useSupabase
                ? ''
                : `<p class="small-note" role="status" style="margin-bottom:16px;">Staff authentication is unavailable. Please try again later.</p>`
            }
            <form id="staff-login-form" class="form-stack">
              <div class="field-group">
                <label class="field-label" for="staff-login-email">Staff Email Address</label>
                <input type="email" id="staff-login-email" class="input" required autocomplete="username" placeholder="staff@example.org" />
              </div>
              <div class="field-group">
                <label class="field-label" for="staff-login-password">Password</label>
                <input type="password" id="staff-login-password" class="input" required autocomplete="current-password" placeholder="Enter your password" />
              </div>
              <button type="submit" class="btn btn-primary btn-lg" id="staff-login-submit-btn" ${useSupabase ? '' : 'disabled'}>Sign In to Staff Portal</button>
            </form>
            <button type="button" class="btn btn-ghost btn-sm" id="staff-password-reset-btn" ${useSupabase ? '' : 'disabled'}>Send password reset email</button>
            <p class="small-note" style="margin-top:16px;">
              Staff roles are assigned separately. Need a visitor account? <a href="#auth" data-route="auth">Public sign in or create an account</a>.
            </p>
          </div>
        </div>
      </section>
    `;
  }

  function renderPasswordRecoveryPage() {
    const canUpdatePassword =
      hasSupabaseAuth() && authSessionChecked && passwordRecoverySessionAvailable;

    return `
      <section class="page-banner">
        <div class="container">
          <span class="eyebrow">Account Recovery</span>
          <h1 class="page-title">Set a New Password</h1>
          <p class="page-lead">Choose a new password for your VolunteerConnect staff account.</p>
        </div>
      </section>

      <section class="section-tight">
        <div class="container auth-layout">
          <div class="card card-pad">
            <h2 style="font-size:1.35rem;margin-bottom:18px;">Update Password</h2>
            ${renderAuthFeedbackHTML(passwordRecoveryFeedback)}
            ${
              canUpdatePassword
                ? `
                  <form id="password-recovery-form" class="form-stack">
                    <div class="field-group">
                      <label class="field-label" for="recovery-password">New Password</label>
                      <input type="password" id="recovery-password" class="input" required minlength="6" autocomplete="new-password" placeholder="Enter a new password (min 6 characters)" />
                    </div>
                    <div class="field-group">
                      <label class="field-label" for="recovery-password-confirm">Confirm New Password</label>
                      <input type="password" id="recovery-password-confirm" class="input" required minlength="6" autocomplete="new-password" placeholder="Confirm your new password" />
                    </div>
                    <button type="submit" class="btn btn-primary btn-lg" id="password-recovery-submit-btn">Update Password</button>
                  </form>
                `
                : `
                  <p class="small-note" role="status">
                    This recovery link is invalid or expired. Return to staff sign-in and request a fresh password reset email.
                  </p>
                  <button type="button" class="btn btn-primary" id="password-recovery-return-btn">Return to Staff Sign In</button>
                `
            }
          </div>
        </div>
      </section>
    `;
  }

  async function denyStaffAccess(message) {
    staffAuthFeedback = { type: 'error', message };
    supabaseProfileUser = null;
    portalTab = null;
    state.currentUserId = null;
    saveState();

    try {
      const { error } = await window.sb.auth.signOut();
      if (error) {
        staffAuthFeedback.message += ` Sign out also failed: ${formatAuthError(error)}`;
      }
    } catch (err) {
      staffAuthFeedback.message += ` Sign out also failed: ${formatAuthError(err)}`;
    }

    renderApp();
  }

  function attachStaffAuthListeners() {
    const staffLoginForm = document.getElementById('staff-login-form');
    if (staffLoginForm) staffLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('staff-login-email').value.trim();
      const password = document.getElementById('staff-login-password').value;
      if (!hasSupabaseAuth()) {
        staffAuthFeedback = {
          type: 'error',
          message: 'Staff authentication is unavailable. Please try again later.'
        };
        renderApp();
        return;
      }

      const btn = document.getElementById('staff-login-submit-btn');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Verifying Staff Access...';
      }
      staffAuthFeedback = null;

      try {
        const { data, error } = await window.sb.auth.signInWithPassword({ email, password });
        if (error) {
          staffAuthFeedback = { type: 'error', message: formatAuthError(error) };
          renderApp();
          return;
        }

        if (!data || !data.session || !data.session.user) {
          staffAuthFeedback = {
            type: 'error',
            message: 'Supabase did not return an authenticated session. Please try again.'
          };
          renderApp();
          return;
        }

        const profileQuery = window.sb
          .from('profiles')
          .select('id, full_name, email, phone, role')
          .eq('id', data.session.user.id);
        const { data: profile, error: profileError } =
          typeof profileQuery.maybeSingle === 'function'
            ? await profileQuery.maybeSingle()
            : await profileQuery.single();

        if (profileError) {
          await denyStaffAccess(
            `Staff access could not be verified from public.profiles: ${profileError.message}`
          );
          return;
        }
        if (!profile) {
          await denyStaffAccess('No public.profiles role was found for this account. Staff access is denied.');
          return;
        }

        const role = normalizeProfileRole(profile.role);
        if (!STAFF_SIGNIN_ROLES.includes(role)) {
          await denyStaffAccess(
            'This account does not have an authorized staff role. Use the public visitor sign-in instead.'
          );
          return;
        }

        state.currentUserId = null;
        saveState();
        await applySupabaseSession(data.session, { profileRow: profile, skipRender: true });
        portalTab = null;
        staffAuthFeedback = null;
        showToast('Staff Sign In', `Access verified for ${ROLE_META[role].label}.`);
        navigate('portal');
      } catch (err) {
        staffAuthFeedback = {
          type: 'error',
          message: `Staff sign in failed: ${formatAuthError(err)}`
        };
        renderApp();
      }
    });

    const resetButton = document.getElementById('staff-password-reset-btn');
    if (resetButton) resetButton.addEventListener('click', async () => {
      const emailInput = document.getElementById('staff-login-email');
      if (!emailInput || !emailInput.reportValidity()) return;

      const email = emailInput.value.trim();
      resetButton.disabled = true;
      resetButton.textContent = 'Sending...';
      staffAuthFeedback = null;

      try {
        const redirectTo =
          window.location.protocol === 'http:' || window.location.protocol === 'https:'
            ? `${window.location.origin}${window.location.pathname}#staff`
            : undefined;
        const { error } = await window.sb.auth.resetPasswordForEmail(
          email,
          redirectTo ? { redirectTo } : undefined
        );
        if (error) {
          staffAuthFeedback = { type: 'error', message: formatAuthError(error) };
        } else {
          staffAuthFeedback = {
            type: 'success',
            message: 'If an account exists for this email, a password reset link will be sent.'
          };
        }
      } catch (err) {
        staffAuthFeedback = { type: 'error', message: formatAuthError(err) };
      }

      renderApp();
    });
  }

  function attachPasswordRecoveryListeners() {
    const returnButton = document.getElementById('password-recovery-return-btn');
    if (returnButton) {
      returnButton.addEventListener('click', () => {
        passwordRecoveryMode = false;
        passwordRecoverySessionAvailable = false;
        passwordRecoveryFeedback = null;
        navigate('staff');
      });
    }

    const form = document.getElementById('password-recovery-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = document.getElementById('recovery-password').value;
      const confirmPassword = document.getElementById('recovery-password-confirm').value;
      if (password !== confirmPassword) {
        passwordRecoveryFeedback = {
          type: 'error',
          message: 'The passwords do not match. Please try again.'
        };
        renderApp();
        return;
      }

      const button = document.getElementById('password-recovery-submit-btn');
      if (button) {
        button.disabled = true;
        button.textContent = 'Updating Password...';
      }

      try {
        const { error } = await window.sb.auth.updateUser({ password });
        if (error) {
          passwordRecoveryFeedback = { type: 'error', message: formatAuthError(error) };
          renderApp();
          return;
        }

        passwordRecoveryMode = false;
        passwordRecoverySessionAvailable = false;
        passwordRecoveryFeedback = null;
        staffAuthFeedback = {
          type: 'success',
          message: 'Password updated. Sign in to the staff portal with your new password.'
        };
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}#staff`
        );
        const { error: signOutError } = await window.sb.auth.signOut();
        if (signOutError) {
          staffAuthFeedback = {
            type: 'error',
            message: `Password updated, but the recovery session could not be signed out: ${formatAuthError(signOutError)}`
          };
        }
        renderApp();
      } catch (err) {
        passwordRecoveryFeedback = { type: 'error', message: formatAuthError(err) };
        renderApp();
      }
    });
  }

  function attachAuthListeners() {
    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        authMode = tab.dataset.authTab;
        authFeedback = null;
        renderApp();
      });
    });

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        if (!hasSupabaseAuth()) {
          authFeedback = {
            type: 'error',
            message: 'Account authentication is unavailable. Please try again later.'
          };
          showToast('Sign In Unavailable', authFeedback.message, 'error');
          renderApp();
          return;
        }

        const btn = document.getElementById('login-submit-btn');
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Signing In...';
        }
        authFeedback = null;

        try {
          const { data, error } = await window.sb.auth.signInWithPassword({
            email,
            password
          });

          if (error) {
            const msg = formatAuthError(error);
            authFeedback = { type: 'error', message: msg };
            showToast('Sign In Failed', msg, 'error');
            renderApp();
            return;
          }

          if (!data || !data.session) {
            authFeedback = {
              type: 'error',
              message: 'Supabase did not return an authenticated session. Please try again.'
            };
            showToast('Sign In Failed', authFeedback.message, 'error');
            renderApp();
            return;
          }

          prefillLoginEmail = '';
          authFeedback = null;
          state.currentUserId = null;
          saveState();
          const profileUser = await applySupabaseSession(data.session, { skipRender: true });
          portalTab = null;
          const roleLabel =
            profileUser && ROLE_META[profileUser.role]
              ? ROLE_META[profileUser.role].label
              : 'Member';
          showToast(
            'Signed In',
            `Welcome back, ${profileUser ? profileUser.name : email} (${roleLabel}).`
          );
          navigate('portal');
        } catch (err) {
          const msg = formatAuthError(err);
          authFeedback = { type: 'error', message: msg };
          showToast('Sign In Error', msg, 'error');
          renderApp();
        }
      });
    }

    const signupRole = document.getElementById('signup-role');
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const requestedRole = signupRole.value;
        const role = PUBLIC_SIGNUP_ROLES.includes(requestedRole) ? requestedRole : 'volunteer';
        if (role !== requestedRole) {
          signupRole.value = role;
          showToast('Role Restricted', 'New accounts are limited to public member roles.', 'amber');
        }
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const phone = document.getElementById('signup-phone').value.trim();
        const password = document.getElementById('signup-password').value;

        if (!hasSupabaseAuth()) {
          authFeedback = {
            type: 'error',
            message: 'Account authentication is unavailable. Please try again later.'
          };
          showToast('Sign Up Unavailable', authFeedback.message, 'error');
          renderApp();
          return;
        }

        const btn = document.getElementById('signup-submit-btn');
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Creating Account...';
        }
        authFeedback = null;

        try {
          const { data, error } = await window.sb.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: name,
                phone,
                role
              }
            }
          });

          if (error) {
            const msg = formatAuthError(error);
            authFeedback = { type: 'error', message: msg };
            showToast('Sign Up Failed', msg, 'error');
            renderApp();
            return;
          }

          const profilePayload = {
            id: data && data.user ? data.user.id : null,
            full_name: name,
            email,
            phone,
            role
          };

          if (data && data.session && data.user) {
            // Ensure profile row exists in public.profiles (trigger creates it, upsert fallback if needed)
            const profileQuery = window.sb
              .from('profiles')
              .select('id, full_name, email, phone, role')
              .eq('id', data.user.id);
            const { data: existingProfile, error: profileReadErr } =
              typeof profileQuery.maybeSingle === 'function'
                ? await profileQuery.maybeSingle()
                : await profileQuery.single();

            if (profileReadErr || !existingProfile) {
              const { error: upsertErr } = await window.sb
                .from('profiles')
                .upsert(profilePayload, { onConflict: 'id' });
              if (upsertErr) {
                console.warn('[VolunteerConnect] Profile upsert fallback:', upsertErr.message);
              }
            }

            state.currentUserId = null;
            saveState();
            await applySupabaseSession(data.session, {
              fallbackProfile: profilePayload,
              skipRender: true
            });
            portalTab = null;
            authFeedback = null;
            showToast('Account Created', `Signed in as ${name} (${ROLE_META[role].label}).`);
            navigate('portal');
            return;
          }

          // Email confirmation required by Supabase Auth settings
          prefillLoginEmail = email;
          authMode = 'login';
          authFeedback = {
            type: 'info',
            message: `Account created for ${email}! Please check your inbox and confirm your email address before signing in.`
          };
          showToast(
            'Confirm Your Email',
            'Verification email sent. Confirm your email before logging in.',
            'amber'
          );
          renderApp();
        } catch (err) {
          const msg = formatAuthError(err);
          authFeedback = { type: 'error', message: msg };
          showToast('Sign Up Error', msg, 'error');
          renderApp();
        }
      });
    }
  }

  /* ========================================================================
     7. Stakeholder Portal (All 7 Roles Fully Interactive)
     ======================================================================== */
  function getDefaultTabForRole(role) {
    switch (role) {
      case 'organization':
        return 'org-events';
      case 'super_admin':
        return 'admin-queue';
      case 'beneficiary':
        return 'ben-requests';
      case 'auditor':
        return 'aud-queue';
      case 'warehouse':
        return 'wh-bookings';
      case 'donor':
        return 'my-donations';
      case 'volunteer':
      default:
        return 'my-apps';
    }
  }

  function getTabsForRole(role) {
    if (role === 'organization') {
      return [
        { id: 'org-events', label: 'My Events' },
        { id: 'org-applicants', label: 'Applicant Review & Shifts' }
      ];
    }
    if (role === 'super_admin') {
      return [
        { id: 'admin-queue', label: 'Event Approval Queue' },
        { id: 'aud-queue', label: 'Aid Campaign Audits' },
        { id: 'admin-overview', label: 'Platform Overview' }
      ];
    }
    if (role === 'beneficiary') {
      return [
        { id: 'ben-requests', label: 'My Aid Requests' },
        { id: 'my-bookings', label: 'My Hub Bookings' }
      ];
    }
    if (role === 'auditor') {
      return [
        { id: 'aud-queue', label: 'Campaign Verification Queue' }
      ];
    }
    if (role === 'warehouse') {
      return [
        { id: 'wh-bookings', label: 'Hub Bookings & Intake' },
        { id: 'wh-hubs', label: 'Hub Directory Status' }
      ];
    }
    if (role === 'donor') {
      return [
        { id: 'my-donations', label: 'My Donations & Receipts' },
        { id: 'my-bookings', label: 'My Supply Bookings' }
      ];
    }
    // volunteer
    return [
      { id: 'my-apps', label: 'My Applications' },
      { id: 'my-bookings', label: 'My Hub Bookings' },
      { id: 'my-donations', label: 'My Donations' }
    ];
  }

  function renderPortalPage() {
    const user = getCurrentUser();
    if (!user) return '';
    const tabs = getTabsForRole(user.role);
    if (!portalTab || !tabs.some((t) => t.id === portalTab)) {
      portalTab = getDefaultTabForRole(user.role);
    }

    const roleMeta = ROLE_META[user.role] || { label: user.role };

    return `
      <section class="page-banner">
        <div class="container portal-header-bar" style="margin-bottom:0;">
          <div>
            <span class="eyebrow">${escapeHTML(roleMeta.label)} Workspace</span>
            <h1 class="page-title">${escapeHTML(user.orgName ? `${user.orgName} Portal` : `Welcome, ${user.name}`)}</h1>
            <p class="page-lead">${escapeHTML(roleMeta.desc)}</p>
          </div>
          <div class="inline-actions">
            ${
              user.role === 'organization'
                ? `<button type="button" class="btn btn-primary" data-action="open-create-event">+ Create New Event</button>`
                : user.role === 'beneficiary'
                ? `<button type="button" class="btn btn-primary" data-action="open-beneficiary-request">+ Submit Aid Request</button>`
                : user.role === 'volunteer'
                ? `<a href="#opportunities" class="btn btn-primary" data-route="opportunities">Browse Open Shifts</a>`
                : user.role === 'donor'
                ? `<a href="#campaigns" class="btn btn-primary" data-route="campaigns">Explore Aid Campaigns</a>`
                : ''
            }
            <a href="#auth" class="btn btn-outline" data-route="auth">Account</a>
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="portal-tabs" role="tablist">
            ${tabs
              .map(
                (t) =>
                  `<button type="button" class="portal-tab ${portalTab === t.id ? 'active' : ''}" data-portal-tab="${escapeHTML(t.id)}">${escapeHTML(t.label)}</button>`
              )
              .join('')}
          </div>

          <div id="portal-tab-body">
            ${renderPortalTabContent(user, portalTab)}
          </div>
        </div>
      </section>
    `;
  }

  function renderPortalTabContent(user, tabId) {
    switch (tabId) {
      case 'my-apps':
        return renderVolunteerApplicationsTab(user);
      case 'my-bookings':
        return renderUserHubBookingsTab(user);
      case 'my-donations':
        return renderUserDonationsTab(user);
      case 'org-events':
        return renderOrgEventsTab(user);
      case 'org-applicants':
        return renderOrgApplicantsTab(user);
      case 'admin-queue':
        return renderSuperAdminQueueTab();
      case 'admin-overview':
        return renderSuperAdminOverviewTab();
      case 'ben-requests':
        return renderBeneficiaryRequestsTab(user);
      case 'aud-queue':
        return renderAuditorQueueTab();
      case 'wh-bookings':
        return renderWarehouseBookingsTab();
      case 'wh-hubs':
        return renderWarehouseHubsTab();
      default:
        return '';
    }
  }

  /* ----- VOLUNTEER: APPLICATIONS + CANCEL ----- */
  function renderVolunteerApplicationsTab(user) {
    const myApps = getApplicationsList().filter(
      (a) =>
        (a.userId && String(a.userId) === String(user.id)) ||
        (a.email && user.email && a.email.toLowerCase() === user.email.toLowerCase())
    );

    const acceptedCount = myApps.filter((a) => a.status === 'accepted').length;
    const pendingCount = myApps.filter((a) => a.status === 'pending').length;

    return `
      <div class="stats-row" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="card stat-box"><div class="stat-box-label">Total Submitted</div><div class="stat-box-val">${myApps.length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Accepted Shifts</div><div class="stat-box-val" style="color:var(--emerald);">${acceptedCount}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Pending Review</div><div class="stat-box-val" style="color:var(--amber-dark);">${pendingCount}</div></div>
      </div>

      ${
        myApps.length === 0
          ? `<div class="empty-state">
               <h3>No Applications Yet</h3>
               <p>Browse approved volunteer opportunities and apply for a shift to track your Application ID here.</p>
               <a href="#opportunities" class="btn btn-primary" data-route="opportunities">Explore Opportunities</a>
             </div>`
          : `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Event &amp; Shift Role</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${myApps
                .map((app) => {
                  const ev = getEventsList().find((e) => String(e.id) === String(app.eventId));
                  const sh = ev ? ev.shifts.find((s) => String(s.id) === String(app.shiftId)) : null;
                  const canCancel = app.status === 'pending' || app.status === 'accepted';
                  return `
                    <tr>
                      <td><span class="mono-id">${escapeHTML(app.id)}</span></td>
                      <td>
                        <div style="font-weight:600;">${escapeHTML(ev ? ev.title : 'Event')}</div>
                        <div class="small-note">${escapeHTML(sh ? `${sh.name} (${sh.time})` : 'Shift')}</div>
                      </td>
                      <td>${escapeHTML(ev ? formatDate(ev.date) : '')}</td>
                      <td>${badgeHTML(app.status)}</td>
                      <td>
                        <div class="inline-actions">
                          ${
                            ev
                              ? `<a href="#event/${escapeHTML(ev.id)}" class="btn btn-outline btn-sm" data-route="event-detail" data-id="${escapeHTML(ev.id)}">View Event</a>`
                              : ''
                          }
                          ${
                            canCancel
                              ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel-application" data-app-id="${escapeHTML(app.id)}">Withdraw / Cancel</button>`
                              : `<span class="small-note">Closed</span>`
                          }
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  }

  /* ----- USER HUB BOOKINGS ----- */
  function renderUserHubBookingsTab(user) {
    const bookings = getHubBookingsList().filter((b) => String(b.userId) === String(user.id));
    if (!bookings.length) {
      return `
        <div class="empty-state">
          <h3>No Supply Bookings Yet</h3>
          <p>Schedule a Drop-Off or Curbside Pickup at one of our open community hubs.</p>
          <a href="#hubs" class="btn btn-primary" data-route="hubs">Browse Drop-Off Hubs</a>
        </div>
      `;
    }
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Hub &amp; Method</th>
              <th>Date &amp; Slot</th>
              <th>Items</th>
              <th>Status</th>
              <th>Instructions</th>
            </tr>
          </thead>
          <tbody>
            ${bookings
              .map(
                (b) => `
              <tr>
                <td><span class="mono-id">${escapeHTML(b.id)}</span></td>
                <td>
                  <div style="font-weight:600;">${escapeHTML(b.hubName)}</div>
                  <div class="small-note">${b.type === 'pickup' ? 'Curbside Pickup' : 'Self Drop-Off'}</div>
                </td>
                <td>${escapeHTML(formatDate(b.date))}<div class="small-note">${escapeHTML(b.timeSlot)}</div></td>
                <td>${escapeHTML(b.items)}</td>
                <td>${badgeHTML(b.status)}</td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm" data-action="view-booking-steps" data-booking-id="${escapeHTML(b.id)}">View Steps</button>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /* ----- DONOR / USER DONATIONS ----- */
  function renderUserDonationsTab(user) {
    const donations = getDonationsList().filter(
      (d) =>
        (d.donorUserId && String(d.donorUserId) === String(user.id)) ||
        (d.donorEmail && user.email && d.donorEmail.toLowerCase() === user.email.toLowerCase())
    );
    const total = donations.reduce((sum, d) => sum + Number(d.amount), 0);

    return `
      <div class="stats-row" style="grid-template-columns:repeat(2,minmax(0,1fr));">
        <div class="card stat-box"><div class="stat-box-label">Contributions Made</div><div class="stat-box-val">${donations.length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Total Verified Aid Given</div><div class="stat-box-val" style="color:var(--emerald);">${formatCurrency(total)}</div></div>
      </div>

      ${
        donations.length === 0
          ? `<div class="empty-state">
               <h3>No Contributions Recorded</h3>
               <p>Browse verified financial aid campaigns to support a neighbor and receive an instant printable receipt.</p>
               <a href="#campaigns" class="btn btn-primary" data-route="campaigns">View Aid Campaigns</a>
             </div>`
          : `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Receipt ID</th>
                <th>Campaign</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              ${donations
                .map(
                  (d) => `
                <tr>
                  <td><span class="mono-id">${escapeHTML(d.id)}</span></td>
                  <td>
                    <div style="font-weight:600;">${escapeHTML(d.campaignTitle)}</div>
                    <div class="small-note">${escapeHTML(d.beneficiaryName)}</div>
                  </td>
                  <td>${escapeHTML(formatDateTime(d.createdAt))}</td>
                  <td><strong>${formatCurrency(d.amount)}</strong></td>
                  <td>
                    <button type="button" class="btn btn-outline btn-sm" data-action="view-receipt" data-receipt-id="${escapeHTML(d.id)}">View / Print Receipt</button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  }

  /* ----- ORGANIZATION: EVENTS & APPLICANT REVIEW ----- */
  function renderOrgEventsTab(user) {
    const myEvents = getEventsList().filter((e) => String(e.organizerId) === String(user.id));
    const pendingCount = myEvents.filter((e) => e.status === 'pending').length;
    const approvedCount = myEvents.filter((e) => e.status === 'approved').length;

    return `
      <div class="stats-row" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="card stat-box"><div class="stat-box-label">Total Events Created</div><div class="stat-box-val">${myEvents.length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Approved &amp; Live</div><div class="stat-box-val" style="color:var(--emerald);">${approvedCount}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Pending Super Admin</div><div class="stat-box-val" style="color:var(--amber-dark);">${pendingCount}</div></div>
      </div>

      ${
        myEvents.length === 0
          ? `<div class="empty-state">
               <h3>No Events Created Yet</h3>
               <p>Create your first volunteer event with shift roles and capacities. New events start as pending until a Super Admin approves them.</p>
               <button type="button" class="btn btn-primary" data-action="open-create-event">+ Create New Event</button>
             </div>`
          : `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date &amp; Location</th>
                <th>Shift Capacity</th>
                <th>Status</th>
                <th>Preview</th>
              </tr>
            </thead>
            <tbody>
              ${myEvents
                .map((ev) => {
                  const total = getEventTotalCapacity(ev);
                  const rem = getEventRemainingSlots(ev);
                  return `
                    <tr>
                      <td>
                        <div style="font-weight:600;">${escapeHTML(ev.title)}</div>
                        <div class="small-note">${escapeHTML(ev.category)} &middot; ${ev.shifts.length} shifts</div>
                        ${ev.adminNote ? `<div class="small-note" style="color:var(--emerald);">Admin Note: ${escapeHTML(ev.adminNote)}</div>` : ''}
                      </td>
                      <td>${escapeHTML(formatDate(ev.date))}<div class="small-note">${escapeHTML(ev.location)}</div></td>
                      <td><strong>${total - rem}</strong> / ${total} filled<div class="small-note">${rem} open slots</div></td>
                      <td>${badgeHTML(ev.status)}</td>
                      <td>
                        <a href="#event/${escapeHTML(ev.id)}" class="btn btn-outline btn-sm" data-route="event-detail" data-id="${escapeHTML(ev.id)}">Open Page</a>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  }

  function renderOrgApplicantsTab(user) {
    const eventsList = getEventsList();
    const myEventIds = new Set(
      eventsList.filter((e) => String(e.organizerId) === String(user.id)).map((e) => String(e.id))
    );
    const apps = getApplicationsList().filter((a) => myEventIds.has(String(a.eventId)));

    if (!apps.length) {
      return `
        <div class="empty-state">
          <h3>No Applications Received Yet</h3>
          <p>Once your approved events receive volunteer applications, you can accept or reject them here while respecting shift capacities.</p>
        </div>
      `;
    }

    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>App ID</th>
              <th>Applicant</th>
              <th>Event &amp; Shift</th>
              <th>Motivation</th>
              <th>Status</th>
              <th>Decision</th>
            </tr>
          </thead>
          <tbody>
            ${apps
              .map((app) => {
                const ev = eventsList.find((e) => String(e.id) === String(app.eventId));
                const sh = ev ? ev.shifts.find((s) => String(s.id) === String(app.shiftId)) : null;
                const rem = sh ? getShiftRemainingSlots(sh) : 0;
                return `
                  <tr>
                    <td><span class="mono-id">${escapeHTML(app.id)}</span></td>
                    <td>
                      <div style="font-weight:600;">${escapeHTML(app.fullName)}</div>
                      <div class="small-note">${escapeHTML(app.email)}<br/>${escapeHTML(app.phone)}</div>
                    </td>
                    <td>
                      <div style="font-weight:600;">${escapeHTML(ev ? ev.title : '')}</div>
                      <div class="small-note">${escapeHTML(sh ? sh.name : '')} (${rem} of ${sh ? sh.capacity : 0} open)</div>
                    </td>
                    <td style="max-width:220px;"><span class="small-note" style="color:var(--ink-secondary);">${escapeHTML(app.reason)}</span></td>
                    <td>${badgeHTML(app.status)}</td>
                    <td>
                      ${
                        app.status === 'pending'
                          ? `<div class="inline-actions">
                               <button type="button" class="btn btn-primary btn-sm" data-action="org-decide-app" data-app-id="${escapeHTML(app.id)}" data-decision="accepted" ${rem <= 0 ? 'disabled title="Shift capacity full"' : ''}>Accept</button>
                               <button type="button" class="btn btn-danger-outline btn-sm" data-action="org-decide-app" data-app-id="${escapeHTML(app.id)}" data-decision="rejected">Reject</button>
                             </div>`
                          : app.status === 'accepted'
                          ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="org-decide-app" data-app-id="${escapeHTML(app.id)}" data-decision="rejected">Revoke</button>`
                          : `<span class="small-note">Finalized</span>`
                      }
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function openCreateEventModal() {
    const user = getCurrentUser();
    if (!user) return;
    openModal(
      'Create Volunteer Event',
      `
      <p class="small-note" style="margin-bottom:14px;">
        New events start with status <strong>pending</strong> and go live on Opportunities once approved by a Super Admin.
      </p>
      <form id="create-event-form" class="form-stack">
        <div class="field-group">
          <label class="field-label" for="ce-title">Event Title</label>
          <input type="text" id="ce-title" class="input" required placeholder="e.g., Community Tool Library Build Day" />
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="ce-category">Category</label>
            <select id="ce-category" class="select" required>
              <option value="Environment">Environment</option>
              <option value="Food Security">Food Security</option>
              <option value="Education">Education</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Disaster Relief">Disaster Relief</option>
              <option value="Community">Community</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="ce-date">Event Date</label>
            <input type="date" id="ce-date" class="input" required value="2026-12-26" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="ce-location">City &amp; State</label>
            <input type="text" id="ce-location" class="input" required placeholder="Portland, OR" />
          </div>
          <div class="field-group">
            <label class="field-label" for="ce-venue">Venue / Address</label>
            <input type="text" id="ce-venue" class="input" required placeholder="Community Hall, 120 Oak St" />
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="ce-time">Overall Time Window</label>
          <input type="text" id="ce-time" class="input" required value="09:00 AM – 01:00 PM" />
        </div>
        <div class="field-group">
          <label class="field-label" for="ce-short">Short Summary (for cards)</label>
          <input type="text" id="ce-short" class="input" required maxlength="150" placeholder="One-sentence overview of the event..." />
        </div>
        <div class="field-group">
          <label class="field-label" for="ce-about">About the Event</label>
          <textarea id="ce-about" class="textarea" required placeholder="Full event details, impact, and what volunteers will experience..."></textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="ce-reqs">Requirements (comma-separated)</label>
          <input type="text" id="ce-reqs" class="input" required value="Age 16+, Comfortable Outdoors, Bring your own water" />
        </div>

        <div class="divider" style="margin:6px 0;"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="field-label" style="font-size:0.88rem;">Shift Roles &amp; Capacities</span>
          <button type="button" class="btn btn-outline btn-sm" id="add-shift-row-btn">+ Add Shift</button>
        </div>
        <div id="shift-builder-list" class="form-stack">
          <div class="shift-builder-row">
            <input type="text" class="input sb-name" required placeholder="Shift role (e.g., Check-In)" value="General Support Crew" />
            <input type="text" class="input sb-time" required placeholder="Time window" value="09:00 AM – 12:00 PM" />
            <input type="number" class="input sb-cap" required min="1" max="200" value="8" title="Capacity" />
            <button type="button" class="btn btn-ghost btn-sm sb-remove" title="Remove shift">&times;</button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-lg">Submit Event for Approval</button>
      </form>
      `
    );

    const list = document.getElementById('shift-builder-list');
    document.getElementById('add-shift-row-btn').addEventListener('click', () => {
      const row = document.createElement('div');
      row.className = 'shift-builder-row';
      row.innerHTML = `
        <input type="text" class="input sb-name" required placeholder="Shift role name" />
        <input type="text" class="input sb-time" required placeholder="01:00 PM – 04:00 PM" />
        <input type="number" class="input sb-cap" required min="1" max="200" value="5" />
        <button type="button" class="btn btn-ghost btn-sm sb-remove" title="Remove shift">&times;</button>
      `;
      list.appendChild(row);
    });

    list.addEventListener('click', (e) => {
      if (e.target.classList.contains('sb-remove')) {
        if (list.querySelectorAll('.shift-builder-row').length > 1) {
          e.target.closest('.shift-builder-row').remove();
        } else {
          showToast('At least one shift required', 'Every event needs at least one volunteer shift.', 'amber');
        }
      }
    });

    document.getElementById('create-event-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const shiftRows = [...list.querySelectorAll('.shift-builder-row')];
      const draftShifts = shiftRows.map((row) => ({
        name: row.querySelector('.sb-name').value.trim(),
        time: row.querySelector('.sb-time').value.trim(),
        capacity: Math.max(1, Number(row.querySelector('.sb-cap').value))
      }));

      const reqs = document
        .getElementById('ce-reqs')
        .value.split(',')
        .map((r) => r.trim())
        .filter(Boolean);

      const title = document.getElementById('ce-title').value.trim();
      const category = document.getElementById('ce-category').value;
      const location = document.getElementById('ce-location').value.trim();
      const venue = document.getElementById('ce-venue').value.trim();
      const date = document.getElementById('ce-date').value;
      const timeWindow = document.getElementById('ce-time').value.trim();
      const shortDescription = document.getElementById('ce-short').value.trim();
      const about = document.getElementById('ce-about').value.trim();
      const requirements = reqs.length ? reqs : ['Age 16+'];

      if (user && user.isSupabase) {
        if (!ensureSupabaseEventsAvailable()) return;
        try {
          const { data: evRow, error: evErr } = await window.sb
            .from('events')
            .insert({
              title,
              category,
              location,
              venue,
              event_date: date,
              time_window: timeWindow,
              organizer_id: user.id,
              organizer_name: user.orgName || user.name,
              status: 'pending',
              short_description: shortDescription,
              description: about,
              requirements
            })
            .select('*')
            .single();

          if (evErr || !evRow) {
            showToast('Event Creation Failed', (evErr && evErr.message) || 'Could not save event.', 'error');
            return;
          }

          const shiftInserts = draftShifts.map((s) => ({
            event_id: evRow.id,
            title: s.name,
            time_window: s.time,
            total_slots: s.capacity
          }));
          const { error: shErr } = await window.sb.from('event_shifts').insert(shiftInserts);
          if (shErr) {
            showToast('Shift Creation Warning', shErr.message, 'amber');
          }

          await loadSupabaseEventsData({ skipRender: true });
          closeModal();
          showToast('Event Submitted', `"${title}" is now pending Super Admin approval.`, 'amber');
          portalTab = 'org-events';
          renderApp();
          return;
        } catch (err) {
          showToast('Event Creation Error', err.message || 'Unable to save event.', 'error');
          return;
        }
      }

      const shifts = draftShifts.map((s) => ({
        id: `sh-${state.nextIds.shift++}`,
        name: s.name,
        time: s.time,
        capacity: s.capacity
      }));

      const newEvent = {
        id: `evt-${state.nextIds.event++}`,
        title,
        category,
        location,
        venue,
        date,
        timeWindow,
        organizerId: user.id,
        organizerName: user.orgName || user.name,
        status: 'pending',
        adminNote: '',
        shortDescription,
        about,
        requirements,
        shifts
      };

      state.events.unshift(newEvent);
      saveState();
      closeModal();
      showToast('Event Submitted', `"${newEvent.title}" is now pending Super Admin approval.`, 'amber');
      portalTab = 'org-events';
      renderApp();
    });
  }

  /* ----- SUPER ADMIN: EVENT APPROVAL QUEUE ----- */
  function renderSuperAdminQueueTab() {
    const eventsList = getEventsList();
    const pending = eventsList.filter((e) => e.status === 'pending');
    const others = eventsList.filter((e) => e.status !== 'pending');

    return `
      <div style="margin-bottom:28px;">
        <h2 style="font-size:1.45rem;margin-bottom:12px;">Pending Approval (${pending.length})</h2>
        ${
          pending.length === 0
            ? `<div class="empty-state"><h3>Queue Clear!</h3><p>All organization event submissions have been reviewed.</p></div>`
            : `<div class="cards-grid-2">
                ${pending
                  .map(
                    (ev) => `
                  <article class="card card-pad">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
                      <div>
                        <span class="hub-tag">${escapeHTML(ev.category)}</span>
                        <h3 style="font-size:1.25rem;margin-top:6px;">${escapeHTML(ev.title)}</h3>
                        <p class="small-note">By ${escapeHTML(ev.organizerName)} &middot; ${escapeHTML(ev.location)} &middot; ${escapeHTML(formatDate(ev.date))}</p>
                      </div>
                      ${badgeHTML(ev.status)}
                    </div>
                    <p style="font-size:0.92rem;color:var(--ink-secondary);margin-bottom:12px;">${escapeHTML(ev.about)}</p>
                    <div class="small-note" style="margin-bottom:12px;">
                      <strong>Shifts:</strong> ${ev.shifts.map((s) => `${escapeHTML(s.name)} (${s.capacity})`).join(' &bull; ')}
                    </div>
                    <div class="field-group" style="margin-bottom:14px;">
                      <label class="field-label" for="admin-note-${escapeHTML(ev.id)}">Review Note (optional)</label>
                      <input type="text" id="admin-note-${escapeHTML(ev.id)}" class="input" placeholder="e.g., Permit and safety checklist verified." />
                    </div>
                    <div class="inline-actions">
                      <button type="button" class="btn btn-primary btn-sm" data-action="admin-decide-event" data-event-id="${escapeHTML(ev.id)}" data-decision="approved">Approve &amp; Publish</button>
                      <button type="button" class="btn btn-danger-outline btn-sm" data-action="admin-decide-event" data-event-id="${escapeHTML(ev.id)}" data-decision="rejected">Reject</button>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>

      <div>
        <h2 style="font-size:1.35rem;margin-bottom:12px;">Reviewed Events (${others.length})</h2>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Organizer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${others
                .map(
                  (ev) => `
                <tr>
                  <td><strong>${escapeHTML(ev.title)}</strong><div class="small-note">${escapeHTML(ev.adminNote || '')}</div></td>
                  <td>${escapeHTML(ev.organizerName)}</td>
                  <td>${escapeHTML(formatDate(ev.date))}</td>
                  <td>${badgeHTML(ev.status)}</td>
                  <td>
                    <a href="#event/${escapeHTML(ev.id)}" class="btn btn-outline btn-sm" data-route="event-detail" data-id="${escapeHTML(ev.id)}">View</a>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderSuperAdminOverviewTab() {
    const approvedEv = getEventsList().filter((e) => e.status === 'approved').length;
    const approvedCmp = getCampaignsList().filter((c) => c.status === 'approved').length;
    return `
      <div class="stats-row">
        <div class="card stat-box"><div class="stat-box-label">Registered Accounts</div><div class="stat-box-val">${state.users.length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Approved Events</div><div class="stat-box-val" style="color:var(--emerald);">${approvedEv}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Active Applications</div><div class="stat-box-val">${getApplicationsList().length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Verified Campaigns</div><div class="stat-box-val">${approvedCmp}</div></div>
      </div>
    `;
  }

  /* ----- BENEFICIARY: SUBMIT & TRACK AID REQUESTS ----- */
  function renderBeneficiaryRequestsTab(user) {
    const mine = getCampaignsList().filter((c) => String(c.beneficiaryId) === String(user.id));
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:12px;">
        <div>
          <h2 style="font-size:1.4rem;">My Financial Aid Requests (${mine.length})</h2>
          <p class="small-note">Submitted requests are reviewed by an Auditor using your uploaded proof document before appearing publicly.</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="open-beneficiary-request">+ New Aid Request</button>
      </div>

      ${
        mine.length === 0
          ? `<div class="empty-state"><h3>No Aid Requests Submitted</h3><p>Submit your story, target amount, and verification proof document to begin.</p></div>`
          : `<div class="cards-grid-2">
              ${mine
                .map((c) => {
                  const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Math.max(1, Number(c.targetAmount))) * 100));
                  return `
                    <article class="card card-pad">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
                        <span class="mono-id">${escapeHTML(c.id)}</span>
                        ${badgeHTML(c.status)}
                      </div>
                      <h3 style="font-size:1.22rem;margin-bottom:6px;">${escapeHTML(c.title)}</h3>
                      <p style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:10px;">${escapeHTML(c.story)}</p>
                      <div class="small-note" style="margin-bottom:10px;">
                        <strong>Proof File:</strong> ${escapeHTML(c.proofFilename)}<br/>
                        ${c.auditorNote ? `<strong>Auditor Feedback:</strong> ${escapeHTML(c.auditorNote)}` : ''}
                      </div>
                      <div class="campaign-amounts">
                        <span class="campaign-raised">${formatCurrency(c.raisedAmount)}</span>
                        <span class="campaign-target">Goal: ${formatCurrency(c.targetAmount)} (${pct}%)</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${pct}%"></div>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>`
      }
    `;
  }

  function openBeneficiaryRequestModal() {
    const user = getCurrentUser();
    if (!user) {
      showToast('Sign In as Beneficiary', 'Switch to a Beneficiary account to submit a verified aid request.', 'amber');
      navigate('auth');
      return;
    }

    openModal(
      'Submit Financial Aid Request',
      `
      <p class="small-note" style="margin-bottom:14px;">
        Requests enter <strong>pending_audit</strong> status and must be verified by an Auditor before receiving public donations.
      </p>
      <form id="aid-request-form" class="form-stack">
        <div class="field-group">
          <label class="field-label" for="ar-title">Campaign Title</label>
          <input type="text" id="ar-title" class="input" required placeholder="e.g., Winter Utility & Heating Bridge Grant" />
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="ar-category">Aid Category</label>
            <select id="ar-category" class="select" required>
              <option value="Medical Aid">Medical Aid</option>
              <option value="Housing Stability">Housing Stability</option>
              <option value="Youth & Education">Youth &amp; Education</option>
              <option value="Community Relief">Community Relief</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="ar-target">Target Amount (USD)</label>
            <input type="number" id="ar-target" class="input" required min="50" step="10" placeholder="1500" />
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="ar-location">City &amp; State</label>
          <input type="text" id="ar-location" class="input" required value="Chicago, IL" />
        </div>
        <div class="field-group">
          <label class="field-label" for="ar-story">Your Story &amp; Need Breakdown</label>
          <textarea id="ar-story" class="textarea" required placeholder="Explain what happened, how funds will be used, and timeline..."></textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="ar-proof-file">Upload Proof Document (Invoice, Quote, or Medical Note)</label>
          <input type="file" id="ar-proof-file" class="input" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" />
          <input type="text" id="ar-proof-name" class="input" style="margin-top:6px;" required placeholder="Or enter proof filename (e.g., utility_bill_dec2026.pdf)" />
        </div>
        <button type="submit" class="btn btn-primary btn-lg">Submit for Auditor Verification</button>
      </form>
      `
    );

    const fileInput = document.getElementById('ar-proof-file');
    const nameInput = document.getElementById('ar-proof-name');
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files[0]) {
        nameInput.value = fileInput.files[0].name;
      }
    });

    document.getElementById('aid-request-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('ar-title').value.trim();
      const category = document.getElementById('ar-category').value;
      const location = document.getElementById('ar-location').value.trim();
      const story = document.getElementById('ar-story').value.trim();
      const targetAmount = Number(document.getElementById('ar-target').value);
      const proofFilename = nameInput.value.trim();
      const submitBtn = e.target.querySelector('button[type="submit"]');

      if (shouldUseSupabaseCampaigns() && hasSupabaseData()) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Submitting Request...';
        }
        try {
          // Optional storage upload if a file was picked and storage bucket is configured
          const selectedFile = fileInput.files && fileInput.files[0];
          let uploadedPath = null;
          if (selectedFile && window.sb.storage && window.APP_CONFIG && window.APP_CONFIG.STORAGE_BUCKET) {
            try {
              const safePath = `${user.id}/${Date.now()}_${selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
              const { data: upData, error: upErr } = await window.sb.storage
                .from(window.APP_CONFIG.STORAGE_BUCKET)
                .upload(safePath, selectedFile);
              if (!upErr && upData && upData.path) {
                uploadedPath = upData.path;
              }
            } catch {
              // Storage upload optional; proceed with proof_filename
            }
          }

          const payload = {
            title,
            category,
            beneficiary_id: user.isSupabase ? user.id : null,
            beneficiary_name: user.name,
            location,
            story,
            target_amount: targetAmount,
            raised_amount: 0,
            proof_filename: proofFilename,
            ...(uploadedPath ? { proof_url: uploadedPath } : {}),
            status: 'pending_audit'
          };

          const { data: cmpRow, error: cmpErr } = await window.sb
            .from('aid_campaigns')
            .insert(payload)
            .select('*')
            .single();

          if (cmpErr || !cmpRow) {
            showToast(
              'Submission Failed',
              (cmpErr && cmpErr.message) || 'Could not submit aid request.',
              'error'
            );
            return;
          }

          await loadSupabaseCivicData({ skipRender: true });
          if (!liveCampaigns.some((campaign) => String(campaign.id) === String(cmpRow.id))) {
            liveCampaigns.unshift({
              ...normalizeSupabaseCampaign(cmpRow, new Map()),
              beneficiaryId: user.id
            });
          }
          closeModal();
          showToast(
            'Aid Request Submitted',
            `${(cmpRow && cmpRow.id) || 'Request'} queued for Auditor verification (pending_audit).`,
            'amber'
          );
          if (user.role === 'beneficiary') {
            portalTab = 'ben-requests';
            navigate('portal');
          } else {
            renderApp();
          }
          return;
        } catch (err) {
          showToast('Submission Error', err.message || 'Unable to reach Supabase.', 'error');
          return;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit for Auditor Verification';
          }
        }
      }

      const newCampaign = {
        id: `CMP-${state.nextIds.campaign++}`,
        title,
        category,
        beneficiaryId: user.id,
        beneficiaryName: user.name,
        location,
        story,
        targetAmount,
        raisedAmount: 0,
        donorCount: 0,
        proofFilename,
        status: 'pending_audit',
        auditorNote: '',
        createdAt: new Date().toISOString()
      };

      state.campaigns.unshift(newCampaign);
      saveState();
      closeModal();
      showToast('Aid Request Submitted', `${newCampaign.id} is queued for Auditor verification.`, 'amber');
      if (user.role === 'beneficiary') {
        portalTab = 'ben-requests';
        navigate('portal');
      }
    });
  }

  /* ----- AUDITOR: VERIFICATION QUEUE ----- */
  function renderAuditorQueueTab() {
    const campaigns = getCampaignsList();
    const pending = campaigns.filter((c) => c.status === 'pending' || c.status === 'pending_audit');
    const reviewed = campaigns.filter((c) => c.status !== 'pending' && c.status !== 'pending_audit');

    return `
      <div style="margin-bottom:28px;">
        <h2 style="font-size:1.45rem;margin-bottom:12px;">Pending Verification (${pending.length})</h2>
        ${
          pending.length === 0
            ? `<div class="empty-state"><h3>All Aid Requests Audited</h3><p>No pending beneficiary requests remain in the verification queue.</p></div>`
            : `<div class="cards-grid-2">
                ${pending
                  .map(
                    (c) => `
                  <article class="card card-pad">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
                      <div>
                        <span class="mono-id">${escapeHTML(c.id)}</span>
                        <span class="hub-tag" style="margin-left:6px;">${escapeHTML(c.category)}</span>
                      </div>
                      ${badgeHTML(c.status)}
                    </div>
                    <h3 style="font-size:1.24rem;margin-bottom:4px;">${escapeHTML(c.title)}</h3>
                    <p class="small-note" style="margin-bottom:10px;">Beneficiary: <strong>${escapeHTML(c.beneficiaryName)}</strong> &middot; Target: <strong>${formatCurrency(c.targetAmount)}</strong></p>
                    <p style="font-size:0.92rem;color:var(--ink-secondary);margin-bottom:12px;">${escapeHTML(c.story)}</p>
                    <div class="proof-chip" style="margin-bottom:12px;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      Attached Proof: ${escapeHTML(c.proofFilename)}
                    </div>
                    <div class="field-group" style="margin-bottom:14px;">
                      <label class="field-label" for="aud-note-${escapeHTML(c.id)}">Auditor Verification Note</label>
                      <input type="text" id="aud-note-${escapeHTML(c.id)}" class="input" placeholder="e.g., Invoice &amp; residency verified." />
                    </div>
                    <div class="inline-actions">
                      <button type="button" class="btn btn-primary btn-sm" data-action="aud-decide-campaign" data-campaign-id="${escapeHTML(c.id)}" data-decision="approved">Verify &amp; Approve</button>
                      <button type="button" class="btn btn-danger-outline btn-sm" data-action="aud-decide-campaign" data-campaign-id="${escapeHTML(c.id)}" data-decision="rejected">Reject</button>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>

      <div>
        <h2 style="font-size:1.35rem;margin-bottom:12px;">Audit Ledger (${reviewed.length})</h2>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Campaign &amp; Beneficiary</th>
                <th>Proof</th>
                <th>Raised / Target</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${reviewed
                .map(
                  (c) => `
                <tr>
                  <td><span class="mono-id">${escapeHTML(c.id)}</span></td>
                  <td>
                    <strong>${escapeHTML(c.title)}</strong>
                    <div class="small-note">${escapeHTML(c.beneficiaryName)}</div>
                    ${c.auditorNote ? `<div class="small-note" style="color:var(--emerald);">${escapeHTML(c.auditorNote)}</div>` : ''}
                  </td>
                  <td><span class="small-note">${escapeHTML(c.proofFilename)}</span></td>
                  <td>${formatCurrency(c.raisedAmount)} / ${formatCurrency(c.targetAmount)}</td>
                  <td>${badgeHTML(c.status)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ----- WAREHOUSE MANAGER: HUB BOOKINGS & STATUS ----- */
  function renderWarehouseBookingsTab() {
    const bookings = getHubBookingsList();
    const scheduled = bookings.filter((b) => b.status === 'scheduled' || b.status === 'confirmed').length;
    const received = bookings.filter((b) => b.status === 'received').length;

    return `
      <div class="stats-row" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="card stat-box"><div class="stat-box-label">Total Bookings</div><div class="stat-box-val">${bookings.length}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Awaiting Arrival</div><div class="stat-box-val" style="color:var(--amber-dark);">${scheduled}</div></div>
        <div class="card stat-box"><div class="stat-box-label">Marked Received</div><div class="stat-box-val" style="color:var(--emerald);">${received}</div></div>
      </div>

      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Hub &amp; Type</th>
              <th>Contact</th>
              <th>Window &amp; Items</th>
              <th>Status</th>
              <th>Warehouse Action</th>
            </tr>
          </thead>
          <tbody>
            ${bookings
              .map(
                (b) => `
              <tr>
                <td><span class="mono-id">${escapeHTML(b.id)}</span></td>
                <td>
                  <div style="font-weight:600;">${escapeHTML(b.hubName)}</div>
                  <div class="small-note">${b.type === 'pickup' ? 'Curbside Pickup' : 'Hub Drop-Off'}</div>
                </td>
                <td>
                  <div>${escapeHTML(b.contactName)}</div>
                  <div class="small-note">${escapeHTML(b.contactPhone)}</div>
                  ${b.pickupAddress ? `<div class="small-note">${escapeHTML(b.pickupAddress)}</div>` : ''}
                </td>
                <td>
                  <div>${escapeHTML(formatDate(b.date))} &middot; ${escapeHTML(b.timeSlot)}</div>
                  <div class="small-note">${escapeHTML(b.items)}</div>
                </td>
                <td>${badgeHTML(b.status)}</td>
                <td>
                  ${
                    b.status === 'scheduled' || b.status === 'confirmed'
                      ? `<button type="button" class="btn btn-primary btn-sm" data-action="wh-mark-received" data-booking-id="${escapeHTML(b.id)}">Mark Received</button>`
                      : `<span class="small-note">${b.receivedAt ? `Logged ${escapeHTML(formatDateTime(b.receivedAt))}` : 'Completed'}</span>`
                  }
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderWarehouseHubsTab() {
    return `
      <div class="cards-grid-2">
        ${getHubsList()
          .map(
            (hub) => `
          <article class="card card-pad">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
              <div>
                <h3 style="font-size:1.22rem;">${escapeHTML(hub.name)}</h3>
                <p class="small-note">${escapeHTML(hub.address)}</p>
              </div>
              ${badgeHTML(hub.status)}
            </div>
            <p class="small-note" style="margin-bottom:12px;">Hours: ${escapeHTML(hub.hours)}</p>
            <button type="button" class="btn btn-outline btn-sm" data-action="wh-toggle-hub" data-hub-id="${escapeHTML(hub.id)}">
              ${hub.status === 'open' ? 'Temporarily Pause Intake' : 'Reopen Hub Intake'}
            </button>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  function attachPortalListeners() {
    document.querySelectorAll('[data-portal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        portalTab = btn.dataset.portalTab;
        renderApp();
      });
    });
  }

  /* ========================================================================
     8. Global Delegated Click Actions
     ======================================================================== */
  document.addEventListener('click', (e) => {
    // Route links
    const routeEl = e.target.closest('[data-route]');
    if (routeEl) {
      e.preventDefault();
      navigate(routeEl.dataset.route, routeEl.dataset.id || null);
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'logout') {
      (async () => {
        if (hasSupabaseAuth() && supabaseProfileUser) {
          try {
            const { error } = await window.sb.auth.signOut();
            if (error) {
              showToast('Sign Out Error', formatAuthError(error), 'error');
              return;
            }
          } catch (err) {
            showToast('Sign Out Error', formatAuthError(err), 'error');
            return;
          }
        }
        supabaseProfileUser = null;
        state.currentUserId = null;
        saveState();
        portalTab = null;
        authFeedback = null;
        showToast('Signed Out', 'You are now browsing as a guest.');
        navigate('home');
      })();
    } else if (action === 'switch-role-nav') {
      navigate('auth');
    } else if (action === 'close-modal') {
      closeModal();
    } else if (action === 'print-receipt') {
      window.print();
    } else if (action === 'open-donate-modal') {
      openDonateModal(actionEl.dataset.campaignId);
    } else if (action === 'view-receipt') {
      const donation = getDonationsList().find((d) => String(d.id) === String(actionEl.dataset.receiptId));
      if (donation) openReceiptModal(donation);
    } else if (action === 'open-hub-booking') {
      openHubBookingModal(actionEl.dataset.hubId);
    } else if (action === 'view-booking-steps') {
      const booking = getHubBookingsList().find((b) => String(b.id) === String(actionEl.dataset.bookingId));
      if (booking) {
        const hub = getHubsList().find((h) => String(h.id) === String(booking.hubId));
        openBookingInstructionsModal(booking, hub);
      }
    } else if (action === 'cancel-application') {
      const appId = actionEl.dataset.appId;
      const app = getApplicationsList().find((a) => String(a.id) === String(appId));
      if (app && (app.status === 'pending' || app.status === 'accepted')) {
        const wasAccepted = app.status === 'accepted';
        if (shouldUseSupabaseEvents()) {
          if (!ensureSupabaseEventsAvailable()) return;
          (async () => {
            try {
              const { error } = await window.sb
                .from('applications')
                .update({ status: 'cancelled' })
                .eq('id', app.id);
              if (error) {
                showToast('Cancellation Failed', error.message, 'error');
                return;
              }
              app.status = 'cancelled';
              await loadSupabaseEventsData({ skipRender: true });
              showToast(
                'Application Withdrawn',
                wasAccepted
                  ? `${app.id} cancelled and 1 shift slot freed immediately.`
                  : `${app.id} has been cancelled.`
              );
              renderApp();
            } catch (err) {
              showToast('Cancellation Error', err.message || 'Unable to cancel application.', 'error');
            }
          })();
          return;
        }
        app.status = 'cancelled';
        saveState();
        showToast(
          'Application Withdrawn',
          wasAccepted
            ? `${app.id} cancelled and 1 shift slot freed immediately.`
            : `${app.id} has been cancelled.`
        );
        renderApp();
      }
    } else if (action === 'open-create-event') {
      openCreateEventModal();
    } else if (action === 'org-decide-app') {
      const appId = actionEl.dataset.appId;
      const decision = actionEl.dataset.decision;
      const app = getApplicationsList().find((a) => String(a.id) === String(appId));
      if (!app) return;
      const ev = getEventsList().find((x) => String(x.id) === String(app.eventId));
      const sh = ev ? ev.shifts.find((s) => String(s.id) === String(app.shiftId)) : null;

      if (decision === 'accepted' && sh && getShiftRemainingSlots(sh) <= 0) {
        showToast('Shift At Full Capacity', 'Cannot accept more volunteers into this shift.', 'error');
        return;
      }

      if (shouldUseSupabaseEvents()) {
        if (!ensureSupabaseEventsAvailable()) return;
        (async () => {
          try {
            if (decision === 'accepted' && sh) {
              const { data: liveAccepted, error: countErr } = await window.sb
                .from('applications')
                .select('id')
                .eq('shift_id', sh.id)
                .eq('status', 'accepted');
              if (!countErr && Array.isArray(liveAccepted) && liveAccepted.length >= Number(sh.capacity)) {
                showToast('Shift At Full Capacity', 'Cannot accept more volunteers into this shift.', 'error');
                await loadSupabaseEventsData();
                return;
              }
            }
            const { error } = await window.sb
              .from('applications')
              .update({ status: decision })
              .eq('id', app.id);
            if (error) {
              showToast('Update Failed', error.message, 'error');
              return;
            }
            app.status = decision;
            await loadSupabaseEventsData({ skipRender: true });
            showToast('Application Updated', `${app.id} marked as ${decision}.`);
            renderApp();
          } catch (err) {
            showToast('Update Error', err.message || 'Unable to update application.', 'error');
          }
        })();
        return;
      }

      app.status = decision;
      saveState();
      showToast('Application Updated', `${app.id} marked as ${decision}.`);
      renderApp();
    } else if (action === 'admin-decide-event') {
      const evId = actionEl.dataset.eventId;
      const decision = actionEl.dataset.decision;
      const ev = getEventsList().find((x) => String(x.id) === String(evId));
      if (!ev) return;
      const noteInput = document.getElementById(`admin-note-${ev.id}`);
      const adminNote =
        noteInput && noteInput.value.trim()
          ? noteInput.value.trim()
          : decision === 'approved'
          ? 'Approved by Super Admin.'
          : 'Rejected during review.';

      if (shouldUseSupabaseEvents()) {
        if (!ensureSupabaseEventsAvailable()) return;
        (async () => {
          try {
            const { error } = await window.sb
              .from('events')
              .update({ status: decision, admin_note: adminNote })
              .eq('id', ev.id);
            if (error) {
              showToast('Review Failed', error.message, 'error');
              return;
            }
            await loadSupabaseEventsData({ skipRender: true });
            showToast(
              decision === 'approved' ? 'Event Approved' : 'Event Rejected',
              `"${ev.title}" is now ${decision}.`,
              decision === 'approved' ? 'emerald' : 'amber'
            );
            renderApp();
          } catch (err) {
            showToast('Review Error', err.message || 'Unable to update event.', 'error');
          }
        })();
        return;
      }

      ev.status = decision;
      ev.adminNote = adminNote;
      saveState();
      showToast(
        decision === 'approved' ? 'Event Approved' : 'Event Rejected',
        `"${ev.title}" is now ${decision}.`,
        decision === 'approved' ? 'emerald' : 'amber'
      );
      renderApp();
    } else if (action === 'open-beneficiary-request') {
      openBeneficiaryRequestModal();
    } else if (action === 'aud-decide-campaign') {
      const cmpId = actionEl.dataset.campaignId;
      const cmp = getCampaignsList().find((c) => String(c.id) === String(cmpId));
      const decision = actionEl.dataset.decision;
      if (!cmp) return;
      const noteInput = document.getElementById(`aud-note-${cmp.id}`);
      const auditorNote =
        noteInput && noteInput.value.trim()
          ? noteInput.value.trim()
          : decision === 'approved'
          ? 'Proof documentation verified by Auditor.'
          : 'Insufficient verification documentation.';

      if (shouldUseSupabaseCampaigns() && hasSupabaseData()) {
        (async () => {
          try {
            const { error } = await window.sb
              .from('aid_campaigns')
              .update({ status: decision, auditor_note: auditorNote })
              .eq('id', cmp.id);
            if (error) {
              showToast('Audit Update Failed', error.message, 'error');
              return;
            }
            await loadSupabaseCivicData({ skipRender: true });
            showToast(
              decision === 'approved' ? 'Campaign Verified' : 'Campaign Rejected',
              `${cmp.id} marked as ${decision}.`,
              decision === 'approved' ? 'emerald' : 'amber'
            );
            renderApp();
          } catch (err) {
            showToast('Audit Error', err.message || 'Unable to update campaign.', 'error');
          }
        })();
        return;
      }

      cmp.status = decision;
      cmp.auditorNote = auditorNote;
      saveState();
      showToast(
        decision === 'approved' ? 'Campaign Verified' : 'Campaign Rejected',
        `${cmp.id} marked as ${decision}.`,
        decision === 'approved' ? 'emerald' : 'amber'
      );
      renderApp();
    } else if (action === 'wh-mark-received') {
      const bkId = actionEl.dataset.bookingId;
      const booking = getHubBookingsList().find((b) => String(b.id) === String(bkId));
      const user = getCurrentUser();
      if (!booking) return;
      const receivedAt = new Date().toISOString();
      const receivedBy = user ? user.name : 'Warehouse Manager';

      if (shouldUseSupabaseHubs() && hasSupabaseData()) {
        (async () => {
          try {
            const targetId = booking.dbId || booking.id;
            const { error } = await window.sb
              .from('hub_bookings')
              .update({ status: 'received', received_at: receivedAt, received_by: receivedBy })
              .eq('id', targetId);
            if (error) {
              showToast('Update Failed', error.message, 'error');
              return;
            }
            await loadSupabaseCivicData({ skipRender: true });
            showToast('Supplies Logged Received', `Booking ${booking.id} marked as received.`);
            renderApp();
          } catch (err) {
            showToast('Update Error', err.message || 'Unable to update booking.', 'error');
          }
        })();
        return;
      }

      booking.status = 'received';
      booking.receivedAt = receivedAt;
      booking.receivedBy = receivedBy;
      saveState();
      showToast('Supplies Logged Received', `Booking ${booking.id} marked as received.`);
      renderApp();
    } else if (action === 'wh-toggle-hub') {
      const hubId = actionEl.dataset.hubId;
      const hub = getHubsList().find((h) => String(h.id) === String(hubId));
      if (!hub) return;
      const nextStatus = hub.status === 'open' ? 'closed' : 'open';

      if (shouldUseSupabaseHubs() && hasSupabaseData()) {
        (async () => {
          try {
            const { error } = await window.sb
              .from('hubs')
              .update({ status: nextStatus })
              .eq('id', hub.id);
            if (error) {
              showToast('Hub Update Failed', error.message, 'error');
              return;
            }
            await loadSupabaseCivicData({ skipRender: true });
            showToast('Hub Status Updated', `${hub.name} is now ${nextStatus}.`);
            renderApp();
          } catch (err) {
            showToast('Hub Update Error', err.message || 'Unable to update hub.', 'error');
          }
        })();
        return;
      }

      hub.status = nextStatus;
      saveState();
      showToast('Hub Status Updated', `${hub.name} is now ${hub.status}.`);
      renderApp();
    }
  });

  /* ========================================================================
     9. Initialization & Browser Chrome Listeners
     ======================================================================== */
  window.addEventListener('hashchange', renderApp);

  window.addEventListener('scroll', () => {
    const header = document.getElementById('site-header');
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  });

  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const expanded = mobileBtn.getAttribute('aria-expanded') === 'true';
      mobileBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('hidden', expanded);
      mobileDrawer.setAttribute('aria-hidden', String(expanded));
    });
  }

  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  const resetDemoBtn = document.getElementById('reset-demo-btn');
  if (resetDemoBtn) {
    resetDemoBtn.addEventListener('click', () => {
      state = createSeedState();
      saveState();
      portalTab = null;
      showToast('Demo Data Restored', 'All events, shifts, campaigns, and bookings reset to defaults.');
      navigate('home');
    });
  }

  // Initial render
  renderApp();

  // Sync Supabase auth session + public.profiles on startup and auth state changes
  initSupabaseAuth();

  // Startup Supabase connection verification (non-blocking; logs result to console)
  if (typeof window.checkSupabaseConnection === 'function') {
    window.checkSupabaseConnection().then((status) => {
      window.SUPABASE_STATUS = status;
      console.log('[VolunteerConnect] checkSupabaseConnection() result:', status);
    });
  }
})();
