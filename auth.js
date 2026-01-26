// auth.js - إدارة المصادقة بشكل مركزي

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }
    
    init() {
        this.loadUser();
        this.setupGlobalListeners();
    }
    
    loadUser() {
        try {
            const userData = localStorage.getItem('mogame_user') || 
                            sessionStorage.getItem('mogame_user');
            
            if (userData) {
                this.currentUser = JSON.parse(userData);
                console.log('تم تحميل بيانات المستخدم:', this.currentUser);
            }
        } catch (error) {
            console.error('خطأ في تحميل بيانات المستخدم:', error);
            this.currentUser = null;
        }
    }
    
    async login(email, password, rememberMe = false) {
        try {
            console.log('محاولة تسجيل الدخول:', { email, rememberMe });
            
            // 1. التحقق من صحة البيانات
            if (!this.validateEmail(email)) {
                throw new Error('بريد إلكتروني غير صحيح');
            }
            
            if (!password || password.length < 6) {
                throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            }
            
            // 2. محاولة الاتصال بـ Sheet.best
            let user = await this.loginWithSheetBest(email, password);
            
            // 3. إذا فشل، استخدم النسخة التجريبية
            if (!user) {
                user = this.simulateLogin(email, password);
            }
            
            // 4. حفظ بيانات المستخدم
            this.saveUser(user, rememberMe);
            
            // 5. تحديث الواجهة
            this.updateUI();
            
            return { success: true, user };
            
        } catch (error) {
            console.error('خطأ في تسجيل الدخول:', error);
            return { success: false, message: error.message };
        }
    }
    
    async loginWithSheetBest(email, password) {
        try {
            // رابط Sheet.best الخاص بك
            const SHEET_ID = 'mogame-users'; // تغيير هذا
            const sheetUrl = `https://sheet.best/api/sheets/${SHEET_ID}`;
            
            const response = await fetch(sheetUrl);
            if (!response.ok) throw new Error('خطأ في الاتصال');
            
            const users = await response.json();
            const user = users.find(u => 
                u.email && u.password &&
                u.email.toLowerCase() === email.toLowerCase() &&
                u.password === password
            );
            
            return user || null;
            
        } catch (error) {
            console.log('فشل الاتصال بـ Sheet.best:', error);
            return null;
        }
    }
    
    simulateLogin(email, password) {
        // بيانات تجريبية للاختبار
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
        
        return testUsers.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && 
            u.password === password
        ) || null;
    }
    
    saveUser(user, rememberMe) {
        if (!user) return;
        
        const userData = {
            ...user,
            loginTime: new Date().toISOString()
        };
        
        if (rememberMe) {
            localStorage.setItem('mogame_user', JSON.stringify(userData));
        } else {
            sessionStorage.setItem('mogame_user', JSON.stringify(userData));
        }
        
        this.currentUser = userData;
        console.log('تم حفظ بيانات المستخدم:', userData);
    }
    
    logout() {
        localStorage.removeItem('mogame_user');
        sessionStorage.removeItem('mogame_user');
        this.currentUser = null;
        
        // تحديث الواجهة
        this.updateUI();
        
        // توجيه إلى الصفحة الرئيسية
        window.location.href = 'index.html';
    }
    
    isLoggedIn() {
        return this.currentUser !== null;
    }
    
    getUser() {
        return this.currentUser;
    }
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    updateUI() {
        // تحديث جميع العناصر ذات الصلة بالمصادقة
        this.updateNavbar();
        this.updateProtectedElements();
    }
    
    updateNavbar() {
        const loginBtn = document.getElementById('loginBtn');
        const userProfile = document.getElementById('userProfile');
        const username = document.getElementById('username');
        
        if (!loginBtn || !userProfile) return;
        
        if (this.isLoggedIn()) {
            loginBtn.style.display = 'none';
            userProfile.style.display = 'flex';
            
            if (username) {
                username.textContent = this.currentUser.name || 'مستخدم';
            }
        } else {
            loginBtn.style.display = 'flex';
            userProfile.style.display = 'none';
        }
    }
    
    updateProtectedElements() {
        // تحديث الأزرار والعناصر التي تتطلب تسجيل دخول
        const protectedElements = document.querySelectorAll('[data-requires-login="true"]');
        
        protectedElements.forEach(element => {
            if (this.isLoggedIn()) {
                element.classList.remove('requires-login');
                element.textContent = element.textContent.replace('تسجيل الدخول', 'تحميل');
            } else {
                element.classList.add('requires-login');
            }
        });
    }
    
    setupGlobalListeners() {
        // إضافة مستمع للأحداث العامة
        document.addEventListener('click', (e) => {
            const logoutBtn = e.target.closest('#logoutBtn, .logout-btn');
            if (logoutBtn) {
                e.preventDefault();
                this.logout();
            }
        });
    }
    
    requireAuth(redirectTo = 'login.html') {
        if (!this.isLoggedIn()) {
            const currentPage = window.location.pathname.split('/').pop();
            window.location.href = `${redirectTo}?redirect=${currentPage}`;
            return false;
        }
        return true;
    }
}

// إنشاء نسخة عالمية
window.authManager = new AuthManager();

// تصدير للاستخدام في الملفات الأخرى
export { AuthManager };