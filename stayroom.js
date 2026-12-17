/* STAYROOM Satara — Shared State, Navigation & Portal Logic */
(function () {
  const DEFAULT_ROOMS = [
    {
      key: 'single',
      roomNo: '101–104',
      type: 'Single',
      name: 'Single AC Room',
      badge: 'Solo Retreat',
      price: 1699,
      rating: 4.7,
      reviews: 86,
      left: 4,
      breakfast: false,
      housekeeping: 'Ready',
      img: 'images/room-single.jpg',
      gallery: [
        { src: 'images/room-single.jpg', label: 'Bedroom' },
        { src: 'images/luxury-bathroom.jpg', label: 'Bath & Shower' },
        { src: 'images/reception-lobby.jpg', label: 'Lobby Lounge' }
      ],
      size: '190 sq.ft · 1 Single Bed',
      desc: 'Cozy solo retreat near Y.C. College with walnut work desk, split AC, high-speed Wi-Fi, and 32" Smart TV.'
    },
    {
      key: 'double',
      roomNo: '201–204',
      type: 'Double',
      name: 'Double AC Room',
      badge: 'Queen Comfort',
      price: 2499,
      rating: 4.8,
      reviews: 112,
      left: 3,
      breakfast: false,
      housekeeping: 'Ready',
      img: 'images/room-double.jpg',
      gallery: [
        { src: 'images/room-double.jpg', label: 'Queen Suite' },
        { src: 'images/luxury-bathroom.jpg', label: 'Marble Bath' },
        { src: 'images/dining-lounge.jpg', label: 'Dining Lounge' }
      ],
      size: '250 sq.ft · 1 Queen Bed',
      desc: 'Spacious queen-bed accommodation with plush upholstered headboard, warm ambient pendant lamps, AC, Wi-Fi, and 40" Smart TV.'
    },
    {
      key: 'deluxe',
      roomNo: '301–303',
      type: 'Deluxe',
      name: 'Deluxe King Room',
      badge: 'Guest Favorite',
      price: 3499,
      rating: 4.9,
      reviews: 98,
      left: 2,
      breakfast: true,
      housekeeping: 'Inspected',
      img: 'images/room-deluxe.jpg',
      gallery: [
        { src: 'images/room-deluxe.jpg', label: 'King Bed' },
        { src: 'images/room-king-corner.jpg', label: 'Seating & Desk' },
        { src: 'images/luxury-bathroom.jpg', label: 'Marble Bath' },
        { src: 'images/breakfast-spread.jpg', label: 'Breakfast Included' }
      ],
      size: '320 sq.ft · 1 King Bed',
      desc: 'Signature navy-and-gold room with city views, complimentary breakfast, plush king bed, armchair lounge, and 43" Smart TV.'
    },
    {
      key: 'suite',
      roomNo: '401–402',
      type: 'Suite',
      name: 'Executive Suite',
      badge: 'Signature Suite',
      price: 5299,
      rating: 5.0,
      reviews: 46,
      left: 1,
      breakfast: true,
      housekeeping: 'Ready',
      img: 'images/room-suite.jpg',
      gallery: [
        { src: 'images/room-suite.jpg', label: 'Master Bedroom' },
        { src: 'images/suite-lounge.jpg', label: 'Private Lounge' },
        { src: 'images/luxury-bathroom.jpg', label: 'Spa Bathroom' },
        { src: 'images/dining-lounge.jpg', label: 'Fine Dining' }
      ],
      size: '480 sq.ft · King + Lounge',
      desc: 'Separate marble-accented living lounge, panoramic king bedroom, complimentary breakfast, priority check-in, and 55" 4K Smart TV.'
    }
  ];

  const DEFAULT_BOOKINGS = [
    {
      id: 'STR-2026-8492',
      guestName: 'Aarav Deshmukh',
      roomKey: 'deluxe',
      roomName: 'Deluxe King Room',
      checkin: '2026-12-14',
      checkout: '2026-12-16',
      guests: '2',
      total: 7838,
      payment: 'UPI',
      status: 'Confirmed',
      createdAt: '2026-12-10'
    },
    {
      id: 'STR-2026-7104',
      guestName: 'Aarav Deshmukh',
      roomKey: 'single',
      roomName: 'Single AC Room',
      checkin: '2026-11-04',
      checkout: '2026-11-05',
      guests: '1',
      total: 1903,
      payment: 'Card',
      status: 'Completed',
      createdAt: '2026-11-01'
    }
  ];

  function safeGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function getRoomOverrides() {
    try {
      return JSON.parse(safeGet('stayroom_room_overrides', '{}')) || {};
    } catch (e) {
      return {};
    }
  }

  function saveRoomOverride(roomKey, patch) {
    const all = getRoomOverrides();
    all[roomKey] = Object.assign({}, all[roomKey] || {}, patch);
    safeSet('stayroom_room_overrides', JSON.stringify(all));
  }

  function getRooms() {
    const overrides = getRoomOverrides();
    return DEFAULT_ROOMS.map(r => Object.assign({}, r, overrides[r.key] || {}));
  }

  function getBookings() {
    const raw = safeGet('stayroom_bookings_v2', null);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    // Migrate any legacy stayroom_bookings items if present
    let legacy = [];
    try {
      const oldRaw = safeGet('stayroom_bookings', '[]');
      const parsedOld = JSON.parse(oldRaw);
      if (Array.isArray(parsedOld)) {
        legacy = parsedOld.map(b => ({
          id: b.id,
          guestName: b.guestName || safeGet('stayroom_user', 'Aarav Deshmukh'),
          roomKey: b.roomKey || 'deluxe',
          roomName: b.roomName || 'Deluxe King Room',
          checkin: b.checkin || '2026-12-14',
          checkout: b.checkout || '2026-12-16',
          guests: b.guests || '2',
          total: Number(b.total) || 3919,
          payment: b.payment || 'UPI',
          status: b.status || 'Confirmed',
          createdAt: b.createdAt || '2026-12-12'
        }));
      }
    } catch (e) {}
    const initial = legacy.concat(DEFAULT_BOOKINGS);
    safeSet('stayroom_bookings_v2', JSON.stringify(initial));
    return initial;
  }

  function saveBookings(list) {
    safeSet('stayroom_bookings_v2', JSON.stringify(list));
  }

  function addBooking(booking) {
    const list = getBookings();
    list.unshift(booking);
    saveBookings(list);
    // Decrement room availability gently (min 0)
    const rooms = getRooms();
    const target = rooms.find(r => r.key === booking.roomKey);
    if (target && target.left > 0) {
      saveRoomOverride(target.key, { left: Math.max(0, target.left - 1) });
    }
    return list;
  }

  function updateBookingStatus(bookingId, newStatus) {
    const list = getBookings().map(b => (b.id === bookingId ? Object.assign({}, b, { status: newStatus }) : b));
    saveBookings(list);
    return list;
  }

  const API_BASE =
    window.location.protocol.startsWith('http') && window.location.port === '5000'
      ? '/api'
      : 'http://localhost:5000/api';

  function getSession() {
    return {
      user: safeGet('stayroom_user', ''),
      role: safeGet('stayroom_role', ''),
      email: safeGet('stayroom_email', ''),
      staffId: safeGet('stayroom_staff_id', ''),
      token: safeGet('stayroom_token', '')
    };
  }

  function setSession(user, role, extra) {
    safeSet('stayroom_user', user);
    safeSet('stayroom_role', role);
    if (extra && extra.email) safeSet('stayroom_email', extra.email);
    if (extra && extra.staffId) safeSet('stayroom_staff_id', extra.staffId);
    if (extra && extra.token) safeSet('stayroom_token', extra.token);
  }

  function clearSession() {
    safeRemove('stayroom_user');
    safeRemove('stayroom_role');
    safeRemove('stayroom_email');
    safeRemove('stayroom_staff_id');
    safeRemove('stayroom_token');
  }

  async function apiRequest(endpoint, options) {
    const url = API_BASE + endpoint;
    const headers = Object.assign({ 'Content-Type': 'application/json' }, (options && options.headers) || {});
    const token = safeGet('stayroom_token', '');
    if (token && !headers.Authorization) {
      headers.Authorization = 'Bearer ' + token;
    }

    let response;
    try {
      response = await fetch(url, Object.assign({}, options, { headers }));
    } catch (networkErr) {
      throw new Error('Cannot connect to Node.js backend at ' + API_BASE + '. Please start the backend server (npm start in backend/).');
    }

    let data = {};
    try {
      data = await response.json();
    } catch (parseErr) {}

    if (!response.ok || data.success === false) {
      throw new Error(data.message || 'Request failed with status ' + response.status);
    }
    return data;
  }

  function registerAccount(payload) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  function loginAccount(payload) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  function portalHrefForRole(role) {
    if (role === 'admin') return 'adminlogin.html';
    if (role === 'staff') return 'stafflogin.html';
    return 'userlogin.html';
  }

  function hydrateNavigation() {
    const session = getSession();
    const navLabel = document.getElementById('navUserLabel');
    const accLink = document.getElementById('navAccountLink');
    const sessionBar = document.getElementById('sessionBar');
    const sessionName = document.getElementById('sessionName');
    const sessionRoleBadge = document.getElementById('sessionRoleBadge');

    if (session.user) {
      const firstName = session.user.split(' ')[0];
      const roleLabel = session.role === 'admin' ? 'Admin' : session.role === 'staff' ? 'Staff' : 'Guest';
      if (navLabel) {
        navLabel.textContent = session.role === 'admin'
          ? firstName + ' (Admin)'
          : session.role === 'staff'
            ? firstName + ' (Staff)'
            : firstName;
      }
      if (accLink) {
        accLink.href = portalHrefForRole(session.role);
      }
      if (sessionBar && sessionName && sessionRoleBadge) {
        sessionName.textContent = session.user;
        sessionRoleBadge.textContent = roleLabel + ' Portal';
        sessionBar.classList.remove('hidden');
      }
    } else {
      if (navLabel) navLabel.textContent = 'Sign In';
      if (accLink) accLink.href = 'userlogin.html';
      if (sessionBar) sessionBar.classList.add('hidden');
    }

    // Sync footer logo if present
    const headerLogo = document.querySelector('header img');
    const footerLogo = document.getElementById('footerLogoImg');
    if (headerLogo && footerLogo && !footerLogo.getAttribute('src')) {
      footerLogo.src = headerLogo.src;
    }

    // Update notification badge count if present
    const notifBadge = document.querySelector('[data-component-id="badge-numeric"]');
    if (notifBadge) {
      const activeCount = getBookings().filter(b => b.status === 'Confirmed' || b.status === 'Checked-In').length;
      notifBadge.textContent = String(Math.max(1, activeCount + 1));
    }
  }

  function renderSharedBookingsModal() {
    const list = document.getElementById('bookingsList');
    if (!list) return;
    const rooms = getRooms();
    const bookings = getBookings();
    const session = getSession();
    const profileSub = document.getElementById('bookingsProfileSubtitle');
    if (profileSub) {
      profileSub.textContent = session.user
        ? `${session.user} · ${session.email || 'Near Y.C. College, Satara'}`
        : 'Aarav Deshmukh · +91 98230 45120';
    }

    if (bookings.length === 0) {
      list.innerHTML = `<div class="p-6 text-center border border-light-outline-variant rounded-md bg-light-surface-container-low"><p class="font-title text-title-md text-light-on-surface">No bookings yet</p><p class="font-body text-body-md text-light-on-surface-variant mt-1">Explore rooms in Satara to create your first reservation.</p><a href="roomsearch.html" class="inline-block mt-3 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg">Search Rooms</a></div>`;
      return;
    }

    list.innerHTML = bookings.map(b => {
      const room = rooms.find(r => r.key === b.roomKey) || rooms[2];
      const badgeCls = b.status === 'Confirmed' || b.status === 'Checked-In'
        ? 'bg-success-container text-on-success-container'
        : b.status === 'Cancelled'
          ? 'bg-light-error-container text-light-on-error-container'
          : 'bg-light-surface-container text-light-on-surface-variant';
      const canCancel = b.status === 'Confirmed';
      return `
        <div class="p-4 rounded-md border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-light-surface-container-lowest">
          <div class="flex items-center gap-3.5">
            <img src="${room.img}" alt="${b.roomName}" class="w-20 h-16 rounded object-cover border border-light-outline-variant shrink-0">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono text-mono-sm text-light-primary">${b.id}</span>
                <span class="px-2.5 py-0.5 rounded-full ${badgeCls} font-label text-label-sm">${b.status}</span>
              </div>
              <p class="font-title text-title-md text-light-on-surface mt-1">${b.roomName} · ${b.checkin} – ${b.checkout}</p>
              <p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Guest: ${b.guestName || 'Guest'} · Total: ₹${Number(b.total).toLocaleString('en-IN')} (${b.payment})</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            ${canCancel
              ? `<button type="button" onclick="STAYROOM.cancelBooking('${b.id}')" class="px-3.5 py-2 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-90">Cancel Booking</button>`
              : b.status === 'Cancelled'
                ? `<span class="px-3 py-1.5 rounded bg-light-surface-container text-light-outline font-label text-label-sm">Refund Initiated</span>`
                : `<a href="roomsearch.html?room=${b.roomKey}" onclick="STAYROOM.selectRoom('${b.roomKey}')" class="px-3.5 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-container-low">Book Again</a>`
            }
          </div>
        </div>
      `;
    }).join('');
  }

  window.STAYROOM = {
    API_BASE,
    registerAccount,
    loginAccount,
    apiRequest,
    DEFAULT_ROOMS,
    getRooms,
    saveRoomOverride,
    getBookings,
    addBooking,
    updateBookingStatus,
    getSession,
    setSession,
    clearSession,
    portalHrefForRole,
    hydrateNavigation,
    renderSharedBookingsModal,
    safeGet,
    safeSet,
    selectRoom: function (roomKey) {
      const typeMap = { single: 'Single', double: 'Double', deluxe: 'Deluxe', suite: 'Suite', All: 'All' };
      safeSet('stayroom_selected_room', roomKey);
      safeSet('stayroom_filter_type', typeMap[roomKey] || 'All');
    },
    cancelBooking: function (bookingId) {
      updateBookingStatus(bookingId, 'Cancelled');
      renderSharedBookingsModal();
      hydrateNavigation();
      if (typeof window.onStayroomStateChange === 'function') {
        window.onStayroomStateChange();
      }
    },
    signOut: function () {
      clearSession();
      window.location.reload();
    }
  };

  window.toggleMobileNav = function () {
    const nav = document.getElementById('mobileNav');
    if (nav) {
      nav.classList.toggle('hidden');
      nav.classList.toggle('flex');
    }
  };

  window.signOutSession = function () {
    window.STAYROOM.signOut();
  };

  window.openBookingsModal = function () {
    const modal = document.getElementById('bookingsModal');
    if (modal) {
      renderSharedBookingsModal();
      modal.classList.remove('hidden');
    } else {
      window.location.href = 'homepage%20.html#bookings';
    }
  };

  window.closeBookingsModal = function () {
    const modal = document.getElementById('bookingsModal');
    if (modal) modal.classList.add('hidden');
  };

  document.addEventListener('DOMContentLoaded', function () {
    hydrateNavigation();
    if (document.getElementById('bookingsList')) {
      renderSharedBookingsModal();
    }
    if (window.location.hash === '#bookings' && document.getElementById('bookingsModal')) {
      window.openBookingsModal();
    }
  });
})();
