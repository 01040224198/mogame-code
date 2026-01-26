// login.js - ملف جافاسكريبت لصفحة تسجيل الدخول مع إصلاحات

// إعدادات Sheet.best
const SHEET_BEST_URL = 'https://api.sheetbest.com/sheets/fe22d2ab-2664-42fc-b116-3972d4d6fd49';
// IMPORTANT: يجب تغيير هذا الرابط برابط Sheet.best الخاص بك
const SHEET_ID = 'mogame-users'; // ضع هنا معرف الـ Sheet الخاص بك

document.addEventListener('DOMContentLoaded', function() {
    console.log('صفحة تسجيل الدخول جاهزة');
    initLoginPage();
});

function initLoginPage() {
    // عناصر DOM
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const alertMessage = document.getElementById('alertMessage');
    const alertText = document.getElementById('alertText');
    const closeAlert = document.getElementById('closeAlert');
    const submitBtn = document.getElementById('submitBtn');
    const spinner = document.getElementById('spinner');
    const forgotPassword = document.getElementById('forgotPassword');
    const forgotModal = document.getElementById('forgotModal');
    const closeForgotModal = document.getElementById('closeForgotModal');
    
    console.log('تهيئة صفحة تسجيل الدخول:', {
        loginForm: !!loginForm,
        togglePassword: !!togglePassword,
        passwordInput: !!passwordInput
    });
    
    // تهيئة عرض/إخفاء كلمة المرور
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
    
    // إغلاق رسالة التنبيه
    if (closeAlert) {
        closeAlert.addEventListener('click', function() {
            alertMessage.classList.add('hidden');
        });
    }
    
    // إظهار/إخفاء نافذة نسيت كلمة المرور
    if (forgotPassword) {
        forgotPassword.addEventListener('click', function(e) {
            e.preventDefault();
            if (forgotModal) forgotModal.classList.remove('hidden');
        });
    }
    
    if (closeForgotModal) {
        closeForgotModal.addEventListener('click', function() {
            if (forgotModal) forgotModal.classList.add('hidden');
        });
    }
    
    // إغلاق النافذة المنبثقة بالنقر خارجها
    window.addEventListener('click', function(e) {
        if (e.target === forgotModal) {
            forgotModal.classList.add('hidden');
        }
    });
    
    // معالجة تسجيل الدخول
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('تم تقديم نموذج تسجيل الدخول');
            
            const email = document.getElementById('email')?.value.trim();
            const password = document.getElementById('password')?.value.trim();
            const rememberMe = document.getElementById('rememberMe')?.checked || false;
            
            console.log('بيانات الدخول:', { email, password: '***', rememberMe });
            
            // التحقق من صحة البيانات
            if (!validateLoginData(email, password)) {
                return;
            }
            
            // عرض حالة التحميل
            showLoading(true);
            
            try {
                // محاولة تسجيل الدخول باستخدام Sheet.best
                await loginWithSheetBest(email, password, rememberMe);
            } catch (error) {
                console.error('خطأ في تسجيل الدخول:', error);
                // استخدام النسخة التجريبية كبديل
                simulateLogin(email, password, rememberMe);
            }
        });
    }
    
    // إضافة تأثيرات للعناصر
    addFormEffects();
    
    // التحقق من وجود رمز في URL للعودة إليه
    checkRedirectParam();
}

// التحقق من معلمة التوجيه في URL
function checkRedirectParam() {
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get('redirect');
    const code = urlParams.get('code');
    
    if (redirect || code) {
        console.log('معلمات URL:', { redirect, code });
        // تخزينها للاستخدام لاحقاً
        sessionStorage.setItem('loginRedirect', redirect || 'index.html');
        if (code) {
            sessionStorage.setItem('loginCode', code);
        }
    }
}

// تسجيل الدخول باستخدام Sheet.best
async function loginWithSheetBest(email, password, rememberMe) {
    console.log('جاري تسجيل الدخول باستخدام Sheet.best...');
    
    try {
        // 1. الحصول على IP المستخدم (اختياري)
        let userIp = 'unknown';
        try {
            const ipResponse = await fetch('https://api.ipify.org?format=json');
            const ipData = await ipResponse.json();
            userIp = ipData.ip;
        } catch (ipError) {
            console.log('تعذر الحصول على IP:', ipError);
        }
        
        // 2. الرابط الحقيقي لـ Sheet.best (يجب تغييره)
        // مثال: https://sheet.best/api/sheets/your-sheet-id
        const sheetUrl = `https://api.sheetbest.com/sheets/fe22d2ab-2664-42fc-b116-3972d4d6fd49`;
        console.log('جاري الاتصال بـ:', sheetUrl);
        
        // 3. جلب بيانات المستخدمين
        const response = await fetch(sheetUrl);
        if (!response.ok) {
            throw new Error(`خطأ في الاتصال: ${response.status}`);
        }
        
        const users = await response.json();
        console.log('تم جلب بيانات المستخدمين:', users);
        
        // 4. البحث عن المستخدم المطابق
        const user = Array.isArray(users) ? users.find(u => {
            return u.email && u.password && 
                   u.email.toLowerCase() === email.toLowerCase() && 
                   u.password === password;
        }) : null;
        
        if (user) {
            console.log('تم العثور على المستخدم:', user);
            // تسجيل الدخول الناجح
            await handleSuccessfulLogin(user, userIp, rememberMe);
        } else {
            console.log('المستخدم غير موجود أو كلمة المرور خاطئة');
            loginFailed('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }
        
    } catch (error) {
        console.error('خطأ في تسجيل الدخول مع Sheet.best:', error);
        throw error; // رمي الخطأ للتعامل معه في الدالة الرئيسية
    }
}

// معالجة تسجيل الدخول الناجح
async function handleSuccessfulLogin(user, userIp, rememberMe) {
    console.log('معالجة تسجيل الدخول الناجح');
    
    // إنشاء كائن بيانات المستخدم
    const userData = {
        email: user.email,
        name: user.name || user.email.split('@')[0] || 'مستخدم',
        date: user.date || new Date().toISOString(),
        ip: userIp,
        id: user.id || Date.now()
    };
    
    console.log('بيانات المستخدم:', userData);
    
    // حفظ بيانات المستخدم
    if (rememberMe) {
        localStorage.setItem('loggedInUser', JSON.stringify(userData));
        console.log('تم الحفظ في localStorage');
    } else {
        sessionStorage.setItem('loggedInUser', JSON.stringify(userData));
        console.log('تم الحفظ في sessionStorage');
    }
    
    // عرض رسالة النجاح
    showAlert('تم تسجيل الدخول بنجاح! يتم توجيهك الآن...', 'success');
    
    // تأخير ثم التوجيه
    setTimeout(() => {
        const redirectTo = getRedirectUrl();
        console.log('التوجيه إلى:', redirectTo);
        window.location.href = redirectTo;
    }, 1500);
}

// النسخة التجريبية (للاختبار بدون Sheet.best)
function simulateLogin(email, password, rememberMe) {
    console.log('استخدام النسخة التجريبية للتسجيل');
    
    // بيانات المستخدم التجريبية
    const testUsers = [
        { 
            email: 'admin@mogame.com', 
            password: '123456', 
            name: 'مدير النظام',
            date: new Date().toISOString(),
            id: 1
        },
        { 
            email: 'user@mogame.com', 
            password: '123456', 
            name: 'مستخدم تجريبي',
            date: new Date().toISOString(),
            id: 2
        },
        { 
            email: 'test@test.com', 
            password: '123456', 
            name: 'مستخدم اختبار',
            date: new Date().toISOString(),
            id: 3
        }
    ];
    
    // محاكاة التأخير
    setTimeout(() => {
        const user = testUsers.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && 
            u.password === password
        );
        
        if (user) {
            console.log('تسجيل الدخول التجريبي ناجح:', user);
            handleSuccessfulLogin(user, '192.168.1.1', rememberMe);
        } else {
            console.log('فشل تسجيل الدخول التجريبي');
            loginFailed('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        }
        
        showLoading(false);
    }, 1000);
}

// الحصول على رابط التوجيه
function getRedirectUrl() {
    // 1. التحقق من sessionStorage أولاً
    const savedRedirect = sessionStorage.getItem('loginRedirect');
    const savedCode = sessionStorage.getItem('loginCode');
    
    if (savedRedirect) {
        // تنظيف sessionStorage
        sessionStorage.removeItem('loginRedirect');
        if (savedCode) {
            sessionStorage.removeItem('loginCode');
            return `${savedRedirect}?code=${savedCode}`;
        }
        return savedRedirect;
    }
    
    // 2. التحقق من URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get('redirect');
    const code = urlParams.get('code');
    
    if (redirect) {
        if (code) {
            return `${redirect}?code=${code}`;
        }
        return redirect;
    }
    
    // 3. الافتراضي: الصفحة الرئيسية
    return 'index.html';
}

// التحقق من صحة بيانات الدخول
function validateLoginData(email, password) {
    console.log('التحقق من صحة البيانات:', { email, password: '***' });
    
    if (!email || !email.trim()) {
        showAlert('يرجى إدخال البريد الإلكتروني', 'error');
        return false;
    }
    
    if (!validateEmail(email)) {
        showAlert('يرجى إدخال بريد إلكتروني صحيح', 'error');
        return false;
    }
    
    if (!password || !password.trim()) {
        showAlert('يرجى إدخال كلمة المرور', 'error');
        return false;
    }
    
    if (password.length < 6) {
        showAlert('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
        return false;
    }
    
    return true;
}

// التحقق من صحة البريد الإلكتروني
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// عرض رسالة تنبيه
function showAlert(message, type) {
    const alertMessage = document.getElementById('alertMessage');
    const alertText = document.getElementById('alertText');
    
    if (!alertMessage || !alertText) {
        console.error('عناصر التنبيه غير موجودة');
        // إنشاء تنبيه بديل
        alert(message);
        return;
    }
    
    alertMessage.className = 'alert-message';
    if (type === 'success') {
        alertMessage.classList.add('success');
    }
    alertText.textContent = message;
    alertMessage.classList.remove('hidden');
    
    // إخفاء الرسالة بعد 5 ثوانٍ
    setTimeout(() => {
        alertMessage.classList.add('hidden');
    }, 5000);
}

// فشل تسجيل الدخول
function loginFailed(message) {
    console.log('فشل تسجيل الدخول:', message);
    showAlert(message, 'error');
    showLoading(false);
}

// عرض/إخفاء حالة التحميل
function showLoading(isLoading) {
    const submitBtn = document.getElementById('submitBtn');
    const spinner = document.getElementById('spinner');
    const btnText = submitBtn?.querySelector('.btn-text');
    
    if (!submitBtn || !spinner) {
        console.error('عناصر التحميل غير موجودة');
        return;
    }
    
    if (isLoading) {
        submitBtn.disabled = true;
        spinner.classList.remove('hidden');
        if (btnText) btnText.style.opacity = '0.5';
        submitBtn.style.cursor = 'not-allowed';
    } else {
        submitBtn.disabled = false;
        spinner.classList.add('hidden');
        if (btnText) btnText.style.opacity = '1';
        submitBtn.style.cursor = 'pointer';
    }
}

// إضافة تأثيرات للنموذج
function addFormEffects() {
    // تأثير عند التركيز على الحقول
    const inputs = document.querySelectorAll('.form-group input');
    
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
            const line = this.nextElementSibling;
            if (line && line.classList.contains('input-line')) {
                line.style.width = '100%';
            }
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
                const line = this.nextElementSibling;
                if (line && line.classList.contains('input-line')) {
                    line.style.width = '0%';
                }
            }
        });
        
        // إضافة تأثير عند الكتابة
        input.addEventListener('input', function() {
            const line = this.nextElementSibling;
            if (line && line.classList.contains('input-line')) {
                line.style.width = '100%';
            }
        });
    });
}

// إضافة دالة للتحقق من تسجيل الدخول في الصفحات الأخرى
function checkAuth() {
    try {
        const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
        
        if (!loggedInUser) {
            return null;
        }
        
        return JSON.parse(loggedInUser);
    } catch (error) {
        console.error('خطأ في قراءة بيانات المستخدم:', error);
        return null;
    }
}

// إضافة دالة للتسجيل الخروج
function logout() {
    localStorage.removeItem('loggedInUser');
    sessionStorage.removeItem('loggedInUser');
    window.location.href = 'index.html';
}

// تصدير الدوال للاستخدام في الصفحات الأخرى
window.authUtils = {
    checkAuth,
    logout,
    validateEmail,
    showAlert
};

// تهيئة الصفحة عند التحميل
window.addEventListener('load', function() {
    console.log('صفحة تسجيل الدخول محملة بالكامل');
    
    // تأثير تدريجي للصفحة
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // التحقق إذا كان المستخدم مسجل الدخول بالفعل
    const user = checkAuth();
    if (user && window.location.pathname.includes('login.html')) {
        console.log('المستخدم مسجل الدخول بالفعل، التوجيه...');
        setTimeout(() => {
            window.location.href = getRedirectUrl();
        }, 1000);
    }
});