// ==========================================
// 1. إدارة المظهر الفاتح والداكن + اللوغو + تكبير الصور
// ==========================================
function applySavedTheme() {
    const savedTheme = localStorage.getItem("sb_theme") || "dark";
    const html = document.documentElement;
    if (savedTheme === "dark") {
        html.classList.add("dark");
    } else {
        html.classList.remove("dark");
    }
    updateThemeIcons(savedTheme);
}

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.toggle("dark");
    const newTheme = isDark ? "dark" : "light";
    localStorage.setItem("sb_theme", newTheme);
    updateThemeIcons(newTheme);
}

function updateThemeIcons(theme) {
    ["themeIcon", "themeIcon2"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.className = theme === "dark" ? "fa-solid fa-sun text-amber-400" : "fa-solid fa-moon";
        }
    });
}

function applySiteLogos() {
    const db = getDB();
    const customLogo = db.settings && db.settings.siteLogo ? db.settings.siteLogo : "";
    const logoIds = ["brandLogoImg", "footerLogoImg", "adminLoginLogoImg", "adminDashLogoImg", "cmsLogoPreview"];
    logoIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (customLogo) {
            el.src = customLogo;
            el.classList.remove("hidden");
            if (id === "brandLogoImg") {
                document.getElementById("brandLogoFallback")?.classList.add("hidden");
            }
        } else {
            el.src = "sayarto123.png";
        }
    });
}

function handleLogoError(imgEl) {
    const altSrc = imgEl.getAttribute("data-alt-src");
    if (!imgEl.dataset.triedAlt && altSrc) {
        imgEl.dataset.triedAlt = "1";
        imgEl.src = altSrc;
        return;
    }
    imgEl.classList.add("hidden");
    const fallback = document.getElementById("brandLogoFallback");
    if (fallback) fallback.classList.remove("hidden");
}

function enforceDigitsOnly(inputEl) {
    if (!inputEl) return;
    inputEl.value = inputEl.value.replace(/[^\d]/g, "");
}

function togglePasswordVisibility(inputId, iconId) {
    const inp = document.getElementById(inputId);
    const ico = document.getElementById(iconId);
    if (!inp) return;
    if (inp.type === "password") {
        inp.type = "text";
        if (ico) ico.className = "fa-regular fa-eye-slash text-[#c94717]";
    } else {
        inp.type = "password";
        if (ico) ico.className = "fa-regular fa-eye";
    }
}

function openImageLightbox(src) {
    if (!src) return;
    const modal = document.getElementById("imageLightboxModal");
    const img = document.getElementById("lightboxPreviewImg");
    if (modal && img) {
        img.src = src;
        modal.classList.remove("hidden");
    }
}

applySavedTheme();

// ==========================================
// 2. قاعدة البيانات والتهيئة النظيفة (بدون بيانات وهمية أو مسبقة)
// ==========================================
const ALL_SUPERVISOR_PERMS = {
    req_view: true,
    req_approve: true,
    req_reject: true,
    act_view: true,
    act_edit: true,
    act_laqta: true,
    act_sold: true,
    act_hide: true,
    act_delete: true,
    dir_add: true,
    fields_manage: true,
    promo_view: true,
    promo_manage: true,
    promo_pricing: true,
    stats_views: true,
    users_view: true,
    users_manage: true,
    cms_manage: true,
    audit_view: true
};

const defaultData = {
    realViews: 0,
    uniqueDeviceIds: [],
    guestSessions: [],
    purchaseRequests: [],
    settings: {
        siteLogo: "",
        footerTagline: "المنصة السورية الرائدة للربط المباشر بين البائع والمشتري في قطاع السيارات والعقارات تحت إشراف إداري كامل.",
        carsPurchaseWhatsapp: "",
        realestatePurchaseWhatsapp: "",
        whatsappNumbers: [],
        socialLinks: [],
        shamcashAccount: "",
        shamcashQrImage: "",
        paymentMethods: [
            { id: "shamcash", name: "شام كاش", note: "" },
            { id: "cash", name: "كاش", note: "" }
        ],
        repeatExtraPrice: 5,
        heroMedia: {
            carsType: "image",
            carsUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1100&q=85",
            realType: "image",
            realUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1100&q=85"
        },
        promoPackages: [],
        searchFilters: {
            cars: [],
            realestate: []
        }
    },
    admins: [
        {
            id: 1,
            name: "علاء (مدير أساسي)",
            username: "alaa",
            pass: "123",
            isSuper: true,
            roleMode: "full",
            createdBy: "النظام",
            lastLogin: "-",
            status: "active",
            perms: { ...ALL_SUPERVISOR_PERMS }
        }
    ],
    users: [],
    promoBanners: [],
    promoOrders: [],
    listings: [],
    services: [],
    tips: [],
    adminNotifications: [],
    userNotifications: [],
    auditLogs: []
};

function generateListingCode(db) {
    const existingCodes = new Set((db.listings || []).map(l => l.code));
    let code = "";
    do {
        const rand = Math.floor(1000 + Math.random() * 9000);
        code = `SB-${rand}`;
    } while (existingCodes.has(code));
    return code;
}

function getDB() {
    let raw = localStorage.getItem("sayarto_bayto_v7_clean");
    if (!raw) {
        localStorage.setItem("sayarto_bayto_v7_clean", JSON.stringify(defaultData));
        return JSON.parse(JSON.stringify(defaultData));
    }
    const db = JSON.parse(raw);
    const mergedSettings = {
        ...defaultData.settings,
        ...(db.settings || {}),
        whatsappNumbers: (db.settings && Array.isArray(db.settings.whatsappNumbers))
            ? db.settings.whatsappNumbers
            : [],
        socialLinks: (db.settings && Array.isArray(db.settings.socialLinks))
            ? db.settings.socialLinks
            : [],
        paymentMethods: (db.settings && Array.isArray(db.settings.paymentMethods) && db.settings.paymentMethods.length)
            ? db.settings.paymentMethods
            : defaultData.settings.paymentMethods,
        heroMedia: {
            ...defaultData.settings.heroMedia,
            ...((db.settings && db.settings.heroMedia) || {})
        },
        promoPackages: (db.settings && Array.isArray(db.settings.promoPackages))
            ? db.settings.promoPackages
            : [],
        searchFilters: {
            cars: (db.settings && db.settings.searchFilters && Array.isArray(db.settings.searchFilters.cars))
                ? db.settings.searchFilters.cars
                : [],
            realestate: (db.settings && db.settings.searchFilters && Array.isArray(db.settings.searchFilters.realestate))
                ? db.settings.searchFilters.realestate
                : []
        }
    };

    const listingsWithCodes = (db.listings || []).map((item, i) => ({
        ...item,
        code: item.code || `SB-${1000 + i}`,
        publishMode: item.publishMode || "commission",
        hiddenFromUsers: Boolean(item.hiddenFromUsers),
        customFields: item.customFields || {}
    }));

    const adminsMigrated = (db.admins && db.admins.length ? db.admins : defaultData.admins).map(a => ({
        ...a,
        roleMode: a.isSuper ? "full" : (a.roleMode || "partial"),
        perms: a.isSuper ? { ...ALL_SUPERVISOR_PERMS } : { ...(a.perms || {}) }
    }));

    return {
        ...JSON.parse(JSON.stringify(defaultData)),
        ...db,
        listings: listingsWithCodes,
        admins: adminsMigrated,
        purchaseRequests: db.purchaseRequests || [],
        settings: mergedSettings
    };
}

function saveDB(db) {
    localStorage.setItem("sayarto_bayto_v7_clean", JSON.stringify(db));
}

function nowStamp() {
    return new Date().toLocaleString("ar-SY");
}

function addAuditLog(db, actorName, actionText, details = "") {
    db.auditLogs.unshift({
        id: Date.now() + Math.random(),
        actor: actorName,
        action: actionText,
        details,
        time: nowStamp()
    });
    if (db.auditLogs.length > 500) db.auditLogs.pop();
}

function pushAdminNotification(db, message, targetTab, targetSubTab = "") {
    db.adminNotifications.unshift({
        id: Date.now() + Math.random(),
        message,
        targetTab,
        targetSubTab,
        time: nowStamp(),
        read: false
    });
}

function pushUserNotification(db, targetUsername, message, categoryType = "cars") {
    db.userNotifications.unshift({
        id: Date.now() + Math.random(),
        targetUsername,
        message,
        categoryType,
        time: nowStamp(),
        readBy: []
    });
}

function trackRealVisitAndDevice() {
    const db = getDB();
    let deviceId = localStorage.getItem("sb_device_uuid");
    if (!deviceId) {
        deviceId = "DEV-" + Math.random().toString(36).substring(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
        localStorage.setItem("sb_device_uuid", deviceId);
    }

    const sessionCounted = sessionStorage.getItem("sb_visit_counted");
    if (!sessionCounted) {
        db.realViews = Number(db.realViews || 0) + 1;
        sessionStorage.setItem("sb_visit_counted", "1");
    }

    if (!db.uniqueDeviceIds.includes(deviceId)) {
        db.uniqueDeviceIds.push(deviceId);
    }

    const currentUser = getActiveUserSession();
    if (!currentUser) {
        const existingGuest = db.guestSessions.find(g => g.deviceId === deviceId);
        if (existingGuest) {
            existingGuest.lastSeen = nowStamp();
            existingGuest.visitsCount = (existingGuest.visitsCount || 1) + (!sessionCounted ? 1 : 0);
        } else {
            db.guestSessions.push({
                deviceId,
                platform: navigator.platform || "جهاز ويب",
                firstSeen: nowStamp(),
                lastSeen: nowStamp(),
                visitsCount: 1
            });
        }
    }

    saveDB(db);
}

// بدون أي قيود على حجم الصور أو الفيديوهات
function handleFileToDataUrl(input, targetInputId) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const target = document.getElementById(targetInputId);
        if (target) target.value = reader.result;
    };
    reader.readAsDataURL(file);
}

function handleMediaFileUpload(input, targetInputId, typeSelectId) {
    const file = input.files && input.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|ogg|mov)$/i.test(file.name);
    const typeSelect = document.getElementById(typeSelectId);
    if (typeSelect) typeSelect.value = isVideo ? "video" : "image";

    const reader = new FileReader();
    reader.onload = () => {
        const target = document.getElementById(targetInputId);
        if (target) target.value = reader.result;
    };
    reader.readAsDataURL(file);
}

// ==========================================
// 3. إدارة رفع الصور المتعددة (1 إلى 10 صور بدون قيود حجم)
// ==========================================
let userListingImages = [];
let userListingCoverIndex = 0;

let adminDirectImages = [];
let adminDirectCoverIndex = 0;

function readFilesAsDataUrls(fileList, existingArray, maxTotal = 10) {
    const files = Array.from(fileList || []);
    const remaining = maxTotal - existingArray.length;
    if (remaining <= 0) {
        alert("الحد الأقصى المسموح به هو 10 صور فقط.");
        return Promise.resolve(existingArray);
    }
    const slice = files.slice(0, remaining);
    if (files.length > remaining) {
        alert(`تم قبول ${remaining} صور فقط للوصول إلى الحد الأقصى (10 صور).`);
    }
    return Promise.all(slice.map(file => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
    }))).then(results => {
        results.filter(Boolean).forEach(url => existingArray.push(url));
        return existingArray;
    });
}

function handleUserListingImagesUpload(input) {
    readFilesAsDataUrls(input.files, userListingImages, 10).then(() => {
        input.value = "";
        if (userListingCoverIndex >= userListingImages.length) userListingCoverIndex = 0;
        renderUserListingImagesPreview();
    });
}

function renderUserListingImagesPreview() {
    const badge = document.getElementById("addImagesCountBadge");
    const grid = document.getElementById("addImagesPreviewGrid");
    if (badge) badge.innerText = `${userListingImages.length} / 10 صور`;
    if (!grid) return;

    grid.innerHTML = userListingImages.map((src, idx) => {
        const isCover = idx === userListingCoverIndex;
        return `
            <div class="relative rounded-xl overflow-hidden border-2 ${isCover ? 'border-[#c94717]' : 'border-white/15'} group aspect-square">
                <img src="${src}" onclick="openImageLightbox('${src}')" class="w-full h-full object-cover cursor-zoom-in">
                <button type="button" onclick="setUserListingCover(${idx})" class="absolute bottom-1 right-1 left-1 text-[9px] font-black py-0.5 rounded-md ${isCover ? 'brand-accent-bg' : 'bg-black/70 text-white'}">
                    ${isCover ? 'الواجهة ★' : 'تعيين كواجهة'}
                </button>
                <button type="button" onclick="removeUserListingImage(${idx})" class="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">✕</button>
            </div>
        `;
    }).join("");
}

function setUserListingCover(idx) {
    userListingCoverIndex = idx;
    renderUserListingImagesPreview();
}

function removeUserListingImage(idx) {
    userListingImages.splice(idx, 1);
    if (userListingCoverIndex >= userListingImages.length) userListingCoverIndex = 0;
    renderUserListingImagesPreview();
}

function handleAdminDirectImagesUpload(input) {
    readFilesAsDataUrls(input.files, adminDirectImages, 10).then(() => {
        input.value = "";
        if (adminDirectCoverIndex >= adminDirectImages.length) adminDirectCoverIndex = 0;
        renderAdminDirectImagesPreview();
    });
}

function renderAdminDirectImagesPreview() {
    const badge = document.getElementById("dirImagesCountBadge");
    const grid = document.getElementById("dirImagesPreviewGrid");
    if (badge) badge.innerText = `${adminDirectImages.length} / 10 صور`;
    if (!grid) return;

    grid.innerHTML = adminDirectImages.map((src, idx) => {
        const isCover = idx === adminDirectCoverIndex;
        return `
            <div class="relative rounded-xl overflow-hidden border-2 ${isCover ? 'border-[#c94717]' : 'border-white/15'} aspect-square">
                <img src="${src}" onclick="openImageLightbox('${src}')" class="w-full h-full object-cover cursor-zoom-in">
                <button type="button" onclick="setAdminDirectCover(${idx})" class="absolute bottom-1 right-1 left-1 text-[9px] font-black py-0.5 rounded-md ${isCover ? 'brand-accent-bg' : 'bg-black/70 text-white'}">
                    ${isCover ? 'الواجهة ★' : 'تعيين كواجهة'}
                </button>
                <button type="button" onclick="removeAdminDirectImage(${idx})" class="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">✕</button>
            </div>
        `;
    }).join("");
}

function setAdminDirectCover(idx) {
    adminDirectCoverIndex = idx;
    renderAdminDirectImagesPreview();
}

function removeAdminDirectImage(idx) {
    adminDirectImages.splice(idx, 1);
    if (adminDirectCoverIndex >= adminDirectImages.length) adminDirectCoverIndex = 0;
    renderAdminDirectImagesPreview();
}

// ==========================================
// 4. بناء روابط الإعلانات وروابط العروض المباشرة
// ==========================================
function buildActionHref(rawValue, fallbackMsg = "") {
    const val = (rawValue || "").trim();
    if (!val) return "";
    const digitsOnly = val.replace(/[^\d]/g, "");
    if (!val.includes("://") && digitsOnly.length >= 6 && /^[\d+\s()-]+$/.test(val)) {
        const txt = fallbackMsg ? `?text=${encodeURIComponent(fallbackMsg)}` : "";
        return `https://wa.me/${digitsOnly}${txt}`;
    }
    if (/^https?:\/\//i.test(val)) return val;
    return "https://" + val;
}

function getListingShareUrl(item) {
    const base = window.location.href.split("#")[0].split("?")[0];
    return `${base}?listing=${encodeURIComponent(item.code || item.id)}`;
}

function shareOrCopyListingLink(ev, id) {
    if (ev) ev.stopPropagation();
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    const shareUrl = getListingShareUrl(item);
    const shareText = `${item.title} (${item.code}) - $${Number(item.price).toLocaleString()}`;

    if (navigator.share) {
        navigator.share({
            title: `SAYARTO & BAYTO | ${item.code}`,
            text: shareText,
            url: shareUrl
        }).catch(() => copyTextFallback(shareUrl));
    } else {
        copyTextFallback(shareUrl);
    }
}

function copyTextFallback(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            alert("تم نسخ رابط العرض المباشر:" + text);
        }).catch(() => prompt("انسخ رابط العرض:", text));
    } else {
        prompt("انسخ رابط العرض:", text);
    }
}

// ==========================================
// 5. واجهة المستخدم + Liquid Nav + الشريطان باللمس والنقاط
// ==========================================
let currentMarket = "cars";
let currentServicesCat = "cars";
let currentTipsCat = "all";
let isSearchPanelOpen = false;
let welcomeToastTimer = null;

let laqtaSlideIndex = 0;
let feeSlideIndex = 0;
let laqtaAutoTimer = null;
let feeAutoTimer = null;

document.addEventListener("DOMContentLoaded", () => {
    trackRealVisitAndDevice();
    applySiteLogos();
    if (document.getElementById("heroMediaFrame")) {
        initUserFrontend();
        openListingFromUrlQueryIfPresent();
    }
    if (document.getElementById("adminLoginScreen")) {
        checkAdminSession();
    }
});

window.addEventListener("resize", () => {
    const activeBtn = document.querySelector(".main-nav-item.active");
    if (activeBtn) moveLiquidNavLens(activeBtn);
});

function openListingFromUrlQueryIfPresent() {
    const params = new URLSearchParams(window.location.search);
    const targetParam = params.get("listing");
    if (!targetParam) return;
    const db = getDB();
    const found = (db.listings || []).find(l =>
        String(l.code).toLowerCase() === targetParam.toLowerCase() || String(l.id) === targetParam
    );
    if (found) {
        if (found.category === "realestate" && currentMarket !== "realestate") {
            currentMarket = "realestate";
            setActiveTopNav("realestate");
            renderHeroMedia("realestate");
            renderDynamicSearchFields();
            renderListings();
        }
        setTimeout(() => openDetailsModal(found.id), 200);
    }
}

function getActiveUserSession() {
    try {
        const sess = JSON.parse(localStorage.getItem("sb_active_user_session") || "null");
        if (!sess || !sess.id) return null;
        const db = getDB();
        const found = db.users.find(u => u.id === sess.id && u.status === "active");
        if (!found) {
            localStorage.removeItem("sb_active_user_session");
            return null;
        }
        return found;
    } catch {
        return null;
    }
}

function moveLiquidNavLens(targetBtn) {
    const lens = document.getElementById("liquidNavIndicator");
    const nav = document.getElementById("liquidMainNav");
    if (!lens || !nav || !targetBtn) return;

    const navRect = nav.getBoundingClientRect();
    const btnRect = targetBtn.getBoundingClientRect();
    const leftOffset = btnRect.left - navRect.left;

    lens.style.width = `${btnRect.width}px`;
    lens.style.left = `${leftOffset}px`;
}

function setActiveTopNav(key) {
    document.querySelectorAll(".main-nav-item").forEach(btn => btn.classList.remove("active"));
    const map = {
        cars: "navCars",
        realestate: "navRealEstate",
        add: "navAdd",
        services: "navServices",
        tips: "navTips"
    };
    const activeBtn = document.getElementById(map[key]);
    if (activeBtn) {
        activeBtn.classList.add("active");
        requestAnimationFrame(() => moveLiquidNavLens(activeBtn));
    }
}

function showWelcomeToastFor5Seconds() {
    const toast = document.getElementById("welcomeToastPopup");
    if (!toast) return;
    if (getActiveUserSession() || sessionStorage.getItem("sb_welcome_dismissed")) {
        toast.classList.add("hidden");
        return;
    }
    toast.classList.remove("hidden");
    clearTimeout(welcomeToastTimer);
    welcomeToastTimer = setTimeout(() => {
        dismissWelcomeToast();
    }, 5000);
}

function dismissWelcomeToast() {
    clearTimeout(welcomeToastTimer);
    sessionStorage.setItem("sb_welcome_dismissed", "1");
    document.getElementById("welcomeToastPopup")?.classList.add("hidden");
}

function renderHeroMedia(market) {
    const db = getDB();
    const hm = db.settings.heroMedia || defaultData.settings.heroMedia;
    const imgEl = document.getElementById("heroShowcaseImg");
    const vidEl = document.getElementById("heroShowcaseVideo");
    if (!imgEl || !vidEl) return;

    const mediaType = market === "cars" ? (hm.carsType || "image") : (hm.realType || "image");
    const mediaUrl = market === "cars"
        ? (hm.carsUrl || defaultData.settings.heroMedia.carsUrl)
        : (hm.realUrl || defaultData.settings.heroMedia.realUrl);

    const isVideoUrl = mediaType === "video" || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(mediaUrl) || mediaUrl.startsWith("data:video/");

    if (isVideoUrl) {
        imgEl.classList.add("hidden");
        vidEl.classList.remove("hidden");
        if (vidEl.src !== mediaUrl) {
            vidEl.src = mediaUrl;
            vidEl.load();
            vidEl.play().catch(() => {});
        }
    } else {
        vidEl.pause();
        vidEl.classList.add("hidden");
        imgEl.classList.remove("hidden");
        imgEl.src = mediaUrl;
    }
}

function initUserFrontend() {
    const db = getDB();
    applySiteLogos();
    showWelcomeToastFor5Seconds();

    const taglineEl = document.getElementById("footerTaglineDisplay");
    if (taglineEl) taglineEl.innerText = db.settings.footerTagline || defaultData.settings.footerTagline;

    const waListEl = document.getElementById("footerWhatsappList");
    if (waListEl) {
        const waNums = db.settings.whatsappNumbers || [];
        waListEl.innerHTML = waNums.length
            ? waNums.map(w => `
                <a href="https://wa.me/${String(w.number).replace(/[^\d]/g, "")}" target="_blank" class="glass-panel flex items-center justify-between p-3 rounded-2xl hover:border-[#c94717] transition">
                    <span class="font-bold"><i class="fa-brands fa-whatsapp text-emerald-500 text-base ml-1.5"></i> ${w.label}</span>
                    <span class="font-en font-bold opacity-80" dir="ltr">+${w.number}</span>
                </a>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد أرقام واتساب مضافة بعد.</div>`;
    }

    const socEl = document.getElementById("socialLinksContainer");
    if (socEl) {
        const socials = db.settings.socialLinks || [];
        socEl.innerHTML = socials.length
            ? socials.map(s => `
                <a href="${s.url}" target="_blank" class="nav-pill px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                    <i class="${s.icon || 'fa-solid fa-link text-[#c94717]'}"></i>
                    <span>${s.name}</span>
                </a>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد روابط مضافة بعد.</div>`;
    }

    setActiveTopNav(currentMarket);
    renderHeroMedia(currentMarket);
    renderDynamicSearchFields();
    renderUserHeaderAccount();
    renderUserNotifications();
    renderAdRectangleShowcase();
    renderListings();
    startSpotlightAutoRotation();
    renderServicesAndTips();
}

function renderUserHeaderAccount() {
    const user = getActiveUserSession();
    const area = document.getElementById("userStatusArea");
    if (!area) return;

    if (user) {
        area.innerHTML = `
            <button onclick="openUserProfileModal()" class="login-cta-btn nav-pill active px-3 sm:px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <i class="fa-solid fa-user-check"></i>
                <span class="max-w-[95px] sm:max-w-none truncate">${user.firstName} ${user.lastName}</span>
            </button>
        `;
    } else {
        area.innerHTML = `
            <button onclick="openUserAuthModal('login')" class="login-cta-btn nav-pill px-3 sm:px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <i class="fa-regular fa-user text-[#c94717] transition-transform duration-300"></i>
                <span>تسجيل الدخول</span>
            </button>
        `;
    }
}

function switchMarket(market) {
    currentMarket = market;
    laqtaSlideIndex = 0;
    feeSlideIndex = 0;
    showSection("home");
    setActiveTopNav(market);

    const filterTitle = document.getElementById("filterBoxTitle");
    if (market === "cars") {
        if (filterTitle) filterTitle.innerText = "محرك البحث والفلترة — قسم السيارات";
        document.getElementById("listingSectionTitle").innerText = "عروض السيارات المضاف حديثاً";
    } else {
        if (filterTitle) filterTitle.innerText = "محرك البحث والفلترة — قسم العقارات";
        document.getElementById("listingSectionTitle").innerText = "عروض العقارات المضاف حديثاً";
    }

    renderHeroMedia(market);
    renderDynamicSearchFields();
    renderListings();
}

// ==========================================
// 6. محرك البحث والفلترة الديناميكي (مع نطاق السعر من - إلى)
// ==========================================
function toggleSearchPanel() {
    isSearchPanelOpen = !isSearchPanelOpen;
    const body = document.getElementById("searchCollapsibleBody");
    const chevron = document.getElementById("searchToggleChevron");
    if (body) body.classList.toggle("hidden", !isSearchPanelOpen);
    if (chevron) chevron.style.transform = isSearchPanelOpen ? "rotate(180deg)" : "rotate(0deg)";
}

function renderDynamicSearchFields() {
    const db = getDB();
    const container = document.getElementById("dynamicFiltersContainer");
    const actionsRow = document.getElementById("searchActionsRow");
    if (!container) return;

    const fields = (db.settings.searchFilters && db.settings.searchFilters[currentMarket]) || [];
    if (actionsRow) actionsRow.classList.remove("hidden");

    if (fields.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-2 text-xs opacity-70 font-bold">
                يمكنك البحث بالسعر (من - إلى) أو بالكود/العنوان الآن، أو إضافة مربعات تفاصيل من لوحة الإدارة.
            </div>
        `;
        return;
    }

    container.innerHTML = fields.map(f => {
        const inputId = `dyn_flt_${f.id}`;
        if (f.type === "select") {
            const opts = (f.options || []).map(opt => `<option value="${escapeAttr(opt)}">${opt}</option>`).join("");
            return `
                <div>
                    <label class="block text-[11px] font-extrabold opacity-75 mb-1">${f.label}</label>
                    <select id="${inputId}" class="glass-input w-full dyn-filter-control" data-filter-id="${f.id}" data-filter-label="${escapeAttr(f.label)}" data-filter-type="select">
                        <option value="">الكل (${f.label})</option>
                        ${opts}
                    </select>
                </div>
            `;
        }
        const inputType = f.type === "number" ? "number" : "text";
        return `
            <div>
                <label class="block text-[11px] font-extrabold opacity-75 mb-1">${f.label}</label>
                <input type="${inputType}" id="${inputId}" placeholder="${escapeAttr(f.placeholder || f.label)}" class="glass-input w-full dyn-filter-control ${f.type === 'number' ? 'font-en' : ''}" data-filter-id="${f.id}" data-filter-label="${escapeAttr(f.label)}" data-filter-type="${f.type}">
            </div>
        `;
    }).join("");
}

function resetFilters() {
    const minEl = document.getElementById("flt_price_min");
    const maxEl = document.getElementById("flt_price_max");
    const qEl = document.getElementById("flt_quick_query");
    if (minEl) minEl.value = "";
    if (maxEl) maxEl.value = "";
    if (qEl) qEl.value = "";

    document.querySelectorAll(".dyn-filter-control").forEach(el => {
        if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = "";
    });
    renderListings();
}

function applyFilters() {
    renderListings();
    document.getElementById("mainMarketSection")?.scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// 7. شريط الإعلانات (مثبت واحد فقط + شريط متحرك متكامل بدون وميض)
// ==========================================
function distributeAdsEvenly(ads) {
    const buckets = ads.map(ad => ({
        ad,
        remaining: Math.max(1, Math.min(10, Number(ad.repeatWeight || 1)))
    }));
    const distributed = [];
    let added = true;
    while (added) {
        added = false;
        for (let i = 0; i < buckets.length; i++) {
            if (buckets[i].remaining > 0) {
                distributed.push(buckets[i].ad);
                buckets[i].remaining--;
                added = true;
            }
        }
    }
    return distributed;
}

function renderAdItemMarkup(ad, extraClass = "ad-strip-item") {
    const href = buildActionHref(ad.link, ad.desc || ad.title);
    const img = `<img src="${ad.image}" alt="" class="w-full h-full object-cover">`;
    if (href) {
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${extraClass} block">${img}</a>`;
    }
    return `<div class="${extraClass} cursor-default">${img}</div>`;
}

function renderAdRectangleShowcase() {
    const db = getDB();
    const nowMs = Date.now();
    const validAds = (db.promoBanners || []).filter(p => {
        const startMs = new Date(p.createdAt || nowMs).getTime();
        const hours = Number(p.durationHours || 720);
        if (isNaN(startMs)) return true;
        return (nowMs - startMs) <= hours * 3600 * 1000;
    });

    const showcase = document.getElementById("adRectShowcase");
    const pinnedBox = document.getElementById("pinnedAdBox");
    const rotatingBox = document.getElementById("rotatingAdBox");
    if (!showcase || !pinnedBox || !rotatingBox) return;

    if (validAds.length === 0) {
        showcase.classList.add("hidden");
        return;
    }
    showcase.classList.remove("hidden");

    // إعلان مثبت واحد فقط
    const pinnedAd = validAds.find(a => Number(a.isPinned) === 1) || null;
    const rotatingCandidates = validAds.filter(a => !pinnedAd || a.id !== pinnedAd.id);

    if (pinnedAd) {
        pinnedBox.classList.remove("hidden");
        pinnedBox.innerHTML = renderAdItemMarkup(pinnedAd, "w-full h-[4.5rem] sm:h-[5.5rem] rounded-xl overflow-hidden border-2 border-[#c94717]/80 shadow-md");
    } else {
        pinnedBox.classList.add("hidden");
    }

    const pool = rotatingCandidates.length > 0 ? rotatingCandidates : (pinnedAd ? [pinnedAd] : []);
    const queue = distributeAdsEvenly(pool);
    const stripItems = [...queue, ...queue].map(ad => renderAdItemMarkup(ad, "ad-strip-item")).join("");

    const speedSec = Math.max(4, Number(queue[0]?.intervalSec || 16));
    rotatingBox.innerHTML = `
        <div class="ad-marquee-viewport" style="--marquee-duration: ${speedSec}s;">
            <div class="ad-marquee-track">
                ${stripItems}
            </div>
        </div>
    `;
}

// ==========================================
// 8. خيارات الدفع الديناميكية + نافذة "ضع إعلانك هنا"
// ==========================================
function populatePaymentMethodSelect(selectEl, db) {
    if (!selectEl) return;
    const methods = (db.settings.paymentMethods && db.settings.paymentMethods.length)
        ? db.settings.paymentMethods
        : defaultData.settings.paymentMethods;
    selectEl.innerHTML = methods.map(m =>
        `<option value="${escapeAttr(m.id)}" data-name="${escapeAttr(m.name)}" data-note="${escapeAttr(m.note || '')}">${m.name}${m.note ? ` (${m.note})` : ""}</option>`
    ).join("");
}

function openPlaceAdModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("ما بتقدر تحجز مساحة إعلانية إلا بعد إنشاء حساب أو تسجيل الدخول أولاً.");
        openUserAuthModal("register");
        return;
    }

    const db = getDB();
    const packages = db.settings.promoPackages || [];
    const sel = document.getElementById("promo_duration");
    sel.innerHTML = packages.length
        ? packages.map(pkg => {
            const title = pkg.label ? `${pkg.label} (${pkg.hours} ساعة)` : `${pkg.hours} ساعة`;
            return `<option value="${pkg.hours}" data-price="${pkg.price}">${title} — $${Number(pkg.price).toLocaleString()}</option>`;
        }).join("")
        : `<option value="24" data-price="0">باقة افتراضية (24 ساعة) — $0</option>`;

    populatePaymentMethodSelect(document.getElementById("promo_paymentMethod"), db);

    const acc = db.settings.shamcashAccount || "";
    document.getElementById("shamcashAccountDisplay").innerText = acc || "حسب إعدادات الإدارة";
    const qrImgEl = document.getElementById("shamcashQrImg");
    qrImgEl.src = db.settings.shamcashQrImage
        ? db.settings.shamcashQrImage
        : (acc ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent("SHAMCASH:" + acc)}` : "");

    document.getElementById("promo_contactName").value = `${user.firstName} ${user.lastName}`;
    document.getElementById("promo_contactPhone").value = String(user.phone || "").replace(/[^\d]/g, "");

    updatePromoPricePreview();
    updatePaymentQrBox();
    document.getElementById("placeAdModal").classList.remove("hidden");
}

function updatePromoPricePreview() {
    const db = getDB();
    const sel = document.getElementById("promo_duration");
    const basePrice = Number(sel?.options[sel.selectedIndex]?.getAttribute("data-price") || 0);
    const repeatCount = Math.max(1, Number(document.getElementById("promo_repeat")?.value || 1));
    const extraPerRepeat = Number(db.settings.repeatExtraPrice ?? 5);
    const total = basePrice + ((repeatCount - 1) * extraPerRepeat);
    document.getElementById("promoCalculatedPrice").innerText = `$${Number(total).toLocaleString()}`;
}

function updatePaymentQrBox() {
    const sel = document.getElementById("promo_paymentMethod");
    const val = (sel?.value || "").toLowerCase();
    const label = (sel?.options[sel.selectedIndex]?.getAttribute("data-name") || "").toLowerCase();
    const isSham = val.includes("sham") || label.includes("شام");
    document.getElementById("shamcashQrBox")?.classList.toggle("hidden", !isSham);
}

function submitPaidPromoOrder(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً.");
        closeModal("placeAdModal");
        openUserAuthModal("register");
        return;
    }

    const desc = document.getElementById("promo_desc").value.trim();
    const image = document.getElementById("promo_imageData").value.trim();
    const contactName = document.getElementById("promo_contactName").value.trim();
    const contactPhone = document.getElementById("promo_contactPhone").value.replace(/[^\d]/g, "").trim();

    if (!desc || !image || !contactName || !contactPhone) {
        alert("يرجى تعبئة جميع الحقول واختيار صورة الإعلان.");
        return;
    }

    const db = getDB();
    const sel = document.getElementById("promo_duration");
    const durationHours = Number(sel.value);
    const repeatCount = Math.max(1, Number(document.getElementById("promo_repeat")?.value || 1));
    const basePrice = Number(sel.options[sel.selectedIndex]?.getAttribute("data-price") || 0);
    const extraPerRepeat = Number(db.settings.repeatExtraPrice ?? 5);
    const price = basePrice + ((repeatCount - 1) * extraPerRepeat);
    const paySel = document.getElementById("promo_paymentMethod");
    const paymentMethod = paySel.options[paySel.selectedIndex]?.getAttribute("data-name") || paySel.value;
    const txRef = document.getElementById("promo_txRef").value.trim();
    const targetLink = document.getElementById("promo_targetLink").value.trim();

    db.promoOrders.unshift({
        id: Date.now(),
        title: desc.slice(0, 60),
        desc,
        image,
        link: targetLink,
        durationHours,
        repeatCount,
        price,
        paymentMethod,
        txRef,
        contactName,
        contactPhone,
        accountUsername: user.username,
        accountName: `${user.firstName} ${user.lastName}`,
        createdBy: user.username,
        createdAt: nowStamp(),
        status: "pending"
    });

    addAuditLog(db, user.username, "طلب إعلان (ضع إعلانك هنا)", `${durationHours}س • تكرار ${repeatCount} • $${price}`);
    pushAdminNotification(db, `طلب إعلان جديد من (${contactName})`, "requests", "ads");
    saveDB(db);

    closeModal("placeAdModal");
    e.target.reset();
    document.getElementById("promo_imageData").value = "";
    alert("تم إرسال طلب الإعلان بنجاح وإشعار الإدارة.");
}

// ==========================================
// 9. حساب المستخدم
// ==========================================
function openUserAuthModal(tab = "login") {
    switchAuthTab(tab);
    document.getElementById("userAuthModal").classList.remove("hidden");
}

function switchAuthTab(tab) {
    ["login", "register", "forgot"].forEach(t => {
        const btn = document.getElementById("authTab" + t.charAt(0).toUpperCase() + t.slice(1));
        if (btn) btn.classList.toggle("active", t === tab);
    });
    const heading = document.getElementById("authModalHeading");
    const sub = document.getElementById("authModalSub");
    if (heading && sub) {
        if (tab === "login") {
            heading.innerText = "تسجيل الدخول";
            sub.innerText = "أهلاً بعودتك إلى سيارتو وبيتو";
        } else if (tab === "register") {
            heading.innerText = "إنشاء حساب جديد";
            sub.innerText = "انضم مجاناً واستمتع بكافة خدمات المنصة";
        } else {
            heading.innerText = "استعادة كلمة السر";
            sub.innerText = "تواصل مباشر مع الإدارة لاستعادة حسابك";
        }
    }
    document.getElementById("userLoginForm").classList.toggle("hidden", tab !== "login");
    document.getElementById("userRegisterForm").classList.toggle("hidden", tab !== "register");
    document.getElementById("userForgotBox").classList.toggle("hidden", tab !== "forgot");
}

function handleUserRegister(e) {
    e.preventDefault();
    const db = getDB();
    const firstName = document.getElementById("reg_firstName").value.trim();
    const lastName = document.getElementById("reg_lastName").value.trim();
    const username = document.getElementById("reg_username").value.trim();
    const pass = document.getElementById("reg_password").value;
    const phone = document.getElementById("reg_phone").value.replace(/[^\d]/g, "").trim();
    const address = document.getElementById("reg_address").value.trim();

    if (!firstName || !lastName || !username || !pass || !phone || !address) {
        alert("يرجى تعبئة جميع الحقول المطلوبة.");
        return;
    }

    if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        alert("اسم المستخدم مستخدم مسبقاً، يرجى اختيار اسم مستخدم غير مكرر.");
        return;
    }

    const newUser = {
        id: Date.now(),
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        username,
        pass,
        phone,
        address,
        createdAt: nowStamp(),
        lastLogin: nowStamp(),
        status: "active",
        notificationsEnabled: true
    };

    db.users.unshift(newUser);
    addAuditLog(db, username, "إنشاء حساب مستخدم", `${newUser.name} (@${username})`);
    pushAdminNotification(db, `تم إنشاء حساب جديد باسم (${newUser.name} - @${username})`, "users", "active");
    saveDB(db);

    localStorage.setItem("sb_active_user_session", JSON.stringify({ id: newUser.id }));
    closeModal("userAuthModal");
    e.target.reset();
    initUserFrontend();
}

function handleUserLogin(e) {
    e.preventDefault();
    const db = getDB();
    const username = document.getElementById("login_username").value.trim();
    const pass = document.getElementById("login_password").value;

    const found = db.users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.pass === pass);
    if (!found) {
        alert("اسم المستخدم أو كلمة السر غير صحيحة.");
        return;
    }
    if (found.status === "suspended") {
        alert("هذا الحساب موقوف من الإدارة ولا يمكن الدخول إليه.");
        return;
    }
    if (found.status === "deleted") {
        alert("هذا الحساب محذوف ولا يمكن الدخول إليه.");
        return;
    }

    const btn = document.getElementById("loginSubmitBtn");
    if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>تم التحقق • جاري الدخول...</span>`;
        btn.classList.add("bg-emerald-600");
    }

    setTimeout(() => {
        found.lastLogin = nowStamp();
        addAuditLog(db, found.username, "تسجيل دخول مستخدم", found.name);
        saveDB(db);

        localStorage.setItem("sb_active_user_session", JSON.stringify({ id: found.id }));
        if (btn) {
            btn.innerHTML = `<span>دخول إلى حسابي</span><i class="fa-solid fa-arrow-left"></i>`;
            btn.classList.remove("bg-emerald-600");
        }
        closeModal("userAuthModal");
        e.target.reset();
        initUserFrontend();
    }, 350);
}

function sendForgotPasswordWhatsapp() {
    const db = getDB();
    const identifier = document.getElementById("forgot_identifier").value.trim() || "غير محدد";
    const waNum = (db.settings.whatsappNumbers && db.settings.whatsappNumbers[0]?.number) || "";

    addAuditLog(db, identifier, "طلب استعادة كلمة السر عبر واتساب", identifier);
    pushAdminNotification(db, `طلب استعادة كلمة سر عبر واتساب (${identifier})`, "users", "active");
    saveDB(db);

    if (!waNum) {
        alert("تم تسجيل طلب الاستعادة لدى الإدارة.");
        return;
    }
    const msg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، نسيت كلمة السر الخاصة بحسابي (${identifier}) وأرغب باستعادتها.`);
    window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank");
}

function formatStatusBadge(status) {
    if (status === "approved") {
        return `<span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-600/20 text-emerald-400">منشور ✓</span>`;
    }
    if (status === "sold") {
        return `<span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-600 text-white">مباع ✓</span>`;
    }
    if (status === "rejected") {
        return `<span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-600/20 text-rose-500">مرفوض ✕</span>`;
    }
    return `<span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-400">قيد المراجعة</span>`;
}

function openUserProfileModal() {
    const user = getActiveUserSession();
    if (!user) {
        openUserAuthModal("login");
        return;
    }
    const db = getDB();
    document.getElementById("profileFullNameHeading").innerText = `${user.firstName} ${user.lastName}`;
    document.getElementById("profileUsernameSub").innerText = `@${user.username} • تاريخ الإنشاء: ${user.createdAt}`;
    document.getElementById("prof_firstName").value = user.firstName;
    document.getElementById("prof_lastName").value = user.lastName;
    document.getElementById("prof_username").value = user.username;

    const passInp = document.getElementById("prof_password");
    const passEye = document.getElementById("prof_pass_eye");
    passInp.type = "password";
    passInp.value = user.pass;
    if (passEye) passEye.className = "fa-regular fa-eye";

    document.getElementById("prof_phone").value = String(user.phone || "").replace(/[^\d]/g, "");
    document.getElementById("prof_address").value = user.address;
    document.getElementById("prof_notifsEnabled").checked = user.notificationsEnabled !== false;

    const myListings = db.listings.filter(l => l.createdBy === user.username || l.ownerUsername === user.username);
    const myPurchases = (db.purchaseRequests || []).filter(p => p.buyerUsername === user.username);
    const myAds = (db.promoOrders || []).filter(o => o.accountUsername === user.username || o.createdBy === user.username);

    const activityItems = [
        ...myPurchases.map(p => `
            <div class="p-3 rounded-2xl glass-panel-strong border border-[#c94717]/30 flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                        <span class="brand-accent-bg px-2 py-0.5 rounded-full text-[10px] font-black font-en">كود: ${p.listingCode}</span>
                        <span class="font-black truncate">${p.listingTitle}</span>
                    </div>
                    <div class="text-[11px] opacity-65 font-en mt-1">طلب شراء • ${p.time}</div>
                </div>
                <span class="spec-chip text-emerald-500">تم إرسال الطلب</span>
            </div>
        `),
        ...myListings.map(l => `
            <div class="p-3 rounded-2xl glass-panel-strong border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                        <span class="spec-chip font-en">${l.code}</span>
                        <span class="font-black truncate">${l.title}</span>
                    </div>
                    <div class="text-[11px] opacity-65 font-en mt-1">$${Number(l.price).toLocaleString()} • ${l.publishMode === "fee" ? "أجور نشر" : "عمولة"}</div>
                </div>
                ${formatStatusBadge(l.status)}
            </div>
        `),
        ...myAds.map(o => `
            <div class="p-3 rounded-2xl glass-panel-strong border border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                        <span class="spec-chip">إعلان</span>
                        <span class="font-black truncate">${o.title}</span>
                    </div>
                    <div class="text-[11px] opacity-65 font-en mt-1">${o.durationHours}س • $${Number(o.price).toLocaleString()}</div>
                </div>
                ${formatStatusBadge(o.status)}
            </div>
        `)
    ];

    const totalBadge = document.getElementById("userActivityTotalBadge");
    if (totalBadge) totalBadge.innerText = activityItems.length;

    document.getElementById("userOwnedItemsList").innerHTML = activityItems.length
        ? activityItems.join("")
        : `<div class="opacity-65 text-center py-8 font-bold">لا يوجد نشاط مسجل في حسابك بعد.</div>`;

    document.getElementById("userProfileModal").classList.remove("hidden");
}

function saveUserProfileChanges(e) {
    e.preventDefault();
    const sessionUser = getActiveUserSession();
    if (!sessionUser) return;
    const db = getDB();
    const idx = db.users.findIndex(u => u.id === sessionUser.id);
    if (idx === -1) return;

    const firstName = document.getElementById("prof_firstName").value.trim();
    const lastName = document.getElementById("prof_lastName").value.trim();
    const newUsername = document.getElementById("prof_username").value.trim();
    const newPass = document.getElementById("prof_password").value;
    const phone = document.getElementById("prof_phone").value.replace(/[^\d]/g, "").trim();
    const address = document.getElementById("prof_address").value.trim();
    const notificationsEnabled = document.getElementById("prof_notifsEnabled").checked;

    if (!phone) {
        alert("يرجى إدخال رقم هاتف صحيح.");
        return;
    }

    if (db.users.some(u => u.id !== sessionUser.id && u.username.toLowerCase() === newUsername.toLowerCase())) {
        alert("اسم المستخدم مستخدم من حساب آخر.");
        return;
    }

    db.users[idx] = {
        ...db.users[idx],
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        username: newUsername,
        pass: newPass,
        phone,
        address,
        notificationsEnabled
    };

    addAuditLog(db, newUsername, "تعديل بيانات المستخدم", `${firstName} ${lastName}`);
    saveDB(db);
    renderUserHeaderAccount();
    alert("تم حفظ التعديلات وتحديثها بنجاح.");
}

function logoutCurrentUser() {
    const user = getActiveUserSession();
    if (user) {
        const db = getDB();
        addAuditLog(db, user.username, "تسجيل خروج مستخدم", user.name);
        saveDB(db);
    }
    localStorage.removeItem("sb_active_user_session");
    closeModal("userProfileModal");
    initUserFrontend();
}

function toggleUserNotifications() {
    document.getElementById("userNotifDropdown")?.classList.toggle("hidden");
}

function renderUserNotifications() {
    const badge = document.getElementById("userNotifBadge");
    const listEl = document.getElementById("userNotifList");
    if (!badge || !listEl) return;

    const user = getActiveUserSession();
    if (!user) {
        badge.classList.add("hidden");
        listEl.innerHTML = `<div class="opacity-75 text-center py-3 space-y-2"><div>اعمل حساباً لتصلك الإشعارات والعروض فور نزولها.</div><button onclick="openUserAuthModal('register')" class="brand-accent-bg px-3 py-1 rounded-full text-[11px] font-extrabold">إنشاء حساب</button></div>`;
        return;
    }
    if (user.notificationsEnabled === false) {
        badge.classList.add("hidden");
        listEl.innerHTML = `<div class="opacity-60 text-center py-3">الإشعارات معطّلة من إعدادات حسابك.</div>`;
        return;
    }

    const db = getDB();
    const relevant = (db.userNotifications || []).filter(n => n.targetUsername === "*" || n.targetUsername === user.username);
    const unread = relevant.filter(n => !(n.readBy || []).includes(user.username)).length;

    if (unread > 0) {
        badge.innerText = unread;
        badge.classList.remove("hidden");
    } else {
        badge.classList.add("hidden");
    }

    listEl.innerHTML = relevant.length
        ? relevant.slice(0, 15).map(n => `
            <div onclick="handleUserNotifClick('${n.categoryType}')" class="p-2.5 rounded-xl glass-panel cursor-pointer hover:border-[#c94717] transition">
                <div class="font-bold leading-relaxed">${n.message}</div>
                <div class="text-[10px] opacity-55 font-en mt-1">${n.time}</div>
            </div>
        `).join("")
        : `<div class="opacity-60 text-center py-3">لا توجد إشعارات جديدة.</div>`;
}

function handleUserNotifClick(catType) {
    document.getElementById("userNotifDropdown")?.classList.add("hidden");
    if (catType === "realestate") switchMarket("realestate");
    else if (catType === "tips") showSection("tips");
    else if (catType === "services") showSection("services");
    else switchMarket("cars");
}

function markAllUserNotifsRead() {
    const user = getActiveUserSession();
    if (!user) return;
    const db = getDB();
    (db.userNotifications || []).forEach(n => {
        if (!Array.isArray(n.readBy)) n.readBy = [];
        if (!n.readBy.includes(user.username)) n.readBy.push(user.username);
    });
    saveDB(db);
    renderUserNotifications();
}

// ==========================================
// 10. شريتا (عروض لقطة) و (أجور نشر): سحب لمسي أفقي + نقاط مؤشر + ثبات بصري
// ==========================================
function startSpotlightAutoRotation() {
    clearInterval(laqtaAutoTimer);
    clearInterval(feeAutoTimer);

    laqtaAutoTimer = setInterval(() => {
        const db = getDB();
        const list = getVisibleMarketItems(db).filter(i => i.isUrgent);
        if (list.length > 1) {
            laqtaSlideIndex = (laqtaSlideIndex + 1) % list.length;
            scrollSpotlightToIndex("laqtaCarouselContainer", laqtaSlideIndex);
            updateSpotlightDots("laqtaDotsContainer", list.length, laqtaSlideIndex);
        }
    }, 4500);

    feeAutoTimer = setInterval(() => {
        const db = getDB();
        const list = getVisibleMarketItems(db).filter(i => i.publishMode === "fee");
        if (list.length > 1) {
            feeSlideIndex = (feeSlideIndex + 1) % list.length;
            scrollSpotlightToIndex("feeCarouselContainer", feeSlideIndex);
            updateSpotlightDots("feeDotsContainer", list.length, feeSlideIndex);
        }
    }, 5200);
}

function getVisibleMarketItems(db) {
    return (db.listings || []).filter(item =>
        item.status !== "pending" &&
        item.status !== "rejected" &&
        !item.hiddenFromUsers &&
        item.category === currentMarket
    );
}

function createSpotlightSlideHTML(item, badgeText) {
    const isSold = item.status === "sold";
    return `
        <div class="spotlight-slide p-0.5">
            <div onclick="openDetailsModal(${item.id})" class="rounded-2xl overflow-hidden glass-panel border border-white/15 cursor-pointer group flex flex-col justify-between">
                <div class="relative h-32 sm:h-40 overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-2 right-2 brand-accent-bg text-[9px] sm:text-[10px] font-black px-2.5 py-0.5 rounded-full shadow">${badgeText}</span>
                    <span class="absolute bottom-2 left-2 bg-black/75 text-white text-[9px] font-en font-bold px-2 py-0.5 rounded-full">${item.code}</span>
                    ${isSold ? `<div class="absolute inset-0 bg-black/75 flex items-center justify-center"><span class="bg-emerald-600 text-white font-black px-3.5 py-1 rounded-full text-xs">مباع ✓</span></div>` : ""}
                </div>
                <div class="p-2.5 sm:p-3">
                    <h3 class="font-extrabold text-xs sm:text-sm line-clamp-1">${item.title}</h3>
                    <div class="flex items-center justify-between gap-1 mt-1.5">
                        <span class="font-en font-black text-xs sm:text-base text-[#c94717]">$${Number(item.price).toLocaleString()}</span>
                        <span class="text-[10px] font-extrabold text-[#c94717]">التفاصيل ←</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderSpotlightDots(containerId, count, activeIdx, type) {
    const box = document.getElementById(containerId);
    if (!box) return;
    if (count <= 1) {
        box.innerHTML = "";
        return;
    }
    box.innerHTML = Array.from({ length: count }, (_, idx) => `
        <button type="button"
                aria-label="عرض ${idx + 1}"
                onclick="jumpSpotlightTo('${type}', ${idx})"
                class="spotlight-dot ${idx === activeIdx ? 'active' : ''}"></button>
    `).join("");
}

function updateSpotlightDots(containerId, count, activeIdx) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const dots = box.querySelectorAll(".spotlight-dot");
    dots.forEach((d, i) => d.classList.toggle("active", i === activeIdx));
}

function scrollSpotlightToIndex(viewportId, idx) {
    const vp = document.getElementById(viewportId);
    if (!vp) return;
    vp.scrollTo({
        left: idx * vp.clientWidth,
        behavior: "smooth"
    });
}

function jumpSpotlightTo(type, idx) {
    if (type === "laqta") {
        laqtaSlideIndex = idx;
        scrollSpotlightToIndex("laqtaCarouselContainer", idx);
        const list = getVisibleMarketItems(getDB()).filter(i => i.isUrgent);
        updateSpotlightDots("laqtaDotsContainer", list.length, idx);
    } else {
        feeSlideIndex = idx;
        scrollSpotlightToIndex("feeCarouselContainer", idx);
        const list = getVisibleMarketItems(getDB()).filter(i => i.publishMode === "fee");
        updateSpotlightDots("feeDotsContainer", list.length, idx);
    }
    startSpotlightAutoRotation();
}

function bindTouchSwipeToSpotlight(viewportId, type) {
    const vp = document.getElementById(viewportId);
    if (!vp || vp.dataset.swipeBound === "1") return;
    vp.dataset.swipeBound = "1";

    let scrollTimeout = null;
    vp.addEventListener("scroll", () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (!vp.clientWidth) return;
            const idx = Math.round(vp.scrollLeft / vp.clientWidth);
            const list = type === "laqta"
                ? getVisibleMarketItems(getDB()).filter(i => i.isUrgent)
                : getVisibleMarketItems(getDB()).filter(i => i.publishMode === "fee");
            if (list.length > 0) {
                const clamped = Math.max(0, Math.min(list.length - 1, idx));
                if (type === "laqta") {
                    laqtaSlideIndex = clamped;
                    updateSpotlightDots("laqtaDotsContainer", list.length, clamped);
                } else {
                    feeSlideIndex = clamped;
                    updateSpotlightDots("feeDotsContainer", list.length, clamped);
                }
            }
        }, 80);
    }, { passive: true });
}

function renderSpotlightCarousels() {
    const db = getDB();
    const visibleItems = getVisibleMarketItems(db);

    const laqtaList = visibleItems.filter(i => i.isUrgent);
    const feeList = visibleItems.filter(i => i.publishMode === "fee");

    const laqtaBox = document.getElementById("laqtaCarouselContainer");
    const feeBox = document.getElementById("feeCarouselContainer");

    if (laqtaBox) {
        if (laqtaList.length === 0) {
            laqtaBox.innerHTML = `<div class="h-36 sm:h-44 rounded-2xl glass-panel flex items-center justify-center text-center p-3 text-xs opacity-65 font-bold">لا توجد عروض لقطة حالياً</div>`;
            renderSpotlightDots("laqtaDotsContainer", 0, 0, "laqta");
        } else {
            if (laqtaSlideIndex >= laqtaList.length) laqtaSlideIndex = 0;
            laqtaBox.innerHTML = `<div class="spotlight-track">${laqtaList.map(item => createSpotlightSlideHTML(item, "لقطة")).join("")}</div>`;
            renderSpotlightDots("laqtaDotsContainer", laqtaList.length, laqtaSlideIndex, "laqta");
            bindTouchSwipeToSpotlight("laqtaCarouselContainer", "laqta");
            requestAnimationFrame(() => scrollSpotlightToIndex("laqtaCarouselContainer", laqtaSlideIndex));
        }
    }

    if (feeBox) {
        if (feeList.length === 0) {
            feeBox.innerHTML = `<div class="h-36 sm:h-44 rounded-2xl glass-panel flex items-center justify-center text-center p-3 text-xs opacity-65 font-bold">لا توجد عروض أجور نشر حالياً</div>`;
            renderSpotlightDots("feeDotsContainer", 0, 0, "fee");
        } else {
            if (feeSlideIndex >= feeList.length) feeSlideIndex = 0;
            feeBox.innerHTML = `<div class="spotlight-track">${feeList.map(item => createSpotlightSlideHTML(item, "أجور نشر")).join("")}</div>`;
            renderSpotlightDots("feeDotsContainer", feeList.length, feeSlideIndex, "fee");
            bindTouchSwipeToSpotlight("feeCarouselContainer", "fee");
            requestAnimationFrame(() => scrollSpotlightToIndex("feeCarouselContainer", feeSlideIndex));
        }
    }
}

function renderListings() {
    const db = getDB();
    let items = getVisibleMarketItems(db);

    const priceMinRaw = document.getElementById("flt_price_min")?.value;
    const priceMaxRaw = document.getElementById("flt_price_max")?.value;
    const quickQuery = (document.getElementById("flt_quick_query")?.value || "").trim().toLowerCase();

    if (priceMinRaw !== undefined && priceMinRaw !== "" && !isNaN(Number(priceMinRaw))) {
        items = items.filter(item => Number(item.price) >= Number(priceMinRaw));
    }
    if (priceMaxRaw !== undefined && priceMaxRaw !== "" && !isNaN(Number(priceMaxRaw))) {
        items = items.filter(item => Number(item.price) <= Number(priceMaxRaw));
    }
    if (quickQuery) {
        items = items.filter(item =>
            (item.code || "").toLowerCase().includes(quickQuery) ||
            (item.title || "").toLowerCase().includes(quickQuery) ||
            (item.desc || "").toLowerCase().includes(quickQuery)
        );
    }

    const activeControls = Array.from(document.querySelectorAll(".dyn-filter-control"));
    activeControls.forEach(ctrl => {
        const val = (ctrl.value || "").trim().toLowerCase();
        if (!val) return;
        const fltId = ctrl.getAttribute("data-filter-id");
        const fltLabel = (ctrl.getAttribute("data-filter-label") || "").toLowerCase();

        items = items.filter(item => {
            const customVal = item.customFields && item.customFields[fltId]
                ? String(item.customFields[fltId]).toLowerCase()
                : "";
            if (customVal && customVal.includes(val)) return true;

            const searchableBlob = [
                item.code,
                item.title,
                String(item.price),
                item.desc,
                ...Object.values(item.customFields || {})
            ].filter(Boolean).join(" ").toLowerCase();

            if (fltLabel.includes("سعر") && !isNaN(Number(val))) {
                return Number(item.price) <= Number(val);
            }
            return searchableBlob.includes(val);
        });
    });

    const badgeOuter = document.getElementById("resultsCountBadge");
    const badgeInner = document.getElementById("resultsCountBadgeInner");
    if (badgeOuter) badgeOuter.innerText = items.length;
    if (badgeInner) badgeInner.innerText = items.length;

    renderSpotlightCarousels();

    document.getElementById("listingsGrid").innerHTML = items.length
        ? items.map(createCardHTML).join("")
        : `<div class="col-span-full glass-panel rounded-3xl text-center py-12 opacity-60 font-bold text-xs">لا توجد عروض مطابقة لخيارات البحث الحالية.</div>`;
}

function createCardHTML(item) {
    const db = getDB();
    const isSold = item.status === "sold";
    const allImgs = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
    const extraCount = allImgs.length > 1 ? allImgs.length - 1 : 0;

    const fieldsDef = (db.settings.searchFilters && db.settings.searchFilters[item.category]) || [];
    const customChips = fieldsDef
        .map(f => {
            const val = item.customFields && item.customFields[f.id];
            return val ? `<span class="spec-chip truncate max-w-[110px]">${val}</span>` : "";
        })
        .filter(Boolean)
        .slice(0, 3)
        .join("");

    return `
        <div class="glass-card flex flex-col justify-between overflow-hidden group ${isSold ? 'opacity-80' : ''}">
            <div>
                <div class="relative h-32 sm:h-44 overflow-hidden m-2 rounded-xl sm:rounded-2xl cursor-pointer" onclick="openDetailsModal(${item.id})">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                    <span class="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-white text-[9px] sm:text-[10px] font-en font-bold px-2 py-0.5 rounded-full">${item.code}</span>
                    <button type="button" onclick="shareOrCopyListingLink(event, ${item.id})" title="مشاركة / نسخ رابط العرض" class="absolute top-2 left-2 w-7 h-7 rounded-full bg-black/70 hover:bg-[#c94717] text-white text-[11px] flex items-center justify-center transition shadow">
                        <i class="fa-solid fa-share-nodes"></i>
                    </button>
                    ${extraCount > 0 ? `<span class="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full"><i class="fa-regular fa-images ml-0.5"></i> +${extraCount}</span>` : ''}
                    ${isSold ? `<div class="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center"><span class="bg-emerald-600 text-white font-black px-3.5 py-1 rounded-full text-xs shadow-lg">تم البيع ✓</span></div>` : ''}
                </div>

                <div class="px-2.5 sm:px-4 pt-1">
                    <h3 class="font-extrabold text-xs sm:text-base line-clamp-1">${item.title}</h3>
                    <div class="flex flex-wrap gap-1 my-2">
                        ${customChips || `<span class="spec-chip">${item.publishMode === "fee" ? "أجور نشر" : "عمولة"}</span>`}
                    </div>
                </div>
            </div>

            <div class="px-2.5 sm:px-4 pb-2.5 sm:pb-4 pt-2 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-1">
                <div class="min-w-0">
                    <div class="text-[9px] sm:text-[10px] opacity-60 font-bold">السعر</div>
                    <div class="text-sm sm:text-lg font-extrabold font-en text-[#c94717] truncate">$${Number(item.price).toLocaleString()}</div>
                </div>
                <button onclick="openDetailsModal(${item.id})" class="bg-[#0f172a] dark:bg-[#c94717] text-white text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full hover:scale-105 transition shrink-0">
                    التفاصيل
                </button>
            </div>
        </div>
    `;
}

function openDetailsModal(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;

    const isSold = item.status === "sold";
    const shareUrl = getListingShareUrl(item);
    const fieldsDef = (db.settings.searchFilters && db.settings.searchFilters[item.category]) || [];
    const customSpecsRows = fieldsDef.map(f => {
        const val = item.customFields && item.customFields[f.id];
        if (!val) return "";
        return `
            <div class="glass-panel p-2.5 rounded-xl flex items-center justify-between text-xs">
                <span class="opacity-70 font-bold">${f.label}:</span>
                <span class="font-black">${val}</span>
            </div>
        `;
    }).filter(Boolean).join("");

    const gallery = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
    const thumbsHtml = gallery.length > 1
        ? `
            <div class="flex gap-2 overflow-x-auto pb-2 mb-4">
                ${gallery.map((imgSrc, idx) => `
                    <img src="${imgSrc}" onclick="document.getElementById('detailsHeroMainImg').src='${imgSrc}'" ondblclick="openImageLightbox('${imgSrc}')" class="w-20 h-16 rounded-xl object-cover shrink-0 cursor-pointer border-2 ${idx === 0 ? 'border-[#c94717]' : 'border-white/15'} hover:border-[#c94717] transition">
                `).join("")}
            </div>
        `
        : "";

    const actionAreaHtml = isSold
        ? `
            <div class="w-full bg-emerald-600/20 border border-emerald-500/40 text-emerald-500 font-black py-3.5 rounded-2xl text-center text-xs">
                <i class="fa-solid fa-circle-check ml-1"></i> هذا العرض مباع ولا يمكن طلبه حالياً (كود: <span class="font-en">${item.code}</span>)
            </div>
        `
        : `
            <div id="purchaseActionBox" class="space-y-3">
                <button type="button" onclick="handleRequestPurchase(${item.id})" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl text-center shadow-lg transition flex items-center justify-center gap-2 text-xs">
                    <i class="fa-brands fa-whatsapp text-lg"></i>
                    <span>طلب شراء هذا العرض عبر واتساب</span>
                </button>
            </div>
        `;

    document.getElementById("detailsModalContent").innerHTML = `
        <div class="relative h-60 sm:h-80 bg-black/40">
            <img id="detailsHeroMainImg" src="${gallery[0]}" onclick="openImageLightbox(this.src)" title="اضغط لتكبير الصورة" class="w-full h-full object-cover cursor-zoom-in">
            <span class="absolute top-4 right-4 bg-black/75 text-white font-en font-black text-xs px-3 py-1 rounded-full border border-white/20">كود العرض: ${item.code}</span>
            <div class="absolute top-4 left-4 flex items-center gap-2">
                <button type="button" onclick="shareOrCopyListingLink(event, ${item.id})" class="px-3 h-10 bg-black/65 hover:bg-[#c94717] backdrop-blur-md text-white rounded-full flex items-center gap-1.5 text-xs font-extrabold transition">
                    <i class="fa-solid fa-share-nodes"></i>
                    <span>مشاركة الرابط</span>
                </button>
                <button onclick="closeModal('detailsModal')" class="w-10 h-10 bg-black/65 backdrop-blur-md text-white rounded-full flex items-center justify-center font-bold">✕</button>
            </div>
        </div>
        <div class="p-5 sm:p-6">
            ${thumbsHtml}
            <div class="flex flex-wrap justify-between items-start gap-4 mb-3">
                <div>
                    <div class="flex items-center gap-2">
                        <h2 class="text-lg sm:text-2xl font-black">${item.title}</h2>
                        ${isSold ? `<span class="bg-emerald-600 text-white text-xs font-black px-3 py-0.5 rounded-full">مباع ✓</span>` : ""}
                    </div>
                </div>
                <div class="text-xl sm:text-2xl font-black font-en text-[#c94717]">$${Number(item.price).toLocaleString()}</div>
            </div>

            <!-- رابط مباشر للعرض لنسخه ومشاركته بسهولة -->
            <div class="glass-panel p-2.5 rounded-2xl mb-4 flex items-center justify-between gap-2 text-xs">
                <span class="font-en truncate opacity-80" dir="ltr">${shareUrl}</span>
                <button type="button" onclick="copyTextFallback('${escapeAttr(shareUrl)}')" class="brand-accent-bg px-3 py-1 rounded-xl text-[11px] font-extrabold shrink-0">نسخ الرابط</button>
            </div>

            ${customSpecsRows ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">${customSpecsRows}</div>` : ""}

            ${item.desc ? `<p class="text-xs opacity-85 glass-panel p-4 rounded-2xl mb-5 leading-relaxed">${item.desc}</p>` : ""}

            ${actionAreaHtml}
        </div>
    `;
    document.getElementById("detailsModal").classList.remove("hidden");
}

function handleRequestPurchase(listingId) {
    const db = getDB();
    const item = db.listings.find(i => i.id === listingId);
    if (!item || item.status === "sold") return;

    const user = getActiveUserSession();
    const buyerName = user ? `${user.firstName} ${user.lastName}` : "زائر";
    const buyerUsername = user ? user.username : "زائر";

    const waNumber = item.category === "cars"
        ? (db.settings.carsPurchaseWhatsapp || db.settings.whatsappNumbers[0]?.number || "")
        : (db.settings.realestatePurchaseWhatsapp || db.settings.whatsappNumbers[1]?.number || db.settings.whatsappNumbers[0]?.number || "");

    const cleanWa = String(waNumber).replace(/[^\d]/g, "");
    const listingUrl = getListingShareUrl(item);
    const waMsg = encodeURIComponent(`مرحباً إدارة SAYARTO & BAYTO، أرغب بشراء العرض:
- رمز العرض: ${item.code}
- العرض: ${item.title}
- السعر: $${Number(item.price).toLocaleString()}
- رابط العرض: ${listingUrl}`);
    const waUrl = cleanWa ? `https://wa.me/${cleanWa}?text=${waMsg}` : "";

    db.purchaseRequests = db.purchaseRequests || [];
    db.purchaseRequests.unshift({
        id: Date.now(),
        listingId: item.id,
        listingCode: item.code,
        listingTitle: item.title,
        listingUrl,
        buyerName,
        buyerUsername,
        time: nowStamp()
    });

    addAuditLog(db, buyerUsername, "طلب شراء عرض وإصدار كود", `الكود: ${item.code} • ${item.title}`);
    pushAdminNotification(db, `طلب شراء جديد على العرض (${item.title}) بكود (${item.code}) من (${buyerName})`, "active", "");
    saveDB(db);

    const box = document.getElementById("purchaseActionBox");
    if (box) {
        box.innerHTML = `
            <div class="glass-panel p-4 rounded-2xl border border-emerald-500/40 text-center space-y-2.5">
                <div class="text-xs font-bold text-emerald-500">تم تسجيل طلبك وإرفاق رمز العرض ورابطه</div>
                <div class="text-xl font-black font-en tracking-wider text-[#c94717] bg-black/10 dark:bg-white/5 py-2 rounded-xl select-all">${item.code}</div>
                <div class="text-[11px] font-en break-all opacity-75" dir="ltr">${listingUrl}</div>
                ${waUrl ? `
                    <a href="${waUrl}" target="_blank" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-2xl text-center shadow-lg transition flex items-center justify-center gap-2 text-xs">
                        <i class="fa-brands fa-whatsapp text-lg"></i>
                        <span>فتح واتساب مع الكود والرابط (${item.code})</span>
                    </a>
                ` : `<div class="text-xs opacity-70">لم يتم تعيين رقم واتساب للشراء في إعدادات الإدارة بعد.</div>`}
            </div>
        `;
    }
    if (waUrl) window.open(waUrl, "_blank");
}

function closeModal(id) {
    document.getElementById(id)?.classList.add("hidden");
}

// ==========================================
// 11. إضافة عرض من المستخدم (القسم ثابت + نظام النشر ثابت + خيارات الدفع عند أجور نشر)
// ==========================================
function openAddModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("لا يمكنك إضافة عرض إلا بعد إنشاء حساب أو تسجيل الدخول.");
        openUserAuthModal("register");
        return;
    }
    setActiveTopNav("add");
    userListingImages = [];
    userListingCoverIndex = 0;
    renderUserListingImagesPreview();
    document.getElementById("add_ownerName").value = `${user.firstName} ${user.lastName}`;
    document.getElementById("add_ownerPhone").value = String(user.phone || "").replace(/[^\d]/g, "");

    const db = getDB();
    populatePaymentMethodSelect(document.getElementById("add_feePaymentMethod"), db);
    toggleAddFormFields();
    toggleListingFeePaymentBox();
    document.getElementById("addListingModal").classList.remove("hidden");
}

function toggleListingFeePaymentBox() {
    const mode = document.getElementById("add_publishMode")?.value;
    const box = document.getElementById("addFeePaymentBox");
    if (!box) return;
    const isFee = mode === "fee";
    box.classList.toggle("hidden", !isFee);
    if (isFee) updateAddFeePaymentDetails();
}

function updateAddFeePaymentDetails() {
    const db = getDB();
    const sel = document.getElementById("add_feePaymentMethod");
    const val = (sel?.value || "").toLowerCase();
    const label = (sel?.options[sel.selectedIndex]?.getAttribute("data-name") || "").toLowerCase();
    const isSham = val.includes("sham") || label.includes("شام");
    const infoBox = document.getElementById("addFeeShamcashInfo");
    if (!infoBox) return;
    infoBox.classList.toggle("hidden", !isSham);
    if (isSham) {
        const acc = db.settings.shamcashAccount || "";
        document.getElementById("addFeeShamcashAcc").innerText = acc || "حسب إعدادات الإدارة";
        const qrEl = document.getElementById("addFeeShamcashQr");
        qrEl.src = db.settings.shamcashQrImage
            ? db.settings.shamcashQrImage
            : (acc ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent("SHAMCASH:" + acc)}` : "");
    }
}

function renderDynamicFieldsForForm(containerId, category, controlClass) {
    const db = getDB();
    const box = document.getElementById(containerId);
    if (!box) return;
    const fields = (db.settings.searchFilters && db.settings.searchFilters[category]) || [];

    if (fields.length === 0) {
        box.innerHTML = `<div class="col-span-full text-center text-xs opacity-65 py-2">لا توجد مربعات مواصفات إضافية محددة من الإدارة لهذا القسم.</div>`;
        return;
    }

    box.innerHTML = fields.map(f => {
        const reqAttr = f.required ? "required" : "";
        const reqBadge = f.required ? `<span class="text-[#c94717]">*</span>` : `<span class="opacity-50 font-normal">(اختياري)</span>`;
        if (f.type === "select") {
            const opts = (f.options || []).map(o => `<option value="${escapeAttr(o)}">${o}</option>`).join("");
            return `
                <div>
                    <label class="block text-[11px] font-extrabold mb-1">${f.label} ${reqBadge}</label>
                    <select ${reqAttr} class="glass-input w-full ${controlClass}" data-filter-id="${f.id}">
                        <option value="">اختر ${f.label}...</option>
                        ${opts}
                    </select>
                </div>
            `;
        }
        return `
            <div>
                <label class="block text-[11px] font-extrabold mb-1">${f.label} ${reqBadge}</label>
                <input type="${f.type === 'number' ? 'number' : 'text'}" ${reqAttr} placeholder="${escapeAttr(f.label)}" class="glass-input w-full ${controlClass}" data-filter-id="${f.id}">
            </div>
        `;
    }).join("");
}

function toggleAddFormFields() {
    const cat = document.getElementById("add_category").value;
    renderDynamicFieldsForForm("addDynamicCustomFields", cat, "add-custom-field");
}

function submitNewListing(e) {
    e.preventDefault();
    const activeUser = getActiveUserSession();
    if (!activeUser) {
        alert("يجب أن يكون لديك حساب مسجل للنشر.");
        closeModal("addListingModal");
        openUserAuthModal("register");
        return;
    }

    const ownerPhone = document.getElementById("add_ownerPhone").value.replace(/[^\d]/g, "").trim();
    if (!ownerPhone) {
        alert("يرجى إدخال رقم هاتف صحيح (أرقام فقط).");
        return;
    }

    const db = getDB();
    const cat = document.getElementById("add_category").value;
    const publishMode = document.getElementById("add_publishMode").value;
    const paySel = document.getElementById("add_feePaymentMethod");
    const feePaymentMethod = publishMode === "fee" && paySel
        ? (paySel.options[paySel.selectedIndex]?.getAttribute("data-name") || paySel.value)
        : "";
    const feeTxRef = publishMode === "fee" ? (document.getElementById("add_feeTxRef")?.value || "").trim() : "";

    const defaultFallbackImg = cat === "cars"
        ? "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=900&q=85"
        : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85";

    let orderedImages = [...userListingImages];
    if (orderedImages.length > 0 && userListingCoverIndex > 0 && userListingCoverIndex < orderedImages.length) {
        const [coverImg] = orderedImages.splice(userListingCoverIndex, 1);
        orderedImages.unshift(coverImg);
    }
    if (orderedImages.length === 0) {
        orderedImages = [defaultFallbackImg];
    }

    const customFieldsData = {};
    document.querySelectorAll(".add-custom-field").forEach(el => {
        const fid = el.getAttribute("data-filter-id");
        if (fid && el.value.trim()) customFieldsData[fid] = el.value.trim();
    });

    const newCode = generateListingCode(db);
    const newItem = {
        id: Date.now(),
        code: newCode,
        category: cat,
        status: "pending",
        isUrgent: false,
        publishMode,
        feePaymentMethod,
        feeTxRef,
        hiddenFromUsers: false,
        title: document.getElementById("add_title").value.trim(),
        price: Number(document.getElementById("add_price").value),
        image: orderedImages[0],
        images: orderedImages,
        customFields: customFieldsData,
        desc: document.getElementById("add_desc").value.trim(),
        ownerName: document.getElementById("add_ownerName").value.trim(),
        ownerPhone,
        ownerUsername: activeUser.username,
        createdAt: nowStamp(),
        createdBy: activeUser.username,
        addedByAdmin: false,
        approvedBy: "",
        approvedAt: ""
    };

    db.listings.unshift(newItem);
    addAuditLog(db, activeUser.username, "إضافة طلب عرض جديد", `${newItem.title} (${newCode}) • ${publishMode === "fee" ? "أجور نشر" : "عمولة"}`);
    pushAdminNotification(db, `طلب إضافة (${newItem.title}) بكود (${newCode}) [${publishMode === "fee" ? "أجور نشر" : "عمولة"}]`, "requests", publishMode === "fee" ? "fee" : cat);
    saveDB(db);

    closeModal("addListingModal");
    e.target.reset();
    userListingImages = [];
    userListingCoverIndex = 0;
    alert(`تم إرسال طلب العرض إلى الإدارة بنجاح.\nكود العرض الخاص بك: ${newCode}`);
}

// ==========================================
// 12. المهن والنصائح للمستخدم
// ==========================================
function openUserServiceModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً لتتمكن من تقديم طلب إضافة مهنة.");
        openUserAuthModal("register");
        return;
    }
    document.getElementById("usr_srv_phone").value = String(user.phone || "").replace(/[^\d]/g, "");
    document.getElementById("userServiceModal").classList.remove("hidden");
}

function submitUserServiceRequest(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) return;
    const category = document.getElementById("usr_srv_cat").value;
    const name = document.getElementById("usr_srv_name").value.trim();
    const job = document.getElementById("usr_srv_job").value.trim();
    const city = document.getElementById("usr_srv_city").value.trim();
    const phone = document.getElementById("usr_srv_phone").value.replace(/[^\d]/g, "").trim();
    const details = document.getElementById("usr_srv_details").value.trim();

    const db = getDB();
    db.services.unshift({
        id: Date.now(),
        category,
        status: "pending",
        name,
        job,
        city,
        phone,
        details,
        createdBy: user.username,
        addedByAdmin: false,
        createdAt: nowStamp(),
        approvedBy: "",
        approvedAt: ""
    });

    addAuditLog(db, user.username, "طلب إضافة مهنة", `${name} (${job})`);
    pushAdminNotification(db, `طلب إضافة مهنة جديدة (${name})`, "requests", "services");
    saveDB(db);

    closeModal("userServiceModal");
    e.target.reset();
    alert("تم إرسال طلب إضافة المهنة إلى الإدارة.");
}

function openUserTipModal() {
    const user = getActiveUserSession();
    if (!user) {
        alert("يجب إنشاء حساب أو تسجيل الدخول أولاً لتتمكن من تقديم طلب إضافة نصيحة.");
        openUserAuthModal("register");
        return;
    }
    document.getElementById("userTipModal").classList.remove("hidden");
}

function submitUserTip(e) {
    e.preventDefault();
    const user = getActiveUserSession();
    if (!user) return;
    const db = getDB();
    const category = document.getElementById("user_tip_cat").value;
    const title = document.getElementById("user_tip_title").value.trim();
    const body = document.getElementById("user_tip_body").value.trim();

    db.tips.unshift({
        id: Date.now(),
        category,
        title,
        body,
        status: "pending",
        createdBy: user.username,
        addedByAdmin: false,
        createdAt: nowStamp(),
        approvedBy: "",
        approvedAt: ""
    });

    addAuditLog(db, user.username, "إضافة نصيحة من المستخدم", title);
    pushAdminNotification(db, `أضاف المستخدم (${user.name}) نصيحة (${title})`, "requests", "tips");
    saveDB(db);
    closeModal("userTipModal");
    e.target.reset();
    alert("تم إرسال طلب النصيحة إلى الإدارة.");
}

function showSection(sec) {
    document.getElementById("mainMarketSection").classList.add("hidden");
    document.getElementById("heroSection").classList.add("hidden");
    document.getElementById("servicesSection").classList.add("hidden");
    document.getElementById("tipsSection").classList.add("hidden");

    if (sec === "home") {
        document.getElementById("mainMarketSection").classList.remove("hidden");
        document.getElementById("heroSection").classList.remove("hidden");
        setActiveTopNav(currentMarket);
    } else if (sec === "services") {
        document.getElementById("servicesSection").classList.remove("hidden");
        setActiveTopNav("services");
        renderServicesAndTips();
    } else if (sec === "tips") {
        document.getElementById("tipsSection").classList.remove("hidden");
        setActiveTopNav("tips");
        renderServicesAndTips();
    }
}

function switchServicesCategory(cat) {
    currentServicesCat = cat;
    document.getElementById("srvCatBtn_cars")?.classList.toggle("active", cat === "cars");
    document.getElementById("srvCatBtn_realestate")?.classList.toggle("active", cat === "realestate");
    renderServicesAndTips();
}

function switchTipsCategory(cat) {
    currentTipsCat = cat;
    ["all", "cars", "realestate"].forEach(c => {
        document.getElementById(`tipCatBtn_${c}`)?.classList.toggle("active", c === cat);
    });
    renderServicesAndTips();
}

function renderServicesAndTips() {
    const db = getDB();
    const approvedServices = (db.services || []).filter(s =>
        (!s.status || s.status === "approved") &&
        ((s.category || "cars") === currentServicesCat)
    );

    const srvGrid = document.getElementById("servicesGrid");
    if (srvGrid) {
        srvGrid.innerHTML = approvedServices.length
            ? approvedServices.map(s => `
                <div class="glass-card p-3.5 sm:p-5 flex flex-col justify-between">
                    <div>
                        <div class="flex flex-wrap items-center justify-between gap-1">
                            <span class="text-[10px] sm:text-[11px] font-extrabold bg-[#c94717]/15 text-[#c94717] px-2.5 py-0.5 rounded-full">${s.job}</span>
                            <span class="spec-chip">${(s.category || "cars") === "realestate" ? "عقارات" : "سيارات"}</span>
                        </div>
                        <h3 class="font-black text-sm sm:text-base mt-2.5">${s.name}</h3>
                        <p class="text-[11px] sm:text-xs opacity-75 mt-1 font-bold"><i class="fa-solid fa-location-dot text-[#c94717] ml-1"></i> ${s.city}</p>
                        ${s.details ? `<p class="text-[11px] opacity-80 mt-2 p-2.5 rounded-xl glass-panel leading-relaxed">${s.details}</p>` : ""}
                    </div>
                    <a href="tel:${s.phone}" class="mt-3 block text-center bg-[#0f172a] dark:bg-[#c94717] text-white text-xs font-extrabold py-2 rounded-full font-en hover:scale-[1.02] transition">
                        <i class="fa-solid fa-phone ml-1"></i> ${s.phone}
                    </a>
                </div>
            `).join("")
            : `<div class="col-span-full glass-panel rounded-3xl p-10 text-center text-xs opacity-70 font-bold">لا توجد مهن مسجلة في هذا القسم حالياً.</div>`;
    }

    const approvedTips = (db.tips || []).filter(t =>
        (!t.status || t.status === "approved") &&
        (currentTipsCat === "all" || t.category === currentTipsCat)
    );

    const tipsGrid = document.getElementById("tipsGrid");
    if (tipsGrid) {
        tipsGrid.innerHTML = approvedTips.length
            ? approvedTips.map(t => `
                <div class="glass-card p-5">
                    <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#c94717]/15 text-[#c94717]">${t.category === "realestate" ? "نصائح العقارات" : "نصائح السيارات"}</span>
                    <h3 class="font-black text-base text-[#c94717] mt-2 mb-1.5">${t.title}</h3>
                    <p class="text-xs opacity-85 leading-relaxed">${t.body}</p>
                </div>
            `).join("")
            : `<div class="col-span-full glass-panel rounded-3xl p-10 text-center text-xs opacity-70 font-bold">لا توجد نصائح في هذا القسم حالياً.</div>`;
    }
}

// ==========================================
// 13. منطق لوحة التحكم + الشريط الجانبي وتفرعاته + العناوين القابلة للتوسيع
// ==========================================
let loggedAdmin = null;
let currentUserSubTab = "active";
let currentReqSubTab = "all";
let currentActiveSubTab = "all";
let tempNewFilterOptions = [];

function hasPerm(permKey) {
    if (!loggedAdmin) return false;
    if (loggedAdmin.isSuper || loggedAdmin.roleMode === "full") return true;
    return Boolean(loggedAdmin.perms && loggedAdmin.perms[permKey]);
}

function toggleAdminSidebar() {
    const sb = document.getElementById("adminGlassSidebar");
    const arrow = document.getElementById("sidebarArrowIcon");
    if (!sb) return;
    const isExp = sb.classList.toggle("expanded");
    if (arrow) {
        arrow.className = isExp ? "fa-solid fa-angles-right" : "fa-solid fa-angles-left";
    }
}

function handleSidebarParentClick(tabName, submenuId, btn) {
    switchAdminTab(tabName, btn);
    const sb = document.getElementById("adminGlassSidebar");
    const arrow = document.getElementById("sidebarArrowIcon");
    if (sb && !sb.classList.contains("expanded")) {
        sb.classList.add("expanded");
        if (arrow) arrow.className = "fa-solid fa-angles-right";
    }
    const sub = document.getElementById(submenuId);
    if (sub) sub.classList.toggle("hidden");
}

function selectAdminSubBranch(tabName, subKey) {
    switchAdminTab(tabName);
    if (tabName === "requests") {
        currentReqSubTab = subKey;
        document.querySelectorAll(".req-sub-btn").forEach(b => b.classList.toggle("active", b.getAttribute("onclick")?.includes(`'${subKey}'`)));
    } else if (tabName === "active") {
        currentActiveSubTab = subKey;
        document.querySelectorAll(".act-sub-btn").forEach(b => b.classList.toggle("active", b.getAttribute("onclick")?.includes(`'${subKey}'`)));
    }
    renderAdminDashboard();
}

function selectAdminUserBranch(subKey) {
    switchAdminTab("users");
    switchUserSubTab(subKey);
}

function handleAdminLogin(e) {
    e.preventDefault();
    const u = document.getElementById("adm_user").value.trim();
    const p = document.getElementById("adm_pass").value;
    const db = getDB();
    const found = db.admins.find(a => a.username === u && a.pass === p && a.status !== "suspended");
    if (!found) {
        alert("بيانات الدخول غير صحيحة أو الحساب موقوف.");
        return;
    }
    found.lastLogin = nowStamp();
    addAuditLog(db, found.username, "دخول إلى لوحة الإدارة", found.name);
    saveDB(db);

    loggedAdmin = found;
    sessionStorage.setItem("sb_admin_session", JSON.stringify(found));
    checkAdminSession();
}

function checkAdminSession() {
    const saved = sessionStorage.getItem("sb_admin_session");
    if (!saved) return;
    const parsed = JSON.parse(saved);
    const db = getDB();
    const fresh = db.admins.find(a => a.id === parsed.id && a.status !== "suspended");
    if (!fresh) {
        sessionStorage.removeItem("sb_admin_session");
        return;
    }
    loggedAdmin = fresh;
    document.getElementById("adminLoginScreen").classList.add("hidden");
    document.getElementById("adminDashboard").classList.remove("hidden");
    document.getElementById("currentAdminBadge").innerText = `${loggedAdmin.name} (${loggedAdmin.isSuper || loggedAdmin.roleMode === "full" ? "صلاحيات كاملة" : "مشرف بصلاحيات جزئية"})`;

    const tabPermRules = {
        requests: hasPerm("req_view"),
        active: hasPerm("act_view"),
        direct_add: hasPerm("dir_add"),
        listing_fields: hasPerm("fields_manage"),
        promos: hasPerm("promo_view") || hasPerm("promo_manage") || hasPerm("promo_pricing"),
        users: hasPerm("users_view") || hasPerm("users_manage"),
        supervisors: loggedAdmin.isSuper || loggedAdmin.roleMode === "full",
        cms: hasPerm("cms_manage"),
        preview: true,
        audit: hasPerm("audit_view")
    };

    let firstAllowedTab = null;
    Object.entries(tabPermRules).forEach(([tabKey, allowed]) => {
        const btn = document.getElementById(`sideBtn_${tabKey}`);
        if (btn) btn.classList.toggle("hidden", !allowed);
        if (allowed && !firstAllowedTab) firstAllowedTab = tabKey;
    });

    document.getElementById("admStatViewsCard")?.classList.toggle("hidden", !hasPerm("stats_views"));
    document.getElementById("admStatUsersCard")?.classList.toggle("hidden", !hasPerm("users_view"));

    applySiteLogos();
    toggleDirectAddFields();
    if (firstAllowedTab) switchAdminTab(firstAllowedTab);
    renderAdminDashboard();
}

function logoutAdmin() {
    if (loggedAdmin) {
        const db = getDB();
        addAuditLog(db, loggedAdmin.username, "خروج من لوحة الإدارة", "");
        saveDB(db);
    }
    sessionStorage.removeItem("sb_admin_session");
    location.reload();
}

function switchAdminTab(tabName, btn = null) {
    document.querySelectorAll(".admin-tab").forEach(t => t.classList.add("hidden"));
    document.getElementById("tab_" + tabName)?.classList.remove("hidden");
    document.querySelectorAll(".sidebar-nav-item").forEach(b => b.classList.remove("active"));
    if (btn) {
        btn.classList.add("active");
    } else {
        document.getElementById(`sideBtn_${tabName}`)?.classList.add("active");
    }
    if (tabName === "preview") refreshSitePreview();
}

function refreshSitePreview() {
    const frame = document.getElementById("sitePreviewFrame");
    if (frame) frame.src = "index.html?preview=" + Date.now();
}

function toggleAdminNotifications() {
    document.getElementById("adminNotifDropdown")?.classList.toggle("hidden");
}

function renderAdminNotifications() {
    const db = getDB();
    const list = db.adminNotifications || [];
    const unread = list.filter(n => !n.read).length;
    const badge = document.getElementById("adminNotifBadge");
    if (badge) {
        if (unread > 0) {
            badge.innerText = unread;
            badge.classList.remove("hidden");
        } else {
            badge.classList.add("hidden");
        }
    }

    const container = document.getElementById("adminNotifList");
    if (!container) return;
    container.innerHTML = list.length
        ? list.slice(0, 20).map(n => `
            <div onclick="openAdminNotifTarget('${n.id}', '${n.targetTab}', '${n.targetSubTab || ""}')" class="p-2.5 rounded-xl glass-panel cursor-pointer hover:border-[#c94717] transition ${!n.read ? 'border border-[#c94717]/40' : 'opacity-70'}">
                <div class="font-bold leading-relaxed">${n.message}</div>
                <div class="text-[10px] opacity-55 font-en mt-1">${n.time}</div>
            </div>
        `).join("")
        : `<div class="opacity-60 text-center py-3">لا توجد إشعارات.</div>`;
}

function openAdminNotifTarget(notifId, targetTab, targetSubTab) {
    const db = getDB();
    const found = (db.adminNotifications || []).find(n => String(n.id) === String(notifId));
    if (found) found.read = true;
    saveDB(db);
    document.getElementById("adminNotifDropdown")?.classList.add("hidden");
    if (targetTab) switchAdminTab(targetTab);
    if (targetSubTab && targetTab === "users") switchUserSubTab(targetSubTab);
    if (targetSubTab && targetTab === "requests") {
        currentReqSubTab = targetSubTab;
        document.querySelectorAll(".req-sub-btn").forEach(b => b.classList.toggle("active", b.getAttribute("onclick")?.includes(`'${targetSubTab}'`)));
    }
    renderAdminDashboard();
}

function markAllAdminNotifsRead() {
    const db = getDB();
    (db.adminNotifications || []).forEach(n => n.read = true);
    saveDB(db);
    renderAdminDashboard();
}

function switchReqSubTab(sub, btn = null) {
    currentReqSubTab = sub;
    document.querySelectorAll(".req-sub-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderAdminDashboard();
}

function switchActiveSubTab(sub, btn = null) {
    currentActiveSubTab = sub;
    document.querySelectorAll(".act-sub-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderAdminDashboard();
}

function findUserAccountInfo(db, usernameOrOwner) {
    if (!usernameOrOwner) return null;
    return db.users.find(u => u.username === usernameOrOwner || u.name === usernameOrOwner) || null;
}

function renderAdminGalleryThumbnails(item) {
    const gallery = Array.isArray(item.images) && item.images.length ? item.images : [item.image];
    return `
        <div class="flex flex-wrap gap-1.5 mt-2">
            ${gallery.map((src, idx) => `
                <div class="relative">
                    <img src="${src}" onclick="openImageLightbox('${src}')" title="اضغط لتكبير الصورة" class="w-16 h-14 rounded-xl object-cover cursor-zoom-in border ${idx === 0 ? 'border-[#c94717]' : 'border-white/15'} hover:scale-105 transition">
                    ${idx === 0 ? `<span class="absolute bottom-0.5 right-0.5 brand-accent-bg text-[8px] px-1 rounded">واجهة</span>` : ""}
                </div>
            `).join("")}
        </div>
    `;
}

function renderCustomFieldsSummary(db, item) {
    const fieldsDef = (db.settings.searchFilters && db.settings.searchFilters[item.category]) || [];
    const chips = fieldsDef.map(f => {
        const val = item.customFields && item.customFields[f.id];
        return val ? `<span class="spec-chip">${f.label}: <b>${val}</b></span>` : "";
    }).filter(Boolean).join(" ");
    return chips ? `<div class="flex flex-wrap gap-1 mt-1.5">${chips}</div>` : "";
}

function toggleAccordionDetails(panelId) {
    document.getElementById(panelId)?.classList.toggle("hidden");
}

function renderAdminDashboard() {
    const db = getDB();
    const pendingListings = db.listings.filter(i => i.status === "pending");
    const pendingAds = (db.promoOrders || []).filter(o => o.status === "pending");
    const pendingServices = (db.services || []).filter(s => s.status === "pending");
    const pendingTips = (db.tips || []).filter(t => t.status === "pending");

    const approvedListings = db.listings.filter(i => i.status !== "pending" && i.status !== "rejected");
    const approvedServices = (db.services || []).filter(s => !s.status || s.status === "approved");
    const approvedTips = (db.tips || []).filter(t => !t.status || t.status === "approved");

    document.getElementById("admStatPending").innerText = pendingListings.length + pendingAds.length + pendingServices.length + pendingTips.length;
    document.getElementById("admStatActive").innerText = approvedListings.length + approvedServices.length + approvedTips.length;
    document.getElementById("admStatViews").innerText = Number(db.realViews || 0).toLocaleString();
    document.getElementById("admStatUniqueDevices").innerText = `أجهزة فريدة: ${(db.uniqueDeviceIds || []).length}`;
    const nonDeletedUsers = db.users.filter(u => u.status !== "deleted");
    document.getElementById("admStatUsers").innerText = nonDeletedUsers.length;
    document.getElementById("admStatVisitorsCount").innerText = `زوار: ${(db.guestSessions || []).length}`;

    renderAdminNotifications();

    // --- 1. قسم الطلبات ---
    let reqCards = [];
    if (hasPerm("req_view")) {
        if (currentReqSubTab === "all" || currentReqSubTab === "ads") {
            pendingAds.forEach(o => {
                const acc = findUserAccountInfo(db, o.accountUsername);
                reqCards.push(`
                    <div class="glass-panel p-4 sm:p-5 rounded-3xl flex flex-col md:flex-row justify-between gap-4 border border-[#c94717]/25">
                        <div class="flex flex-col sm:flex-row gap-4 text-xs">
                            <img src="${o.image}" onclick="openImageLightbox('${o.image}')" class="w-28 h-24 rounded-2xl object-cover shrink-0 border border-white/10 cursor-zoom-in">
                            <div class="space-y-1">
                                <span class="brand-accent-bg px-2.5 py-0.5 rounded-full text-[10px] font-black">طلب إعلان • ${o.paymentMethod || "غير محدد"}</span>
                                <div class="font-black text-sm mt-1">${o.desc || o.title}</div>
                                <div>المدة: <b class="font-en">${o.durationHours} ساعة</b> • التكرار: <b class="font-en">${o.repeatCount || 1}</b> • السعر: <b class="font-en text-[#c94717]">$${Number(o.price).toLocaleString()}</b></div>
                                <div>المعلن: <b>${o.contactName}</b> • الهاتف: <b class="font-en">${o.contactPhone}</b></div>
                                <div class="opacity-75">الحساب: ${acc ? `<b>${acc.name}</b> (@${acc.username})` : `<b>${o.accountName || "زائر"}</b>`}</div>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-2 shrink-0">
                            ${hasPerm("promo_manage") ? `
                                <button onclick="approvePromoOrder(${o.id}, false)" class="bg-emerald-600 text-white text-xs font-extrabold px-4 py-2 rounded-full">اعتماد للشريط</button>
                                <button onclick="approvePromoOrder(${o.id}, true)" class="brand-accent-bg text-xs font-extrabold px-4 py-2 rounded-full">اعتماد وتثبيت</button>
                                <button onclick="rejectPromoOrder(${o.id})" class="bg-rose-600/20 text-rose-500 text-xs font-extrabold px-3.5 py-2 rounded-full">رفض</button>
                            ` : ""}
                        </div>
                    </div>
                `);
            });
        }

        const listingSource = currentReqSubTab === "cars"
            ? pendingListings.filter(i => i.category === "cars")
            : currentReqSubTab === "realestate"
                ? pendingListings.filter(i => i.category === "realestate")
                : currentReqSubTab === "fee"
                    ? pendingListings.filter(i => i.publishMode === "fee")
                    : (currentReqSubTab === "all" ? pendingListings : []);

        listingSource.forEach(item => {
            const acc = findUserAccountInfo(db, item.createdBy || item.ownerUsername);
            reqCards.push(`
                <div class="glass-panel p-4 sm:p-5 rounded-3xl flex flex-col md:flex-row justify-between gap-4">
                    <div class="flex flex-col sm:flex-row gap-4 text-xs">
                        <img src="${item.image}" onclick="openImageLightbox('${item.image}')" class="w-28 h-24 rounded-2xl object-cover shrink-0 border border-white/10 cursor-zoom-in">
                        <div class="space-y-1">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="bg-amber-500/20 text-amber-500 text-[10px] font-black px-2.5 py-0.5 rounded-full">${item.category === "cars" ? "طلب عرض سيارة" : "طلب عرض عقار"}</span>
                                <span class="spec-chip font-en">${item.code}</span>
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${item.publishMode === "fee" ? "brand-accent-bg" : "nav-pill"}">${item.publishMode === "fee" ? `أجور نشر${item.feePaymentMethod ? ` (${item.feePaymentMethod})` : ""}` : "عمولة"}</span>
                            </div>
                            <h3 class="font-black text-sm mt-1">${item.title} — <span class="text-[#c94717] font-en">$${Number(item.price).toLocaleString()}</span></h3>
                            ${renderCustomFieldsSummary(db, item)}
                            <div class="opacity-80">${item.desc || ""}</div>
                            <div>المالك: <b>${item.ownerName}</b> • الهاتف: <b class="font-en">${item.ownerPhone}</b></div>
                            <div class="opacity-75">الحساب: ${acc ? `<b>${acc.name}</b> (@${acc.username})` : `<b>${item.createdBy}</b>`}</div>
                            ${renderAdminGalleryThumbnails(item)}
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        ${hasPerm("req_approve") ? `<button onclick="approveListing(${item.id})" class="bg-emerald-600 text-white text-xs font-extrabold px-5 py-2.5 rounded-full">موافقة ونشر</button>` : ""}
                        ${hasPerm("req_reject") ? `<button onclick="deleteListing(${item.id})" class="bg-rose-600/20 text-rose-500 text-xs font-extrabold px-4 py-2.5 rounded-full">رفض</button>` : ""}
                    </div>
                </div>
            `);
        });

        if (currentReqSubTab === "all" || currentReqSubTab === "services") {
            pendingServices.forEach(s => {
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-3xl flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div class="space-y-1">
                            <span class="bg-amber-500/20 text-amber-500 font-black px-2.5 py-0.5 rounded-full text-[10px]">طلب مهنة • ${(s.category || "cars") === "realestate" ? "عقارات" : "سيارات"}</span>
                            <div class="font-black text-sm mt-1">${s.name} — ${s.job}</div>
                            <div class="opacity-80">${s.city} • الهاتف: <b class="font-en">${s.phone}</b></div>
                        </div>
                        <div class="flex gap-2">
                            ${hasPerm("req_approve") ? `<button onclick="approveServiceRequest(${s.id})" class="bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-full">موافقة ونشر</button>` : ""}
                            ${hasPerm("req_reject") ? `<button onclick="deleteServiceItem(${s.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3.5 py-2 rounded-full">رفض</button>` : ""}
                        </div>
                    </div>
                `);
            });
        }

        if (currentReqSubTab === "all" || currentReqSubTab === "tips") {
            pendingTips.forEach(t => {
                reqCards.push(`
                    <div class="glass-panel p-4 rounded-3xl flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div class="space-y-1 max-w-2xl">
                            <span class="bg-amber-500/20 text-amber-500 font-black px-2.5 py-0.5 rounded-full text-[10px]">طلب نصيحة</span>
                            <div class="font-black text-sm mt-1">${t.title}</div>
                            <div class="opacity-80">${t.body}</div>
                        </div>
                        <div class="flex gap-2">
                            ${hasPerm("req_approve") ? `<button onclick="approveTipRequest(${t.id})" class="bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-full">موافقة ونشر</button>` : ""}
                            ${hasPerm("req_reject") ? `<button onclick="deleteTipItem(${t.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3.5 py-2 rounded-full">رفض</button>` : ""}
                        </div>
                    </div>
                `);
            });
        }
    }

    document.getElementById("pendingListContainer").innerHTML = reqCards.length
        ? reqCards.join("")
        : `<div class="glass-panel p-10 rounded-3xl text-center opacity-60 text-xs font-bold">لا توجد طلبات معلقة في هذا القسم.</div>`;

    // --- 2. قسم العروض والمثبتة (عناوين مرتبة قابلة للتوسيع + تعديل مدمج داخل الصفحة) ---
    let activeCards = [];
    const codeSearchQuery = (document.getElementById("adminListingCodeSearch")?.value || "").trim().toLowerCase();

    if (hasPerm("act_view")) {
        let filteredListings = approvedListings;
        if (currentActiveSubTab === "cars") filteredListings = approvedListings.filter(i => i.category === "cars");
        else if (currentActiveSubTab === "realestate") filteredListings = approvedListings.filter(i => i.category === "realestate");
        else if (currentActiveSubTab === "laqta") filteredListings = approvedListings.filter(i => i.isUrgent);
        else if (currentActiveSubTab === "fee") filteredListings = approvedListings.filter(i => i.publishMode === "fee");
        else if (currentActiveSubTab === "sold") filteredListings = approvedListings.filter(i => i.status === "sold");
        else if (currentActiveSubTab === "hidden") filteredListings = approvedListings.filter(i => i.hiddenFromUsers);
        else if (currentActiveSubTab === "admin_added") filteredListings = approvedListings.filter(i => i.addedByAdmin);
        else if (currentActiveSubTab === "services" || currentActiveSubTab === "tips") filteredListings = [];

        if (codeSearchQuery) {
            filteredListings = filteredListings.filter(i =>
                (i.code || "").toLowerCase().includes(codeSearchQuery) ||
                (i.title || "").toLowerCase().includes(codeSearchQuery)
            );
        }

        filteredListings.forEach(item => {
            const isSold = item.status === "sold";
            const isHidden = Boolean(item.hiddenFromUsers);
            const detailsPanelId = `acc_list_${item.id}`;
            const editPanelId = `edit_list_${item.id}`;

            activeCards.push(`
                <div class="glass-panel rounded-2xl p-3.5 sm:p-4 text-xs space-y-2.5 ${isHidden ? 'border border-amber-500/40 bg-amber-500/5' : ''}">
                    <!-- شريط العنوان الرئيسي المرتب -->
                    <div class="flex flex-wrap items-center justify-between gap-2.5">
                        <div onclick="toggleAccordionDetails('${detailsPanelId}')" class="flex items-center gap-3 cursor-pointer flex-1 min-w-[200px] select-none">
                            <img src="${item.image}" class="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0">
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="brand-accent-bg px-2 py-0.5 rounded-full text-[10px] font-black font-en">${item.code}</span>
                                    <span class="font-black text-sm truncate">${item.title}</span>
                                    <span class="font-en font-black text-[#c94717]">$${Number(item.price).toLocaleString()}</span>
                                    ${item.isUrgent ? `<span class="bg-[#c94717]/20 text-[#c94717] px-2 py-0.5 rounded-full text-[10px] font-black">لقطة</span>` : ""}
                                    ${item.publishMode === "fee" ? `<span class="bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full text-[10px] font-black">أجور نشر</span>` : ""}
                                    ${isSold ? `<span class="bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px] font-black">مباع ✓</span>` : ""}
                                    ${isHidden ? `<span class="bg-slate-600 text-white px-2 py-0.5 rounded-full text-[10px] font-black">مخفي</span>` : ""}
                                </div>
                                <div class="text-[11px] opacity-65 mt-0.5">انقر لعرض التفاصيل الكاملة أو توسيع خيارات الإدارة</div>
                            </div>
                        </div>

                        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button type="button" onclick="toggleAccordionDetails('${detailsPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">
                                <i class="fa-solid fa-chevron-down ml-1"></i> التفاصيل
                            </button>
                            ${hasPerm("act_edit") ? `<button type="button" onclick="openInlineEditBox('${detailsPanelId}', '${editPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">تعديل</button>` : ""}
                            ${hasPerm("act_laqta") ? `
                                <button type="button" onclick="toggleUrgent(${item.id})" class="nav-pill font-extrabold px-3 py-1.5 rounded-full ${item.isUrgent ? 'active' : ''}">
                                    ${item.isUrgent ? 'إلغاء لقطة' : 'لقطة'}
                                </button>
                            ` : ""}
                            ${hasPerm("act_sold") ? `
                                <button type="button" onclick="toggleSoldStatus(${item.id})" class="${isSold ? 'bg-amber-600 text-white' : 'bg-emerald-600/20 text-emerald-500'} font-extrabold px-3 py-1.5 rounded-full">
                                    ${isSold ? 'إلغاء مباع' : 'مباع ✓'}
                                </button>
                            ` : ""}
                            ${hasPerm("act_hide") ? `
                                <button type="button" onclick="toggleHideFromUsers(${item.id})" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">
                                    ${isHidden ? 'إظهار' : 'إخفاء'}
                                </button>
                            ` : ""}
                            ${hasPerm("act_delete") ? `<button type="button" onclick="deleteListing(${item.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>` : ""}
                        </div>
                    </div>

                    <!-- التفاصيل القابلة للتوسيع -->
                    <div id="${detailsPanelId}" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 glass-panel-strong p-3 rounded-2xl">
                            <div>المالك: <b>${item.ownerName || "-"}</b></div>
                            <div>الهاتف: <b class="font-en">${item.ownerPhone || "-"}</b></div>
                            <div>القسم: <b>${item.category === "cars" ? "سيارات" : "عقارات"}</b> • النظام: <b>${item.publishMode === "fee" ? "أجور نشر" : "عمولة"}</b></div>
                        </div>
                        ${renderCustomFieldsSummary(db, item)}
                        ${item.desc ? `<div class="p-3 rounded-2xl glass-panel-strong opacity-85 leading-relaxed">${item.desc}</div>` : ""}
                        ${renderAdminGalleryThumbnails(item)}

                        <!-- نموذج التعديل المدمج داخل الصفحة -->
                        <div id="${editPanelId}" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-3">
                            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div>
                                    <label class="block text-[11px] font-bold opacity-75 mb-1">عنوان العرض</label>
                                    <input type="text" id="ed_title_${item.id}" value="${escapeAttr(item.title)}" class="glass-input w-full">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold opacity-75 mb-1">السعر ($)</label>
                                    <input type="number" id="ed_price_${item.id}" value="${item.price}" class="glass-input w-full font-en">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold opacity-75 mb-1">تصنيف النشر</label>
                                    <select id="ed_publishMode_${item.id}" class="glass-input w-full">
                                        <option value="commission" ${item.publishMode !== "fee" ? "selected" : ""}>عادي (عمولة)</option>
                                        <option value="fee" ${item.publishMode === "fee" ? "selected" : ""}>أجور نشر</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold opacity-75 mb-1">اسم المالك</label>
                                    <input type="text" id="ed_ownerName_${item.id}" value="${escapeAttr(item.ownerName || "")}" class="glass-input w-full">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold opacity-75 mb-1">رقم هاتف المالك</label>
                                    <input type="text" id="ed_ownerPhone_${item.id}" oninput="enforceDigitsOnly(this)" value="${escapeAttr(item.ownerPhone || "")}" class="glass-input w-full font-en">
                                </div>
                            </div>
                            <div>
                                <label class="block text-[11px] font-bold opacity-75 mb-1">الوصف والمواصفات</label>
                                <textarea id="ed_desc_${item.id}" rows="2" class="glass-input w-full">${item.desc || ""}</textarea>
                            </div>
                            <button type="button" onclick="saveEditedListing(${item.id})" class="brand-accent-bg font-extrabold px-5 py-2 rounded-full">حفظ التعديلات</button>
                        </div>
                    </div>
                </div>
            `);
        });

        if (currentActiveSubTab === "all" || currentActiveSubTab === "services" || currentActiveSubTab === "admin_added") {
            const srvList = currentActiveSubTab === "admin_added" ? approvedServices.filter(s => s.addedByAdmin) : approvedServices;
            srvList.forEach(s => {
                const srvPanelId = `acc_srv_${s.id}`;
                activeCards.push(`
                    <div class="glass-panel rounded-2xl p-3.5 sm:p-4 text-xs space-y-2">
                        <div class="flex flex-wrap justify-between items-center gap-2">
                            <div onclick="toggleAccordionDetails('${srvPanelId}')" class="cursor-pointer flex-1 min-w-[180px]">
                                <span class="spec-chip">${(s.category || "cars") === "realestate" ? "مهنة عقارات" : "مهنة سيارات"}</span>
                                <span class="font-black text-sm mr-1.5">${s.name}</span>
                                <span class="opacity-70 mr-1">— ${s.job}</span>
                            </div>
                            <div class="flex gap-1.5">
                                <button type="button" onclick="toggleAccordionDetails('${srvPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">التفاصيل</button>
                                ${hasPerm("act_delete") ? `<button type="button" onclick="deleteServiceItem(${s.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>` : ""}
                            </div>
                        </div>
                        <div id="${srvPanelId}" class="hidden pt-2 border-t border-white/10 space-y-1 opacity-85">
                            <div>العنوان: <b>${s.city}</b> • الهاتف: <b class="font-en">${s.phone}</b></div>
                            ${s.details ? `<div>${s.details}</div>` : ""}
                        </div>
                    </div>
                `);
            });
        }

        if (currentActiveSubTab === "all" || currentActiveSubTab === "tips" || currentActiveSubTab === "admin_added") {
            const tipList = currentActiveSubTab === "admin_added" ? approvedTips.filter(t => t.addedByAdmin) : approvedTips;
            tipList.forEach(t => {
                const tipPanelId = `acc_tip_${t.id}`;
                activeCards.push(`
                    <div class="glass-panel rounded-2xl p-3.5 sm:p-4 text-xs space-y-2">
                        <div class="flex flex-wrap justify-between items-center gap-2">
                            <div onclick="toggleAccordionDetails('${tipPanelId}')" class="cursor-pointer flex-1 min-w-[180px]">
                                <span class="spec-chip">${t.category === "realestate" ? "نصيحة عقارات" : "نصيحة سيارات"}</span>
                                <span class="font-black text-sm mr-1.5">${t.title}</span>
                            </div>
                            <div class="flex gap-1.5">
                                <button type="button" onclick="toggleAccordionDetails('${tipPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">التفاصيل</button>
                                ${hasPerm("act_delete") ? `<button type="button" onclick="deleteTipItem(${t.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>` : ""}
                            </div>
                        </div>
                        <div id="${tipPanelId}" class="hidden pt-2 border-t border-white/10 opacity-85 leading-relaxed">
                            ${t.body}
                        </div>
                    </div>
                `);
            });
        }
    }

    document.getElementById("activeListContainer").innerHTML = activeCards.length
        ? activeCards.join("")
        : `<div class="glass-panel p-10 rounded-3xl text-center opacity-60 text-xs font-bold">لا توجد عناصر مطابقة في هذا القسم.</div>`;

    // --- 3. باقات الإعلانات وطرق الدفع والإعلانات المباشرة ---
    renderAdminPromoPackages(db);
    renderAdminPaymentMethods(db);

    const cfgRepeat = document.getElementById("cfg_repeatExtraPrice");
    if (cfgRepeat) cfgRepeat.value = db.settings.repeatExtraPrice ?? 5;
    document.getElementById("cfg_shamcashAcc").value = db.settings.shamcashAccount || "";
    document.getElementById("cfg_shamcashQrData").value = db.settings.shamcashQrImage || "";

    document.getElementById("promoOrdersAdminList").innerHTML = (db.promoOrders || []).length
        ? db.promoOrders.map(o => `
            <div class="glass-panel p-4 rounded-3xl flex flex-wrap justify-between items-center gap-3 text-xs">
                <div class="flex items-center gap-3">
                    <img src="${o.image}" onclick="openImageLightbox('${o.image}')" class="w-16 h-16 rounded-2xl object-cover cursor-zoom-in">
                    <div>
                        <div class="font-black text-sm">${o.desc || o.title}</div>
                        <div>المعلن: <b>${o.contactName}</b> (<span class="font-en">${o.contactPhone}</span>) • المدة: <b class="font-en">${o.durationHours}س</b> • التكرار: <b class="font-en">${o.repeatCount || 1}</b> • السعر: <b class="font-en text-[#c94717]">$${o.price}</b></div>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <span class="spec-chip">${o.status === "approved" ? "معتمد" : o.status === "rejected" ? "مرفوض" : "معلق"}</span>
                    ${hasPerm("promo_manage") ? `<button onclick="deletePromoOrder(${o.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>` : ""}
                </div>
            </div>
        `).join("")
        : `<div class="glass-panel p-6 rounded-3xl text-center opacity-60 text-xs">لا توجد طلبات إعلانية واردة.</div>`;

    // إعلانات بعناوين قابلة للتوسيع والتعديل والحذف
    document.getElementById("promoBannersAdminList").innerHTML = (db.promoBanners || []).length
        ? db.promoBanners.map(p => {
            const adPanelId = `acc_promo_${p.id}`;
            return `
                <div class="glass-panel p-3.5 sm:p-4 rounded-2xl text-xs space-y-2">
                    <div class="flex flex-wrap justify-between items-center gap-3">
                        <div onclick="toggleAccordionDetails('${adPanelId}')" class="flex items-center gap-3 cursor-pointer flex-1 min-w-[180px]">
                            <img src="${p.image}" class="w-14 h-12 rounded-xl object-cover">
                            <div>
                                <div class="font-black text-sm">${p.title}</div>
                                <div class="opacity-70 text-[11px]">${Number(p.isPinned) === 1 ? "مثبت" : "متحرك"} • المدة: <b class="font-en">${p.durationHours}س</b> • التكرار: <b class="font-en">${p.repeatWeight || 1}</b></div>
                            </div>
                        </div>
                        <div class="flex gap-1.5">
                            <button type="button" onclick="toggleAccordionDetails('${adPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">التفاصيل</button>
                            ${hasPerm("promo_manage") ? `
                                <button type="button" onclick="editPromoBanner(${p.id})" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">تعديل</button>
                                <button type="button" onclick="deletePromoBanner(${p.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>
                            ` : ""}
                        </div>
                    </div>
                    <div id="${adPanelId}" class="hidden pt-2 border-t border-white/10 space-y-1.5 opacity-85">
                        <div>السرعة: <b class="font-en">${p.intervalSec || 16} ثانية</b> • الرابط: <span class="font-en">${p.link || "بدون رابط"}</span></div>
                        <img src="${p.image}" onclick="openImageLightbox('${p.image}')" class="w-32 h-20 rounded-xl object-cover cursor-zoom-in">
                    </div>
                </div>
            `;
        }).join("")
        : `<div class="glass-panel p-6 rounded-3xl text-center opacity-60 text-xs">لا توجد إعلانات مضافة.</div>`;

    // --- 4. الزوار والحسابات (مع تعديل اسم المستخدم أيضاً) ---
    const activeAndSuspendedUsers = db.users.filter(u => u.status !== "deleted");
    const deletedUsers = db.users.filter(u => u.status === "deleted");

    document.getElementById("usersActivePanel").innerHTML = activeAndSuspendedUsers.length
        ? activeAndSuspendedUsers.map(u => {
            const uPanelId = `acc_usr_${u.id}`;
            return `
                <div class="glass-panel p-3.5 sm:p-4 rounded-2xl space-y-2.5 text-xs">
                    <div class="flex flex-wrap justify-between items-center gap-3">
                        <div onclick="toggleAccordionDetails('${uPanelId}')" class="cursor-pointer flex-1 min-w-[180px]">
                            <div class="font-black text-sm">${u.name} <span class="font-en text-[#c94717]">(@${u.username})</span></div>
                            <div class="opacity-70 text-[11px] mt-0.5">الحالة: <b>${u.status === "suspended" ? "موقوف" : "نشط"}</b> • الهاتف: <b class="font-en">${u.phone}</b></div>
                        </div>
                        <div class="flex flex-wrap gap-1.5">
                            <button type="button" onclick="toggleAccordionDetails('${uPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">التفاصيل</button>
                            ${hasPerm("users_manage") ? `
                                <button type="button" onclick="openUserInlineEdit('${uPanelId}', 'edit_user_${u.id}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">تعديل</button>
                                <button type="button" onclick="toggleSuspendUser(${u.id})" class="bg-amber-500/20 text-amber-500 font-extrabold px-3 py-1.5 rounded-full">${u.status === "suspended" ? "إلغاء الإيقاف" : "إيقاف"}</button>
                                <button type="button" onclick="softDeleteUser(${u.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>
                            ` : ""}
                        </div>
                    </div>

                    <div id="${uPanelId}" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-3">
                        <div class="opacity-80">العنوان: <b>${u.address}</b> • تاريخ الإنشاء: <b class="font-en">${u.createdAt}</b> • آخر دخول: <b class="font-en">${u.lastLogin || "-"}</b></div>
                        <div id="edit_user_${u.id}" class="hidden pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-5 gap-2">
                            <input type="text" id="eu_name_${u.id}" value="${escapeAttr(u.name)}" placeholder="الاسم الكامل" class="glass-input">
                            <input type="text" id="eu_username_${u.id}" value="${escapeAttr(u.username)}" placeholder="اسم المستخدم" class="glass-input font-en">
                            <input type="text" id="eu_pass_${u.id}" value="${escapeAttr(u.pass)}" placeholder="كلمة السر" class="glass-input font-en">
                            <input type="text" id="eu_phone_${u.id}" oninput="enforceDigitsOnly(this)" value="${escapeAttr(u.phone)}" placeholder="الهاتف" class="glass-input font-en">
                            <div class="flex gap-1.5">
                                <input type="text" id="eu_addr_${u.id}" value="${escapeAttr(u.address)}" placeholder="العنوان" class="glass-input flex-1 min-w-0">
                                <button type="button" onclick="saveEditedUser(${u.id})" class="brand-accent-bg font-extrabold px-3 rounded-xl shrink-0">حفظ</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("")
        : `<div class="glass-panel p-8 rounded-3xl text-center opacity-60 text-xs">لا توجد حسابات مسجلة.</div>`;

    document.getElementById("usersDeletedPanel").innerHTML = deletedUsers.length
        ? deletedUsers.map(u => `
            <div class="glass-panel p-4 rounded-3xl flex flex-wrap justify-between items-center gap-3 text-xs border border-rose-500/30">
                <div>
                    <div class="font-black text-sm text-rose-500">${u.name} (@${u.username})</div>
                    <div class="opacity-75 mt-1">الهاتف: <b class="font-en">${u.phone}</b> • العنوان: <b>${u.address}</b></div>
                </div>
                ${hasPerm("users_manage") ? `<button onclick="restoreDeletedUser(${u.id})" class="bg-emerald-600 text-white font-extrabold px-4 py-2 rounded-full">استعادة الحساب</button>` : ""}
            </div>
        `).join("")
        : `<div class="glass-panel p-8 rounded-3xl text-center opacity-60 text-xs">لا توجد حسابات محذوفة.</div>`;

    document.getElementById("usersGuestsPanel").innerHTML = (db.guestSessions || []).length
        ? db.guestSessions.map(g => `
            <div class="glass-panel p-4 rounded-3xl flex flex-wrap justify-between items-center gap-3 text-xs">
                <div>
                    <div class="font-black font-en text-[#c94717]">${g.deviceId}</div>
                    <div class="opacity-70 mt-1">أول دخول: <b class="font-en">${g.firstSeen}</b> • آخر نشاط: <b class="font-en">${g.lastSeen}</b></div>
                </div>
                <span class="spec-chip font-en">عدد الزيارات: ${g.visitsCount || 1}</span>
            </div>
        `).join("")
        : `<div class="glass-panel p-8 rounded-3xl text-center opacity-60 text-xs">لا توجد جلسات زوار مسجلة بعد.</div>`;

    // --- 5. قسم المشرفين ---
    renderSupervisorsList(db);

    // --- 6. إعدادات الموقع وتفاصيل العروض ---
    document.getElementById("cms_footerTagline").value = db.settings.footerTagline || "";
    document.getElementById("cms_carsPurchaseWa").value = db.settings.carsPurchaseWhatsapp || "";
    document.getElementById("cms_realPurchaseWa").value = db.settings.realestatePurchaseWhatsapp || "";

    const hm = db.settings.heroMedia || defaultData.settings.heroMedia;
    document.getElementById("cms_heroCarsType").value = hm.carsType || "image";
    document.getElementById("cms_heroCarsUrl").value = hm.carsUrl || "";
    document.getElementById("cms_heroRealType").value = hm.realType || "image";
    document.getElementById("cms_heroRealUrl").value = hm.realUrl || "";

    renderAdminFiltersManager();
    renderAdminWhatsappAndSocials(db);

    // --- 7. سجل العمليات ---
    document.getElementById("auditLogsContainer").innerHTML = (db.auditLogs || []).length
        ? db.auditLogs.map(log => `
            <div class="glass-panel p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-2 text-xs">
                <div>
                    <span class="brand-accent-bg px-2.5 py-0.5 rounded-full text-[10px] font-black ml-2">${log.actor}</span>
                    <span class="font-extrabold">${log.action}</span>
                    ${log.details ? `<span class="opacity-70 mr-1">— ${log.details}</span>` : ""}
                </div>
                <span class="font-en text-[11px] opacity-60">${log.time}</span>
            </div>
        `).join("")
        : `<div class="glass-panel p-8 rounded-3xl text-center opacity-60 text-xs">سجل العمليات فارغ.</div>`;
}

function openInlineEditBox(detailsPanelId, editPanelId) {
    document.getElementById(detailsPanelId)?.classList.remove("hidden");
    document.getElementById(editPanelId)?.classList.toggle("hidden");
}

function openUserInlineEdit(detailsPanelId, editPanelId) {
    document.getElementById(detailsPanelId)?.classList.remove("hidden");
    document.getElementById(editPanelId)?.classList.toggle("hidden");
}

// ==========================================
// 14. قسم المشرفين والصلاحيات + تغيير كلمة السر لكل الحسابات بما فيها المدراء الأساسيين
// ==========================================
function toggleSupervisorPermsMatrix() {
    const mode = document.getElementById("sup_roleMode").value;
    document.getElementById("supPermsMatrixBox")?.classList.toggle("hidden", mode === "full");
}

function resetSupervisorForm() {
    document.getElementById("sup_edit_id").value = "";
    document.getElementById("supFormTitle").innerText = "إنشاء حساب مشرف جديد";
    document.getElementById("sup_name").value = "";
    document.getElementById("sup_username").value = "";
    document.getElementById("sup_pass").value = "";
    document.getElementById("sup_roleMode").value = "partial";
    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        const p = chk.getAttribute("data-perm");
        chk.checked = (p === "req_view" || p === "act_view");
    });
    toggleSupervisorPermsMatrix();
}

function createOrUpdateSupervisor(e) {
    e.preventDefault();
    const db = getDB();
    const editId = document.getElementById("sup_edit_id").value;
    const name = document.getElementById("sup_name").value.trim();
    const username = document.getElementById("sup_username").value.trim();
    const pass = document.getElementById("sup_pass").value.trim();
    const roleMode = document.getElementById("sup_roleMode").value;

    if (!name || !username || !pass) return;

    const permsObj = {};
    if (roleMode === "full") {
        Object.assign(permsObj, ALL_SUPERVISOR_PERMS);
    } else {
        document.querySelectorAll(".sup-perm-chk").forEach(chk => {
            const key = chk.getAttribute("data-perm");
            if (key) permsObj[key] = chk.checked;
        });
    }

    if (editId) {
        const idx = db.admins.findIndex(a => String(a.id) === String(editId));
        if (idx === -1) return;
        if (db.admins.some(a => String(a.id) !== String(editId) && a.username.toLowerCase() === username.toLowerCase())) {
            alert("اسم المستخدم مستخدم لمشرف آخر.");
            return;
        }
        db.admins[idx] = {
            ...db.admins[idx],
            name,
            username,
            pass,
            roleMode,
            isSuper: roleMode === "full",
            perms: permsObj
        };
        if (loggedAdmin && String(loggedAdmin.id) === String(editId)) {
            loggedAdmin = db.admins[idx];
            sessionStorage.setItem("sb_admin_session", JSON.stringify(loggedAdmin));
        }
        addAuditLog(db, loggedAdmin.username, "تعديل بيانات وصلاحيات مشرف", `${name} (@${username})`);
    } else {
        if (db.admins.some(a => a.username.toLowerCase() === username.toLowerCase())) {
            alert("اسم المستخدم موجود مسبقاً.");
            return;
        }
        db.admins.unshift({
            id: Date.now(),
            name,
            username,
            pass,
            isSuper: roleMode === "full",
            roleMode,
            createdBy: loggedAdmin.username,
            createdAt: nowStamp(),
            lastLogin: "-",
            status: "active",
            perms: permsObj
        });
        addAuditLog(db, loggedAdmin.username, "إنشاء حساب مشرف جديد", `${name} (@${username}) • ${roleMode === "full" ? "صلاحيات كاملة" : "صلاحيات جزئية"}`);
    }

    saveDB(db);
    resetSupervisorForm();
    renderAdminDashboard();
    alert("تم حفظ بيانات وصلاحيات المشرف بنجاح.");
}

function quickChangeAdminPassword(adminId) {
    const db = getDB();
    const target = db.admins.find(a => a.id === adminId);
    if (!target) return;
    const newPass = prompt(`أدخل كلمة السر الجديدة للحساب (${target.name} - @${target.username}):`, target.pass || "");
    if (!newPass || !newPass.trim()) return;
    target.pass = newPass.trim();
    if (loggedAdmin && loggedAdmin.id === adminId) {
        loggedAdmin.pass = target.pass;
        sessionStorage.setItem("sb_admin_session", JSON.stringify(loggedAdmin));
    }
    addAuditLog(db, loggedAdmin.username, "تغيير كلمة السر لحساب إداري", `${target.name} (@${target.username})`);
    saveDB(db);
    renderAdminDashboard();
    alert("تم تحديث كلمة السر بنجاح.");
}

function editSupervisorAccount(id) {
    const db = getDB();
    const sup = db.admins.find(a => a.id === id);
    if (!sup) return;

    document.getElementById("sup_edit_id").value = sup.id;
    document.getElementById("supFormTitle").innerText = `تعديل المشرف: ${sup.name}`;
    document.getElementById("sup_name").value = sup.name;
    document.getElementById("sup_username").value = sup.username;
    document.getElementById("sup_pass").value = sup.pass;
    document.getElementById("sup_roleMode").value = sup.isSuper || sup.roleMode === "full" ? "full" : "partial";
    toggleSupervisorPermsMatrix();

    document.querySelectorAll(".sup-perm-chk").forEach(chk => {
        const key = chk.getAttribute("data-perm");
        chk.checked = Boolean(sup.perms && sup.perms[key]);
    });
    document.getElementById("tab_supervisors")?.scrollIntoView({ behavior: "smooth" });
}

function toggleSuspendSupervisor(id) {
    const db = getDB();
    const sup = db.admins.find(a => a.id === id);
    if (!sup) return;
    if (id === 1 && sup.username === "alaa") {
        alert("لا يمكن إيقاف الحساب الإداري الأساسي.");
        return;
    }
    sup.status = sup.status === "suspended" ? "active" : "suspended";
    addAuditLog(db, loggedAdmin.username, sup.status === "suspended" ? "إيقاف حساب مشرف" : "تفعيل حساب مشرف", `${sup.name} (@${sup.username})`);
    saveDB(db);
    renderAdminDashboard();
}

function deleteSupervisorAccount(id) {
    const db = getDB();
    const sup = db.admins.find(a => a.id === id);
    if (!sup) return;
    if (id === 1 && sup.username === "alaa") {
        alert("لا يمكن حذف الحساب الإداري الأساسي.");
        return;
    }
    if (!confirm(`هل أنت متأكد من حذف حساب المشرف (${sup.name}) نهائياً؟`)) return;
    db.admins = db.admins.filter(a => a.id !== id);
    addAuditLog(db, loggedAdmin.username, "حذف حساب مشرف", `${sup.name} (@${sup.username})`);
    saveDB(db);
    renderAdminDashboard();
}

function renderSupervisorsList(db) {
    const container = document.getElementById("supervisorsListContainer");
    if (!container) return;

    container.innerHTML = (db.admins || []).map(sup => {
        const supLogs = (db.auditLogs || []).filter(l => l.actor === sup.username);
        const isPrimaryRoot = sup.id === 1 && sup.username === "alaa";
        const actPanelId = `sup_activity_${sup.id}`;
        return `
            <div class="glass-panel p-4 rounded-3xl space-y-3 text-xs border ${sup.status === "suspended" ? "border-rose-500/40 opacity-80" : "border-white/10"}">
                <div class="flex flex-wrap justify-between items-center gap-3">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-black text-sm">${sup.name}</span>
                            <span class="font-en text-[#c94717] font-bold">(@${sup.username})</span>
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${sup.isSuper || sup.roleMode === "full" ? "brand-accent-bg" : "nav-pill"}">
                                ${sup.isSuper || sup.roleMode === "full" ? "صلاحيات كاملة" : "صلاحيات جزئية"}
                            </span>
                            <span class="spec-chip">${sup.status === "suspended" ? "موقوف" : "نشط"}</span>
                        </div>
                        <div class="opacity-75 mt-1">
                            كلمة السر: <b class="font-en">${sup.pass}</b> • آخر دخول: <b class="font-en">${sup.lastLogin || "-"}</b>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-1.5">
                        <button type="button" onclick="quickChangeAdminPassword(${sup.id})" class="brand-accent-bg font-extrabold px-3 py-1.5 rounded-full">
                            <i class="fa-solid fa-key ml-1"></i> تغيير كلمة السر
                        </button>
                        <button type="button" onclick="toggleAccordionDetails('${actPanelId}')" class="nav-pill font-extrabold px-3 py-1.5 rounded-full text-[#c94717]">
                            <i class="fa-solid fa-clock-rotate-left ml-1"></i> النشاط (${supLogs.length})
                        </button>
                        ${!isPrimaryRoot ? `
                            <button type="button" onclick="editSupervisorAccount(${sup.id})" class="nav-pill font-extrabold px-3 py-1.5 rounded-full">تعديل الصلاحيات</button>
                            <button type="button" onclick="toggleSuspendSupervisor(${sup.id})" class="bg-amber-500/20 text-amber-500 font-extrabold px-3 py-1.5 rounded-full">
                                ${sup.status === "suspended" ? "تفعيل" : "إيقاف"}
                            </button>
                            <button type="button" onclick="deleteSupervisorAccount(${sup.id})" class="bg-rose-600/20 text-rose-500 font-extrabold px-3 py-1.5 rounded-full">حذف</button>
                        ` : ""}
                    </div>
                </div>

                <div id="${actPanelId}" class="hidden pt-3 border-t border-black/10 dark:border-white/10 space-y-1.5 max-h-56 overflow-y-auto">
                    <div class="font-black text-[#c94717] mb-1">سجل نشاط (${sup.name}):</div>
                    ${supLogs.length
                        ? supLogs.map(lg => `
                            <div class="p-2 rounded-xl glass-panel-strong flex justify-between items-center gap-2">
                                <div><b>${lg.action}</b> ${lg.details ? `<span class="opacity-70">— ${lg.details}</span>` : ""}</div>
                                <span class="font-en text-[10px] opacity-60 shrink-0">${lg.time}</span>
                            </div>
                        `).join("")
                        : `<div class="opacity-60 py-2">لا يوجد نشاط مسجل لهذا الحساب بعد.</div>`
                    }
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// 15. إدارة تفاصيل العروض (من الصفر + ربط بالفلترة والإضافة والعرض)
// ==========================================
function toggleNewFilterOptionsBox() {
    const type = document.getElementById("new_flt_type")?.value;
    document.getElementById("new_flt_options_wrapper")?.classList.toggle("hidden", type !== "select");
}

function addTempFilterOption() {
    const inp = document.getElementById("new_flt_option_input");
    const val = (inp?.value || "").trim();
    if (!val) return;
    if (!tempNewFilterOptions.includes(val)) {
        tempNewFilterOptions.push(val);
    }
    inp.value = "";
    renderTempFilterOptionsChips();
}

function removeTempFilterOption(idx) {
    tempNewFilterOptions.splice(idx, 1);
    renderTempFilterOptionsChips();
}

function renderTempFilterOptionsChips() {
    const box = document.getElementById("new_flt_options_chips");
    if (!box) return;
    box.innerHTML = tempNewFilterOptions.map((opt, idx) => `
        <span class="spec-chip flex items-center gap-1.5">
            <span>${opt}</span>
            <button type="button" onclick="removeTempFilterOption(${idx})" class="text-rose-500 font-black">✕</button>
        </span>
    `).join("");
}

function createNewSearchFilter() {
    const db = getDB();
    const market = document.getElementById("filterAdminMarketSelect").value;
    const label = document.getElementById("new_flt_label").value.trim();
    const type = document.getElementById("new_flt_type").value;
    const required = document.getElementById("new_flt_required").value === "1";

    if (!label) {
        alert("يرجى كتابة اسم المربع أولاً.");
        return;
    }
    if (type === "select" && tempNewFilterOptions.length === 0) {
        alert("يرجى إضافة خيار واحد على الأقل للقائمة المنسدلة.");
        return;
    }

    db.settings.searchFilters = db.settings.searchFilters || { cars: [], realestate: [] };
    db.settings.searchFilters[market].push({
        id: "flt_" + Date.now(),
        label,
        type,
        required,
        placeholder: label,
        options: type === "select" ? [...tempNewFilterOptions] : []
    });

    addAuditLog(db, loggedAdmin.username, "إضافة مربع تفاصيل عرض وفلترة", `${market === "cars" ? "السيارات" : "العقارات"}: ${label}`);
    saveDB(db);

    document.getElementById("new_flt_label").value = "";
    tempNewFilterOptions = [];
    renderTempFilterOptionsChips();
    toggleNewFilterOptionsBox();
    toggleDirectAddFields();
    renderAdminFiltersManager();
    alert("تمت إضافة المربع وربطه بالفلترة وإضافة العروض بنجاح.");
}

function renderAdminFiltersManager() {
    const db = getDB();
    const market = document.getElementById("filterAdminMarketSelect")?.value || "cars";
    const list = (db.settings.searchFilters && db.settings.searchFilters[market]) || [];
    const container = document.getElementById("adminFiltersListContainer");
    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `<div class="glass-panel p-6 rounded-2xl text-center text-xs opacity-65 font-bold">لا توجد مربعات تفاصيل مضافة حالياً لهذا القسم. أضف أول مربع من الأعلى.</div>`;
        return;
    }

    container.innerHTML = list.map(f => {
        const typeLabel = f.type === "select" ? "قائمة منسدلة" : (f.type === "number" ? "رقم" : "كتابة");
        const panelId = `flt_acc_${f.id}`;
        const optionsHtml = f.type === "select"
            ? `
                <div class="pt-2 border-t border-white/10 space-y-2">
                    <div class="text-[11px] font-extrabold text-[#c94717]">خيارات القائمة:</div>
                    <div class="flex flex-wrap gap-1.5">
                        ${(f.options || []).map((opt, idx) => `
                            <span class="spec-chip flex items-center gap-1.5">
                                <span>${opt}</span>
                                <button type="button" onclick="editExistingFilterOption('${market}', '${f.id}', ${idx})" class="text-amber-500" title="تعديل"><i class="fa-solid fa-pen"></i></button>
                                <button type="button" onclick="deleteExistingFilterOption('${market}', '${f.id}', ${idx})" class="text-rose-500 font-black" title="حذف">✕</button>
                            </span>
                        `).join("")}
                    </div>
                    <div class="flex gap-2">
                        <input type="text" id="add_opt_inp_${f.id}" placeholder="أضف خياراً جديداً..." class="glass-input flex-1 text-xs py-1.5">
                        <button type="button" onclick="appendOptionToExistingFilter('${market}', '${f.id}')" class="brand-accent-bg px-3 py-1.5 rounded-xl text-xs font-extrabold">+ إضافة</button>
                    </div>
                </div>
            `
            : `<div class="text-[11px] opacity-70">حقل إدخال مباشر (${typeLabel}) مرتبط بالفلترة وإضافة العروض وتفاصيل العرض.</div>`;

        return `
            <div class="glass-panel-strong p-3.5 sm:p-4 rounded-2xl space-y-2 text-xs border border-white/10">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div onclick="toggleAccordionDetails('${panelId}')" class="flex flex-wrap items-center gap-2 cursor-pointer flex-1 min-w-[160px]">
                        <span class="font-black text-sm">${f.label}</span>
                        <span class="spec-chip">${typeLabel}</span>
                        <span class="spec-chip ${f.required ? 'text-[#c94717]' : ''}">${f.required ? 'إجباري' : 'اختياري'}</span>
                    </div>
                    <div class="flex gap-1.5">
                        <button type="button" onclick="toggleAccordionDetails('${panelId}')" class="nav-pill px-3 py-1 rounded-full font-extrabold">توسيع</button>
                        <button type="button" onclick="renameSearchFilter('${market}', '${f.id}')" class="nav-pill px-3 py-1 rounded-full font-extrabold">تعديل الاسم</button>
                        <button type="button" onclick="deleteSearchFilter('${market}', '${f.id}')" class="bg-rose-600/20 text-rose-500 px-3 py-1 rounded-full font-extrabold">حذف</button>
                    </div>
                </div>
                <div id="${panelId}" class="hidden pt-2 border-t border-white/10">
                    ${optionsHtml}
                </div>
            </div>
        `;
    }).join("");
}

function renameSearchFilter(market, filterId) {
    const db = getDB();
    const flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt) return;
    const newName = prompt("أدخل الاسم الجديد للمربع:", flt.label);
    if (!newName || !newName.trim()) return;
    flt.label = newName.trim();
    flt.placeholder = newName.trim();
    addAuditLog(db, loggedAdmin.username, "تعديل اسم مربع تفاصيل العرض", flt.label);
    saveDB(db);
    toggleDirectAddFields();
    renderAdminFiltersManager();
}

function deleteSearchFilter(market, filterId) {
    if (!confirm("هل تريد حذف هذا المربع نهائياً؟")) return;
    const db = getDB();
    db.settings.searchFilters[market] = (db.settings.searchFilters[market] || []).filter(f => f.id !== filterId);
    addAuditLog(db, loggedAdmin.username, "حذف مربع تفاصيل العرض", filterId);
    saveDB(db);
    toggleDirectAddFields();
    renderAdminFiltersManager();
}

function appendOptionToExistingFilter(market, filterId) {
    const inp = document.getElementById(`add_opt_inp_${filterId}`);
    const val = (inp?.value || "").trim();
    if (!val) return;
    const db = getDB();
    const flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt) return;
    flt.options = flt.options || [];
    if (!flt.options.includes(val)) flt.options.push(val);
    addAuditLog(db, loggedAdmin.username, "إضافة خيار لقائمة تفاصيل العرض", `${flt.label}: ${val}`);
    saveDB(db);
    toggleDirectAddFields();
    renderAdminFiltersManager();
}

function editExistingFilterOption(market, filterId, optIndex) {
    const db = getDB();
    const flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt || !flt.options[optIndex]) return;
    const updated = prompt("تعديل اسم الخيار:", flt.options[optIndex]);
    if (!updated || !updated.trim()) return;
    flt.options[optIndex] = updated.trim();
    addAuditLog(db, loggedAdmin.username, "تعديل خيار في تفاصيل العرض", `${flt.label}: ${updated.trim()}`);
    saveDB(db);
    toggleDirectAddFields();
    renderAdminFiltersManager();
}

function deleteExistingFilterOption(market, filterId, optIndex) {
    const db = getDB();
    const flt = (db.settings.searchFilters[market] || []).find(f => f.id === filterId);
    if (!flt) return;
    flt.options.splice(optIndex, 1);
    addAuditLog(db, loggedAdmin.username, "حذف خيار من تفاصيل العرض", flt.label);
    saveDB(db);
    toggleDirectAddFields();
    renderAdminFiltersManager();
}

// ==========================================
// 16. إجراءات الأدمن (اعتماد، لقطة، مباع، إخفاء، تعديل، حذف، إضافة مباشرة)
// ==========================================
function approveListing(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    item.status = "approved";
    item.approvedBy = loggedAdmin.username;
    item.approvedAt = nowStamp();

    addAuditLog(db, loggedAdmin.username, "الموافقة على نشر عرض", `${item.title} (${item.code})`);
    if (item.createdBy) {
        pushUserNotification(db, item.createdBy, `تمت الموافقة على عرضك (${item.title}) بكود (${item.code}) ونشره.`, item.category);
    }
    pushUserNotification(db, "*", `عرض جديد: ${item.title} ($${Number(item.price).toLocaleString()})`, item.category);
    saveDB(db);
    renderAdminDashboard();
}

function approveServiceRequest(id) {
    const db = getDB();
    const srv = db.services.find(s => s.id === id);
    if (!srv) return;
    srv.status = "approved";
    srv.approvedBy = loggedAdmin.username;
    srv.approvedAt = nowStamp();
    addAuditLog(db, loggedAdmin.username, "الموافقة على مهنة", srv.name);
    if (srv.createdBy) pushUserNotification(db, srv.createdBy, `تمت الموافقة على إضافة مهنتك (${srv.name}).`, "services");
    saveDB(db);
    renderAdminDashboard();
}

function approveTipRequest(id) {
    const db = getDB();
    const tip = db.tips.find(t => t.id === id);
    if (!tip) return;
    tip.status = "approved";
    tip.approvedBy = loggedAdmin.username;
    tip.approvedAt = nowStamp();
    addAuditLog(db, loggedAdmin.username, "الموافقة على نصيحة", tip.title);
    if (tip.createdBy) pushUserNotification(db, tip.createdBy, `تمت الموافقة على نصيحتك (${tip.title}).`, "tips");
    saveDB(db);
    renderAdminDashboard();
}

function toggleUrgent(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    item.isUrgent = !item.isUrgent;
    addAuditLog(db, loggedAdmin.username, item.isUrgent ? "تحديد العرض كـ لقطة" : "إلغاء لقطة عن العرض", `${item.title} (${item.code})`);
    saveDB(db);
    renderAdminDashboard();
}

function toggleSoldStatus(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    if (item.status === "sold") {
        item.status = "approved";
        addAuditLog(db, loggedAdmin.username, "إلغاء حالة مباع وإعادة العرض للبيع", `${item.title} (${item.code})`);
    } else {
        item.status = "sold";
        addAuditLog(db, loggedAdmin.username, "تحديد العرض كمباع", `${item.title} (${item.code})`);
    }
    saveDB(db);
    renderAdminDashboard();
}

function toggleHideFromUsers(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    item.hiddenFromUsers = !item.hiddenFromUsers;
    addAuditLog(db, loggedAdmin.username, item.hiddenFromUsers ? "إخفاء العرض عن المستخدمين" : "إعادة إظهار العرض للمستخدمين", `${item.title} (${item.code})`);
    saveDB(db);
    renderAdminDashboard();
}

function saveEditedListing(id) {
    const db = getDB();
    const item = db.listings.find(i => i.id === id);
    if (!item) return;
    item.title = document.getElementById(`ed_title_${id}`).value.trim() || item.title;
    item.price = Number(document.getElementById(`ed_price_${id}`).value) || item.price;
    item.publishMode = document.getElementById(`ed_publishMode_${id}`).value;
    item.ownerName = document.getElementById(`ed_ownerName_${id}`).value.trim();
    item.ownerPhone = document.getElementById(`ed_ownerPhone_${id}`).value.replace(/[^\d]/g, "").trim();
    item.desc = document.getElementById(`ed_desc_${id}`).value.trim();
    addAuditLog(db, loggedAdmin.username, "تعديل تفاصيل عرض", `${item.title} (${item.code})`);
    saveDB(db);
    renderAdminDashboard();
    alert("تم حفظ تعديلات العرض بنجاح.");
}

function deleteListing(id) {
    if (!confirm("هل أنت متأكد من حذف هذا العرض نهائياً؟")) return;
    const db = getDB();
    const target = db.listings.find(i => i.id === id);
    db.listings = db.listings.filter(i => i.id !== id);
    addAuditLog(db, loggedAdmin.username, "حذف عرض", target ? `${target.title} (${target.code})` : String(id));
    saveDB(db);
    renderAdminDashboard();
}

function deleteServiceItem(id) {
    if (!confirm("حذف هذه المهنة؟")) return;
    const db = getDB();
    db.services = db.services.filter(s => s.id !== id);
    addAuditLog(db, loggedAdmin.username, "حذف مهنة", String(id));
    saveDB(db);
    renderAdminDashboard();
}

function deleteTipItem(id) {
    if (!confirm("حذف هذه النصيحة؟")) return;
    const db = getDB();
    db.tips = db.tips.filter(t => t.id !== id);
    addAuditLog(db, loggedAdmin.username, "حذف نصيحة", String(id));
    saveDB(db);
    renderAdminDashboard();
}

function toggleDirectAddFields() {
    const t = document.getElementById("dir_type")?.value;
    if (!t) return;
    document.getElementById("dir_listingFields").classList.toggle("hidden", t !== "cars" && t !== "realestate");
    document.getElementById("dir_serviceFields").classList.toggle("hidden", t !== "services");
    document.getElementById("dir_tipFields").classList.toggle("hidden", t !== "tips");
    if (t === "cars" || t === "realestate") {
        renderDynamicFieldsForForm("dirDynamicCustomFields", t, "dir-custom-field");
    }
}

function submitDirectAdminItem(e) {
    e.preventDefault();
    const db = getDB();
    const type = document.getElementById("dir_type").value;

    if (type === "cars" || type === "realestate") {
        const title = document.getElementById("dir_title").value.trim();
        const price = Number(document.getElementById("dir_price").value);
        const publishMode = document.getElementById("dir_publishMode").value;
        const ownerName = document.getElementById("dir_ownerName").value.trim() || loggedAdmin.name;
        const ownerPhone = document.getElementById("dir_ownerPhone").value.replace(/[^\d]/g, "").trim() || "";
        if (!title || !price) {
            alert("يرجى إدخال عنوان العرض والسعر.");
            return;
        }
        const defaultFallbackImg = type === "cars"
            ? "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=900&q=85"
            : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85";

        let orderedImages = [...adminDirectImages];
        if (orderedImages.length > 0 && adminDirectCoverIndex > 0 && adminDirectCoverIndex < orderedImages.length) {
            const [coverImg] = orderedImages.splice(adminDirectCoverIndex, 1);
            orderedImages.unshift(coverImg);
        }
        if (orderedImages.length === 0) {
            orderedImages = [defaultFallbackImg];
        }

        const customFieldsData = {};
        document.querySelectorAll(".dir-custom-field").forEach(el => {
            const fid = el.getAttribute("data-filter-id");
            if (fid && el.value.trim()) customFieldsData[fid] = el.value.trim();
        });

        const newCode = generateListingCode(db);
        const newItem = {
            id: Date.now(),
            code: newCode,
            category: type,
            status: "approved",
            isUrgent: document.getElementById("dir_isUrgent").checked,
            publishMode,
            hiddenFromUsers: false,
            title,
            price,
            image: orderedImages[0],
            images: orderedImages,
            customFields: customFieldsData,
            desc: document.getElementById("dir_desc").value.trim(),
            ownerName,
            ownerPhone,
            ownerUsername: "",
            createdAt: nowStamp(),
            createdBy: loggedAdmin.username,
            addedByAdmin: true,
            approvedBy: loggedAdmin.username,
            approvedAt: nowStamp()
        };
        db.listings.unshift(newItem);
        addAuditLog(db, loggedAdmin.username, "إضافة عرض مباشر", `${title} (${newCode})`);
        pushUserNotification(db, "*", `عرض جديد: ${title} ($${price.toLocaleString()})`, type);
    } else if (type === "services") {
        const category = document.getElementById("dir_srv_category").value;
        const name = document.getElementById("dir_srv_name").value.trim();
        const job = document.getElementById("dir_srv_job").value.trim();
        const city = document.getElementById("dir_srv_city").value.trim();
        const phone = document.getElementById("dir_srv_phone").value.replace(/[^\d]/g, "").trim();
        const details = document.getElementById("dir_srv_details").value.trim();
        if (!name || !job || !phone) {
            alert("يرجى تعبئة بيانات المهنة كاملة.");
            return;
        }
        db.services.unshift({
            id: Date.now(),
            category,
            status: "approved",
            name,
            job,
            city,
            phone,
            details,
            createdBy: loggedAdmin.username,
            addedByAdmin: true,
            createdAt: nowStamp(),
            approvedBy: loggedAdmin.username,
            approvedAt: nowStamp()
        });
        addAuditLog(db, loggedAdmin.username, "إضافة مهنة مباشرة", name);
    } else if (type === "tips") {
        const category = document.getElementById("dir_tip_cat").value;
        const title = document.getElementById("dir_tip_title").value.trim();
        const body = document.getElementById("dir_tip_body").value.trim();
        if (!title || !body) {
            alert("يرجى إدخال عنوان ونص النصيحة.");
            return;
        }
        db.tips.unshift({
            id: Date.now(),
            category,
            status: "approved",
            title,
            body,
            createdBy: loggedAdmin.username,
            addedByAdmin: true,
            createdAt: nowStamp(),
            approvedBy: loggedAdmin.username,
            approvedAt: nowStamp()
        });
        addAuditLog(db, loggedAdmin.username, "إضافة نصيحة مباشرة", title);
    }

    saveDB(db);
    e.target.reset();
    adminDirectImages = [];
    adminDirectCoverIndex = 0;
    renderAdminDirectImagesPreview();
    toggleDirectAddFields();
    renderAdminDashboard();
    alert("تم النشر المباشر بنجاح.");
}

// ==========================================
// 17. إدارة الإعلانات والباقات وطرق الدفع + إعدادات الموقع
// ==========================================
function renderAdminPromoPackages(db) {
    const listEl = document.getElementById("adminPromoPackagesList");
    if (!listEl) return;
    const packages = db.settings.promoPackages || [];
    listEl.innerHTML = packages.length
        ? packages.map(pkg => `
            <div class="glass-panel-strong p-3 rounded-2xl flex items-center justify-between gap-2 text-xs border border-white/10">
                <div>
                    <div class="font-black">${pkg.label || `باقة ${pkg.hours} ساعة`}</div>
                    <div class="opacity-75 font-en mt-0.5">${pkg.hours} ساعة • <b class="text-[#c94717]">$${Number(pkg.price).toLocaleString()}</b></div>
                </div>
                <div class="flex gap-1">
                    <button type="button" onclick="editPromoPackageItem(${pkg.id})" class="nav-pill px-2.5 py-1 rounded-full font-extrabold">تعديل</button>
                    <button type="button" onclick="deletePromoPackageItem(${pkg.id})" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-full font-extrabold">✕</button>
                </div>
            </div>
        `).join("")
        : `<div class="col-span-full text-xs opacity-60">لا توجد باقات مضافة بعد.</div>`;
}

function renderAdminPaymentMethods(db) {
    const listEl = document.getElementById("adminPaymentMethodsList");
    if (!listEl) return;
    const methods = db.settings.paymentMethods || [];
    listEl.innerHTML = methods.length
        ? methods.map((m, idx) => `
            <div class="glass-panel-strong px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs border border-white/10">
                <div>
                    <span class="font-black">${m.name}</span>
                    ${m.note ? `<span class="opacity-70 mr-2 font-en">(${m.note})</span>` : ""}
                </div>
                <div class="flex gap-1.5">
                    <button type="button" onclick="editPaymentMethodItem(${idx})" class="nav-pill px-2.5 py-1 rounded-full font-extrabold">تعديل</button>
                    <button type="button" onclick="deletePaymentMethodItem(${idx})" class="bg-rose-600/20 text-rose-500 px-2.5 py-1 rounded-full font-extrabold">حذف</button>
                </div>
            </div>
        `).join("")
        : `<div class="text-xs opacity-60">لا توجد طرق دفع مضافة.</div>`;
}

function addPaymentMethodItem() {
    const name = (document.getElementById("new_pay_name")?.value || "").trim();
    const note = (document.getElementById("new_pay_note")?.value || "").trim();
    if (!name) {
        alert("يرجى إدخال اسم طريقة الدفع.");
        return;
    }
    const db = getDB();
    db.settings.paymentMethods = db.settings.paymentMethods || [];
    db.settings.paymentMethods.push({
        id: "pay_" + Date.now(),
        name,
        note
    });
    addAuditLog(db, loggedAdmin.username, "إضافة طريقة دفع", name);
    saveDB(db);
    document.getElementById("new_pay_name").value = "";
    document.getElementById("new_pay_note").value = "";
    renderAdminDashboard();
}

function editPaymentMethodItem(idx) {
    const db = getDB();
    const m = (db.settings.paymentMethods || [])[idx];
    if (!m) return;
    const updatedName = prompt("اسم طريقة الدفع:", m.name);
    if (!updatedName || !updatedName.trim()) return;
    const updatedNote = prompt("ملاحظة أو رقم/حساب إضافي (اختياري):", m.note || "");
    m.name = updatedName.trim();
    m.note = (updatedNote || "").trim();
    addAuditLog(db, loggedAdmin.username, "تعديل طريقة دفع", m.name);
    saveDB(db);
    renderAdminDashboard();
}

function deletePaymentMethodItem(idx) {
    const db = getDB();
    const m = (db.settings.paymentMethods || [])[idx];
    if (!m) return;
    if (!confirm(`حذف طريقة الدفع (${m.name})؟`)) return;
    db.settings.paymentMethods.splice(idx, 1);
    addAuditLog(db, loggedAdmin.username, "حذف طريقة دفع", m.name);
    saveDB(db);
    renderAdminDashboard();
}

function addPromoPackageItem() {
    const label = document.getElementById("new_pkg_label").value.trim();
    const hours = Number(document.getElementById("new_pkg_hours").value);
    const price = Number(document.getElementById("new_pkg_price").value);
    if (!hours || hours <= 0 || isNaN(price) || price < 0) {
        alert("يرجى إدخال عدد ساعات وسعر صحيحين.");
        return;
    }
    const db = getDB();
    db.settings.promoPackages = db.settings.promoPackages || [];
    db.settings.promoPackages.push({
        id: Date.now(),
        label: label || `باقة ${hours} ساعة`,
        hours,
        price
    });
    addAuditLog(db, loggedAdmin.username, "إضافة باقة إعلان", `${hours} ساعة بسعر $${price}`);
    saveDB(db);
    document.getElementById("new_pkg_label").value = "";
    document.getElementById("new_pkg_hours").value = "";
    document.getElementById("new_pkg_price").value = "";
    renderAdminDashboard();
}

function editPromoPackageItem(pkgId) {
    const db = getDB();
    const pkg = (db.settings.promoPackages || []).find(p => p.id === pkgId);
    if (!pkg) return;
    const newHours = Number(prompt("عدد الساعات الجديد:", pkg.hours));
    if (!newHours || newHours <= 0) return;
    const newPrice = Number(prompt("السعر الجديد ($):", pkg.price));
    if (isNaN(newPrice) || newPrice < 0) return;
    const newLabel = prompt("اسم الباقة:", pkg.label || `باقة ${newHours} ساعة`);
    pkg.hours = newHours;
    pkg.price = newPrice;
    pkg.label = (newLabel || "").trim() || `باقة ${newHours} ساعة`;
    addAuditLog(db, loggedAdmin.username, "تعديل باقة إعلان", `${pkg.label} - $${pkg.price}`);
    saveDB(db);
    renderAdminDashboard();
}

function deletePromoPackageItem(pkgId) {
    const db = getDB();
    db.settings.promoPackages = (db.settings.promoPackages || []).filter(p => p.id !== pkgId);
    addAuditLog(db, loggedAdmin.username, "حذف باقة إعلان", String(pkgId));
    saveDB(db);
    renderAdminDashboard();
}

function savePromoPricingConfig() {
    const db = getDB();
    db.settings.repeatExtraPrice = Math.max(0, Number(document.getElementById("cfg_repeatExtraPrice").value) || 0);
    db.settings.shamcashAccount = document.getElementById("cfg_shamcashAcc").value.trim();
    const qrData = document.getElementById("cfg_shamcashQrData").value.trim();
    if (qrData) db.settings.shamcashQrImage = qrData;
    addAuditLog(db, loggedAdmin.username, "تحديث إعدادات أسعار وتكرار الإعلانات", `تكرار: $${db.settings.repeatExtraPrice}`);
    saveDB(db);
    renderAdminDashboard();
    alert("تم حفظ إعدادات الباقات والأسعار والدفع.");
}

function resetPromoAdminForm() {
    document.getElementById("promo_edit_id").value = "";
    document.getElementById("adm_promo_title").value = "";
    document.getElementById("adm_promo_durationHours").value = "48";
    document.getElementById("adm_promo_repeatWeight").value = "1";
    document.getElementById("adm_promo_intervalSec").value = "16";
    document.getElementById("adm_promo_pinned").value = "0";
    document.getElementById("adm_promo_link").value = "";
    document.getElementById("adm_promo_imgData").value = "";
    const fileInp = document.getElementById("adm_promo_imgFile");
    if (fileInp) fileInp.value = "";
}

function saveAdminPromoBanner(e) {
    e.preventDefault();
    const db = getDB();
    const editId = document.getElementById("promo_edit_id").value;
    const title = document.getElementById("adm_promo_title").value.trim();
    const durationHours = Number(document.getElementById("adm_promo_durationHours").value) || 48;
    const repeatWeight = Math.max(1, Math.min(10, Number(document.getElementById("adm_promo_repeatWeight").value) || 1));
    const intervalSec = Number(document.getElementById("adm_promo_intervalSec").value) || 16;
    const isPinned = Number(document.getElementById("adm_promo_pinned").value) === 1;
    const link = document.getElementById("adm_promo_link").value.trim();
    const image = document.getElementById("adm_promo_imgData").value.trim();

    // ضمان وجود إعلان مثبت واحد فقط في حال تحديد مثبت
    if (isPinned) {
        db.promoBanners.forEach(b => {
            if (String(b.id) !== String(editId)) b.isPinned = false;
        });
    }

    if (editId) {
        const idx = db.promoBanners.findIndex(p => String(p.id) === String(editId));
        if (idx !== -1) {
            db.promoBanners[idx] = {
                ...db.promoBanners[idx],
                title,
                desc: title,
                durationHours,
                repeatWeight,
                intervalSec,
                isPinned,
                link,
                image: image || db.promoBanners[idx].image
            };
            addAuditLog(db, loggedAdmin.username, "تعديل إعلان", title);
        }
    } else {
        if (!image) {
            alert("يرجى اختيار صورة للإعلان.");
            return;
        }
        db.promoBanners.unshift({
            id: Date.now(),
            title,
            desc: title,
            image,
            link,
            isPinned,
            durationHours,
            repeatWeight,
            intervalSec,
            createdBy: loggedAdmin.username,
            addedByAdmin: true,
            createdAt: nowStamp()
        });
        addAuditLog(db, loggedAdmin.username, "إضافة إعلان مباشر", `${title} (${durationHours}س)`);
    }

    saveDB(db);
    resetPromoAdminForm();
    renderAdminDashboard();
}

function editPromoBanner(id) {
    const db = getDB();
    const p = db.promoBanners.find(b => b.id === id);
    if (!p) return;
    document.getElementById("promo_edit_id").value = p.id;
    document.getElementById("adm_promo_title").value = p.title || "";
    document.getElementById("adm_promo_durationHours").value = p.durationHours || 48;
    document.getElementById("adm_promo_repeatWeight").value = p.repeatWeight || 1;
    document.getElementById("adm_promo_intervalSec").value = p.intervalSec || 16;
    document.getElementById("adm_promo_pinned").value = p.isPinned ? "1" : "0";
    document.getElementById("adm_promo_link").value = p.link || "";
    document.getElementById("adm_promo_imgData").value = p.image || "";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deletePromoBanner(id) {
    if (!confirm("هل تريد حذف هذا الإعلان نهائياً؟")) return;
    const db = getDB();
    db.promoBanners = db.promoBanners.filter(b => b.id !== id);
    addAuditLog(db, loggedAdmin.username, "حذف إعلان", String(id));
    saveDB(db);
    renderAdminDashboard();
}

function approvePromoOrder(orderId, pinNow) {
    const db = getDB();
    const order = db.promoOrders.find(o => o.id === orderId);
    if (!order) return;
    order.status = "approved";

    if (pinNow) {
        db.promoBanners.forEach(b => { b.isPinned = false; });
    }

    db.promoBanners.unshift({
        id: Date.now(),
        title: order.desc || order.title,
        desc: order.desc || order.title,
        image: order.image,
        link: order.link || "",
        isPinned: Boolean(pinNow),
        durationHours: order.durationHours || 48,
        repeatWeight: Math.max(1, Math.min(10, Number(order.repeatCount || 1))),
        intervalSec: 16,
        createdBy: order.accountUsername || order.createdBy || "user",
        addedByAdmin: false,
        createdAt: nowStamp()
    });

    addAuditLog(db, loggedAdmin.username, pinNow ? "اعتماد وتثبيت طلب إعلان" : "اعتماد طلب إعلان للشريط", order.desc || order.title);
    if (order.accountUsername) {
        pushUserNotification(db, order.accountUsername, `تمت الموافقة على إعلانك ونشره في المنصة.`, "cars");
    }
    saveDB(db);
    renderAdminDashboard();
}

function rejectPromoOrder(orderId) {
    const db = getDB();
    const order = db.promoOrders.find(o => o.id === orderId);
    if (!order) return;
    order.status = "rejected";
    addAuditLog(db, loggedAdmin.username, "رفض طلب إعلان", order.desc || order.title);
    saveDB(db);
    renderAdminDashboard();
}

function deletePromoOrder(orderId) {
    if (!confirm("حذف سجل طلب الإعلان؟")) return;
    const db = getDB();
    db.promoOrders = db.promoOrders.filter(o => o.id !== orderId);
    addAuditLog(db, loggedAdmin.username, "حذف طلب إعلان", String(orderId));
    saveDB(db);
    renderAdminDashboard();
}

function switchUserSubTab(sub) {
    currentUserSubTab = sub;
    ["active", "deleted", "guests"].forEach(k => {
        document.getElementById("uSubTab_" + k)?.classList.toggle("active", k === sub);
        document.getElementById("users" + k.charAt(0).toUpperCase() + k.slice(1) + "Panel")?.classList.toggle("hidden", k !== sub);
    });
}

function toggleSuspendUser(userId) {
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = u.status === "suspended" ? "active" : "suspended";
    addAuditLog(db, loggedAdmin.username, u.status === "suspended" ? "إيقاف حساب مستخدم" : "تفعيل حساب مستخدم", `${u.name} (@${u.username})`);
    saveDB(db);
    renderAdminDashboard();
}

function softDeleteUser(userId) {
    if (!confirm("هل تريد نقل هذا الحساب إلى قائمة الحسابات المحذوفة؟")) return;
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = "deleted";
    u.deletedAt = nowStamp();
    addAuditLog(db, loggedAdmin.username, "حذف حساب مستخدم", `${u.name} (@${u.username})`);
    saveDB(db);
    renderAdminDashboard();
}

function restoreDeletedUser(userId) {
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.status = "active";
    addAuditLog(db, loggedAdmin.username, "استعادة حساب مستخدم محذوف", `${u.name} (@${u.username})`);
    saveDB(db);
    renderAdminDashboard();
}

function saveEditedUser(userId) {
    const db = getDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    const newName = document.getElementById(`eu_name_${userId}`).value.trim() || u.name;
    const newUsername = document.getElementById(`eu_username_${userId}`).value.trim() || u.username;
    const newPass = document.getElementById(`eu_pass_${userId}`).value;
    const newPhone = document.getElementById(`eu_phone_${userId}`).value.replace(/[^\d]/g, "").trim();
    const newAddr = document.getElementById(`eu_addr_${userId}`).value.trim();

    if (db.users.some(x => x.id !== userId && x.username.toLowerCase() === newUsername.toLowerCase())) {
        alert("اسم المستخدم مستخدم من حساب آخر.");
        return;
    }

    const parts = newName.split(" ");
    u.firstName = parts[0] || newName;
    u.lastName = parts.slice(1).join(" ") || "";
    u.name = newName;
    u.username = newUsername;
    if (newPass) u.pass = newPass;
    if (newPhone) u.phone = newPhone;
    u.address = newAddr;

    addAuditLog(db, loggedAdmin.username, "تعديل بيانات حساب مستخدم", `${u.name} (@${u.username})`);
    saveDB(db);
    renderAdminDashboard();
    alert("تم حفظ تعديلات المستخدم بنجاح.");
}

function handleLogoFileUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        document.getElementById("cms_logoData").value = reader.result;
        const prev = document.getElementById("cmsLogoPreview");
        if (prev) prev.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function saveSiteLogoSetting() {
    const logoData = document.getElementById("cms_logoData").value.trim();
    if (!logoData) {
        alert("يرجى اختيار صورة شعار أولاً.");
        return;
    }
    const db = getDB();
    db.settings.siteLogo = logoData;
    addAuditLog(db, loggedAdmin.username, "تحديث شعار الموقع (اللوغو)", "");
    saveDB(db);
    applySiteLogos();
    alert("تم تحديث شعار الموقع بنجاح.");
}

function resetSiteLogoDefault() {
    const db = getDB();
    db.settings.siteLogo = "";
    document.getElementById("cms_logoData").value = "";
    addAuditLog(db, loggedAdmin.username, "استعادة الشعار الافتراضي", "");
    saveDB(db);
    applySiteLogos();
    alert("تمت استعادة الشعار الافتراضي.");
}

function savePurchaseWhatsappNumbers() {
    const db = getDB();
    db.settings.carsPurchaseWhatsapp = document.getElementById("cms_carsPurchaseWa").value.replace(/[^\d]/g, "").trim();
    db.settings.realestatePurchaseWhatsapp = document.getElementById("cms_realPurchaseWa").value.replace(/[^\d]/g, "").trim();
    addAuditLog(db, loggedAdmin.username, "تحديث أرقام واتساب طلبات الشراء", "");
    saveDB(db);
    alert("تم حفظ أرقام واتساب طلبات الشراء.");
}

function saveHeroMediaSettings() {
    const db = getDB();
    db.settings.heroMedia = {
        carsType: document.getElementById("cms_heroCarsType").value,
        carsUrl: document.getElementById("cms_heroCarsUrl").value.trim() || defaultData.settings.heroMedia.carsUrl,
        realType: document.getElementById("cms_heroRealType").value,
        realUrl: document.getElementById("cms_heroRealUrl").value.trim() || defaultData.settings.heroMedia.realUrl
    };
    addAuditLog(db, loggedAdmin.username, "تحديث صور/فيديوهات واجهة المستخدم", "");
    saveDB(db);
    alert("تم حفظ وسائط الواجهة بنجاح.");
}

function renderAdminWhatsappAndSocials(db) {
    const waBox = document.getElementById("adminWhatsappList");
    if (waBox) {
        const waList = db.settings.whatsappNumbers || [];
        waBox.innerHTML = waList.length
            ? waList.map((w, idx) => `
                <div class="flex flex-wrap items-center justify-between gap-2 glass-panel-strong p-2.5 rounded-xl text-xs">
                    <div><b>${w.label}</b> — <span class="font-en">${w.number}</span></div>
                    <button type="button" onclick="removeWhatsappNumberItem(${idx})" class="bg-rose-600/20 text-rose-500 px-3 py-1 rounded-full font-extrabold">حذف</button>
                </div>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد أرقام واتساب مضافة.</div>`;
    }

    const socBox = document.getElementById("adminSocialLinksList");
    if (socBox) {
        const socList = db.settings.socialLinks || [];
        socBox.innerHTML = socList.length
            ? socList.map((s, idx) => `
                <div class="flex flex-wrap items-center justify-between gap-2 glass-panel-strong p-2.5 rounded-xl text-xs">
                    <div><b>${s.name}</b> — <span class="font-en opacity-75">${s.url}</span></div>
                    <button type="button" onclick="removeSocialLinkItem(${idx})" class="bg-rose-600/20 text-rose-500 px-3 py-1 rounded-full font-extrabold">حذف</button>
                </div>
            `).join("")
            : `<div class="text-xs opacity-60">لا توجد منصات مضافة.</div>`;
    }
}

function addWhatsappNumberItem() {
    const label = document.getElementById("new_wa_label").value.trim();
    const number = document.getElementById("new_wa_number").value.replace(/[^\d]/g, "").trim();
    if (!label || !number) {
        alert("يرجى إدخال اسم القسم ورقم الواتساب.");
        return;
    }
    const db = getDB();
    db.settings.whatsappNumbers = db.settings.whatsappNumbers || [];
    db.settings.whatsappNumbers.push({ id: Date.now(), label, number });
    addAuditLog(db, loggedAdmin.username, "إضافة رقم واتساب", `${label}: ${number}`);
    saveDB(db);
    document.getElementById("new_wa_label").value = "";
    document.getElementById("new_wa_number").value = "";
    renderAdminDashboard();
}

function removeWhatsappNumberItem(idx) {
    const db = getDB();
    db.settings.whatsappNumbers.splice(idx, 1);
    addAuditLog(db, loggedAdmin.username, "حذف رقم واتساب", "");
    saveDB(db);
    renderAdminDashboard();
}

function addSocialLinkItem() {
    const name = document.getElementById("new_soc_name").value.trim();
    const url = document.getElementById("new_soc_url").value.trim();
    if (!name || !url) {
        alert("يرجى إدخال اسم المنصة والرابط.");
        return;
    }
    const db = getDB();
    db.settings.socialLinks = db.settings.socialLinks || [];
    db.settings.socialLinks.push({ id: Date.now(), name, url, icon: "fa-solid fa-link text-[#c94717]" });
    addAuditLog(db, loggedAdmin.username, "إضافة رابط منصة", `${name} (${url})`);
    saveDB(db);
    document.getElementById("new_soc_name").value = "";
    document.getElementById("new_soc_url").value = "";
    renderAdminDashboard();
}

function removeSocialLinkItem(idx) {
    const db = getDB();
    db.settings.socialLinks.splice(idx, 1);
    addAuditLog(db, loggedAdmin.username, "حذف رابط منصة", "");
    saveDB(db);
    renderAdminDashboard();
}

function saveCmsSettings() {
    const db = getDB();
    db.settings.footerTagline = document.getElementById("cms_footerTagline").value.trim() || defaultData.settings.footerTagline;
    addAuditLog(db, loggedAdmin.username, "تحديث إعدادات الموقع", "");
    saveDB(db);
    renderAdminDashboard();
    alert("تم حفظ إعدادات الموقع بنجاح.");
}

function escapeAttr(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}