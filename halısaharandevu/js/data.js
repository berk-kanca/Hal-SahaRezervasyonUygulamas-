let turfsData = [
    {
        id: "t1",
        name: "Yıldızlar Halı Saha",
        location: "Kadıköy, İstanbul",
        price: 1200,
        deposit: 300,
        image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=600&auto=format&fit=crop",
        features: ["Duş", "Otopark", "Kamera"]
    },
    {
        id: "t2",
        name: "Olimpik Arena",
        location: "Beşiktaş, İstanbul",
        price: 1500,
        deposit: 400,
        image: "https://images.unsplash.com/photo-1518605368461-1ee71abed4cb?q=80&w=600&auto=format&fit=crop",
        features: ["Duş", "Kafe", "Tribün", "Kamera"]
    }
];

// App State
const appState = {
    user: null, // { role: "user" | "business", name, phone, turfId (optional) }
    bookings: [], // { id, turfId, turfName, date, time, deposit, remain, customerName, customerPhone }
    
    // Dynamic settings per turf
    turfSettings: {}, // turfId -> { baseOpen: 10, baseClose: 24, exceptions: { 'YYYY-MM-DD': { closed: true, open: 15, close: 18 } } }
    
    // Booked slots tracking
    bookedSlots: {}, // turfId -> { 'YYYY-MM-DD': ['10:00 - 11:00'] }
    
    selectedTurfId: null,
    selectedDateStr: null,
    selectedTimeStr: null
};

// Generate 7 days string array: YYYY-MM-DD
function getNext7Days() {
    let days = [];
    let d = new Date();
    for (let i = 0; i < 7; i++) {
        days.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2,'0') + "-" + String(d.getDate()).padStart(2,'0'));
        d.setDate(d.getDate() + 1);
    }
    return days;
}

const upcomingDates = getNext7Days();

// Initialize defaults for mock turfs
turfsData.forEach(t => {
    appState.turfSettings[t.id] = {
        baseOpen: 14, // 14:00
        baseClose: 24, // 00:00
        exceptions: {}
    };
    appState.bookedSlots[t.id] = {};
});

// Function to generate slots for a day
function getSlotsForDate(turfId, dateStr) {
    const settings = appState.turfSettings[turfId];
    if (!settings) return [];
    
    let open = settings.baseOpen;
    let close = settings.baseClose;
    let isClosed = false;

    if (settings.exceptions && settings.exceptions[dateStr]) {
        const exc = settings.exceptions[dateStr];
        if (exc.closed) isClosed = true;
        else {
            open = exc.open;
            close = exc.close;
        }
    }

    if (isClosed) return [];

    let slots = [];
    for (let i = open; i < close; i++) {
        let startTime = String(i).padStart(2, '0') + ':00';
        let endTime = String(i === 23 ? 0 : i + 1).padStart(2, '0') + ':00';
        let slotStr = `${startTime} - ${endTime}`;
        
        let isBooked = false;
        if(appState.bookedSlots[turfId] && appState.bookedSlots[turfId][dateStr] && appState.bookedSlots[turfId][dateStr].includes(slotStr)) {
            isBooked = true;
        }

        slots.push({
            time: slotStr,
            available: !isBooked
        });
    }
    return slots;
}
