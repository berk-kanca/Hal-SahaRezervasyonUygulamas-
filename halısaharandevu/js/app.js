const appContainer = document.getElementById('app');

function navigateTo(templateId) {
    if (!appState.user && templateId !== 'template-auth') {
        templateId = 'template-auth';
    }

    // Role constraints
    if (appState.user && appState.user.role === 'business') {
        if (templateId === 'template-home' || templateId === 'template-bookings' || templateId === 'template-profile') {
            templateId = 'template-business-home';
        }
    } else if (appState.user && appState.user.role === 'user') {
        if (templateId.includes('business')) {
            templateId = 'template-home';
        }
    }

    const template = document.getElementById(templateId);
    if (!template) return;
    
    appContainer.innerHTML = '';
    const content = template.content.cloneNode(true);
    appContainer.appendChild(content);

    if (templateId === 'template-auth') initAuth();
    if (templateId === 'template-home') initHome();
    if (templateId === 'template-detail') initDetail();
    if (templateId === 'template-payment') initPayment();
    if (templateId === 'template-success') initSuccess();
    if (templateId === 'template-bookings') initBookings();
    if (templateId === 'template-profile') initProfile();
    
    if (templateId === 'template-business-home') initBusinessHome();
    if (templateId === 'template-business-calendar') initBusinessCalendar();
}

function formatCurrency(val) {
    return '₺' + parseInt(val).toLocaleString('tr-TR');
}

function setupBottomNav() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            if (target === 'home') navigateTo('template-home');
            if (target === 'bookings') navigateTo('template-bookings');
            if (target === 'profile') navigateTo('template-profile');
        });
    });
}

function showModal(title, desc, confirmCallback) {
    const modal = document.getElementById('modalContainer');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalDesc').textContent = desc;
    
    document.getElementById('modalCancelBtn').onclick = () => modal.classList.remove('active');
    document.getElementById('modalConfirmBtn').onclick = () => {
        modal.classList.remove('active');
        if(confirmCallback) confirmCallback();
    };
    
    modal.classList.add('active');
}

function formatDateDisplay(dateStr) {
    const dateOpts = { day: 'numeric', month: 'short' };
    const dayOpts = { weekday: 'short' };
    const d = new Date(dateStr);
    return {
        shortDay: d.toLocaleDateString('tr-TR', dayOpts), 
        numMonth: d.toLocaleDateString('tr-TR', dateOpts)
    };
}

// ======================= AUTH =======================
function initAuth() {
    const tabUser = document.getElementById('tabUser');
    const tabBiz = document.getElementById('tabBiz');
    const formUser = document.getElementById('formUser');
    const formBiz = document.getElementById('formBiz');

    tabUser.onclick = () => { tabUser.classList.add('active'); tabBiz.classList.remove('active'); formUser.classList.remove('hidden'); formBiz.classList.add('hidden'); }
    tabBiz.onclick = () => { tabBiz.classList.add('active'); tabUser.classList.remove('active'); formBiz.classList.remove('hidden'); formUser.classList.add('hidden'); }

    // User Submit
    document.getElementById('btnAuthSubmit').onclick = () => {
        const nameInp = document.getElementById('authName').value.trim();
        const phoneInp = document.getElementById('authPhone').value.trim();
        if(nameInp.length < 3 || phoneInp.length < 10) return alert("Lütfen isim ve telefonunuzu eksiksiz girin.");
        
        appState.user = { role: 'user', name: nameInp, phone: phoneInp };
        navigateTo('template-home');
    };

    // Business Submit
    document.getElementById('btnBizSubmit').onclick = () => {
        const authName = document.getElementById('bizAuthName').value.trim();
        const turfName = document.getElementById('bizTurfName').value.trim();
        const loc = document.getElementById('bizLocation').value.trim();
        const price = parseInt(document.getElementById('bizPrice').value) || 0;
        const deposit = parseInt(document.getElementById('bizDeposit').value) || 0;
        let img = document.getElementById('bizImage').value.trim();
        if(!img) img = "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=600&auto=format&fit=crop";

        if(authName.length < 3 || turfName.length < 3 || loc.length < 3) return alert("Lütfen temel işletme bilgilerini eksiksiz girin.");

        const feats = [];
        if(document.getElementById('chkShower').checked) feats.push("Duş");
        if(document.getElementById('chkPark').checked) feats.push("Otopark");
        if(document.getElementById('chkCafe').checked) feats.push("Kafe");
        if(document.getElementById('chkCam').checked) feats.push("Kamera");

        const newId = "b_" + Math.random().toString(36).substr(2, 6);
        
        turfsData.push({
            id: newId, name: turfName, location: loc, price: price, deposit: deposit, image: img, features: feats
        });

        // Initialize Settings
        appState.turfSettings[newId] = {
            baseOpen: 10,  // Standard 10:00
            baseClose: 24, // Standard 00:00
            exceptions: {} // Custom date settings
        };
        appState.bookedSlots[newId] = {};

        appState.user = { role: 'business', name: authName, turfId: newId };
        navigateTo('template-business-home');
    };
}

// ======================= USER VIEWS =======================
function initHome() {
    if(appState.user) {
        document.getElementById('homeGreetingMsg').textContent = "Hoş geldin, " + appState.user.name.split(' ')[0] + "!";
        document.getElementById('homeAvatar').textContent = appState.user.name.substring(0, 2).toUpperCase();
    }
    const turfListEl = document.getElementById('turfList');
    const searchInput = document.getElementById('searchInput');

    function renderList(query = '') {
        turfListEl.innerHTML = '';
        const filtered = turfsData.filter(t => t.name.toLowerCase().includes(query.toLowerCase()) || t.location.toLowerCase().includes(query.toLowerCase()));
        filtered.forEach(turf => {
            const card = document.createElement('div');
            card.className = 'turf-card glass-card';
            card.onclick = () => {
                appState.selectedTurfId = turf.id;
                appState.selectedDateStr = upcomingDates[0];
                appState.selectedTimeStr = null;
                navigateTo('template-detail');
            };
            card.innerHTML = `
                <img src="${turf.image}" class="turf-img" alt="${turf.name}">
                <div class="turf-info-box">
                    <div class="ti-left"><h3>${turf.name}</h3><p><i class='bx bx-map'></i> ${turf.location}</p></div>
                    <div class="ti-right"><div class="price">${formatCurrency(turf.price)}</div></div>
                </div>`;
            turfListEl.appendChild(card);
        });
    }
    renderList();
    searchInput.addEventListener('input', (e) => renderList(e.target.value));
    setupBottomNav();
}

function initDetail() {
    const turf = turfsData.find(t => t.id === appState.selectedTurfId);
    if (!turf) return navigateTo('template-home');

    document.getElementById('dtBack').onclick = () => navigateTo('template-home');
    document.getElementById('dtImage').style.backgroundImage = `url(${turf.image})`;
    document.getElementById('dtName').textContent = turf.name;
    document.getElementById('dtLoc').textContent = turf.location;
    document.getElementById('dtPrice').textContent = formatCurrency(turf.price);
    document.getElementById('dtDeposit').textContent = formatCurrency(turf.deposit);

    const badgesEl = document.getElementById('dtBadges');
    badgesEl.innerHTML = '';
    const iconMap = { 'Duş': 'bx-shower', 'Otopark': 'bxs-parking', 'Kafe': 'bx-coffee', 'Kamera': 'bx-video' };
    (turf.features||[]).forEach(f => {
        let icn = iconMap[f] || 'bx-check';
        badgesEl.innerHTML += `<span class="badge"><i class='bx ${icn}'></i> ${f}</span>`;
    });

    const btnContinue = document.getElementById('btnContinue');
    const selDateText = document.getElementById('dtSelectionDate');
    const selText = document.getElementById('dtSelectionText');
    const slotsGrid = document.getElementById('dtSlots');
    const dateScroll = document.getElementById('dtDateScroll');
    const noSlotsMsg = document.getElementById('noSlotsMsg');
    const slotStatusH3 = document.getElementById('slotStatusH3');

    upcomingDates.forEach(dateStr => {
        const wrap = document.createElement('div');
        const formatted = formatDateDisplay(dateStr);
        wrap.className = 'date-chip' + (dateStr === appState.selectedDateStr ? ' active' : '');
        wrap.innerHTML = `<span class="day">${formatted.shortDay}</span><span class="dn">${formatted.numMonth.split(' ')[0]}</span>`;
        wrap.onclick = () => {
            document.querySelectorAll('.date-chip.active').forEach(el => el.classList.remove('active'));
            wrap.classList.add('active');
            appState.selectedDateStr = dateStr;
            appState.selectedTimeStr = null;
            btnContinue.classList.add('disabled');
            selText.textContent = "Saat Seçin";
            renderSlots();
        };
        dateScroll.appendChild(wrap);
    });

    function renderSlots() {
        slotsGrid.innerHTML = '';
        selDateText.textContent = formatDateDisplay(appState.selectedDateStr).shortDay + " " + formatDateDisplay(appState.selectedDateStr).numMonth;
        
        let slots = getSlotsForDate(turf.id, appState.selectedDateStr);
        if(slots.length === 0) {
            slotsGrid.classList.add('hidden');
            slotStatusH3.classList.add('hidden');
            noSlotsMsg.classList.remove('hidden');
        } else {
            slotsGrid.classList.remove('hidden');
            slotStatusH3.classList.remove('hidden');
            noSlotsMsg.classList.add('hidden');

            slots.forEach((slot) => {
                const d = document.createElement('div');
                d.className = 'slot ' + (slot.available ? 'available' : 'booked');
                d.textContent = slot.time;
                if (slot.available) {
                    d.onclick = () => {
                        document.querySelectorAll('.slot.selected').forEach(el => el.classList.remove('selected'));
                        d.classList.add('selected');
                        appState.selectedTimeStr = slot.time;
                        selText.textContent = slot.time;
                        btnContinue.classList.remove('disabled');
                    };
                }
                slotsGrid.appendChild(d);
            });
        }
    }

    renderSlots();

    btnContinue.onclick = () => {
        if (!btnContinue.classList.contains('disabled')) navigateTo('template-payment');
    };
}

function initPayment() {
    const turf = turfsData.find(t => t.id === appState.selectedTurfId);
    document.getElementById('payBack').onclick = () => navigateTo('template-detail');
    document.getElementById('pyName').textContent = turf.name;
    document.getElementById('pyDate').textContent = formatDateDisplay(appState.selectedDateStr).numMonth;
    document.getElementById('pyTime').textContent = appState.selectedTimeStr;
    document.getElementById('pyDeposit').textContent = formatCurrency(turf.deposit);
    document.getElementById('pyPayBtnTxt').textContent = `${formatCurrency(turf.deposit)} Öde`;

    if(appState.user && appState.user.name) document.getElementById('ccName').value = appState.user.name;

    const pyBtn = document.getElementById('btnPay');
    pyBtn.onclick = () => {
        if(document.getElementById('ccNum').value.length < 10) return alert("Geçerli kart no girin.");
        pyBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> İşleniyor...";
        pyBtn.classList.add('disabled');
        
        setTimeout(() => {
            // Register booking globally
            if(!appState.bookedSlots[turf.id][appState.selectedDateStr]) appState.bookedSlots[turf.id][appState.selectedDateStr] = [];
            appState.bookedSlots[turf.id][appState.selectedDateStr].push(appState.selectedTimeStr);

            appState.bookings.push({
                id: Math.random().toString(36).substr(2, 9),
                turfId: turf.id,
                turfName: turf.name,
                date: appState.selectedDateStr,
                time: appState.selectedTimeStr,
                deposit: turf.deposit,
                remain: turf.price - turf.deposit,
                customerName: appState.user.name,
                customerPhone: appState.user.phone
            });
            navigateTo('template-success');
        }, 1500);
    };
}

function initSuccess() {
    const turf = turfsData.find(t => t.id === appState.selectedTurfId);
    document.getElementById('sucName').textContent = turf.name;
    document.getElementById('sucDate').textContent = formatDateDisplay(appState.selectedDateStr).numMonth;
    document.getElementById('sucTime').textContent = appState.selectedTimeStr;
    document.getElementById('sucDep').textContent = formatCurrency(turf.deposit);
    document.getElementById('sucRem').textContent = formatCurrency(turf.price - turf.deposit);
    document.getElementById('btnGoHome').onclick = () => navigateTo('template-bookings');
}

function initBookings() {
    const list = document.getElementById('myBookingsList');
    setupBottomNav();
    let myBookings = appState.bookings.filter(b => b.customerName === appState.user.name);

    function renderBookings() {
        list.innerHTML = '';
        if (myBookings.length === 0) {
            list.innerHTML = `<div style="text-align:center; padding: 40px 20px; color: var(--text-muted);"><i class='bx bx-calendar-x' style="font-size: 40px; margin-bottom: 10px;"></i><p>Henüz bir randevun bulunmuyor.</p></div>`;
            return;
        }
        myBookings.forEach(b => {
            const div = document.createElement('div');
            div.className = 'glass-card booking-card';
            div.innerHTML = `
                <div class="bc-header"><span class="bc-title">${b.turfName}</span><span class="bc-status">Onaylandı</span></div>
                <div class="bc-body"><span><i class='bx bx-calendar'></i> ${formatDateDisplay(b.date).numMonth}</span><span><i class='bx bx-time'></i> ${b.time}</span></div>
                <div style="margin-top: 15px; font-size: 13px; color: #888; display:flex; justify-content:space-between; align-items:center;">
                    <div>Kapora: <span style="color:#00E676">${formatCurrency(b.deposit)}</span> | Sahada: ${formatCurrency(b.remain)}</div>
                    <button class="icon-btn cancel-btn" style="width:30px; height:30px; font-size:16px; background:rgba(255,0,0,0.2); color:#ff4444; border-color:rgba(255,0,0,0.3);"><i class='bx bx-trash'></i></button>
                </div>
            `;
            div.querySelector('.cancel-btn').onclick = () => {
                showModal("Randevu İptali", "Bu randevuyu iptal etmek istediğinize emin misiniz? Şartlar gereği ödenmiş olan kapora iade edilmeyecektir.", () => {
                    appState.bookings = appState.bookings.filter(bk => bk.id !== b.id);
                    // Free slot
                    if(appState.bookedSlots[b.turfId] && appState.bookedSlots[b.turfId][b.date]) {
                        appState.bookedSlots[b.turfId][b.date] = appState.bookedSlots[b.turfId][b.date].filter(t => t !== b.time);
                    }
                    myBookings = myBookings.filter(bk => bk.id !== b.id);
                    renderBookings();
                });
            };
            list.appendChild(div);
        });
    }
    renderBookings();
}

function initProfile() {
    setupBottomNav();
    document.getElementById('prfName').textContent = appState.user.name;
    document.getElementById('prfPhone').textContent = appState.user.phone;
    document.getElementById('prfAvatar').textContent = appState.user.name.substring(0, 2).toUpperCase();
    document.getElementById('prfTotalBookings').textContent = appState.bookings.filter(b=>b.customerName===appState.user.name).length;
    document.getElementById('btnLogout').onclick = () => {
        showModal("Çıkış Yap", "Hesabınızdan çıkış yapmak istediğinize emin misiniz?", () => {
            appState.user = null; navigateTo('template-auth');
        });
    };
}

// ======================= BUSINESS VIEWS =======================
function initBusinessHome() {
    const turfId = appState.user.turfId;
    const turf = turfsData.find(t => t.id === turfId);
    
    document.getElementById('bizDashName').textContent = turf.name;
    document.getElementById('btnBizLogout').onclick = () => {
        showModal("Çıkış Yap", "İşletme portalından çıkış yapıyorsunuz onaylıyor musunuz?", () => {
            appState.user = null; navigateTo('template-auth');
        });
    }
    document.getElementById('btnBizCalendar').onclick = () => { navigateTo('template-business-calendar'); }

    const turfBookings = appState.bookings.filter(b => b.turfId === turfId);
    document.getElementById('bizTotalRes').textContent = turfBookings.length;

    const resList = document.getElementById('bizResList');
    resList.innerHTML = '';
    if(turfBookings.length === 0) {
        resList.innerHTML = `<div style="padding:20px; text-align:center; color:var(--text-muted);">Henüz randevunuz yok.</div>`;
    } else {
        turfBookings.forEach(b => {
             resList.innerHTML += `
             <div class="biz-booking-item">
                <div>
                    <h4 style="font-size:15px; margin-bottom:4px;">${b.customerName}</h4>
                    <p style="font-size:12px; color:var(--text-muted);"><i class='bx bx-calendar'></i> ${formatDateDisplay(b.date).numMonth} | ${b.time}</p>
                </div>
                <div style="text-align:right;">
                    <div style="color:var(--primary); font-size:14px; font-weight:700;">+${formatCurrency(b.deposit)}</div>
                    <div style="font-size:11px; color:var(--text-muted);">Kapora M.</div>
                </div>
             </div>`;
        });
    }
}

function initBusinessCalendar() {
    document.getElementById('bizCalBack').onclick = () => navigateTo('template-business-home');
    
    const turfId = appState.user.turfId;
    const settings = appState.turfSettings[turfId];
    let selectedDate = upcomingDates[0];

    const selDateText = document.getElementById('bizCalSelectedDateText');
    const chkClosed = document.getElementById('bizCalClosed');
    const selOpen = document.getElementById('bizCalOpen');
    const selClose = document.getElementById('bizCalClose');
    const hoursBox = document.getElementById('bizCalHoursBox');
    
    // Populate dropdowns
    selOpen.innerHTML = ''; selClose.innerHTML = '';
    for(let i=0; i<=24; i++) {
        let txt = String(i===24?0:i).padStart(2,'0') + ":00";
        selOpen.innerHTML += `<option value="${i}">${txt}</option>`;
        selClose.innerHTML += `<option value="${i}">${txt}</option>`;
    }

    const dateScroll = document.getElementById('bizCalDates');
    dateScroll.innerHTML = '';
    upcomingDates.forEach(dateStr => {
        const wrap = document.createElement('div');
        const formatted = formatDateDisplay(dateStr);
        wrap.className = 'date-chip' + (dateStr === selectedDate ? ' active' : '');
        wrap.innerHTML = `<span class="day">${formatted.shortDay}</span><span class="dn">${formatted.numMonth.split(' ')[0]}</span>`;
        wrap.onclick = () => {
            document.querySelectorAll('.date-chip.active').forEach(el => el.classList.remove('active'));
            wrap.classList.add('active');
            selectedDate = dateStr;
            renderConfigParams();
        };
        dateScroll.appendChild(wrap);
    });

    function renderConfigParams() {
        selDateText.textContent = formatDateDisplay(selectedDate).shortDay + " " + formatDateDisplay(selectedDate).numMonth;
        let isClosed = false;
        let open = settings.baseOpen;
        let close = settings.baseClose;

        if(settings.exceptions[selectedDate]) {
            isClosed = settings.exceptions[selectedDate].closed;
            if(!isClosed) {
                open = settings.exceptions[selectedDate].open;
                close = settings.exceptions[selectedDate].close;
            }
        }

        chkClosed.checked = isClosed;
        selOpen.value = open; selClose.value = close;
        updateUI();
    }

    function updateUI() {
        if(chkClosed.checked) hoursBox.classList.add('hidden');
        else hoursBox.classList.remove('hidden');
    }

    chkClosed.onchange = updateUI;

    document.getElementById('bizCalSaveBtn').onclick = () => {
        const isClosed = chkClosed.checked;
        const open = parseInt(selOpen.value);
        const close = parseInt(selClose.value);

        if(!isClosed && open >= close && close !== 24 && close !== 0) {
            return showModal("Hata", "Açılış saati kapanış saatinden önce olmalıdır.");
        }

        settings.exceptions[selectedDate] = {
            closed: isClosed, open: open, close: close === 0 ? 24 : close
        };
        showModal("Başarılı", formatDateDisplay(selectedDate).numMonth + " günü için ayarlar başarıyla güncellendi.");
    };

    document.getElementById('bizCalResetBtn').onclick = () => {
        delete settings.exceptions[selectedDate];
        renderConfigParams();
        showModal("Sıfırlandı", "Bu gün için standart varsayılan saatlere dönüldü.");
    };

    renderConfigParams();
}

// Start app
navigateTo('template-auth');
