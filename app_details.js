// app_details.js - ملف جافاسكريبت لصفحة تفاصيل التطبيق

document.addEventListener('DOMContentLoaded', async function() {
    // الحصول على معرف التطبيق من رابط الصفحة
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('id');
    
    if (!appId) {
        // إذا لم يكن هناك معرف، ارجع للصفحة الرئيسية
        window.location.href = 'apps.html';
        return;
    }
    
    // التحقق من تسجيل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تحميل تفاصيل التطبيق
    await loadAppDetails(appId, user);
    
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

// تحميل تفاصيل التطبيق
async function loadAppDetails(appId, user) {
    const appDetails = document.getElementById('appDetails');
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    
    // إظهار حالة التحميل
    if (loadingState) loadingState.classList.remove('hidden');
    if (errorState) errorState.classList.add('hidden');
    if (appDetails) appDetails.innerHTML = '';
    
    try {
        // جلب بيانات التطبيق
        const app = await getAppDetails(appId);
        
        // إخفاء حالة التحميل
        if (loadingState) loadingState.classList.add('hidden');
        
        if (!app) {
            throw new Error('التطبيق غير موجود');
        }
        
        // عرض تفاصيل التطبيق
        displayAppDetails(app, user);
        
    } catch (error) {
        console.error('خطأ في تحميل تفاصيل التطبيق:', error);
        
        if (loadingState) loadingState.classList.add('hidden');
        if (errorState) errorState.classList.remove('hidden');
    }
}

// جلب تفاصيل التطبيق
async function getAppDetails(appId) {
    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // بيانات التطبيقات التجريبية (نفس البيانات في apps.js)
    const apps = [
        {
            id: 1,
            name: 'Mogame متصفح',
            description: 'متصفح سريع وآمن مع خاصية حظر الإعلانات المزعجة وحماية الخصوصية. يدعم التصفح الخاص ومزامنة الإشارات المرجعية بين الأجهزة مع واجهة مستخدم بديهية وسهلة الاستخدام.',
            image: 'images/app1.png',
            platform: ['android', 'web'],
            category: 'أدوات',
            rating: 4.7,
            downloads: '50,000+',
            size: '25 ميجابايت',
            version: '2.1.0',
            developer: 'Mogame Code',
            releaseDate: '2023-10-01',
            lastUpdated: '2023-10-15',
            requirements: 'أندرويد 8.0+ أو متصفح حديث',
            features: [
                'حظر الإعلانات التلقائي',
                'وضع التصفح الخاص',
                'حماية من التتبع',
                'مزامنة الإشارات المرجعية',
                'مدير كلمات المرور',
                'وضع القراءة',
                'تحميل الملفات المتقدم',
                'دعم الإضافات'
            ],
            screenshot: 'images/app1-screenshot.jpg'
        },
        {
            id: 2,
            name: 'مدير الملفات الذكي',
            description: 'تطبيق متقدم لإدارة الملفات مع دعم التخزين السحابي والمزامنة بين الأجهزة. يوفر واجهة سهلة للاستخدام مع إمكانيات متقدمة للبحث والتنظيم.',
            image: 'images/app2.png',
            platform: ['android', 'ios'],
            category: 'إنتاجية',
            rating: 4.5,
            downloads: '35,000+',
            size: '18 ميجابايت',
            version: '1.5.2',
            developer: 'Mogame Code',
            releaseDate: '2023-09-15',
            lastUpdated: '2023-10-10',
            requirements: 'أندرويد 7.0+ أو iOS 12.0+',
            features: [
                'إدارة الملفات المحلية',
                'دعم التخزين السحابي',
                'مزامنة بين الأجهزة',
                'بحث سريع وذكي',
                'ضغط وفك ضغط الملفات',
                'مشاركة الملفات',
                'حماية بكلمة مرور',
                'نسخ احتياطي تلقائي'
            ],
            screenshot: 'images/app2-screenshot.jpg'
        },
        {
            id: 3,
            name: 'محول الصور',
            description: 'تحويل الصور بين جميع الصيغ مع ضغط ذكي دون فقدان الجودة. يدعم التحويل المجمّع والمعالجة المتقدمة للصور.',
            image: 'images/app3.png',
            platform: ['windows', 'web'],
            category: 'أدوات',
            rating: 4.8,
            downloads: '42,000+',
            size: '32 ميجابايت',
            version: '3.0.1',
            developer: 'Mogame Code',
            releaseDate: '2023-10-10',
            lastUpdated: '2023-10-25',
            requirements: 'ويندوز 10+ أو متصفح حديث',
            features: [
                'دعم جميع صيغ الصور',
                'تحويل جماعي',
                'ضغط ذكي',
                'معالجة الصور',
                'تغيير الحجم',
                'إضافة علامة مائية',
                'استخراج النصوص',
                'واجهة بسيطة'
            ],
            screenshot: 'images/app3-screenshot.jpg'
        },
        {
            id: 4,
            name: 'منظم المهام',
            description: 'تطبيق لإدارة المهام والوقت مع تذكيرات ذكية وتقارير أداء. يساعدك على تنظيم يومك وزيادة إنتاجيتك.',
            image: 'images/app4.png',
            platform: ['android', 'ios', 'windows'],
            category: 'إنتاجية',
            rating: 4.6,
            downloads: '28,000+',
            size: '15 ميجابايت',
            version: '2.0.0',
            developer: 'Mogame Code',
            releaseDate: '2023-09-01',
            lastUpdated: '2023-10-20',
            requirements: 'أندرويد 8.0+ أو iOS 13.0+ أو ويندوز 10+',
            features: [
                'إدارة المهام اليومية',
                'تذكيرات ذكية',
                'تقارير أداء',
                'مزامنة بين الأجهزة',
                'أهداف طويلة المدى',
                'تقويم مدمج',
                'إحصاءات مفصلة',
                'تصدير البيانات'
            ],
            screenshot: 'images/app4-screenshot.jpg'
        },
        {
            id: 5,
            name: 'قارئ PDF المتقدم',
            description: 'قارئ PDF مع إمكانية التوقيع والتعليق والبحث الذكي. يدعم جميع ميزات قراءة وتحرير ملفات PDF.',
            image: 'images/app5.png',
            platform: ['android', 'ios', 'web'],
            category: 'إنتاجية',
            rating: 4.9,
            downloads: '65,000+',
            size: '40 ميجابايت',
            version: '4.2.0',
            developer: 'Mogame Code',
            releaseDate: '2023-10-20',
            lastUpdated: '2023-11-05',
            requirements: 'أندرويد 9.0+ أو iOS 14.0+ أو متصفح حديث',
            features: [
                'قراءة ملفات PDF',
                'إضافة التعليقات',
                'التوقيع الإلكتروني',
                'بحث ذكي في النصوص',
                'تحديد النصوص',
                'تحويل PDF إلى نص',
                'حماية المستندات',
                'تنظيم المكتبة'
            ],
            screenshot: 'images/app5-screenshot.jpg'
        },
        {
            id: 6,
            name: 'محرر الفيديو السريع',
            description: 'تطبيق سهل لتحرير الفيديو مع تأثيرات وموسيقى وتصدير بجودة عالية. مناسب للمبتدئين والمحترفين.',
            image: 'images/app6.png',
            platform: ['android', 'ios'],
            category: 'أدوات',
            rating: 4.4,
            downloads: '22,000+',
            size: '55 ميجابايت',
            version: '1.8.3',
            developer: 'Mogame Code',
            releaseDate: '2023-08-25',
            lastUpdated: '2023-10-15',
            requirements: 'أندرويد 9.0+ أو iOS 13.0+',
            features: [
                'قص وتقطيع الفيديو',
                'إضافة المؤثرات',
                'دمج المقاطع',
                'إضافة الموسيقى',
                'تصدير بجودة عالية',
                'تحسين الجودة',
                'إضافة النصوص',
                'التحكم في السرعة'
            ],
            screenshot: 'images/app6-screenshot.jpg'
        },
        {
            id: 7,
            name: 'حاسبة الضرائب',
            description: 'حاسبة ذكية لحساب الضرائب والرسوم مع تحديثات مستمرة للقوانين. تساعد الأفراد والشركات على حساب التزاماتهم الضريبية.',
            image: 'images/app7.png',
            platform: ['web'],
            category: 'أعمال',
            rating: 4.7,
            downloads: '18,000+',
            size: '8 ميجابايت',
            version: '1.2.1',
            developer: 'Mogame Code',
            releaseDate: '2023-09-30',
            lastUpdated: '2023-10-30',
            requirements: 'متصفح حديث',
            features: [
                'حساب الضرائب',
                'تحديثات القوانين',
                'توليد التقارير',
                'حفظ الحسابات',
                'دعم العملات',
                'واجهة متعددة اللغات',
                'تصدير النتائج',
                'مساعدة تفاعلية'
            ],
            screenshot: 'images/app7-screenshot.jpg'
        },
        {
            id: 8,
            name: 'مدرب اللغة الإنجليزية',
            description: 'تعلم اللغة الإنجليزية عبر تمارين تفاعلية وتقييم مستوى. مناسب لجميع المستويات من المبتدئين إلى المتقدمين.',
            image: 'images/app8.png',
            platform: ['android', 'ios', 'web'],
            category: 'تعليمية',
            rating: 4.9,
            downloads: '75,000+',
            size: '30 ميجابايت',
            version: '3.5.0',
            developer: 'Mogame Code',
            releaseDate: '2023-10-05',
            lastUpdated: '2023-11-10',
            requirements: 'أندرويد 8.0+ أو iOS 12.0+ أو متصفح حديث',
            features: [
                'دروس تفاعلية',
                'تمارين متنوعة',
                'تقييم المستوى',
                'تحسين النطق',
                'تعلم المفردات',
                'قواعد اللغة',
                'شهادات إلكترونية',
                'تتبع التقدم'
            ],
            screenshot: 'images/app8-screenshot.jpg'
        }
    ];
    
    return apps.find(app => app.id == appId);
}

// عرض تفاصيل التطبيق
function displayAppDetails(app, user) {
    const appDetails = document.getElementById('appDetails');
    
    if (!appDetails) return;
    
    const requiresLogin = !user;
    
    // تحويل المنصات إلى تاجات
    const platformTags = app.platform.map(p => {
        const platformNames = {
            android: 'أندرويد',
            ios: 'iOS',
            windows: 'ويندوز',
            web: 'ويب'
        };
        return `<span class="platform-tag-large">${platformNames[p] || p}</span>`;
    }).join('');
    
    // تحويل المميزات إلى قائمة
    const featuresList = app.features ? app.features.map(f => `<li><i class="fas fa-check"></i> ${f}</li>`).join('') : '';
    
    appDetails.innerHTML = `
        <div class="code-details-content">
            <div class="code-header-details">
                <h1 class="code-title-details">${app.name}</h1>
                <div class="code-meta-details">
                    <span class="code-author"><i class="fas fa-code"></i> ${app.developer}</span>
                    <span class="code-date-details"><i class="far fa-calendar"></i> ${formatDate(app.releaseDate)}</span>
                    <span class="code-downloads"><i class="fas fa-download"></i> ${app.downloads}</span>
                    <span class="code-rating"><i class="fas fa-star"></i> ${app.rating}/5</span>
                </div>
                <div class="app-platform-tags">
                    ${platformTags}
                </div>
            </div>
            
            <div class="code-preview-section">
                <div class="code-image-details">
                    <img src="${app.image}" alt="${app.name}" onerror="this.src='images/default-app.png'">
                </div>
                
                <div class="code-info-card">
                    <div class="info-card">
                        <h3><i class="fas fa-info-circle"></i> معلومات التطبيق</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">الفئة:</span>
                                <span class="info-value">${app.category}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الحجم:</span>
                                <span class="info-value">${app.size}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الإصدار:</span>
                                <span class="info-value">${app.version}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">آخر تحديث:</span>
                                <span class="info-value">${formatDate(app.lastUpdated)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            ${app.screenshot ? `
            <div class="app-screenshot">
                <img src="${app.screenshot}" alt="لقطة شاشة للتطبيق" onerror="this.style.display='none'">
            </div>
            ` : ''}
            
            <div class="code-description-section">
                <h2><i class="fas fa-file-alt"></i> الوصف</h2>
                <p class="code-description-full">${app.description}</p>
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
                <p class="requirements-text">${app.requirements}</p>
            </div>
            
            <div class="code-actions-section">
                <div class="download-card">
                    <h3><i class="fas fa-download"></i> تحميل التطبيق</h3>
                    <p class="download-note">يمكنك تحميل هذا التطبيق واستخدامه على جهازك</p>
                    
                    <button class="download-btn-large" id="downloadAppBtn" ${requiresLogin ? 'disabled' : ''}>
                        <i class="fas fa-download"></i> ${requiresLogin ? 'تسجيل الدخول للتحميل' : 'تحميل التطبيق الآن'}
                    </button>
                    
                    ${requiresLogin ? 
                        '<p class="login-notice">يجب <a href="login.html?redirect=' + window.location.pathname + '?id=' + app.id + '">تسجيل الدخول</a> لتحميل التطبيقات</p>' : 
                        '<p class="download-info">سيبدأ التحميل بعد 5 ثوانٍ من الضغط على الزر</p>'
                    }
                </div>
            </div>
        </div>
    `;
    
    // إضافة حدث لزر التحميل
    const downloadBtn = document.getElementById('downloadAppBtn');
    if (downloadBtn && !requiresLogin) {
        downloadBtn.addEventListener('click', function() {
            downloadApp(app.id, app.name);
        });
    }
}

// تحميل التطبيق
async function downloadApp(appId, appName) {
    try {
        // عرض نافذة التحميل
        showDownloadModal(appName, 'تطبيق');
        
        // محاكاة عملية التحميل
        setTimeout(() => {
            // إنشاء ملف وهمي للتحميل
            const content = `Mogame Code - ${appName}\nID: ${appId}\nتاريخ التحميل: ${new Date().toLocaleDateString('ar-EG')}\n\nتعليمات التثبيت:\n1. افتح الملف المضغوط\n2. شغل ملف التثبيت\n3. اتبع خطوات التثبيت\n4. استمتع بالتطبيق!`;
            
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `${appName.replace(/\s+/g, '-')}-Mogame-App.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // إظهار رسالة النجاح
            showDownloadSuccess(appName, 'تطبيق');
            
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
                        <i class="fas fa-clock"></i>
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
                    <h3><i class="fas fa-check-circle"></i> تم التحميل بنجاح</h3>
                </div>
                <div class="success-modal-body">
                    <div class="success-icon">
                        <i class="fas fa-check"></i>
                    </div>
                    <h4>تهانينا!</h4>
                    <p>تم تحميل ${itemType} <strong>${itemName}</strong> بنجاح.</p>
                    <p>تفضل بزيارة مجلد التنزيلات على جهازك</p>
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