// EventSphere Mock Dataset (Genuine collegiate club: Hackbase)

export const INITIAL_CLUBS = [
  {
    id: "club-hackbase",
    name: "Hackbase",
    shortName: "Hackbase",
    category: "Coding / Technical Club",
    lead: "Aarav Sharma",
    leadEmail: "hackbase@campus.edu",
    leadRole: "Club Head & Core Organizer",
    memberCount: 148,
    established: "2023",
    logo: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=300&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80",
    tagline: "College coding and technical club",
    description: "College coding and technical club dedicated to competitive programming, software development, algorithmic problem solving, open source contributions, and national collegiate hackathons.",
    meetingSchedule: "Wednesdays & Fridays at 5:00 PM, CS Lab 3",
    website: "https://hackbase.eventsphere.edu",
    socials: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      discord: "https://discord.com"
    },
    facultyAdvisor: "Dr. Meenakshi Sundaram (Dept. of CSE)",
    joined: false
  }
];

export const INITIAL_EVENTS = [
  {
    id: "ev-hacksphere",
    title: "HackSphere 2026: 36-Hour National Hackathon",
    category: "Technical",
    clubId: "club-hackbase",
    clubName: "Hackbase",
    date: "2026-09-26",
    endDate: "2026-09-27",
    time: "09:00 AM - 09:00 PM (36h)",
    venue: "Dr. APJ Abdul Kalam Innovation Complex",
    locationType: "Hybrid (In-person & Discord)",
    capacity: 300,
    registeredCount: 228,
    price: 0,
    isFree: true,
    banner: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "36 hours of non-stop code, mentorship from Silicon Valley engineers, and $5,000 in bounties across Web3, AI/ML, and Sustainable Tech.",
    description: "HackSphere 2026 is our flagship hackathon bringing together the sharpest minds across 40+ colleges. Whether you are building smart city IoT devices, fine-tuning LLMs, or developing decentralized apps, you'll receive free high-speed gigabit Wi-Fi, 24/7 catering, swags, and real-time guidance from tech mentors.",
    tags: ["Hackathon", "AI/ML", "Web3", "Cloud", "Free Food"],
    prizes: [
      { rank: "1st Place", reward: "$2,500 Cash + Fast-track Interviews", icon: "🏆" },
      { rank: "2nd Place", reward: "$1,500 Cash + Cloud Credits", icon: "🥈" },
      { rank: "3rd Place", reward: "$1,000 Cash + Mechanical Keyboards", icon: "🥉" }
    ],
    schedule: [
      { time: "Day 1, 09:00 AM", item: "Check-in, Swag Bag Distribution & Breakfast" },
      { time: "Day 1, 10:30 AM", item: "Opening Ceremony & Problem Statements Revealed" },
      { time: "Day 1, 11:30 AM", item: "Hacking Begins!" },
      { time: "Day 1, 08:00 PM", item: "Mentor Checkpoint Round 1" },
      { time: "Day 2, 09:00 AM", item: "Breakfast & Code Freeze Countdown" },
      { time: "Day 2, 02:00 PM", item: "Pitch Showcase to Judges" },
      { time: "Day 2, 05:30 PM", item: "Award Ceremony & Closing Mixer" }
    ],
    rules: [
      "Teams must comprise 2 to 4 eligible students.",
      "All code and assets must be written during the 36-hour hackathon timeframe.",
      "Open source libraries and APIs are permitted with proper attribution.",
      "Strict zero-tolerance policy regarding harassment or plagiarism."
    ],
    coordinators: [
      { name: "Aarav Sharma", phone: "+1 (555) 349-2104", email: "aarav.gdsc@campus.edu" },
      { name: "Priya Nair", phone: "+1 (555) 892-4411", email: "priya.tech@campus.edu" }
    ],
    featured: true,
    status: "Upcoming"
  },
  {
    id: "ev-acoustica",
    title: "Acoustica 2026: Battle of the Campus Bands",
    category: "Cultural",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-10-04",
    endDate: "2026-10-04",
    time: "06:00 PM - 10:30 PM",
    venue: "Grand Open-Air Amphitheater",
    locationType: "In-person",
    capacity: 500,
    registeredCount: 442,
    price: 15,
    isFree: false,
    banner: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "12 collegiate rock, jazz, and indie bands duel under the starlit amphitheater with state-of-the-art concert sound and guest celebrity judges.",
    description: "Experience an electric night of live music, blazing guitar solos, and unforgettable indie vocals. Bands will perform original compositions along with showstopping covers. Food trucks, glow sticks, and merchandise booths will line the venue perimeter.",
    tags: ["Music", "Concert", "Rock & Indie", "Live Performance"],
    prizes: [
      { rank: "Best Band Trophy", reward: "$1,500 Cash + Professional EP Recording Session", icon: "🎸" },
      { rank: "Best Vocalist", reward: "Custom Shure Microphone + $500", icon: "🎤" },
      { rank: "Crowd Favorite", reward: "Merch Bundle + Trophy", icon: "⭐" }
    ],
    schedule: [
      { time: "05:30 PM", item: "Gates Open & Amphitheater Seating" },
      { time: "06:30 PM", item: "Round 1: Indie & Fusion Bands" },
      { time: "08:15 PM", item: "Intermission: Acoustic Solo Showcase" },
      { time: "08:45 PM", item: "Round 2: Hard Rock & Heavy Metal Bands" },
      { time: "10:00 PM", item: "Judges Deliberation & Winner Announcement" }
    ],
    rules: [
      "Student ID card required at the amphitheater security turnstiles.",
      "Outside drinks or prohibited substances are strictly disallowed.",
      "Wristbands must be worn at all times inside the venue."
    ],
    coordinators: [
      { name: "Elena Rostova", phone: "+1 (555) 782-9011", email: "elena.music@campus.edu" }
    ],
    featured: true,
    status: "Upcoming"
  },
  {
    id: "ev-robowars",
    title: "RoboWars: 15kg Combat Robotics Championship",
    category: "Technical",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-09-30",
    endDate: "2026-09-30",
    time: "10:00 AM - 05:00 PM",
    venue: "Indoor Sports Arena - Steel Combat Arena",
    locationType: "In-person",
    capacity: 200,
    registeredCount: 168,
    price: 10,
    isFree: false,
    banner: "https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "High-voltage sparks, spinning vertical blades, and armored flippers in a bulletproof Lexan battle arena.",
    description: "Watch collegiate robotics teams unleash custom-built 15kg remote-controlled battle bots against each other. The dual-layered polycarbonate arena features pit hazards, motorized drum beaters, and instant replay cameras.",
    tags: ["Robotics", "Combat", "Engineering", "Hardware"],
    prizes: [
      { rank: "Champion Destructor", reward: "$1,200 Cash + Trophy", icon: "🤖" },
      { rank: "Runner-Up", reward: "$600 Cash + 3D Printer Kit", icon: "⚙️" },
      { rank: "Best Mechanical Design", reward: "$300 Voucher", icon: "🛠️" }
    ],
    schedule: [
      { time: "10:00 AM", item: "Safety Inspections & Weight Calibration" },
      { time: "11:00 AM", item: "Preliminary Knockout Matches" },
      { time: "01:30 PM", item: "Quarter-Finals & Semi-Finals" },
      { time: "03:45 PM", item: "Grand Finals & Arena Demonstration" }
    ],
    rules: [
      "All bots must pass pneumatic, electrical, and weight checks prior to arena entry.",
      "Failsafe frequency kill-switches are mandatory on all wireless controllers.",
      "Spectators must remain behind safety barricades at all times."
    ],
    coordinators: [
      { name: "Vikram Patel", phone: "+1 (555) 902-1456", email: "vikram.rais@campus.edu" }
    ],
    featured: true,
    status: "Upcoming"
  },
  {
    id: "ev-genai-masterclass",
    title: "Full-Stack GenAI & Agentic AI Masterclass",
    category: "Workshop",
    clubId: "club-hackbase",
    clubName: "Hackbase",
    date: "2026-09-18",
    endDate: "2026-09-18",
    time: "03:00 PM - 06:30 PM",
    venue: "CS Dept Auditorium Hall 3 & Stream",
    locationType: "Hybrid",
    capacity: 180,
    registeredCount: 175,
    price: 0,
    isFree: true,
    banner: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "Hands-on workshop building multi-agent systems, RAG pipelines, and deploying web apps with modern LLM APIs.",
    description: "Learn how modern generative AI architectures work under the hood. We'll build a live autonomous agent that searches docs, synthesizes insights, and triggers actions. Free Cloud credits provided to all attendees.",
    tags: ["AI", "Workshop", "Hands-on", "Python", "Certificate"],
    prizes: [
      { rank: "All Attendees", reward: "Official Certificate of Completion & Cloud Credits", icon: "📜" }
    ],
    schedule: [
      { time: "03:00 PM", item: "LLM Fundamentals & Vector Embeddings" },
      { time: "04:15 PM", item: "Live Coding: Building a RAG Knowledge Assistant" },
      { time: "05:30 PM", item: "Multi-Agent Orchestration & Tool Calling" },
      { time: "06:15 PM", item: "Q&A with Industry AI Engineers" }
    ],
    rules: [
      "Bring your personal laptop with Python 3.10+ installed.",
      "Workshop repo will be shared 15 minutes before the session."
    ],
    coordinators: [
      { name: "Priya Nair", phone: "+1 (555) 892-4411", email: "priya.tech@campus.edu" }
    ],
    featured: false,
    status: "Upcoming"
  },
  {
    id: "ev-esports",
    title: "Campus Esports Arena: Valorant & EA FC 26 Championship",
    category: "Gaming",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-09-22",
    endDate: "2026-09-22",
    time: "01:30 PM - 08:30 PM",
    venue: "SAC eSports Arena & Twitch Live",
    locationType: "In-person & Streamed",
    capacity: 120,
    registeredCount: 116,
    price: 5,
    isFree: false,
    banner: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "5v5 tactical shooter showdown and 1v1 football tournament on 240Hz monitors with live commentary.",
    description: "Compete in the premier campus esports championship! Features professional shoutcasting, spectator stadium seating, LED stage lighting, and energy drinks sponsor bar.",
    tags: ["Esports", "Valorant", "FIFA", "Gaming", "Tournament"],
    prizes: [
      { rank: "Valorant Champions (Team)", reward: "$1,000 Cash + Razer Headsets", icon: "🏆" },
      { rank: "EA FC 26 Champion (Solo)", reward: "$400 Cash + Pro Gaming Controller", icon: "⚽" }
    ],
    schedule: [
      { time: "01:30 PM", item: "Player Check-in & Hardware Setup" },
      { time: "02:00 PM", item: "Group Stage Swiss Rounds" },
      { time: "05:00 PM", item: "EA FC Semi-Finals and Final" },
      { time: "06:30 PM", item: "Valorant Grand Finals (Best of 3)" }
    ],
    rules: [
      "Players may bring personal mice, keyboards, and controllers.",
      "Fair play anti-cheat software will be active on all tournament PCs."
    ],
    coordinators: [
      { name: "Marcus Vance", phone: "+1 (555) 662-8900", email: "marcus.esports@campus.edu" }
    ],
    featured: false,
    status: "Upcoming"
  },
  {
    id: "ev-venture-summit",
    title: "VentureSummit 2026: Campus Startup Pitch & Expo",
    category: "Business",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-10-12",
    endDate: "2026-10-12",
    time: "11:00 AM - 04:30 PM",
    venue: "University Executive Auditorium",
    locationType: "In-person",
    capacity: 250,
    registeredCount: 180,
    price: 0,
    isFree: true,
    banner: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "Student founders pitch their pre-seed startups to active angel investors, venture capitalists, and alumni entrepreneurs.",
    description: "VentureSummit connects early-stage student innovators with industry leaders. Featuring keynote speeches from unicorn founders, a dedicated startup showcase floor, and $10,000 in non-dilutive equity-free grants.",
    tags: ["Startups", "Pitching", "Venture Capital", "Networking", "Grants"],
    prizes: [
      { rank: "Best Venture Pitch", reward: "$5,000 Non-dilutive Grant + 6 Months Incubator Office", icon: "🚀" },
      { rank: "Social Impact Award", reward: "$3,000 Grant + Legal Consultation", icon: "🌱" }
    ],
    schedule: [
      { time: "11:00 AM", item: "Keynote Address: Scaling from Dorm to Series A" },
      { time: "12:00 PM", item: "Top 8 Student Startup Pitches (5 mins pitch + 5 mins Q&A)" },
      { time: "02:00 PM", item: "Startup Exhibition & Investor Networking Lunch" },
      { time: "03:45 PM", item: "Awarding of Grants & Closing Remarks" }
    ],
    rules: [
      "At least one co-founder must be a currently enrolled university student.",
      "Slide deck must be submitted 48 hours in advance in PDF format."
    ],
    coordinators: [
      { name: "Zoya Akhtar", phone: "+1 (555) 431-7722", email: "zoya.ecell@campus.edu" }
    ],
    featured: false,
    status: "Upcoming"
  },
  {
    id: "ev-cpl-football",
    title: "Campus Premier League: 7v7 Football Cup",
    category: "Sports",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-10-02",
    endDate: "2026-10-03",
    time: "08:00 AM - 06:00 PM",
    venue: "Main Campus Turf Stadium",
    locationType: "In-person",
    capacity: 350,
    registeredCount: 310,
    price: 8,
    isFree: false,
    banner: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "16 inter-departmental football squads battling for the prestigious Golden Boot and Campus Championship Cup.",
    description: "The most anticipated sporting clash of the autumn semester. Featuring high-tempo 7-a-side matches, professional referees, live cheer squads, and stadium food stalls.",
    tags: ["Football", "Soccer", "Athletics", "Championship", "Derby"],
    prizes: [
      { rank: "CPL Trophy & Gold Medals", reward: "$800 Cash + Championship Shields", icon: "🥇" },
      { rank: "Silver Medals", reward: "$400 Cash", icon: "🥈" },
      { rank: "Golden Boot (Top Scorer)", reward: "Nike Football Boots + Trophy", icon: "⚽" }
    ],
    schedule: [
      { time: "Day 1, 08:00 AM", item: "Group Stage Matches (Pitch A & B)" },
      { time: "Day 1, 04:00 PM", item: "Round of 16" },
      { time: "Day 2, 09:30 AM", item: "Quarter-Finals & Semi-Finals" },
      { time: "Day 2, 03:30 PM", item: "Third Place Playoff" },
      { time: "Day 2, 04:45 PM", item: "The Grand Final" }
    ],
    rules: [
      "FIFA standard 7-a-side rules with rolling substitutions.",
      "Shin guards and appropriate football cleats are mandatory."
    ],
    coordinators: [
      { name: "Sports Directorate", phone: "+1 (555) 773-1992", email: "sports@campus.edu" }
    ],
    featured: false,
    status: "Upcoming"
  },
  {
    id: "ev-debate",
    title: "The Parliamentary Conclave: National Debate",
    category: "Literary",
    clubId: null,
    clubName: "Campus Activities Directorate",
    date: "2026-10-08",
    endDate: "2026-10-08",
    time: "02:00 PM - 06:00 PM",
    venue: "Senate Hall & Council Chamber",
    locationType: "In-person",
    capacity: 150,
    registeredCount: 92,
    price: 0,
    isFree: true,
    banner: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop&q=80",
    shortDescription: "Asian Parliamentary style debate confronting contemporary geopolitics, ethics of autonomous AI, and climate diplomacy.",
    description: "Engage in fiery, razor-sharp debates adjudicated by seasoned international debaters and legal scholars. Open for solo adjudicators and 3-member speaker contingents.",
    tags: ["Debate", "Public Speaking", "Politics", "Philosophy"],
    prizes: [
      { rank: "Winning Delegation", reward: "$800 Cash + Rotating Silver Gavel", icon: "🏆" },
      { rank: "Best Speaker", reward: "$300 Cash + Fountain Pen Set", icon: "🎙️" }
    ],
    schedule: [
      { time: "02:00 PM", item: "Motion Release & 15-Minute Prep" },
      { time: "02:30 PM", item: "Round 1 & Round 2 Debates" },
      { time: "04:30 PM", item: "Finals Showcase in Central Senate Hall" },
      { time: "05:30 PM", item: "Awards and High Tea" }
    ],
    rules: [
      "Strict Asian Parliamentary debate rules (7 min speeches, POIs accepted).",
      "No internet access permitted during the 15-minute preparation window."
    ],
    coordinators: [
      { name: "Tara Deshmukh", phone: "+1 (555) 234-8899", email: "tara.litsoc@campus.edu" }
    ],
    featured: false,
    status: "Upcoming"
  }
];

export const INITIAL_REGISTRATIONS = [
  {
    id: "reg-1",
    ticketId: "ES-2026-89421",
    eventId: "ev-hacksphere",
    eventTitle: "HackSphere 2026: 36-Hour National Hackathon",
    eventDate: "2026-09-26",
    eventTime: "09:00 AM - 09:00 PM",
    eventVenue: "Dr. APJ Abdul Kalam Innovation Complex",
    studentName: "Alex Morgan",
    studentEmail: "alex@campus.edu",
    studentId: "STU-2024-8812",
    department: "Computer Science & Engineering",
    year: "3rd Year",
    phone: "+1 (555) 203-9182",
    registrationDate: "2026-09-02T14:32:00Z",
    ticketType: "Hacker Pass (VIP)",
    teamName: "Neural Pioneers",
    teamMembers: ["Alex Morgan", "Sarah Chen", "Liam Patel"],
    checkedIn: false,
    checkedInAt: null,
    qrPayload: "eventsphere://ticket/ES-2026-89421/ev-hacksphere/alex@campus.edu"
  },
  {
    id: "reg-2",
    ticketId: "ES-2026-31298",
    eventId: "ev-genai-masterclass",
    eventTitle: "Full-Stack GenAI & Agentic AI Masterclass",
    eventDate: "2026-09-18",
    eventTime: "03:00 PM - 06:30 PM",
    eventVenue: "CS Dept Auditorium Hall 3 & Stream",
    studentName: "Alex Morgan",
    studentEmail: "alex@campus.edu",
    studentId: "STU-2024-8812",
    department: "Computer Science & Engineering",
    year: "3rd Year",
    phone: "+1 (555) 203-9182",
    registrationDate: "2026-09-05T10:15:00Z",
    ticketType: "Standard Attendee Pass",
    teamName: null,
    teamMembers: [],
    checkedIn: true,
    checkedInAt: "2026-09-06T09:00:00Z",
    qrPayload: "eventsphere://ticket/ES-2026-31298/ev-genai-masterclass/alex@campus.edu"
  },
  {
    id: "reg-3",
    ticketId: "ES-2026-77401",
    eventId: "ev-acoustica",
    eventTitle: "Acoustica 2026: Battle of the Campus Bands",
    eventDate: "2026-10-04",
    eventTime: "06:00 PM - 10:30 PM",
    eventVenue: "Grand Open-Air Amphitheater",
    studentName: "Devin Brooks",
    studentEmail: "devin.b@campus.edu",
    studentId: "STU-2023-4512",
    department: "Mechanical Engineering",
    year: "4th Year",
    phone: "+1 (555) 912-3344",
    registrationDate: "2026-09-06T16:20:00Z",
    ticketType: "General Admission",
    teamName: null,
    teamMembers: [],
    checkedIn: false,
    checkedInAt: null,
    qrPayload: "eventsphere://ticket/ES-2026-77401/ev-acoustica/devin.b@campus.edu"
  },
  {
    id: "reg-4",
    ticketId: "ES-2026-55912",
    eventId: "ev-hacksphere",
    eventTitle: "HackSphere 2026: 36-Hour National Hackathon",
    eventDate: "2026-09-26",
    eventTime: "09:00 AM - 09:00 PM",
    eventVenue: "Dr. APJ Abdul Kalam Innovation Complex",
    studentName: "Maya Lin",
    studentEmail: "maya.lin@campus.edu",
    studentId: "STU-2025-1049",
    department: "Data Science & AI",
    year: "2nd Year",
    phone: "+1 (555) 302-8871",
    registrationDate: "2026-09-07T11:45:00Z",
    ticketType: "Hacker Pass",
    teamName: "VectorPulse",
    teamMembers: ["Maya Lin", "Rohan Gupta"],
    checkedIn: false,
    checkedInAt: null,
    qrPayload: "eventsphere://ticket/ES-2026-55912/ev-hacksphere/maya.lin@campus.edu"
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Registration Confirmed!",
    message: "You have successfully registered for HackSphere 2026. Your QR ticket is ready in your profile.",
    type: "success",
    timestamp: "2026-09-07T14:30:00Z",
    read: false,
    link: "/profile"
  },
  {
    id: "notif-2",
    title: "Workshop Reminder",
    message: "Full-Stack GenAI & Agentic AI Masterclass is starting in 9 days. Make sure you set up Python 3.10+.",
    type: "reminder",
    timestamp: "2026-09-08T09:00:00Z",
    read: false,
    link: "/events/ev-genai-masterclass"
  },
  {
    id: "notif-3",
    title: "New Club Event Announced",
    message: "Robotics & AI Society announced RoboWars 2026! Early bird tickets are now open.",
    type: "announcement",
    timestamp: "2026-09-06T18:00:00Z",
    read: true,
    link: "/events/ev-robowars"
  },
  {
    id: "notif-4",
    title: "Welcome to EventSphere!",
    message: "Explore upcoming events, connect with campus societies, and manage your tickets all in one place.",
    type: "info",
    timestamp: "2026-09-01T10:00:00Z",
    read: true,
    link: "/events"
  }
];

export const DEMO_STUDENT = {
  id: "user-student-1",
  name: "Alex Morgan",
  email: "alex@campus.edu",
  role: "student",
  studentId: "STU-2024-8812",
  department: "Computer Science & Engineering",
  year: "3rd Year",
  phone: "+1 (555) 203-9182",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
  bio: "Passionate CS junior exploring distributed systems, hackathons, and campus tech community building.",
  github: "https://github.com/alexmorgan",
  linkedin: "https://linkedin.com/in/alexmorgan",
  interests: ["Artificial Intelligence", "Hackathons", "Robotics", "Web3"]
};

export const DEMO_ADMIN = {
  id: "user-admin-1",
  name: "Dr. Sarah Sterling",
  email: "admin@eventsphere.edu",
  role: "admin",
  department: "Dean of Student Affairs & Campus Activities",
  title: "Head of Campus Activities & Clubs Liaison",
  avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
  bio: "Overseeing 30+ collegiate societies, university festivals, and student leadership development."
};
