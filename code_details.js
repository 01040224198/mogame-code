// code_details.js - ملف جافاسكريبت لصفحة تفاصيل الكود

document.addEventListener('DOMContentLoaded', async function() {
    // الحصول على معرف الكود من رابط الصفحة
    const urlParams = new URLSearchParams(window.location.search);
    const codeId = urlParams.get('id');
    
    if (!codeId) {
        // إذا لم يكن هناك معرف، ارجع للصفحة الرئيسية
        window.location.href = 'codes.html';
        return;
    }
    
    // التحقق من تسجيل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تحميل تفاصيل الكود
    await loadCodeDetails(codeId, user);
    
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

// تحميل تفاصيل الكود
async function loadCodeDetails(codeId, user) {
    const codeDetails = document.getElementById('codeDetails');
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    
    // إظهار حالة التحميل
    if (loadingState) loadingState.classList.remove('hidden');
    if (errorState) errorState.classList.add('hidden');
    if (codeDetails) codeDetails.innerHTML = '';
    
    try {
        // جلب بيانات الكود
        const code = await getCodeDetails(codeId);
        
        // إخفاء حالة التحميل
        if (loadingState) loadingState.classList.add('hidden');
        
        if (!code) {
            throw new Error('الكود غير موجود');
        }
        
        // عرض تفاصيل الكود
        displayCodeDetails(code, user);
        
    } catch (error) {
        console.error('خطأ في تحميل تفاصيل الكود:', error);
        
        if (loadingState) loadingState.classList.add('hidden');
        if (errorState) errorState.classList.remove('hidden');
    }
}

// جلب تفاصيل الكود
async function getCodeDetails(codeId) {
    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // بيانات الأكواد التجريبية (نفس البيانات في codes.js)
    const codes = [
        {
            id: 1,
            title: 'قائمة تنقل متجاوبة',
            category: 'html',
            description: 'قائمة تنقل متجاوبة مع تأثيرات CSS حديثة تعمل على جميع الأجهزة. يدعم القائمة القابلة للطي على الهواتف الذكية والتأثيرات التفاعلية.',
            image: 'images/code1.jpg',
            date: '2023-10-01',
            downloads: 1250,
            rating: 4.8,
            language: 'HTML/CSS',
            requirements: 'متصفح حديث',
            fileSize: '45KB',
            version: '2.1',
            author: 'Mogame Code',
            lastUpdated: '2023-10-15',
            features: [
                'تجاوب كامل مع جميع الأجهزة',
                'تأثيرات CSS3 حديثة',
                'دعم القائمة المنسدلة',
                'سريع وخفيف الوزن',
                'سهل التعديل والتخصيص'
            ]
        },
        {
            id: 2,
            title: 'محرر نصوص بسيط',
            category: 'js',
            description: 'محرر نصوص بتقنية JavaScript مع إمكانية حفظ النصوص محلياً والتعديل عليها في الوقت الحقيقي.',
            image: 'images/code2.jpg',
            date: '2023-10-05',
            downloads: 890,
            rating: 4.5,
            language: 'JavaScript',
            requirements: 'تفعيل JavaScript',
            fileSize: '30KB',
            version: '1.5',
            author: 'Mogame Code',
            lastUpdated: '2023-10-10',
            features: [
                'حفظ النصوص محلياً',
                'وضع التحرير المباشر',
                'دعم الإكمال التلقائي',
                'بحث واستبدال',
                'تصدير النصوص'
            ]
        },
        {
            id: 3,
            title: 'نموذج اتصال متكامل',
            category: 'php',
            description: 'نموذج اتصال مع التحقق من البيانات وإرسال البريد الإلكتروني وحماية من الهجمات الشائعة.',
            image: 'images/code3.jpg',
            date: '2023-10-10',
            downloads: 2100,
            rating: 4.9,
            language: 'PHP/HTML',
            requirements: 'خادم يدعم PHP',
            fileSize: '65KB',
            version: '3.0',
            author: 'Mogame Code',
            lastUpdated: '2023-10-20',
            features: [
                'تحقق من البيانات',
                'حماية من حقن SQL',
                'إرسال بريد إلكتروني',
                'إشعارات بالنجاح/الفشل',
                'واجهة مستخدم متجاوبة'
            ]
        },
        {
            id: 4,
            title: 'سلايدر الصور',
            category: 'css',
            description: 'سلايدر صور متحرك مع تأثيرات انتقالية سلسة ودعم التمرير اليدوي والتلقائي.',
            image: 'images/code4.jpg',
            date: '2023-10-15',
            downloads: 1750,
            rating: 4.7,
            language: 'CSS/JavaScript',
            requirements: 'لا توجد',
            fileSize: '25KB',
            version: '1.8',
            author: 'Mogame Code',
            lastUpdated: '2023-10-18',
            features: [
                'تأثيرات انتقالية متنوعة',
                'التشغيل التلقائي',
                'مؤشرات التنقل',
                'أزرار التحكم',
                'تجاوب مع جميع الشاشات'
            ]
        },
        {
            id: 5,
            title: 'حاسبة علمية',
            category: 'js',
            description: 'حاسبة علمية متكاملة مع جميع الدوال الرياضية والعمليات الحسابية المعقدة.',
            image: 'images/code5.jpg',
            date: '2023-10-20',
            downloads: 950,
            rating: 4.6,
            language: 'JavaScript',
            requirements: 'تفعيل JavaScript',
            fileSize: '40KB',
            version: '2.0',
            author: 'Mogame Code',
            lastUpdated: '2023-10-25',
            features: [
                'جميع الدوال الرياضية',
                'العمليات الحسابية الأساسية',
                'حفظ السجل',
                'وضع العلمي',
                'واجهة مستخدم بديهية'
            ]
        },
        {
            id: 6,
            title: 'نظام تسجيل الدخول',
            category: 'python',
            description: 'نظام تسجيل دخول آمن باستخدام Python و Flask مع تشفير كلمات المرور وإدارة الجلسات.',
            image: 'images/code6.jpg',
            date: '2023-10-25',
            downloads: 650,
            rating: 4.4,
            language: 'Python',
            requirements: 'Python 3.x، Flask',
            fileSize: '85KB',
            version: '1.2',
            author: 'Mogame Code',
            lastUpdated: '2023-10-30',
            features: [
                'تسجيل دخول وتسجيل',
                'تشفير كلمات المرور',
                'إدارة الجلسات',
                'استعادة كلمة المرور',
                'لوحة تحكم المستخدم'
            ]
        }
    ];
    
    return codes.find(code => code.id == codeId);
}

// عرض تفاصيل الكود
function displayCodeDetails(code, user) {
    const codeDetails = document.getElementById('codeDetails');
    
    if (!codeDetails) return;
    
    const requiresLogin = !user;
    
    codeDetails.innerHTML = `
        <div class="code-details-content">
            <div class="code-header-details">
                <h1 class="code-title-details">${code.title}</h1>
                <div class="code-meta-details">
                    <span class="code-author"><i class="fas fa-user"></i> ${code.author}</span>
                    <span class="code-date-details"><i class="far fa-calendar"></i> ${formatDate(code.date)}</span>
                    <span class="code-downloads"><i class="fas fa-download"></i> ${code.downloads}</span>
                    <span class="code-rating"><i class="fas fa-star"></i> ${code.rating}/5</span>
                </div>
            </div>
            
            <div class="code-preview-section">
                <div class="code-image-details">
                    <img src="${code.image}" alt="${code.title}" onerror="this.src='images/default-code.jpg'">
                </div>
                
                <div class="code-info-card">
                    <div class="info-card">
                        <h3><i class="fas fa-info-circle"></i> معلومات الكود</h3>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">الفئة:</span>
                                <span class="info-value">${code.category.toUpperCase()}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">اللغة:</span>
                                <span class="info-value">${code.language}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الحجم:</span>
                                <span class="info-value">${code.fileSize}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">الإصدار:</span>
                                <span class="info-value">${code.version}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">آخر تحديث:</span>
                                <span class="info-value">${formatDate(code.lastUpdated)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="code-description-section">
                <h2><i class="fas fa-file-alt"></i> الوصف</h2>
                <p class="code-description-full">${code.description}</p>
            </div>
            
            ${code.features ? `
            <div class="code-features-section">
                <h2><i class="fas fa-star"></i> المميزات</h2>
                <ul class="features-list">
                    ${code.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
            
            <div class="code-requirements-section">
                <h2><i class="fas fa-cog"></i> المتطلبات</h2>
                <p class="requirements-text">${code.requirements}</p>
            </div>
            
            <div class="code-actions-section">
                <div class="download-card">
                    <h3><i class="fas fa-download"></i> تحميل الكود</h3>
                    <p class="download-note">يمكنك تحميل هذا الكود واستخدامه في مشاريعك</p>
                    
                    <button class="download-btn-large" id="downloadCodeBtn" ${requiresLogin ? 'disabled' : ''}>
                        <i class="fas fa-download"></i> ${requiresLogin ? 'تسجيل الدخول للتحميل' : 'تحميل الكود الآن'}
                    </button>
                    
                    ${requiresLogin ? 
                        '<p class="login-notice">يجب <a href="login.html?redirect=' + window.location.pathname + '?id=' + code.id + '">تسجيل الدخول</a> لتحميل الأكواد</p>' : 
                        '<p class="download-info">سيبدأ التحميل بعد 5 ثوانٍ من الضغط على الزر</p>'
                    }
                </div>
            </div>
        </div>
    `;
    
    // إضافة حدث لزر التحميل
    const downloadBtn = document.getElementById('downloadCodeBtn');
    if (downloadBtn && !requiresLogin) {
        downloadBtn.addEventListener('click', function() {
            downloadCode(code.id, code.title);
        });
    }
}

// تحميل الكود
async function downloadCode(codeId, codeTitle) {
    try {
        // عرض نافذة التحميل
        showDownloadModal(codeTitle);
        
        // محاكاة عملية التحميل
        setTimeout(() => {
            // إنشاء ملف وهمي للتحميل
            const content = `// ${codeTitle}\n// تم التحميل من Mogame Code\n// تاريخ التحميل: ${new Date().toLocaleDateString('ar-EG')}\n\n// تعليمات الاستخدام:\n// 1. انسخ هذا الكود\n// 2. الصقه في مشروعك\n// 3. عدل حسب حاجتك\n// 4. استمتع!`;
            
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `${codeTitle.replace(/\s+/g, '-')}-Mogame-Code.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // إظهار رسالة النجاح
            showDownloadSuccess(codeTitle);
            
        }, 5000); // 5 ثوانٍ تأخير
        
    } catch (error) {
        console.error('خطأ في التحميل:', error);
        alert('حدث خطأ أثناء التحميل. يرجى المحاولة مرة أخرى.');
    }
}

// عرض نافذة التحميل
function showDownloadModal(codeTitle) {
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
                    <p>الكود: <strong>${codeTitle}</strong></p>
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
function showDownloadSuccess(codeTitle) {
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
                    <p>تم تحميل كود <strong>${codeTitle}</strong> بنجاح.</p>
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