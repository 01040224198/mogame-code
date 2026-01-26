// home.js - ملف جافاسكريبت للصفحة الرئيسية

document.addEventListener('DOMContentLoaded', function() {
    // التحقق من حالة تسجيل الدخول
    checkLoginStatus();
    
    // تهيئة قائمة التنقل للموبايل
    initMobileMenu();
    
    // تهيئة تأثيرات التمرير
    initScrollEffects();
    
    // تهيئة الرسوم المتحركة للبطاقات
    initCardAnimations();
    
    // إضافة مؤثرات تفاعلية
    initInteractiveEffects();
});

// التحقق من حالة تسجيل الدخول
function checkLoginStatus() {
    const loginBtn = document.getElementById('loginBtn');
    const userProfile = document.getElementById('userProfile');
    const username = document.getElementById('username');
    const userEmail = document.getElementById('userEmail');
    const userDate = document.getElementById('userDate');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // التحقق مما إذا كان المستخدم مسجل الدخول (من localStorage)
    const loggedInUser = localStorage.getItem('loggedInUser');
    
    if (loggedInUser) {
        // عرض معلومات المستخدم
        const userData = JSON.parse(loggedInUser);
        loginBtn.classList.add('hidden');
        userProfile.classList.remove('hidden');
        username.textContent = userData.name || 'مستخدم';
        userEmail.textContent = userData.email || 'لم يتم التحديد';
        userDate.textContent = userData.date || new Date().toLocaleDateString('ar-EG');
        
        // إضافة حدث لتسجيل الخروج
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            location.reload();
        });
    } else {
        // إخفاء ملف المستخدم
        loginBtn.classList.remove('hidden');
        userProfile.classList.add('hidden');
    }
}

// تهيئة قائمة التنقل للموبايل
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle) {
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

// تهيئة تأثيرات التمرير
function initScrollEffects() {
    // تأثير التمرير السلس للروابط
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // تجاهل الروابط التي ليست روابط تجزئة
            if (href === '#') return;
            
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // تأثير ظهور العناصر عند التمرير
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // مراقبة العناصر لإضافة تأثير الظهور
    document.querySelectorAll('.about-card, .project-card, .testimonial-card').forEach(card => {
        observer.observe(card);
    });
}

// تهيئة الرسوم المتحركة للبطاقات
function initCardAnimations() {
    const cards = document.querySelectorAll('.about-card, .project-card, .testimonial-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
        });
    });
}

// إضافة مؤثرات تفاعلية
function initInteractiveEffects() {
    // تأثير التألق عند التمرير فوق الروابط
    const links = document.querySelectorAll('.nav-link, .social-link, .btn');
    
    links.forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.filter = 'brightness(1.2)';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.filter = 'brightness(1)';
        });
    });
    
    // إضافة تأثيرات للصورة الشخصية
    const profileImg = document.querySelector('.profile-img');
    if (profileImg) {
        profileImg.addEventListener('mouseenter', function() {
            const frame = this.closest('.image-frame');
            if (frame) {
                frame.style.animationPlayState = 'paused';
                frame.style.boxShadow = '0 0 40px var(--secondary-color)';
            }
        });
        
        profileImg.addEventListener('mouseleave', function() {
            const frame = this.closest('.image-frame');
            if (frame) {
                frame.style.animationPlayState = 'running';
                frame.style.boxShadow = '0 0 30px var(--secondary-color)';
            }
        });
    }
    
    // إضافة تأثير للاشتراك في النشرة البريدية
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        const newsletterInput = newsletterForm.querySelector('input');
        const newsletterBtn = newsletterForm.querySelector('button');
        
        newsletterBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (newsletterInput.value && validateEmail(newsletterInput.value)) {
                // عرض رسالة نجاح
                showNotification('تم الاشتراك بنجاح في النشرة البريدية!', 'success');
                newsletterInput.value = '';
            } else {
                showNotification('يرجى إدخال بريد إلكتروني صحيح', 'error');
            }
        });
    }
    
    // إضافة تأثيرات صوتية (اختياري)
    addSoundEffects();
}

// التحقق من صحة البريد الإلكتروني
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// عرض الإشعارات
function showNotification(message, type) {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        background-color: ${type === 'success' ? 'rgba(46, 213, 115, 0.9)' : 'rgba(255, 71, 87, 0.9)'};
        color: white;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        transform: translateX(150%);
        transition: transform 0.5s ease;
    `;
    
    document.body.appendChild(notification);
    
    // إظهار الإشعار
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // إخفاء الإشعار بعد 3 ثوانٍ
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}

// إضافة تأثيرات صوتية (اختياري)
function addSoundEffects() {
    // يمكن إضافة تأثيرات صوتية هنا إذا رغبت
    // مثال: إضافة صوت عند النقر على الأزرار
    const buttons = document.querySelectorAll('.btn, .login-btn, .social-link');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            // يمكن تفعيل الصوت هنا إذا كان مطلوباً
            // playSound('click');
        });
    });
}

// تشغيل صوت (دالة مساعدة)
function playSound(soundName) {
    // يمكن إضافة ملفات صوتية وتشغيلها هنا
    const sounds = {
        click: 'sounds/click.mp3'
    };
    
    if (sounds[soundName]) {
        const audio = new Audio(sounds[soundName]);
        audio.volume = 0.3;
        audio.play().catch(e => console.log('لا يمكن تشغيل الصوت:', e));
    }
}

// إضافة تأثيرات إضافية عند تحميل الصفحة
window.addEventListener('load', function() {
    // إضافة تأثير تدريجي للصفحة
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // إضافة تأثير للعناصر بعد تحميل الصفحة
    setTimeout(() => {
        const elements = document.querySelectorAll('.hero-title, .hero-subtitle, .hero-buttons');
        elements.forEach((el, index) => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }, 300);
});

// تهيئة الأنماط الأولية للعناصر
document.querySelectorAll('.hero-title, .hero-subtitle, .hero-buttons').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
});