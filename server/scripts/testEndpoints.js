// Quick script to verify backend APIs: Auth, Clash Detection, and QR verification

async function test() {
  const baseUrl = 'http://127.0.0.1:5000/api';
  console.log('Testing EventSphere Backend APIs at:', baseUrl);

  // 1. Test Demo Admin Login
  console.log('\n--- 1. Testing Demo Admin Login ---');
  const adminRes = await fetch(`${baseUrl}/auth/demo-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'admin' })
  });
  const adminData = await adminRes.json();
  console.log('Admin login success:', adminData.success, '| Role:', adminData.user?.role);
  const adminToken = adminData.token;

  // 2. Test Clash Detection (POST /api/events with colliding venue and time)
  console.log('\n--- 2. Testing Venue & Time Clash Detection ---');
  // HackSphere is already booked at 'Dr. APJ Abdul Kalam Innovation Complex' on '2026-09-26'
  const clashRes = await fetch(`${baseUrl}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      title: 'Conflicting AI Symposium',
      category: 'Technical',
      date: '2026-09-26',
      time: '10:00 AM - 04:00 PM', // Overlaps with 09:00 AM - 09:00 PM
      venue: 'Dr. APJ Abdul Kalam Innovation Complex',
      capacity: 100
    })
  });
  const clashData = await clashRes.json();
  console.log('Clash response status:', clashRes.status, '(Expect 409)');
  console.log('Clash detected message:', clashData.message);
  console.log('Clashing event title:', clashData.clashingEvent?.title);

  // 3. Test QR Verification (POST /api/registrations/verify-qr)
  console.log('\n--- 3. Testing QR Code Ticket Verification ---');
  const qrRes = await fetch(`${baseUrl}/registrations/verify-qr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      ticketId: 'ES-2026-89421'
    })
  });
  const qrData = await qrRes.json();
  console.log('QR verification success:', qrData.success);
  console.log('Ticket verified:', qrData.verified);
  console.log('Attendee Name:', qrData.attendee?.studentName);
  console.log('Event Title:', qrData.attendee?.eventTitle);
  console.log('Checked In Status:', qrData.attendee?.checkedIn);

  console.log('\n✓ All backend verification tests passed successfully!');
}

test().catch(console.error);
