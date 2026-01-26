// game_details.js - ملف جافاسكريبت لصفحة تفاصيل اللعبة

document.addEventListener('DOMContentLoaded', async function() {
    // الحصول على معرف اللعبة من رابط الصفحة
    const urlParams = new URLSearchParams(window.location.search);
    const gameId = urlParams.get('id');
    
    if (!gameId) {
        // إذا لم يكن هناك معرف، ارجع للصفحة الرئيسية
        window.location.href = 'games.html';
        return;
    }
    
    // التحقق من تسجيل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تحميل تفاصيل اللعبة
    await loadGameDetails(gameId, user);
    
    // إضافة المستمعين للأحداث
    addEventListeners();
});

// التحقق من تسجيل الدخول
function checkAuth() {
    try {
        const loggedInUser = localStorage.getItem('loggedInUser') || 
                            sessionStorage.getItem('loggedInUser');
        
        if (!loggedInUser) {
            return null;
        }
        
        return JSON.parse(loggedInUser);
    } catch (error) {
        console.error('خطأ في قراءة بيانات المستخدم:', error);
        return null;
    }
}

// تهيئة شريط التنقل
function initNavigation(user) {
    const authSection = document.getElementById('authSection');
    
    if (!authSection) return;
    
    if (user) {
        // عرض معلومات المستخدم
        authSection.innerHTML = `
            <div class="user-profile">
                <div class="user-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <span class="username">${user.name || 'مستخدم'}</span>
                <div class="user-dropdown">
                    <div class="user-info">
                        <p><strong>البريد:</strong> <span>${user.email}</span></p>
                        <p><strong>تاريخ التسجيل:</strong> <span>${formatDate(user.date)}</span></p>
                    </div>
                    <a href="#" class="logout-btn" id="logoutBtn">تسجيل الخروج</a>
                </div>
            </div>
        `;
        
        // إضافة حدث لتسجيل الخروج
        document.getElementById('logoutBtn').addEventListener('click', function(e) {
            e.preventDefault();
            logoutUser();
        });
    } else {
        // عرض زر تسجيل الدخول
        authSection.innerHTML = `
            <a href="login.html?redirect=${window.location.pathname}?id=${new URLSearchParams(window.location.search).get('id')}" class="login-btn">
                <i class="fas fa-sign-in-alt"></i> تسجيل الدخول
            </a>
        `;
    }
    
    // تهيئة قائمة التنقل للموبايل
    initMobileMenu();
}

// تهيئة قائمة التنقل للموبايل
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            menuToggle.innerHTML = navLinks.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        // إغلاق القائمة عند النقر على رابط
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
    }
}

// تنسيق التاريخ
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (e) {
        return dateString || 'غير محدد';
    }
}

// تسجيل الخروج
function logoutUser() {
    localStorage.removeItem('loggedInUser');
    sessionStorage.removeItem('loggedInUser');
    location.reload();
}

// تحميل تفاصيل اللعبة
async function loadGameDetails(gameId, user) {
    const gameDetails = document.getElementById('gameDetails');
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    
    // إظهار حالة التحميل
    if (loadingState) loadingState.classList.remove('hidden');
    if (errorState) errorState.classList.add('hidden');
    if (gameDetails) gameDetails.innerHTML = '';
    
    try {
        // جلب بيانات اللعبة
        const game = await getGameDetails(gameId);
        
        // إخفاء حالة التحميل
        if (loadingState) loadingState.classList.add('hidden');
        
        if (!game) {
            throw new Error('اللعبة غير موجودة');
        }
        
        // عرض تفاصيل اللعبة
        displayGameDetails(game, user);
        
    } catch (error) {
        console.error('خطأ في تحميل تفاصيل اللعبة:', error);
        
        if (loadingState) loadingState.classList.add('hidden');
        if (errorState) errorState.classList.remove('hidden');
    }
}

// جلب تفاصيل اللعبة
async function getGameDetails(gameId) {
    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // بيانات الألعاب التجريبية (نفس البيانات في games.js)
    const games = [
        {
            id: 1,
            name: 'مغامرة الفضاء',
            description: 'انطلق في رحلة فضائية مثيرة عبر المجرات، واجه الكائنات الفضائية واجمع الكنوز. استكشف كواكب جديدة وطور سفينتك الفضائية لتصل إلى أبعد النقاط في الكون. اللعبة تحتوي على أكثر من 50 مهمة مختلفة وعوالم ضخمة للاستكشاف.',
            image: 'images/game1.jpg',
            category: 'مغامرة',
            rating: 4.9,
            downloads: '150,000+',
            size: '350 ميجابايت',
            version: '3.2.1',
            developer: 'Mogame Studios',
            releaseDate: '2023-10-01',
            lastUpdated: '2023-10-25',
            requirements: 'أندرويد 9.0+ أو iOS 13.0+، مساحة تخزين 400MB، ذاكرة وصول عشوائي 2GB',
            features: [
                'عوالم فضائية ضخمة للاستكشاف',
                'أكثر من 50 مهمة مختلفة',
                'نظام تطوير وتخصيص السفن',
                'قتال مع كائنات فضائية',
                'رسومات ثلاثية الأبعاد عالية الجودة',
                'دعم الأجهزة اللوحية والهواتف',
                'تحديثات مجانية مستمرة',
                'دعم متعدد اللاعبين'
            ],
            multiplayer: true,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game1-screenshot.jpg'
        },
        {
            id: 2,
            name: 'سباق السيارات المتطرفة',
            description: 'تحدى أفضل السائقين في مضامير خطيرة بسيارات فائقة السرعة. اختر من بين 30 سيارة مختلفة و20 مضمار متنوع. شارك في البطولات العالمية واربح الجوائز القيمة.',
            image: 'images/game2.jpg',
            category: 'سباقات',
            rating: 4.7,
            downloads: '120,000+',
            size: '420 ميجابايت',
            version: '2.5.0',
            developer: 'Mogame Studios',
            releaseDate: '2023-09-15',
            lastUpdated: '2023-10-20',
            requirements: 'أندرويد 8.0+ أو iOS 12.0+، مساحة تخزين 450MB، معالج رباعي النواة',
            features: [
                '30 سيارة مختلفة',
                '20 مضمار متنوع',
                'وضع اللعب الفردي',
                'وضع متعدد اللاعبين',
                'تخصيص السيارات',
                'بطولات عالمية',
                'نظام جوائز',
                'رسومات واقعية'
            ],
            multiplayer: true,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game2-screenshot.jpg'
        },
        {
            id: 3,
            name: 'مملكة الألغاز',
            description: 'ألغاز صعبة وتحديات ذهنية في عالم سحري مليء بالمفاجآت. أكثر من 200 لغز متنوع مع مستويات صعوبة متدرجة. مثالي لتطوير مهارات التفكير المنطقي.',
            image: 'images/game3.jpg',
            category: 'ألغاز',
            rating: 4.8,
            downloads: '95,000+',
            size: '180 ميجابايت',
            version: '1.8.3',
            developer: 'Mogame Studios',
            releaseDate: '2023-10-10',
            lastUpdated: '2023-10-30',
            requirements: 'أندرويد 7.0+ أو iOS 11.0+، مساحة تخزين 200MB',
            features: [
                'أكثر من 200 لغز',
                'مستويات صعوبة متدرجة',
                'عالم سحري للاستكشاف',
                'مكافآت وتحديات يومية',
                'واجهة بديهية',
                'دعم جميع الأجهزة',
                'تحديثات أسبوعية',
                'لا يحتاج إنترنت'
            ],
            multiplayer: false,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game3-screenshot.jpg'
        },
        {
            id: 4,
            name: 'حرب الفرسان',
            description: 'قادة جيوشك في معارك ملحمية واستراتيجيات عسكرية ذكية. ابنِ مدينتك، درّب جنودك، ووسّع إمبراطوريتك. العب مع أصدقائك أو توحد ضد الأعداء.',
            image: 'images/game4.jpg',
            category: 'إستراتيجية',
            rating: 4.6,
            downloads: '85,000+',
            size: '280 ميجابايت',
            version: '3.0.0',
            developer: 'Mogame Studios',
            releaseDate: '2023-09-01',
            lastUpdated: '2023-10-15',
            requirements: 'أندرويد 8.0+ أو iOS 13.0+، مساحة تخزين 300MB، اتصال إنترنت',
            features: [
                'بناء وتطوير المدن',
                'تدريب وترقية الجنود',
                'معارك متعددة اللاعبين',
                'تحالفات وإمبراطوريات',
                'استراتيجيات عسكرية',
                'أحداث أسبوعية',
                'دعم المجتمعات',
                'رسم بياني تفاعلي'
            ],
            multiplayer: true,
            offline: false,
            ageRating: '12+',
            screenshot: 'images/game4-screenshot.jpg'
        },
        {
            id: 5,
            name: 'كأس العالم الافتراضي',
            description: 'مباريات كرة قدم واقعية مع أفضل الفرق واللاعبين حول العالم. اختر فريقك المفضل وشارك في البطولات العالمية. رسومات واقعية وتحكم سلس.',
            image: 'images/game5.jpg',
            category: 'رياضية',
            rating: 4.9,
            downloads: '200,000+',
            size: '550 ميجابايت',
            version: '4.1.2',
            developer: 'Mogame Studios',
            releaseDate: '2023-10-20',
            lastUpdated: '2023-11-05',
            requirements: 'أندرويد 9.0+ أو iOS 14.0+، مساحة تخزين 600MB، ذاكرة وصول عشوائي 3GB',
            features: [
                'أكثر من 100 فريق',
                'بطولات عالمية',
                'وضع اللعب الفردي',
                'وضع متعدد اللاعبين',
                'رسومات واقعية',
                'تحكم سلس وسهل',
                'تعليقات صوتية',
                'تحديثات مستمرة'
            ],
            multiplayer: true,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game5-screenshot.jpg'
        },
        {
            id: 6,
            name: 'مقاتل الظل',
            description: 'لعبة أكشن سريعة مع قتال حر ومهارات خاصة وتطور الشخصية. استكشف عالم مفتوح مليء بالمهام والتحديات. قاتل الأعداء وارفع مستوى شخصيتك.',
            image: 'images/game6.jpg',
            category: 'أكشن',
            rating: 4.7,
            downloads: '110,000+',
            size: '320 ميجابايت',
            version: '2.3.1',
            developer: 'Mogame Studios',
            releaseDate: '2023-08-25',
            lastUpdated: '2023-10-10',
            requirements: 'أندرويد 9.0+ أو iOS 13.0+، مساحة تخزين 350MB، معالج سداسي النواة',
            features: [
                'عالم مفتوح للاستكشاف',
                'نظام قتال حر',
                'مهارات وقدرات خاصة',
                'تطوير الشخصية',
                'مهام وتحديات متنوعة',
                'أسلحة ومعدات',
                'رسومات ثلاثية الأبعاد',
                'دعم متعدد اللاعبين'
            ],
            multiplayer: true,
            offline: false,
            ageRating: '16+',
            screenshot: 'images/game6-screenshot.jpg'
        },
        {
            id: 7,
            name: 'مزرعة الأحلام',
            description: 'أنشئ مزرعتك الخاصة وازرع محاصيل متنوعة وانمِ حيواناتك. العب مع أصدقائك وتبادل المنتجات. لعبة مريحة وممتعة للجميع.',
            image: 'images/game7.jpg',
            category: 'مغامرة',
            rating: 4.5,
            downloads: '75,000+',
            size: '150 ميجابايت',
            version: '1.5.0',
            developer: 'Mogame Studios',
            releaseDate: '2023-09-30',
            lastUpdated: '2023-10-25',
            requirements: 'أندرويد 7.0+ أو iOS 11.0+، مساحة تخزين 180MB',
            features: [
                'بناء وتطوير المزرعة',
                'زراعة محاصيل متنوعة',
                'تربية الحيوانات',
                'تصنيع المنتجات',
                'تبادل مع الأصدقاء',
                'أحداث موسمية',
                'واجهة سهلة الاستخدام',
                'لا يحتاج إنترنت'
            ],
            multiplayer: false,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game7-screenshot.jpg'
        },
        {
            id: 8,
            name: 'مغامرة تحت الماء',
            description: 'استكشف أعماق المحيط واكتشف الكائنات البحرية النادرة والكنوز الغارقة. سبح مع الدلافين، والتقط الصور، وحل الألغاز في عالم تحت الماء ساحر.',
            image: 'images/game8.jpg',
            category: 'مغامرة',
            rating: 4.8,
            downloads: '90,000+',
            size: '290 ميجابايت',
            version: '2.0.1',
            developer: 'Mogame Studios',
            releaseDate: '2023-10-05',
            lastUpdated: '2023-11-01',
            requirements: 'أندرويد 8.0+ أو iOS 12.0+، مساحة تخزين 320MB',
            features: [
                'عالم تحت الماء للاستكشاف',
                'كائنات بحرية متنوعة',
                'كنوز غارقة',
                'مهام وتحديات',
                'تصوير تحت الماء',
                'ألغاز وحلول',
                'رسومات واقعية',
                'لا يحتاج إنترنت'
            ],
            multiplayer: false,
            offline: true,
            ageRating: 'لجميع الأعمار',
            screenshot: 'images/game8-screenshot.jpg'
        }
    ];
    
    return games.find(game => game.id == gameId);
}

// عرض تفاصيل اللعبة
function displayGameDetails(game, user) {
    const gameDetails = document.getElementById('gameDetails');
    
    if (!gameDetails) return;
    
    const requiresLogin = !user && !game.offline;
    
    // تحويل المميزات إلى قائمة
    const featuresList = game.features ? game.features.map(f => `<li><i class="fas fa-check"></i> ${f}</li>`).join('') : '';
    
    // إنشاء الباجات
    const badges = [];
    if (game.multiplayer) badges.push('<span class="multiplayer-badge game-info-badge">متعدد اللاعبين</span>');
    if (game.offline) badges.push('<span class="offline-badge game-info-badge">بدون إنترنت</span>');
    if (!game.offline) badges.push('<span class="online-badge game-info-badge">يتطلب إنترنت</span>');
    
    gameDetails.innerHTML = `
        <div class="code-details-content">
            <div class="code-header-details">
                <h1 class="code-title-details">${game.name}</h1>
                <div class="code-meta-details">
                    <span class="code-author"><i class="fas fa-gamepad"></i> ${game.developer}</span>
                    <span class="code-date-details"><i class="far fa-calendar"></i> ${formatDate(game.releaseDate)}</span>
                    <span class="code-downloads"><i class="fas fa-download"></i> ${game.downloads}</span>
                    <span class="code-rating"><i class="fas fa-star"></i> ${game.rating}/5</span>
                </div>
                <div class="game-category-tags">
                    <span class="game-category-tag">${game.category}</span>
                    ${badges.join('')}
                </div>
            </div>
            
            <div class="code-preview-section">
                <div class="code-image-details">
                    <img src="${game.image}" alt="${game.name}" onerror="this.src='images/default-game.jpg'">
                </div>
                
                <div class="code-info-card">
                    <div class="info-card">
                        <h3><i class="fas fa-info-circle"></i> معلومات اللعبة</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">الفئة:</span>
                                <span class="info-value">${game.category}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الحجم:</span>
                                <span class="info-value">${game.size}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الإصدار:</span>
                                <span class="info-value">${game.version}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الفئة العمرية:</span>
                                <span class="info-value">${game.ageRating}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">آخر تحديث:</span>
                                <span class="info-value">${formatDate(game.lastUpdated)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            ${game.screenshot ? `
            <div class="game-screenshot">
                <img src="${game.screenshot}" alt="لقطة شاشة للعبة" onerror="this.style.display='none'">
            </div>
            ` : ''}
            
            <div class="code-description-section">
                <h2><i class="fas fa-file-alt"></i> الوصف</h2>
                <p class="code-description-full">${game.description}</p>
            </div>
            
            ${featuresList ? `
            <div class="code-features-section">
                <h2><i class="fas fa-star"></i> المميزات</h2>
                <ul class="features-list">
                    ${featuresList}
                </ul>
            </div>
            ` : ''}
            
            <div class="code-requirements-section">
                <h2><i class="fas fa-cog"></i> متطلبات التشغيل</h2>
                <p class="requirements-text">${game.requirements}</p>
            </div>
            
            <div class="code-actions-section">
                <div class="download-card">
                    <h3><i class="fas fa-download"></i> تحميل اللعبة</h3>
                    <p class="download-note">يمكنك تحميل هذه اللعبة والاستمتاع بها على جهازك</p>
                    
                    <button class="game-download-btn" id="downloadGameBtn" ${requiresLogin ? 'disabled' : ''}>
                        <i class="fas fa-download"></i> ${requiresLogin ? 'تسجيل الدخول للتحميل' : 'تحميل اللعبة الآن'}
                    </button>
                    
                    ${requiresLogin ? 
                        '<p class="login-notice">يجب <a href="login.html?redirect=' + window.location.pathname + '?id=' + game.id + '">تسجيل الدخول</a> لتحميل هذه اللعبة</p>' : 
                        '<p class="download-info">ملاحظة: سيبدأ التحميل بعد 5 ثوانٍ من الضغط على الزر</p>'
                    }
                </div>
            </div>
        </div>
    `;
    
    // إضافة حدث لزر التحميل
    const downloadBtn = document.getElementById('downloadGameBtn');
    if (downloadBtn && !requiresLogin) {
        downloadBtn.addEventListener('click', function() {
            downloadGame(game.id, game.name);
        });
    }
}

// تحميل اللعبة
async function downloadGame(gameId, gameName) {
    try {
        // عرض نافذة التحميل
        showDownloadModal(gameName, 'لعبة');
        
        // محاكاة عملية التحميل
        setTimeout(() => {
            // إنشاء ملف وهمي للتحميل
            const content = `Mogame Code - ${gameName}\nID: ${gameId}\nتاريخ التحميل: ${new Date().toLocaleDateString('ar-EG')}\n\nتعليمات التثبيت:\n1. افتح الملف المضغوط\n2. شغل ملف Setup.exe\n3. اتبع خطوات التثبيت\n4. استمتع باللعبة!\n\nملاحظة: تأكد من تعطيل مضاد الفيروسات مؤقتاً أثناء التثبيت`;
            
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `${gameName.replace(/\s+/g, '-')}-Mogame-Game.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // إظهار رسالة النجاح
            showDownloadSuccess(gameName, 'لعبة');
            
        }, 5000); // 5 ثوانٍ تأخير
        
    } catch (error) {
        console.error('خطأ في التحميل:', error);
        alert('حدث خطأ أثناء التحميل. يرجى المحاولة مرة أخرى.');
    }
}

// عرض نافذة التحميل
function showDownloadModal(itemName, itemType) {
    // إنشاء نافذة التحميل
    const modalHTML = `
        <div class="download-modal-overlay" id="downloadModalOverlay">
            <div class="download-modal">
                <div class="download-modal-header">
                    <h3><i class="fas fa-download"></i> جاري التحميل</h3>
                </div>
                <div class="download-modal-body">
                    <div class="timer-icon">
                        <i class="fas fa-gamepad"></i>
                    </div>
                    <h4>جاري تحضير ملف التحميل</h4>
                    <p>${itemType}: <strong>${itemName}</strong></p>
                    <p>سيبدأ التحميل خلال:</p>
                    <div class="timer" id="downloadTimer">5</div>
                    <p class="timer-note">يرجى عدم إغلاق هذه النافذة</p>
                </div>
            </div>
        </div>
    `;
    
    // إضافة النافذة للصفحة
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);
    
    // بدء العداد
    let seconds = 5;
    const timerElement = document.getElementById('downloadTimer');
    
    const timer = setInterval(() => {
        seconds--;
        if (timerElement) timerElement.textContent = seconds;
        
        if (seconds <= 0) {
            clearInterval(timer);
            // إزالة النافذة بعد انتهاء التحميل
            setTimeout(() => {
                const overlay = document.getElementById('downloadModalOverlay');
                if (overlay) overlay.remove();
            }, 1000);
        }
    }, 1000);
}

// عرض رسالة نجاح التحميل
function showDownloadSuccess(itemName, itemType) {
    // إنشاء نافذة النجاح
    const successHTML = `
        <div class="success-modal-overlay" id="successModalOverlay">
            <div class="success-modal">
                <div class="success-modal-header">
                    <h3><i class="fas fa-trophy"></i> تم التحميل بنجاح</h3>
                </div>
                <div class="success-modal-body">
                    <div class="success-icon">
                        <i class="fas fa-check"></i>
                    </div>
                    <h4>تهانينا!</h4>
                    <p>تم تحميل ${itemType} <strong>${itemName}</strong> بنجاح.</p>
                    <p>تفضل بزيارة مجلد التنزيلات على جهازك لتثبيت اللعبة</p>
                    <button class="close-success-btn" id="closeSuccessBtn">موافق</button>
                </div>
            </div>
        </div>
    `;
    
    // إضافة النافذة للصفحة
    const successContainer = document.createElement('div');
    successContainer.innerHTML = successHTML;
    document.body.appendChild(successContainer);
    
    // إضافة حدث لإغلاق النافذة
    document.getElementById('closeSuccessBtn').addEventListener('click', function() {
        const overlay = document.getElementById('successModalOverlay');
        if (overlay) overlay.remove();
    });
}

// إضافة المستمعين للأحداث
function addEventListeners() {
    // لا توجد أحداث إضافية مطلوبة حالياً
}

// تهيئة الصفحة عند التحميل
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});