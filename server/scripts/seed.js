import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Club from '../models/Club.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Notification from '../models/Notification.js';
import { connectDB, disconnectDB } from '../config/db.js';

dotenv.config();

export async function runSeed() {
  console.log('Seeding EventSphere database with realistic collegiate dataset...');

  // 1. Clear existing collections
  await Promise.all([
    User.deleteMany({}),
    Club.deleteMany({}),
    Event.deleteMany({}),
    Registration.deleteMany({}),
    Notification.deleteMany({})
  ]);

  // 2. Create Users
  const studentAlex = await User.create({
    name: 'Alex Morgan',
    email: 'alex@campus.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'STU-2024-8812',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    phone: '+1 (555) 203-9182',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    bio: 'Passionate CS junior exploring distributed systems, hackathons, and campus tech community building.'
  });

  const clubHeadAarav = await User.create({
    name: 'Aarav Sharma',
    email: 'clubhead@campus.edu',
    password: 'ClubHead123!',
    role: 'club_head',
    studentId: 'STU-2023-1102',
    department: 'Computer Science & Engineering',
    year: '4th Year',
    phone: '+1 (555) 349-2104',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200',
    bio: 'GDSC Lead & Open Source contributor passionate about developer ecosystems.'
  });

  const adminSarah = await User.create({
    name: 'Dr. Sarah Sterling',
    email: 'admin@eventsphere.edu',
    password: 'Admin123!',
    role: 'admin',
    studentId: 'FAC-2021-0042',
    department: 'Dean of Student Affairs & Campus Activities',
    year: 'Faculty Directorate',
    phone: '+1 (555) 992-0012',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200',
    bio: 'Overseeing 30+ collegiate societies, university festivals, and student leadership development.'
  });

  const studentDevin = await User.create({
    name: 'Devin Brooks',
    email: 'devin.b@campus.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'STU-2023-4512',
    department: 'Mechanical Engineering',
    year: '4th Year',
    phone: '+1 (555) 912-3344',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'
  });

  const studentMaya = await User.create({
    name: 'Maya Lin',
    email: 'maya.lin@campus.edu',
    password: 'Password123!',
    role: 'student',
    studentId: 'STU-2025-1049',
    department: 'Data Science & AI',
    year: '2nd Year',
    phone: '+1 (555) 302-8871',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200'
  });

  // 3. Create Clubs (Genuine collegiate club: Hackbase)
  const clubHackbase = await Club.create({
    name: 'Hackbase',
    shortName: 'Hackbase',
    category: 'Coding / Technical Club',
    status: 'active',
    lead: 'Aarav Sharma',
    leadEmail: 'hackbase@campus.edu',
    leadUserId: clubHeadAarav._id,
    memberCount: 148,
    established: '2023',
    logo: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=300',
    banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200',
    tagline: 'College coding and technical club',
    description: 'College coding and technical club dedicated to competitive programming, software development, algorithmic problem solving, open source contributions, and national collegiate hackathons.',
    meetingSchedule: 'Wednesdays & Fridays at 5:00 PM, CS Lab 3',
    facultyAdvisor: 'Dr. Meenakshi Sundaram (Dept. of CSE)',
    website: 'https://hackbase.eventsphere.edu',
    members: [studentMaya._id, clubHeadAarav._id],
    qrCode: 'eventsphere://club/hackbase'
  });

  // Assign club to club head
  clubHeadAarav.clubHeadOf = [clubHackbase._id];
  await clubHeadAarav.save();

  // Link joined clubs to Alex
  studentAlex.joinedClubs = [clubHackbase._id];
  await studentAlex.save();

  // 4. Create Events
  const eventHacksphere = await Event.create({
    title: 'HackSphere 2026: 36-Hour National Hackathon',
    category: 'Technical',
    clubId: clubHackbase._id,
    clubName: clubHackbase.name,
    date: '2026-09-26',
    endDate: '2026-09-27',
    time: '09:00 AM - 09:00 PM (36h)',
    venue: 'Dr. APJ Abdul Kalam Innovation Complex',
    locationType: 'Hybrid',
    capacity: 300,
    registeredCount: 228,
    price: 0,
    isFree: true,
    banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200',
    shortDescription: '36 hours of non-stop code, mentorship from Silicon Valley engineers, and $5,000 in bounties across Web3, AI/ML, and Sustainable Tech.',
    description: 'HackSphere 2026 is our flagship hackathon bringing together the sharpest minds across 40+ colleges. Build smart IoT systems, fine-tune LLMs, or develop decentralized apps with free gigabit Wi-Fi, 24/7 catering, and industry mentors.',
    tags: ['Hackathon', 'AI/ML', 'Web3', 'Cloud', 'Free Food'],
    prizes: [
      { rank: '1st Place', reward: '$2,500 Cash + Fast-track Interviews', icon: '🏆' },
      { rank: '2nd Place', reward: '$1,500 Cash + Cloud Credits', icon: '🥈' },
      { rank: '3rd Place', reward: '$1,000 Cash + Mechanical Keyboards', icon: '🥉' }
    ],
    schedule: [
      { time: 'Day 1, 09:00 AM', item: 'Check-in, Swag Bag Distribution & Breakfast' },
      { time: 'Day 1, 10:30 AM', item: 'Opening Ceremony & Problem Statements' },
      { time: 'Day 1, 11:30 AM', item: 'Hacking Begins!' },
      { time: 'Day 2, 02:00 PM', item: 'Pitch Showcase to Judges' },
      { time: 'Day 2, 05:30 PM', item: 'Award Ceremony & Closing Mixer' }
    ],
    rules: [
      'Teams must comprise 2 to 4 eligible students.',
      'All code must be written during the 36-hour timeframe.',
      'Open source libraries and APIs are permitted with attribution.'
    ],
    coordinators: [
      { name: 'Aarav Sharma', phone: '+1 (555) 349-2104', email: 'aarav.gdsc@campus.edu' },
      { name: 'Priya Nair', phone: '+1 (555) 892-4411', email: 'priya.tech@campus.edu' }
    ],
    featured: true,
    status: 'Upcoming',
    createdBy: clubHeadAarav._id
  });

  const eventAcoustica = await Event.create({
    title: 'Acoustica 2026: Battle of the Campus Bands',
    category: 'Cultural',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-10-04',
    endDate: '2026-10-04',
    time: '06:00 PM - 10:30 PM',
    venue: 'Grand Open-Air Amphitheater',
    locationType: 'In-person',
    capacity: 500,
    registeredCount: 442,
    price: 15,
    isFree: false,
    banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200',
    shortDescription: '12 collegiate rock, jazz, and indie bands duel under the starlit amphitheater with state-of-the-art concert sound and guest celebrity judges.',
    description: 'Experience an electric night of live music, blazing guitar solos, and unforgettable indie vocals. Food trucks and glow sticks will line the venue perimeter.',
    tags: ['Music', 'Concert', 'Rock & Indie', 'Live Performance'],
    prizes: [
      { rank: 'Best Band Trophy', reward: '$1,500 Cash + Professional EP Recording Session', icon: '🎸' },
      { rank: 'Best Vocalist', reward: 'Custom Shure Microphone + $500', icon: '🎤' }
    ],
    schedule: [
      { time: '05:30 PM', item: 'Gates Open & Amphitheater Seating' },
      { time: '06:30 PM', item: 'Round 1: Indie & Fusion Bands' },
      { time: '08:45 PM', item: 'Round 2: Hard Rock Bands' },
      { time: '10:00 PM', item: 'Judges Deliberation & Winner Announcement' }
    ],
    rules: [
      'Student ID card required at the turnstiles.',
      'Outside drinks or prohibited substances are disallowed.'
    ],
    coordinators: [
      { name: 'Campus Cultural Directorate', phone: '+1 (555) 782-9011', email: 'directorate@campus.edu' }
    ],
    featured: true,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  const eventRobowars = await Event.create({
    title: 'RoboWars: 15kg Combat Robotics Championship',
    category: 'Technical',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-09-30',
    endDate: '2026-09-30',
    time: '10:00 AM - 05:00 PM',
    venue: 'Indoor Sports Arena - Steel Combat Arena',
    locationType: 'In-person',
    capacity: 200,
    registeredCount: 168,
    price: 10,
    isFree: false,
    banner: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200',
    shortDescription: 'High-voltage sparks, spinning vertical blades, and armored flippers in a bulletproof Lexan battle arena.',
    description: 'Watch collegiate robotics teams unleash custom-built 15kg remote-controlled battle bots against each other.',
    tags: ['Robotics', 'Combat', 'Engineering', 'Hardware'],
    prizes: [
      { rank: 'Champion Destructor', reward: '$1,200 Cash + Trophy', icon: '🤖' },
      { rank: 'Runner-Up', reward: '$600 Cash + 3D Printer Kit', icon: '⚙️' }
    ],
    featured: true,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  const eventGenAI = await Event.create({
    title: 'Full-Stack GenAI & Agentic AI Masterclass',
    category: 'Workshop',
    clubId: clubHackbase._id,
    clubName: clubHackbase.name,
    date: '2026-09-18',
    endDate: '2026-09-18',
    time: '03:00 PM - 06:30 PM',
    venue: 'CS Dept Auditorium Hall 3 & Stream',
    locationType: 'Hybrid',
    capacity: 180,
    registeredCount: 175,
    price: 0,
    isFree: true,
    banner: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200',
    shortDescription: 'Hands-on workshop building multi-agent systems, RAG pipelines, and deploying web apps with modern LLM APIs.',
    description: 'Learn how modern generative AI architectures work under the hood. Free Cloud credits provided to all attendees.',
    tags: ['AI', 'Workshop', 'Hands-on', 'Python', 'Certificate'],
    featured: false,
    status: 'Upcoming',
    createdBy: clubHeadAarav._id
  });

  const eventEsports = await Event.create({
    title: 'Campus Esports Arena: Valorant & EA FC 26 Championship',
    category: 'Gaming',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-09-22',
    endDate: '2026-09-22',
    time: '01:30 PM - 08:30 PM',
    venue: 'SAC eSports Arena & Twitch Live',
    locationType: 'In-person',
    capacity: 120,
    registeredCount: 116,
    price: 5,
    isFree: false,
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
    shortDescription: '5v5 tactical shooter showdown and 1v1 football tournament on 240Hz monitors with live commentary.',
    description: 'Compete in the premier campus esports championship! Features professional shoutcasting and spectator stadium seating.',
    tags: ['Esports', 'Valorant', 'FIFA', 'Gaming'],
    featured: false,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  const eventVentureSummit = await Event.create({
    title: 'VentureSummit 2026: Campus Startup Pitch & Expo',
    category: 'Business',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-10-12',
    endDate: '2026-10-12',
    time: '11:00 AM - 04:30 PM',
    venue: 'University Executive Auditorium',
    locationType: 'In-person',
    capacity: 250,
    registeredCount: 180,
    price: 0,
    isFree: true,
    banner: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200',
    shortDescription: 'Student founders pitch their pre-seed startups to active angel investors, venture capitalists, and alumni entrepreneurs.',
    description: 'VentureSummit connects early-stage student innovators with industry leaders. $10,000 in equity-free grants.',
    tags: ['Startups', 'Pitching', 'Venture Capital', 'Grants'],
    featured: false,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  const eventFootball = await Event.create({
    title: 'Campus Premier League: 7v7 Football Cup',
    category: 'Sports',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-10-02',
    endDate: '2026-10-03',
    time: '08:00 AM - 06:00 PM',
    venue: 'Main Campus Turf Stadium',
    locationType: 'In-person',
    capacity: 350,
    registeredCount: 310,
    price: 8,
    isFree: false,
    banner: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200',
    shortDescription: '16 inter-departmental football squads battling for the prestigious Golden Boot and Campus Championship Cup.',
    description: 'The most anticipated sporting clash of the autumn semester. Featuring high-tempo 7-a-side matches and professional referees.',
    tags: ['Football', 'Soccer', 'Athletics', 'Championship'],
    featured: false,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  const eventDebate = await Event.create({
    title: 'The Parliamentary Conclave: National Debate',
    category: 'Literary',
    clubId: null,
    clubName: 'Campus Activities Directorate',
    date: '2026-10-08',
    endDate: '2026-10-08',
    time: '02:00 PM - 06:00 PM',
    venue: 'Senate Hall & Council Chamber',
    locationType: 'In-person',
    capacity: 150,
    registeredCount: 92,
    price: 0,
    isFree: true,
    banner: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200',
    shortDescription: 'Asian Parliamentary style debate confronting contemporary geopolitics, ethics of autonomous AI, and climate diplomacy.',
    description: 'Engage in fiery, razor-sharp debates adjudicated by seasoned international debaters and legal scholars.',
    tags: ['Debate', 'Public Speaking', 'Politics', 'Philosophy'],
    featured: false,
    status: 'Upcoming',
    createdBy: adminSarah._id
  });

  // 5. Create Registrations
  await Registration.create({
    ticketId: 'ES-2026-89421',
    eventId: eventHacksphere._id,
    eventTitle: eventHacksphere.title,
    eventDate: eventHacksphere.date,
    eventTime: eventHacksphere.time,
    eventVenue: eventHacksphere.venue,
    studentId: studentAlex._id,
    studentRollNo: studentAlex.studentId,
    studentName: studentAlex.name,
    studentEmail: studentAlex.email,
    department: studentAlex.department,
    year: studentAlex.year,
    phone: studentAlex.phone,
    ticketType: 'Hacker Pass (VIP)',
    teamName: 'Neural Pioneers',
    teamMembers: ['Alex Morgan', 'Sarah Chen', 'Liam Patel'],
    checkedIn: false,
    qrPayload: `eventsphere://ticket/ES-2026-89421/${eventHacksphere._id}/${studentAlex.email}`
  });

  await Registration.create({
    ticketId: 'ES-2026-31298',
    eventId: eventGenAI._id,
    eventTitle: eventGenAI.title,
    eventDate: eventGenAI.date,
    eventTime: eventGenAI.time,
    eventVenue: eventGenAI.venue,
    studentId: studentAlex._id,
    studentRollNo: studentAlex.studentId,
    studentName: studentAlex.name,
    studentEmail: studentAlex.email,
    department: studentAlex.department,
    year: studentAlex.year,
    phone: studentAlex.phone,
    ticketType: 'Standard Pass',
    checkedIn: true,
    checkedInAt: new Date('2026-09-06T09:00:00Z'),
    qrPayload: `eventsphere://ticket/ES-2026-31298/${eventGenAI._id}/${studentAlex.email}`
  });

  await Registration.create({
    ticketId: 'ES-2026-77401',
    eventId: eventAcoustica._id,
    eventTitle: eventAcoustica.title,
    eventDate: eventAcoustica.date,
    eventTime: eventAcoustica.time,
    eventVenue: eventAcoustica.venue,
    studentId: studentDevin._id,
    studentRollNo: studentDevin.studentId,
    studentName: studentDevin.name,
    studentEmail: studentDevin.email,
    department: studentDevin.department,
    year: studentDevin.year,
    phone: studentDevin.phone,
    ticketType: 'General Admission',
    checkedIn: false,
    qrPayload: `eventsphere://ticket/ES-2026-77401/${eventAcoustica._id}/${studentDevin.email}`
  });

  await Registration.create({
    ticketId: 'ES-2026-55912',
    eventId: eventHacksphere._id,
    eventTitle: eventHacksphere.title,
    eventDate: eventHacksphere.date,
    eventTime: eventHacksphere.time,
    eventVenue: eventHacksphere.venue,
    studentId: studentMaya._id,
    studentRollNo: studentMaya.studentId,
    studentName: studentMaya.name,
    studentEmail: studentMaya.email,
    department: studentMaya.department,
    year: studentMaya.year,
    phone: studentMaya.phone,
    ticketType: 'Hacker Pass',
    teamName: 'VectorPulse',
    teamMembers: ['Maya Lin', 'Rohan Gupta'],
    checkedIn: false,
    qrPayload: `eventsphere://ticket/ES-2026-55912/${eventHacksphere._id}/${studentMaya.email}`
  });

  // 6. Create Notifications
  await Notification.create({
    recipient: studentAlex._id,
    title: 'Registration Confirmed! 🚀',
    message: 'You have successfully registered for HackSphere 2026. Your QR ticket is ready in your profile.',
    type: 'success',
    link: '/profile?tab=tickets',
    read: false
  });

  await Notification.create({
    recipient: studentAlex._id,
    title: 'Workshop Reminder 📅',
    message: 'Full-Stack GenAI & Agentic AI Masterclass is starting soon. Make sure you set up Python 3.10+.',
    type: 'reminder',
    link: `/events/${eventGenAI._id}`,
    read: false
  });

  await Notification.create({
    recipient: null, // Broadcast
    title: 'Welcome to EventSphere! 🎓',
    message: 'Explore upcoming collegiate events, connect with campus societies, and receive verified QR tickets.',
    type: 'info',
    link: '/events',
    read: true,
    readBy: [studentAlex._id]
  });

  console.log('✓ Seeding complete! Database populated with Users, Clubs, Events, Registrations, and Notifications.');
}

// If executed directly from command line: `node scripts/seed.js`
if (process.argv[1]?.endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      await runSeed();
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed script error:', err);
      process.exit(1);
    }
  })();
}
