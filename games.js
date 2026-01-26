// games.js - ملف جافاسكريبت لصفحة الألعاب

document.addEventListener('DOMContentLoaded', function() {
    // تهيئة الصفحة
    initPage();
});

async function initPage() {
    console.log('تهيئة صفحة الألعاب...');
    
    // التحقق من حالة تسجيل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تحميل الألعاب
    await loadGames();
    
    // تحميل الألعاب المميزة
    loadFeaturedGames();
    
    // تحميل الألعاب بدون إنترنت
    loadOfflineGames();
    
    // إضافة المستمعين للأحداث
    addEventListeners();
    
    // تهيئة البحث والتصفية
    initSearchAndFilter();
    
    // تهيئة تأثيرات الفئات
    initCategoryEffects();
}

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
            <a href="login.html?redirect=games.html" class="login-btn">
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

// تحميل الألعاب
async function loadGames() {
    const gamesGrid = document.getElementById('gamesGrid');
    const loadingState = document.getElementById('loadingState');
    const noGames = document.getElementById('noGames');
    
    if (!gamesGrid || !loadingState || !noGames) return;
    
    // إظهار حالة التحميل
    loadingState.classList.remove('hidden');
    gamesGrid.innerHTML = '';
    
    try {
        // جلب الألعاب (بيانات تجريبية)
        const games = await fetchGames();
        
        // إخفاء حالة التحميل
        loadingState.classList.add('hidden');
        
        if (games.length === 0) {
            // إظهار رسالة عدم وجود ألعاب
            noGames.classList.remove('hidden');
            return;
        }
        
        // إخفاء رسالة عدم وجود ألعاب
        noGames.classList.add('hidden');
        
        // عرض الألعاب
        displayGames(games);
        
    } catch (error) {
        console.error('خطأ في تحميل الألعاب:', error);
        loadingState.classList.add('hidden');
        gamesGrid.innerHTML = `
            <div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #ff4757; margin-bottom: 20px;"></i>
                <h3 style="color: var(--text-color); margin-bottom: 15px;">حدث خطأ</h3>
                <p style="color: var(--text-secondary); margin-bottom: 20px;">تعذر تحميل الألعاب. يرجى المحاولة مرة أخرى.</p>
                <button onclick="loadGames()" style="background: var(--gradient); color: white; border: none; padding: 12px 30px; border-radius: var(--radius); cursor: pointer;">
                    إعادة المحاولة
                </button>
            </div>
        `;
    }
}

// جلب الألعاب (بيانات تجريبية)
async function fetchGames() {
    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // بيانات الألعاب التجريبية
    return [
        {
            id: 1,
            name: 'مغامرة الفضاء',
            description: 'انطلق في رحلة فضائية مثيرة عبر المجرات، واجه الكائنات الفضائية واجمع الكنوز.',
            image: 'images/game1.jpg',
            category: 'adventure',
            rating: 4.9,
            downloads: '150K+',
            size: '350MB',
            version: '3.2.1',
            developer: 'Mogame Studios',
            featured: true,
            offline: true,
            releaseDate: '2023-10-01',
            multiplayer: true
        },
        {
            id: 2,
            name: 'سباق السيارات المتطرفة',
            description: 'تحدى أفضل السائقين في مضامير خطيرة بسيارات فائقة السرعة.',
            image: 'images/game2.jpg',
            category: 'racing',
            rating: 4.7,
            downloads: '120K+',
            size: '420MB',
            version: '2.5.0',
            developer: 'Mogame Studios',
            featured: true,
            offline: true,
            releaseDate: '2023-09-15',
            multiplayer: true
        },
        {
            id: 3,
            name: 'مملكة الألغاز',
            description: 'ألغاز صعبة وتحديات ذهنية في عالم سحري مليء بالمفاجآت.',
            image: 'images/game3.jpg',
            category: 'puzzle',
            rating: 4.8,
            downloads: '95K+',
            size: '180MB',
            version: '1.8.3',
            developer: 'Mogame Studios',
            featured: false,
            offline: true,
            releaseDate: '2023-10-10',
            multiplayer: false
        },
        {
            id: 4,
            name: 'حرب الفرسان',
            description: 'قادة جيوشك في معارك ملحمية واستراتيجيات عسكرية ذكية.',
            image: 'images/game4.jpg',
            category: 'strategy',
            rating: 4.6,
            downloads: '85K+',
            size: '280MB',
            version: '3.0.0',
            developer: 'Mogame Studios',
            featured: false,
            offline: false,
            releaseDate: '2023-09-01',
            multiplayer: true
        },
        {
            id: 5,
            name: 'كأس العالم الافتراضي',
            description: 'مباريات كرة قدم واقعية مع أفضل الفرق واللاعبين حول العالم.',
            image: 'images/game5.jpg',
            category: 'sports',
            rating: 4.9,
            downloads: '200K+',
            size: '550MB',
            version: '4.1.2',
            developer: 'Mogame Studios',
            featured: true,
            offline: true,
            releaseDate: '2023-10-20',
            multiplayer: true
        },
        {
            id: 6,
            name: 'مقاتل الظل',
            description: 'لعبة أكشن سريعة مع قتال حر ومهارات خاصة وتطور الشخصية.',
            image: 'images/game6.jpg',
            category: 'action',
            rating: 4.7,
            downloads: '110K+',
            size: '320MB',
            version: '2.3.1',
            developer: 'Mogame Studios',
            featured: false,
            offline: false,
            releaseDate: '2023-08-25',
            multiplayer: true
        },
        {
            id: 7,
            name: 'مزرعة الأحلام',
            description: 'أنشئ مزرعتك الخاصة وازرع محاصيل متنوعة وانمِ حيواناتك.',
            image: 'images/game7.jpg',
            category: 'adventure',
            rating: 4.5,
            downloads: '75K+',
            size: '150MB',
            version: '1.5.0',
            developer: 'Mogame Studios',
            featured: false,
            offline: true,
            releaseDate: '2023-09-30',
            multiplayer: false
        },
        {
            id: 8,
            name: 'مغامرة تحت الماء',
            description: 'استكشف أعماق المحيط واكتشف الكائنات البحرية النادرة والكنوز الغارقة.',
            image: 'images/game8.jpg',
            category: 'adventure',
            rating: 4.8,
            downloads: '90K+',
            size: '290MB',
            version: '2.0.1',
            developer: 'Mogame Studios',
            featured: true,
            offline: true,
            releaseDate: '2023-10-05',
            multiplayer: false
        }
    ];
}

// عرض الألعاب
function displayGames(games) {
    const gamesGrid = document.getElementById('gamesGrid');
    
    if (!gamesGrid) return;
    
    let html = '';
    
    games.forEach(game => {
        const offlineBadge = game.offline ? '<span class="game-offline">بدون نت</span>' : '';
        const badgeText = game.category === 'action' ? 'أكشن' : 
                         game.category === 'adventure' ? 'مغامرة' :
                         game.category === 'puzzle' ? 'ألغاز' :
                         game.category === 'strategy' ? 'إستراتيجية' :
                         game.category === 'racing' ? 'سباقات' : 'رياضية';
        
        html += `
            <div class="game-card" data-category="${game.category}" data-offline="${game.offline}">
                <div class="game-image">
                    <div class="game-badge">${badgeText}</div>
                    ${offlineBadge}
                    <img src="${game.image}" alt="${game.name}" onerror="this.src='images/default-game.jpg'">
                </div>
                <div class="game-content">
                    <div class="game-header">
                        <h3 class="game-title">${game.name}</h3>
                        <span class="game-category">${game.category}</span>
                    </div>
                    <p class="game-description">${game.description}</p>
                    <div class="game-meta">
                        <div class="game-rating">
                            ${generateStars(game.rating)}
                            <span>(${game.downloads})</span>
                        </div>
                        <span class="game-size">${game.size}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    gamesGrid.innerHTML = html;
    
    // إضافة أحداث للبطاقات
    addGameCardEvents();
}

// توليد النجوم للتقييم
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    // نجوم كاملة
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    // نصف نجمة
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // نجوم فارغة
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// إضافة أحداث لبطاقات الألعاب
function addGameCardEvents() {
    const gameCards = document.querySelectorAll('.game-card');
    
    // حدث النقر على البطاقة للانتقال إلى صفحة التفاصيل
    gameCards.forEach(card => {
        card.addEventListener('click', function() {
            // الحصول على اسم اللعبة للعثور على الـ ID
            const gameName = this.querySelector('.game-title').textContent;
            
            // العثور على الـ ID بناءً على اسم اللعبة
            let gameId = 1; // قيمة افتراضية
            
            // يمكنك إضافة منطق للعثور على الـ ID الصحيح من بيانات الألعاب
            if (gameName.includes('مغامرة الفضاء')) gameId = 1;
            else if (gameName.includes('سباق السيارات')) gameId = 2;
            else if (gameName.includes('مملكة الألغاز')) gameId = 3;
            else if (gameName.includes('حرب الفرسان')) gameId = 4;
            else if (gameName.includes('كأس العالم')) gameId = 5;
            else if (gameName.includes('مقاتل الظل')) gameId = 6;
            else if (gameName.includes('مزرعة الأحلام')) gameId = 7;
            else if (gameName.includes('مغامرة تحت الماء')) gameId = 8;
            
            // الانتقال إلى صفحة التفاصيل
            window.location.href = `game_details.html?id=${gameId}`;
        });
    });
}

// تحميل الألعاب المميزة
function loadFeaturedGames() {
    const featuredSlider = document.getElementById('featuredSlider');
    if (!featuredSlider) return;
    
    // بيانات تجريبية للألعاب المميزة
    const featuredGames = [
        {
            id: 1,
            name: 'مغامرة الفضاء',
            description: 'انطلق في رحلة فضائية مثيرة عبر المجرات.',
            image: 'images/game1.jpg',
            rating: 4.9,
            size: '350MB'
        },
        {
            id: 2,
            name: 'سباق السيارات المتطرفة',
            description: 'تحدى أفضل السائقين في مضامير خطيرة.',
            image: 'images/game2.jpg',
            rating: 4.7,
            size: '420MB'
        },
        {
            id: 5,
            name: 'كأس العالم الافتراضي',
            description: 'مباريات كرة قدم واقعية مع أفضل الفرق.',
            image: 'images/game5.jpg',
            rating: 4.9,
            size: '550MB'
        },
        {
            id: 8,
            name: 'مغامرة تحت الماء',
            description: 'استكشف أعماق المحيط واكتشف الكائنات البحرية.',
            image: 'images/game8.jpg',
            rating: 4.8,
            size: '290MB'
        }
    ];
    
    let html = '';
    
    featuredGames.forEach(game => {
        html += `
            <div class="featured-game" data-game-id="${game.id}">
                <div class="game-image">
                    <span class="game-badge">مميز</span>
                    <img src="${game.image}" alt="${game.name}" onerror="this.src='images/default-game.jpg'">
                </div>
                <div class="game-content">
                    <h3 class="game-title">${game.name}</h3>
                    <p class="game-description">${game.description}</p>
                    <div class="game-meta">
                        <div class="game-rating">
                            ${generateStars(game.rating)}
                        </div>
                        <span class="game-size">${game.size}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    featuredSlider.innerHTML = html;
    
    // إضافة أحداث للألعاب المميزة
    addFeaturedGameEvents();
}

// إضافة أحداث للألعاب المميزة
function addFeaturedGameEvents() {
    const featuredGames = document.querySelectorAll('.featured-game');
    
    // حدث النقر على البطاقة
    featuredGames.forEach(game => {
        game.addEventListener('click', function() {
            const gameId = this.dataset.gameId;
            // الانتقال إلى صفحة التفاصيل
            window.location.href = `game_details.html?id=${gameId}`;
        });
    });
}

// تحميل الألعاب بدون إنترنت
function loadOfflineGames() {
    const offlineGames = document.getElementById('offlineGames');
    if (!offlineGames) return;
    
    // بيانات تجريبية للألعاب بدون إنترنت
    const offlineGamesData = [
        {
            id: 1,
            name: 'مغامرة الفضاء',
            icon: 'fas fa-rocket'
        },
        {
            id: 3,
            name: 'مملكة الألغاز',
            icon: 'fas fa-puzzle-piece'
        },
        {
            id: 7,
            name: 'مزرعة الأحلام',
            icon: 'fas fa-tractor'
        },
        {
            id: 8,
            name: 'مغامرة تحت الماء',
            icon: 'fas fa-fish'
        }
    ];
    
    let html = '';
    
    offlineGamesData.forEach(game => {
        html += `
            <div class="offline-game" data-game-id="${game.id}">
                <i class="${game.icon}"></i>
                <h4>${game.name}</h4>
                <p>يمكنك اللعب بدون اتصال بالإنترنت</p>
            </div>
        `;
    });
    
    offlineGames.innerHTML = html;
    
    // إضافة أحداث للألعاب بدون إنترنت
    addOfflineGameEvents();
}

// إضافة أحداث للألعاب بدون إنترنت
function addOfflineGameEvents() {
    const offlineGames = document.querySelectorAll('.offline-game');
    
    // حدث النقر على البطاقة
    offlineGames.forEach(game => {
        game.addEventListener('click', function() {
            const gameId = this.dataset.gameId;
            // الانتقال إلى صفحة التفاصيل
            window.location.href = `game_details.html?id=${gameId}`;
        });
    });
}

// تهيئة البحث والتصفية
function initSearchAndFilter() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // البحث
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') performSearch();
        });
        
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(performSearch, 500);
        });
    }
    
    // التصفية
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

// تنفيذ البحث
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.trim().toLowerCase();
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        const title = card.querySelector('.game-title').textContent.toLowerCase();
        const description = card.querySelector('.game-description').textContent.toLowerCase();
        const category = card.querySelector('.game-category').textContent.toLowerCase();
        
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

// تطبيق التصفية
function applyFilter(filter) {
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        const category = card.dataset.category;
        const offline = card.dataset.offline === 'true';
        
        const showCard = filter === 'all' || 
                        category === filter ||
                        (filter === 'offline' && offline);
        
        if (showCard) {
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

// تهيئة تأثيرات الفئات
function initCategoryEffects() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.dataset.category;
            // تفعيل زر التصفية المناسب
            const filterBtn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
            if (filterBtn) {
                filterBtn.click();
                // التمرير إلى قسم الألعاب
                document.querySelector('.games-section').scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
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
    
    // إضافة تأثيرات الظهور
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                if (entry.target.classList.contains('game-card')) {
                    entry.target.style.transform = 'translateY(0) rotateX(0)';
                    entry.target.style.opacity = '1';
                }
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.game-card, .category-card, .featured-game, .offline-game').forEach(el => {
        if (el.classList.contains('game-card')) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px) rotateX(5deg)';
        }
        observer.observe(el);
    });
    
    // تأثيرات خاصة للألعاب
    document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            const image = this.querySelector('.game-image img');
            if (image) {
                image.style.transform = 'scale(1.15)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const image = this.querySelector('.game-image img');
            if (image) {
                image.style.transform = 'scale(1.05)';
            }
        });
    });
});