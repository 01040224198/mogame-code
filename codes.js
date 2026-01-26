// codes.js - ملف جافاسكريبت لصفحة الأكواد

document.addEventListener('DOMContentLoaded', function() {
    // التحقق من تسجيل الدخول
    checkAuthAndInit();
});

async function checkAuthAndInit() {
    // التحقق مما إذا كان المستخدم مسجل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تهيئة الصفحة
    initPage();
    
    // تحميل الأكواد
    await loadCodes();
    
    // إضافة المستمعين للأحداث
    addEventListeners();
}

// التحقق من تسجيل الدخول
function checkAuth() {
    const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
    
    if (!loggedInUser) {
        // لا يتم تحويل المستخدم تلقائياً، ولكن سيتم منع التحميل
        return null;
    }
    
    return JSON.parse(loggedInUser);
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
                        <p><strong>تاريخ التسجيل:</strong> <span>${new Date(user.date).toLocaleDateString('ar-EG')}</span></p>
                    </div>
                    <a href="#" class="logout-btn" id="logoutBtn">تسجيل الخروج</a>
                </div>
            </div>
        `;
        
        // إضافة حدث لتسجيل الخروج
        document.getElementById('logoutBtn').addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            sessionStorage.removeItem('loggedInUser');
            location.reload();
        });
    } else {
        // عرض زر تسجيل الدخول
        authSection.innerHTML = `
            <a href="login.html?redirect=codes.html" class="login-btn">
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

// تهيئة الصفحة
function initPage() {
    // إضافة تأثيرات للعناصر
    addPageEffects();
    
    // تهيئة شريط البحث
    initSearch();
    
    // تهيئة عوامل التصفية
    initFilters();
}

// إضافة تأثيرات للصفحة
function addPageEffects() {
    // تأثيرات للبطاقات
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });
    
    // مراقبة البطاقات عند إضافتها
    const codeCards = document.querySelectorAll('.code-card');
    codeCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
}

// تهيئة شريط البحث
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput && searchBtn) {
        // البحث عند النقر على زر البحث
        searchBtn.addEventListener('click', performSearch);
        
        // البحث عند الضغط على Enter
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // البحث أثناء الكتابة (مع تأخير)
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(performSearch, 500);
        });
    }
}

// تنفيذ البحث
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.trim().toLowerCase();
    const codeCards = document.querySelectorAll('.code-card');
    
    codeCards.forEach(card => {
        const title = card.querySelector('.code-title').textContent.toLowerCase();
        const description = card.querySelector('.code-description').textContent.toLowerCase();
        const category = card.querySelector('.code-category').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || description.includes(searchTerm) || category.includes(searchTerm)) {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

// تهيئة عوامل التصفية
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const codeCards = document.querySelectorAll('.code-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // إزالة النشاط من جميع الأزرار
            filterBtns.forEach(b => b.classList.remove('active'));
            
            // إضافة النشاط للزر الحالي
            this.classList.add('active');
            
            // تطبيق التصفية
            const filter = this.dataset.filter;
            applyFilter(filter);
        });
    });
}

// تطبيق التصفية
function applyFilter(filter) {
    const codeCards = document.querySelectorAll('.code-card');
    
    codeCards.forEach(card => {
        const category = card.dataset.category;
        
        if (filter === 'all' || category === filter) {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

// تحميل الأكواد
async function loadCodes() {
    const codesGrid = document.getElementById('codesGrid');
    
    if (!codesGrid) return;
    
    // عرض حالة التحميل
    codesGrid.innerHTML = `
        <div class="loading-codes">
            <div class="spinner"></div>
            <p>جاري تحميل الأكواد...</p>
        </div>
    `;
    
    try {
        // في الواقع، سيتم جلب البيانات من قاعدة بيانات أو Sheet.best
        // هنا نستخدم بيانات تجريبية
        const codes = await fetchCodes();
        
        // عرض الأكواد
        displayCodes(codes);
        
    } catch (error) {
        console.error('خطأ في تحميل الأكواد:', error);
        codesGrid.innerHTML = `
            <div class="no-codes">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>عذراً، حدث خطأ</h3>
                <p>تعذر تحميل الأكواد. يرجى المحاولة مرة أخرى لاحقاً.</p>
                <button class="retry-btn" id="retryBtn">إعادة المحاولة</button>
            </div>
        `;
        
        document.getElementById('retryBtn').addEventListener('click', loadCodes);
    }
}

// جلب الأكواد (بيانات تجريبية)
async function fetchCodes() {
    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // بيانات الأكواد التجريبية
    return [
        {
            id: 1,
            title: 'قائمة تنقل متجاوبة',
            category: 'html',
            description: 'قائمة تنقل متجاوبة مع تأثيرات CSS حديثة تعمل على جميع الأجهزة',
            image: 'images/code1.jpg',
            date: '2023-10-01',
            downloads: 1250,
            rating: 4.8,
            language: 'HTML/CSS',
            requirements: 'متصفح حديث',
            fileSize: '45KB',
            version: '2.1',
            author: 'Mogame Code',
            lastUpdated: '2023-10-15'
        },
        {
            id: 2,
            title: 'محرر نصوص بسيط',
            category: 'js',
            description: 'محرر نصوص بتقنية JavaScript مع إمكانية حفظ النصوص محلياً',
            image: 'images/code2.jpg',
            date: '2023-10-05',
            downloads: 890,
            rating: 4.5,
            language: 'JavaScript',
            requirements: 'تفعيل JavaScript',
            fileSize: '30KB',
            version: '1.5',
            author: 'Mogame Code',
            lastUpdated: '2023-10-10'
        },
        {
            id: 3,
            title: 'نموذج اتصال متكامل',
            category: 'php',
            description: 'نموذج اتصال مع التحقق من البيانات وإرسال البريد الإلكتروني',
            image: 'images/code3.jpg',
            date: '2023-10-10',
            downloads: 2100,
            rating: 4.9,
            language: 'PHP/HTML',
            requirements: 'خادم يدعم PHP',
            fileSize: '65KB',
            version: '3.0',
            author: 'Mogame Code',
            lastUpdated: '2023-10-20'
        },
        {
            id: 4,
            title: 'سلايدر الصور',
            category: 'css',
            description: 'سلايدر صور متحرك مع تأثيرات انتقالية سلسة',
            image: 'images/code4.jpg',
            date: '2023-10-15',
            downloads: 1750,
            rating: 4.7,
            language: 'CSS/JavaScript',
            requirements: 'لا توجد',
            fileSize: '25KB',
            version: '1.8',
            author: 'Mogame Code',
            lastUpdated: '2023-10-18'
        },
        {
            id: 5,
            title: 'حاسبة علمية',
            category: 'js',
            description: 'حاسبة علمية متكاملة مع جميع الدوال الرياضية',
            image: 'images/code5.jpg',
            date: '2023-10-20',
            downloads: 950,
            rating: 4.6,
            language: 'JavaScript',
            requirements: 'تفعيل JavaScript',
            fileSize: '40KB',
            version: '2.0',
            author: 'Mogame Code',
            lastUpdated: '2023-10-25'
        },
        {
            id: 6,
            title: 'نظام تسجيل الدخول',
            category: 'python',
            description: 'نظام تسجيل دخول آمن باستخدام Python و Flask',
            image: 'images/code6.jpg',
            date: '2023-10-25',
            downloads: 650,
            rating: 4.4,
            language: 'Python',
            requirements: 'Python 3.x، Flask',
            fileSize: '85KB',
            version: '1.2',
            author: 'Mogame Code',
            lastUpdated: '2023-10-30'
        }
    ];
}

// عرض الأكواد
function displayCodes(codes) {
    const codesGrid = document.getElementById('codesGrid');
    
    if (!codesGrid) return;
    
    if (codes.length === 0) {
        codesGrid.innerHTML = `
            <div class="no-codes">
                <i class="fas fa-code"></i>
                <h3>لا توجد أكواد متاحة حالياً</h3>
                <p>سيتم إضافة أكواد جديدة قريباً. تابعنا للحصول على التحديثات.</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    codes.forEach(code => {
        html += `
            <div class="code-card" data-category="${code.category}">
                <div class="code-image">
                    <div class="code-badge">${code.language}</div>
                    <img src="${code.image}" alt="${code.title}" onerror="this.src='images/default-code.jpg'">
                </div>
                <div class="code-content">
                    <div class="code-header">
                        <h3 class="code-title">${code.title}</h3>
                        <span class="code-category">${code.category.toUpperCase()}</span>
                    </div>
                    <p class="code-description">${code.description}</p>
                    <div class="code-meta">
                        <span class="code-date">${code.date}</span>
                        <span class="code-download" style="display: none !important;" data-code-id="${code.id}"></span>
                    </div>
                </div>
            </div>
        `;
    });
    
    codesGrid.innerHTML = html;
    
    // إضافة أحداث للبطاقات
    addCardEvents();
}

// إضافة أحداث للبطاقات
function addCardEvents() {
    const codeCards = document.querySelectorAll('.code-card');
    
    // حدث النقر على البطاقة للانتقال إلى صفحة التفاصيل
    codeCards.forEach(card => {
        card.addEventListener('click', function() {
            const codeId = this.querySelector('.code-download').dataset.codeId;
            // الانتقال إلى صفحة التفاصيل
            window.location.href = `code_details.html?id=${codeId}`;
        });
    });
}

// إضافة المستمعين للأحداث
function addEventListeners() {
    // زر تحميل المزيد
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', async function() {
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
            
            // محاكاة تحميل المزيد
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // إعادة تمكين الزر
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-sync-alt"></i> تحميل المزيد';
            
            // إضافة أكواد جديدة
            await loadMoreCodes();
        });
    }
}

// تحميل المزيد من الأكواد
async function loadMoreCodes() {
    // في الواقع، سيتم جلب المزيد من البيانات من الخادم
    // هنا نستخدم بيانات تجريبية إضافية
    
    const moreCodes = [
        {
            id: 7,
            title: 'نظام التعليقات',
            category: 'php',
            description: 'نظام تعليقات متكامل مع إدارة المشرف',
            image: 'images/code7.jpg',
            date: '2023-11-01',
            downloads: 1100,
            rating: 4.7,
            language: 'PHP/MySQL',
            requirements: 'PHP، MySQL',
            fileSize: '75KB'
        },
        {
            id: 8,
            title: 'مخطط بياني تفاعلي',
            category: 'js',
            description: 'مخططات بيانية تفاعلية باستخدام Chart.js',
            image: 'images/code8.jpg',
            date: '2023-11-05',
            downloads: 850,
            rating: 4.6,
            language: 'JavaScript',
            requirements: 'Chart.js',
            fileSize: '50KB'
        }
    ];
    
    const codesGrid = document.getElementById('codesGrid');
    
    moreCodes.forEach(code => {
        const codeCard = document.createElement('div');
        codeCard.className = 'code-card';
        codeCard.dataset.category = code.category;
        codeCard.style.opacity = '0';
        codeCard.style.transform = 'translateY(20px)';
        
        codeCard.innerHTML = `
            <div class="code-image">
                <div class="code-badge">${code.language}</div>
                    <img src="${code.image}" alt="${code.title}" onerror="this.src='images/default-code.jpg'">
                </div>
                <div class="code-content">
                    <div class="code-header">
                        <h3 class="code-title">${code.title}</h3>
                        <span class="code-category">${code.category.toUpperCase()}</span>
                    </div>
                    <p class="code-description">${code.description}</p>
                    <div class="code-meta">
                        <span class="code-date">${code.date}</span>
                        <span class="code-download" style="display: none !important;" data-code-id="${code.id}"></span>
                    </div>
                </div>
            </div>
        `;
        
        codesGrid.appendChild(codeCard);
        
        // إضافة تأثير الظهور
        setTimeout(() => {
            codeCard.style.opacity = '1';
            codeCard.style.transform = 'translateY(0)';
        }, 100);
        
        // إضافة الأحداث
        addEventsToCard(codeCard);
    });
}

// إضافة الأحداث للبطاقة الجديدة
function addEventsToCard(card) {
    // حدث النقر على البطاقة
    card.addEventListener('click', function() {
        const codeId = this.querySelector('.code-download').dataset.codeId;
        window.location.href = `code_details.html?id=${codeId}`;
    });
}

// تهيئة الصفحة عند التحميل
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});