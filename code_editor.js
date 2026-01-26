// code_editor.js - ملف جافاسكريبت لمحرر الأكواد (مصحح)

// متغيرات المحرر
let editorMode = 'single'; // 'single' أو 'multi'
let currentTab = 'html'; // 'html', 'css', 'js'
let editors = {};
let isFullscreen = false;

document.addEventListener('DOMContentLoaded', function() {
    // تهيئة الصفحة
    initPage();
});

async function initPage() {
    console.log('تهيئة محرر الأكواد...');
    
    // التحقق من حالة تسجيل الدخول
    const user = checkAuth();
    
    // تهيئة شريط التنقل
    initNavigation(user);
    
    // تهيئة وضع المحرر الافتراضي
    initEditorMode();
    
    // تهيئة محررات CodeMirror
    initCodeEditors();
    
    // إضافة المستمعين للأحداث
    addEventListeners();
    
    // تحميل مثال افتراضي
    loadDefaultExample();
    
    // تهيئة المعاينة
    initPreview();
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
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logoutUser();
            });
        }
    } else {
        // عرض زر تسجيل الدخول
        authSection.innerHTML = `
            <a href="login.html?redirect=code_editor.html" class="login-btn">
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

// تهيئة وضع المحرر الافتراضي
function initEditorMode() {
    // تحديد الخيار النشط افتراضياً
    const singleModeCard = document.getElementById('singleMode');
    const multiModeCard = document.getElementById('multiMode');
    
    if (singleModeCard && multiModeCard) {
        singleModeCard.classList.add('selected');
        
        // إضافة أحداث النقر على البطاقات
        singleModeCard.addEventListener('click', function() {
            setEditorMode('single');
        });
        
        multiModeCard.addEventListener('click', function() {
            setEditorMode('multi');
        });
    }
    
    // تعيين الوضع الافتراضي
    setEditorMode('single');
}

// تهيئة محررات CodeMirror
function initCodeEditors() {
    // محرر الكود الواحد
    const singleCodeTextarea = document.getElementById('singleCode');
    if (singleCodeTextarea) {
        editors.single = CodeMirror.fromTextArea(singleCodeTextarea, {
            mode: 'htmlmixed',
            theme: 'dracula',
            lineNumbers: true,
            lineWrapping: true,
            autoCloseTags: true,
            matchBrackets: true,
            styleActiveLine: true,
            direction: 'ltr',
            extraKeys: {
                "Ctrl-Space": "autocomplete"
            }
        });
        
        // تعيين ارتفاع المحرر
        editors.single.setSize('100%', '350px');
    }
    
    // محرر HTML
    const htmlCodeTextarea = document.getElementById('htmlCode');
    if (htmlCodeTextarea) {
        editors.html = CodeMirror.fromTextArea(htmlCodeTextarea, {
            mode: 'htmlmixed',
            theme: 'dracula',
            lineNumbers: true,
            lineWrapping: true,
            autoCloseTags: true,
            matchBrackets: true,
            styleActiveLine: true,
            direction: 'ltr'
        });
        
        editors.html.setSize('100%', '350px');
    }
    
    // محرر CSS
    const cssCodeTextarea = document.getElementById('cssCode');
    if (cssCodeTextarea) {
        editors.css = CodeMirror.fromTextArea(cssCodeTextarea, {
            mode: 'css',
            theme: 'dracula',
            lineNumbers: true,
            lineWrapping: true,
            matchBrackets: true,
            styleActiveLine: true,
            direction: 'ltr'
        });
        
        editors.css.setSize('100%', '350px');
    }
    
    // محرر JavaScript
    const jsCodeTextarea = document.getElementById('jsCode');
    if (jsCodeTextarea) {
        editors.js = CodeMirror.fromTextArea(jsCodeTextarea, {
            mode: 'javascript',
            theme: 'dracula',
            lineNumbers: true,
            lineWrapping: true,
            matchBrackets: true,
            styleActiveLine: true,
            direction: 'ltr'
        });
        
        editors.js.setSize('100%', '350px');
    }
    
    // تحديث أحجام المحررات بعد التحميل
    setTimeout(() => {
        Object.values(editors).forEach(editor => {
            if (editor) editor.refresh();
        });
    }, 300);
    
    // تحديث إحصائيات الأسطر عند التغيير
    Object.values(editors).forEach(editor => {
        if (editor) {
            editor.on('change', function() {
                updateLineCounts();
                updateCodeStats();
            });
        }
    });
}

// تحديث إحصائيات الأسطر
function updateLineCounts() {
    if (editorMode === 'single' && editors.single) {
        const lineCount = editors.single.lineCount();
        const charCount = editors.single.getValue().length;
        
        document.querySelectorAll('.line-count').forEach(el => {
            el.textContent = `${lineCount} أسطر`;
        });
        
        document.querySelectorAll('.char-count').forEach(el => {
            el.textContent = `${charCount} حرف`;
        });
    } else if (editorMode === 'multi') {
        // تحديث لكل محرر على حدة
        if (editors.html) {
            const htmlLines = editors.html.lineCount();
            const htmlChars = editors.html.getValue().length;
            
            const htmlEditor = document.querySelector('#htmlEditorTab .editor-info');
            if (htmlEditor) {
                const lineCountEl = htmlEditor.querySelector('.line-count');
                const charCountEl = htmlEditor.querySelector('.char-count');
                if (lineCountEl) lineCountEl.textContent = `${htmlLines} أسطر`;
                if (charCountEl) charCountEl.textContent = `${htmlChars} حرف`;
            }
        }
        
        if (editors.css) {
            const cssLines = editors.css.lineCount();
            const cssChars = editors.css.getValue().length;
            
            const cssEditor = document.querySelector('#cssEditorTab .editor-info');
            if (cssEditor) {
                const lineCountEl = cssEditor.querySelector('.line-count');
                const charCountEl = cssEditor.querySelector('.char-count');
                if (lineCountEl) lineCountEl.textContent = `${cssLines} أسطر`;
                if (charCountEl) charCountEl.textContent = `${cssChars} حرف`;
            }
        }
        
        if (editors.js) {
            const jsLines = editors.js.lineCount();
            const jsChars = editors.js.getValue().length;
            
            const jsEditor = document.querySelector('#jsEditorTab .editor-info');
            if (jsEditor) {
                const lineCountEl = jsEditor.querySelector('.line-count');
                const charCountEl = jsEditor.querySelector('.char-count');
                if (lineCountEl) lineCountEl.textContent = `${jsLines} أسطر`;
                if (charCountEl) charCountEl.textContent = `${jsChars} حرف`;
            }
        }
    }
}

// تحديث إحصائيات الكود
function updateCodeStats() {
    let totalLines = 0;
    let totalChars = 0;
    
    if (editorMode === 'single' && editors.single) {
        totalLines = editors.single.lineCount();
        totalChars = editors.single.getValue().length;
    } else if (editorMode === 'multi') {
        if (editors.html) {
            totalLines += editors.html.lineCount();
            totalChars += editors.html.getValue().length;
        }
        if (editors.css) {
            totalLines += editors.css.lineCount();
            totalChars += editors.css.getValue().length;
        }
        if (editors.js) {
            totalLines += editors.js.lineCount();
            totalChars += editors.js.getValue().length;
        }
    }
    
    // تحديث إحصائيات المعاينة
    const totalLinesEl = document.getElementById('totalLines');
    const codeSizeEl = document.getElementById('codeSize');
    const lastUpdateEl = document.getElementById('lastUpdate');
    
    if (totalLinesEl) totalLinesEl.textContent = totalLines;
    if (codeSizeEl) codeSizeEl.textContent = `${(totalChars / 1024).toFixed(2)} KB`;
    if (lastUpdateEl) {
        lastUpdateEl.textContent = new Date().toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// إضافة المستمعين للأحداث
function addEventListeners() {
    // اختيار وضع المحرر من الأزرار
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const mode = this.dataset.mode;
            setEditorMode(mode);
        });
    });
    
    // أزرار التبويب
    document.querySelectorAll('.control-btn[data-tab]').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });
    
    // تبديل وضع المحرر من التبديل
    const editorModeToggle = document.getElementById('editorModeToggle');
    if (editorModeToggle) {
        editorModeToggle.addEventListener('change', function() {
            const isSingleMode = this.checked;
            setEditorMode(isSingleMode ? 'single' : 'multi');
        });
    }
    
    // تشغيل الكود
    const runBtn = document.getElementById('runBtn');
    if (runBtn) {
        runBtn.addEventListener('click', updatePreview);
    }
    
    // مسح الكل
    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearAllCode);
    }
    
    // حفظ الكود
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', showSaveModal);
    }
    
    // تنسيق الكود
    const formatSingleBtn = document.getElementById('formatSingle');
    if (formatSingleBtn) {
        formatSingleBtn.addEventListener('click', formatSingleCode);
    }
    
    // ضغط الكود
    const minifySingleBtn = document.getElementById('minifySingle');
    if (minifySingleBtn) {
        minifySingleBtn.addEventListener('click', minifySingleCode);
    }
    
    // تغيير حجم الشاشة
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const size = this.dataset.size;
            changeScreenSize(size);
        });
    });
    
    // تحديث المعاينة
    const refreshPreviewBtn = document.getElementById('refreshPreview');
    if (refreshPreviewBtn) {
        refreshPreviewBtn.addEventListener('click', updatePreview);
    }
    
    // ملء الشاشة
    const toggleFullscreenBtn = document.getElementById('toggleFullscreen');
    if (toggleFullscreenBtn) {
        toggleFullscreenBtn.addEventListener('click', toggleFullscreen);
    }
    
    // الأمثلة الجاهزة
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const example = this.dataset.example;
            loadExample(example);
        });
    });
    
    // نافذة حفظ الكود
    const closeSaveModalBtn = document.getElementById('closeSaveModal');
    if (closeSaveModalBtn) {
        closeSaveModalBtn.addEventListener('click', function() {
            document.getElementById('saveModal').classList.add('hidden');
        });
    }
    
    const cancelSaveBtn = document.getElementById('cancelSave');
    if (cancelSaveBtn) {
        cancelSaveBtn.addEventListener('click', function() {
            document.getElementById('saveModal').classList.add('hidden');
        });
    }
    
    const confirmSaveBtn = document.getElementById('confirmSave');
    if (confirmSaveBtn) {
        confirmSaveBtn.addEventListener('click', saveCodeToFile);
    }
    
    // إغلاق النوافذ المنبثقة بالنقر خارجها
    window.addEventListener('click', function(e) {
        const saveModal = document.getElementById('saveModal');
        if (e.target === saveModal) {
            saveModal.classList.add('hidden');
        }
    });
}

// تحميل مثال افتراضي
function loadDefaultExample() {
    // تحميل مثال "مرحباً بالعالم" بعد تهيئة المحرر
    setTimeout(() => {
        loadExample('hello');
    }, 500);
}

// تحميل مثال
function loadExample(exampleName) {
    const examples = {
        'hello': {
            single: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>مرحباً بالعالم - Mogame Code</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Cairo', sans-serif;
        }
        
        body {
            background: linear-gradient(135deg, #0c2461, #1e3799);
            color: white;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 20px;
            text-align: center;
        }
        
        .container {
            max-width: 800px;
            width: 100%;
            padding: 40px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
        }
        
        h1 {
            font-size: 3rem;
            margin-bottom: 20px;
            color: #00a8ff;
        }
        
        p {
            font-size: 1.2rem;
            margin-bottom: 30px;
            color: #dcdde1;
            line-height: 1.6;
        }
        
        .message {
            background: rgba(46, 213, 115, 0.2);
            padding: 20px;
            border-radius: 15px;
            margin: 20px 0;
            border: 1px solid rgba(46, 213, 115, 0.3);
        }
        
        .code-box {
            background: #1e272e;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            text-align: left;
            direction: ltr;
            font-family: 'Courier New', monospace;
            overflow-x: auto;
        }
        
        .btn {
            background: #00a8ff;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 10px;
            font-size: 1.1rem;
            cursor: pointer;
            margin: 10px;
            transition: all 0.3s ease;
        }
        
        .btn:hover {
            background: #0097e6;
            transform: translateY(-3px);
            box-shadow: 0 10px 20px rgba(0, 168, 255, 0.3);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 مرحباً بكم في محرر أكواد Mogame!</h1>
        
        <p>هذا مثال بسيط يظهر كيفية عمل محرر الأكواد. يمكنك تعديل هذا الكود وشاهد التغييرات مباشرة في قسم المعاينة.</p>
        
        <div class="message">
            <strong>💡 تلميح:</strong> حاول تغيير لون الخلفية أو نص الترحيب وشاهد النتيجة!
        </div>
        
        <div class="code-box">
            <pre style="color: #f5f6fa;">
// مثال على كود JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('محرر Mogame Code يعمل بنجاح!');
    
    // تغيير لون العنوان كل ثانيتين
    const colors = ['#00a8ff', '#9c88ff', '#fbc531', '#e84118'];
    let index = 0;
    
    setInterval(() => {
        document.querySelector('h1').style.color = colors[index];
        index = (index + 1) % colors.length;
    }, 2000);
});
            </pre>
        </div>
        
        <button class="btn" onclick="alert('🎉 تهانينا! محرر الأكواد يعمل بشكل صحيح!')">
            اضغط هنا للاختبار
        </button>
    </div>

    <script>
        // كود JavaScript بسيط
        document.addEventListener('DOMContentLoaded', function() {
            console.log('✨ محرر Mogame Code جاهز للاستخدام!');
            
            // عرض الوقت الحالي
            function updateTime() {
                const now = new Date();
                const timeString = now.toLocaleTimeString('ar-EG');
                
                const timeElement = document.createElement('div');
                timeElement.style.marginTop = '20px';
                timeElement.style.padding = '10px';
                timeElement.style.background = 'rgba(255, 255, 255, 0.1)';
                timeElement.style.borderRadius = '10px';
                timeElement.innerHTML = '🕒 الوقت الحالي: ' + timeString;
                
                // تحديث أو إضافة العنصر
                const oldTime = document.querySelector('.time-display');
                if (oldTime) oldTime.remove();
                
                timeElement.classList.add('time-display');
                document.querySelector('.container').appendChild(timeElement);
            }
            
            updateTime();
            setInterval(updateTime, 1000);
            
            // رسالة في الكونسول
            console.log('%c🎮 استمتع بتجربة البرمجة!', 'color: #fbc531; font-size: 16px; font-weight: bold;');
        });
    </script>
</body>
</html>`,
            html: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>مرحباً بالعالم - Mogame Code</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <h1>🚀 مرحباً بكم في محرر أكواد Mogame!</h1>
        
        <p>هذا مثال بسيط يظهر كيفية عمل محرر الأكواد. يمكنك تعديل هذا الكود وشاهد التغييرات مباشرة في قسم المعاينة.</p>
        
        <div class="message">
            <strong>💡 تلميح:</strong> حاول تغيير لون الخلفية أو نص الترحيب وشاهد النتيجة!
        </div>
        
        <div class="code-box">
            <pre>
&lt;!-- مثال على كود HTML --&gt;
&lt;div class="highlight"&gt;
    &lt;h2&gt;مبرمج باستخدام Mogame Code&lt;/h2&gt;
    &lt;p&gt;أنشئ، جرب، واستمتع!&lt;/p&gt;
&lt;/div&gt;
            </pre>
        </div>
        
        <button class="btn" id="testBtn">
            اضغط هنا للاختبار
        </button>
        
        <div class="time-container"></div>
    </div>

    <script src="script.js"></script>
</body>
</html>`,
            css: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Cairo', sans-serif;
}

body {
    background: linear-gradient(135deg, #0c2461, #1e3799);
    color: white;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    text-align: center;
}

.container {
    max-width: 800px;
    width: 100%;
    padding: 40px;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

h1 {
    font-size: 3rem;
    margin-bottom: 20px;
    color: #00a8ff;
    transition: color 0.5s ease;
}

p {
    font-size: 1.2rem;
    margin-bottom: 30px;
    color: #dcdde1;
    line-height: 1.6;
}

.message {
    background: rgba(46, 213, 115, 0.2);
    padding: 20px;
    border-radius: 15px;
    margin: 20px 0;
    border: 1px solid rgba(46, 213, 115, 0.3);
}

.code-box {
    background: #1e272e;
    padding: 20px;
    border-radius: 10px;
    margin: 20px 0;
    text-align: left;
    direction: ltr;
    font-family: 'Courier New', monospace;
    overflow-x: auto;
}

.code-box pre {
    color: #f5f6fa;
    white-space: pre-wrap;
    word-wrap: break-word;
}

.btn {
    background: #00a8ff;
    color: white;
    border: none;
    padding: 15px 30px;
    border-radius: 10px;
    font-size: 1.1rem;
    cursor: pointer;
    margin: 10px;
    transition: all 0.3s ease;
    font-weight: bold;
}

.btn:hover {
    background: #0097e6;
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(0, 168, 255, 0.3);
}

.time-container {
    margin-top: 20px;
    padding: 15px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    min-width: 200px;
}`,
            js: `// كود JavaScript بسيط
document.addEventListener('DOMContentLoaded', function() {
    console.log('✨ محرر Mogame Code جاهز للاستخدام!');
    
    // زر الاختبار
    const testBtn = document.getElementById('testBtn');
    if (testBtn) {
        testBtn.addEventListener('click', function() {
            alert('🎉 تهانينا! محرر الأكواد يعمل بشكل صحيح!');
            
            // تغيير لون الزر
            const colors = ['#00a8ff', '#9c88ff', '#fbc531', '#e84118'];
            let index = 0;
            
            const interval = setInterval(() => {
                testBtn.style.background = colors[index];
                index = (index + 1) % colors.length;
            }, 500);
            
            // إيقاف بعد 3 ثوان
            setTimeout(() => {
                clearInterval(interval);
                testBtn.style.background = '#00a8ff';
            }, 3000);
        });
    }
    
    // تغيير لون العنوان كل 2 ثانية
    const title = document.querySelector('h1');
    if (title) {
        const colors = ['#00a8ff', '#9c88ff', '#fbc531', '#e84118'];
        let index = 0;
        
        setInterval(() => {
            title.style.color = colors[index];
            index = (index + 1) % colors.length;
        }, 2000);
    }
    
    // عرض الوقت الحالي
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const timeContainer = document.querySelector('.time-container');
        if (timeContainer) {
            timeContainer.innerHTML = '🕒 الوقت الحالي: ' + timeString;
            timeContainer.style.color = '#fbc531';
            timeContainer.style.fontWeight = 'bold';
            timeContainer.style.fontSize = '1.1rem';
        }
    }
    
    updateTime();
    setInterval(updateTime, 1000);
    
    // رسالة في الكونسول
    console.log('%c🎮 استمتع بتجربة البرمجة!', 'color: #fbc531; font-size: 16px; font-weight: bold;');
    console.log('%c✍️ غير الكود وشاهد النتيجة مباشرة!', 'color: #00a8ff; font-size: 14px;');
});`
        },
        'calculator': {
            single: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>آلة حاسبة - Mogame Code</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Cairo', sans-serif;
        }
        
        body {
            background: linear-gradient(135deg, #2c3e50, #34495e);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }
        
        .calculator {
            background: #1e272e;
            border-radius: 20px;
            padding: 25px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
            border: 1px solid rgba(255, 255, 255, 0.1);
            width: 100%;
            max-width: 400px;
        }
        
        .display {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 15px;
            padding: 20px;
            margin-bottom: 20px;
            text-align: left;
            direction: ltr;
            border: 1px solid rgba(255, 255, 255, 0.1);
            overflow: hidden;
        }
        
        .previous-operand {
            color: rgba(255, 255, 255, 0.7);
            font-size: 1.2rem;
            min-height: 27px;
            word-break: break-all;
        }
        
        .current-operand {
            color: white;
            font-size: 2.5rem;
            font-weight: 600;
            min-height: 60px;
            word-break: break-all;
        }
        
        .buttons-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
        }
        
        .btn {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 15px;
            color: white;
            font-size: 1.5rem;
            font-weight: 600;
            height: 70px;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            user-select: none;
        }
        
        .btn:hover {
            background: rgba(255, 255, 255, 0.1);
            transform: translateY(-2px);
        }
        
        .btn:active {
            transform: translateY(1px);
        }
        
        .operator {
            background: rgba(0, 168, 255, 0.2);
            border-color: rgba(0, 168, 255, 0.3);
            color: #00a8ff;
        }
        
        .equals {
            background: linear-gradient(135deg, #2ed573, #1dd1a1);
            border: none;
            color: white;
            grid-column: span 2;
        }
        
        .clear, .delete {
            background: rgba(255, 71, 87, 0.2);
            border-color: rgba(255, 71, 87, 0.3);
            color: #ff4757;
        }
        
        .number {
            background: rgba(255, 255, 255, 0.08);
        }
        
        .zero {
            grid-column: span 2;
        }
        
        .calculator-header {
            text-align: center;
            margin-bottom: 20px;
            color: #00a8ff;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        
        .calculator-header h2 {
            font-size: 1.5rem;
        }
        
        @keyframes press {
            0% { transform: scale(1); }
            50% { transform: scale(0.95); }
            100% { transform: scale(1); }
        }
        
        .btn-pressed {
            animation: press 0.2s ease;
        }
    </style>
</head>
<body>
    <div class="calculator">
        <div class="calculator-header">
            <i class="fas fa-calculator"></i>
            <h2>آلة حاسبة ذكية</h2>
        </div>
        
        <div class="display">
            <div class="previous-operand" id="previousOperand"></div>
            <div class="current-operand" id="currentOperand">0</div>
        </div>
        
        <div class="buttons-grid">
            <button class="btn clear" data-action="clear">C</button>
            <button class="btn delete" data-action="delete">⌫</button>
            <button class="btn operator" data-operator="÷">÷</button>
            <button class="btn operator" data-operator="×">×</button>
            
            <button class="btn number" data-number="7">7</button>
            <button class="btn number" data-number="8">8</button>
            <button class="btn number" data-number="9">9</button>
            <button class="btn operator" data-operator="-">-</button>
            
            <button class="btn number" data-number="4">4</button>
            <button class="btn number" data-number="5">5</button>
            <button class="btn number" data-number="6">6</button>
            <button class="btn operator" data-operator="+">+</button>
            
            <button class="btn number" data-number="1">1</button>
            <button class="btn number" data-number="2">2</button>
            <button class="btn number" data-number="3">3</button>
            <button class="btn equals" data-action="equals" rowspan="2">=</button>
            
            <button class="btn number zero" data-number="0">0</button>
            <button class="btn" data-number=".">.</button>
        </div>
    </div>

    <script>
        class Calculator {
            constructor(previousOperandElement, currentOperandElement) {
                this.previousOperandElement = previousOperandElement;
                this.currentOperandElement = currentOperandElement;
                this.clear();
            }
            
            clear() {
                this.currentOperand = '0';
                this.previousOperand = '';
                this.operation = undefined;
                this.updateDisplay();
            }
            
            delete() {
                if (this.currentOperand === '0' || this.currentOperand.length === 1) {
                    this.currentOperand = '0';
                } else {
                    this.currentOperand = this.currentOperand.toString().slice(0, -1);
                }
                this.updateDisplay();
            }
            
            appendNumber(number) {
                if (number === '.' && this.currentOperand.includes('.')) return;
                
                if (this.currentOperand === '0' && number !== '.') {
                    this.currentOperand = number;
                } else {
                    this.currentOperand = this.currentOperand.toString() + number.toString();
                }
                this.updateDisplay();
            }
            
            chooseOperation(operation) {
                if (this.currentOperand === '0') return;
                
                if (this.previousOperand !== '') {
                    this.compute();
                }
                
                this.operation = operation;
                this.previousOperand = this.currentOperand;
                this.currentOperand = '0';
                this.updateDisplay();
            }
            
            compute() {
                let computation;
                const prev = parseFloat(this.previousOperand);
                const current = parseFloat(this.currentOperand);
                
                if (isNaN(prev) || isNaN(current)) return;
                
                switch (this.operation) {
                    case '+':
                        computation = prev + current;
                        break;
                    case '-':
                        computation = prev - current;
                        break;
                    case '×':
                        computation = prev * current;
                        break;
                    case '÷':
                        computation = prev / current;
                        break;
                    default:
                        return;
                }
                
                this.currentOperand = computation.toString();
                this.operation = undefined;
                this.previousOperand = '';
                this.updateDisplay();
            }
            
            updateDisplay() {
                this.currentOperandElement.innerText = this.formatDisplayNumber(this.currentOperand);
                
                if (this.operation != null) {
                    this.previousOperandElement.innerText = 
                        \`\${this.formatDisplayNumber(this.previousOperand)} \${this.operation}\`;
                } else {
                    this.previousOperandElement.innerText = '';
                }
            }
            
            formatDisplayNumber(number) {
                const stringNumber = number.toString();
                const integerDigits = parseFloat(stringNumber.split('.')[0]);
                const decimalDigits = stringNumber.split('.')[1];
                
                let integerDisplay;
                
                if (isNaN(integerDigits)) {
                    integerDisplay = '';
                } else {
                    integerDisplay = integerDigits.toLocaleString('ar-EG', {
                        maximumFractionDigits: 0
                    });
                }
                
                if (decimalDigits != null) {
                    return \`\${integerDisplay}.\${decimalDigits}\`;
                } else {
                    return integerDisplay;
                }
            }
        }
        
        // تهيئة الآلة الحاسبة
        const calculator = new Calculator(
            document.getElementById('previousOperand'),
            document.getElementById('currentOperand')
        );
        
        // إضافة مستمعات الأحداث للأزرار
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', () => {
                calculator.appendNumber(button.getAttribute('data-number'));
                button.classList.add('btn-pressed');
                setTimeout(() => button.classList.remove('btn-pressed'), 200);
            });
        });
        
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', () => {
                calculator.chooseOperation(button.getAttribute('data-operator'));
                button.classList.add('btn-pressed');
                setTimeout(() => button.classList.remove('btn-pressed'), 200);
            });
        });
        
        document.querySelector('[data-action="equals"]').addEventListener('click', () => {
            calculator.compute();
            const equalsBtn = document.querySelector('[data-action="equals"]');
            equalsBtn.classList.add('btn-pressed');
            setTimeout(() => equalsBtn.classList.remove('btn-pressed'), 200);
        });
        
        document.querySelector('[data-action="clear"]').addEventListener('click', () => {
            calculator.clear();
            const clearBtn = document.querySelector('[data-action="clear"]');
            clearBtn.classList.add('btn-pressed');
            setTimeout(() => clearBtn.classList.remove('btn-pressed'), 200);
        });
        
        document.querySelector('[data-action="delete"]').addEventListener('click', () => {
            calculator.delete();
            const deleteBtn = document.querySelector('[data-action="delete"]');
            deleteBtn.classList.add('btn-pressed');
            setTimeout(() => deleteBtn.classList.remove('btn-pressed'), 200);
        });
        
        // دعم لوحة المفاتيح
        document.addEventListener('keydown', event => {
            const key = event.key;
            
            if ((key >= '0' && key <= '9') || key === '.') {
                calculator.appendNumber(key);
                const button = document.querySelector(\`[data-number="\${key}"]\`);
                if (button) {
                    button.classList.add('btn-pressed');
                    setTimeout(() => button.classList.remove('btn-pressed'), 200);
                }
            }
            
            if (key === '+' || key === '-' || key === '*' || key === '/') {
                let operator;
                switch (key) {
                    case '+': operator = '+'; break;
                    case '-': operator = '-'; break;
                    case '*': operator = '×'; break;
                    case '/': operator = '÷'; break;
                }
                calculator.chooseOperation(operator);
                const button = document.querySelector(\`[data-operator="\${operator}"]\`);
                if (button) {
                    button.classList.add('btn-pressed');
                    setTimeout(() => button.classList.remove('btn-pressed'), 200);
                }
            }
            
            if (key === 'Enter' || key === '=') {
                calculator.compute();
                const equalsBtn = document.querySelector('[data-action="equals"]');
                equalsBtn.classList.add('btn-pressed');
                setTimeout(() => equalsBtn.classList.remove('btn-pressed'), 200);
                event.preventDefault();
            }
            
            if (key === 'Escape') {
                calculator.clear();
                const clearBtn = document.querySelector('[data-action="clear"]');
                clearBtn.classList.add('btn-pressed');
                setTimeout(() => clearBtn.classList.remove('btn-pressed'), 200);
            }
            
            if (key === 'Backspace') {
                calculator.delete();
                const deleteBtn = document.querySelector('[data-action="delete"]');
                deleteBtn.classList.add('btn-pressed');
                setTimeout(() => deleteBtn.classList.remove('btn-pressed'), 200);
            }
        });
        
        // رسالة ترحيب
        console.log('%c🧮 آلة حاسبة Mogame Code جاهزة!', 'color: #00a8ff; font-size: 16px; font-weight: bold;');
        console.log('%cاستخدم لوحة المفاتيح أو الفأرة لإجراء العمليات الحسابية', 'color: #fbc531;');
    </script>
</body>
</html>`
        }
    };
    
    const example = examples[exampleName];
    if (!example) {
        console.error(`المثال "${exampleName}" غير موجود`);
        return;
    }
    
    if (editorMode === 'single') {
        if (editors.single) {
            editors.single.setValue(example.single || '');
            console.log('تم تحميل مثال في وضع الكود الواحد');
        }
    } else {
        if (editors.html) editors.html.setValue(example.html || '');
        if (editors.css) editors.css.setValue(example.css || '');
        if (editors.js) editors.js.setValue(example.js || '');
        console.log('تم تحميل مثال في وضع الأكواد المنفصلة');
    }
    
    // تحديث الإحصائيات
    updateLineCounts();
    updateCodeStats();
    
    // تحديث المعاينة
    setTimeout(() => {
        updatePreview();
    }, 300);
    
    // عرض رسالة نجاح
    showNotification(`تم تحميل مثال "${exampleName}" بنجاح!`, 'success');
}

// تعيين وضع المحرر
function setEditorMode(mode) {
    console.log(`تغيير وضع المحرر إلى: ${mode}`);
    editorMode = mode;
    
    // تحديث الواجهة البصرية
    const singleModeCard = document.getElementById('singleMode');
    const multiModeCard = document.getElementById('multiMode');
    const singleEditor = document.getElementById('singleEditor');
    const multiEditor = document.getElementById('multiEditor');
    const editorModeToggle = document.getElementById('editorModeToggle');
    
    if (singleModeCard && multiModeCard) {
        if (mode === 'single') {
            singleModeCard.classList.add('selected');
            multiModeCard.classList.remove('selected');
            if (singleEditor) singleEditor.classList.add('active');
            if (multiEditor) multiEditor.classList.remove('active');
            if (editorModeToggle) editorModeToggle.checked = true;
        } else {
            singleModeCard.classList.remove('selected');
            multiModeCard.classList.add('selected');
            if (singleEditor) singleEditor.classList.remove('active');
            if (multiEditor) multiEditor.classList.add('active');
            if (editorModeToggle) editorModeToggle.checked = false;
        }
    }
    
    // تحديث أزرار التبويب
    if (mode === 'multi') {
        switchTab('html');
    }
    
    // تحديث إحصائيات الأسطر
    updateLineCounts();
    updateCodeStats();
    
    // تحديث المعاينة
    setTimeout(() => {
        updatePreview();
    }, 300);
    
    console.log(`تم تعيين وضع المحرر إلى: ${mode}`);
}

// تبديل التبويب
function switchTab(tab) {
    console.log(`تبديل التبويب إلى: ${tab}`);
    currentTab = tab;
    
    // تحديث أزرار التبويب
    document.querySelectorAll('.control-btn[data-tab]').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tab) {
            btn.classList.add('active');
        }
    });
    
    // تحديث محررات التبويب
    document.querySelectorAll('.editor-tab').forEach(editorTab => {
        editorTab.classList.remove('active');
        if (editorTab.id === `${tab}EditorTab`) {
            editorTab.classList.add('active');
        }
    });
    
    // تحديث حجم المحرر النشط
    setTimeout(() => {
        if (tab === 'html' && editors.html) editors.html.refresh();
        if (tab === 'css' && editors.css) editors.css.refresh();
        if (tab === 'js' && editors.js) editors.js.refresh();
    }, 100);
}

// تهيئة المعاينة
function initPreview() {
    // تعيين حجم الشاشة الافتراضي
    changeScreenSize('desktop');
    
    // إنشاء محتوى افتراضي للمعاينة
    const defaultPreviewHTML = `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>معاينة Mogame Code</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    font-family: 'Cairo', sans-serif;
                }
                
                body {
                    background: #1a1a2e;
                    color: white;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    text-align: center;
                }
                
                .welcome-box {
                    background: rgba(0, 168, 255, 0.1);
                    border: 2px solid rgba(0, 168, 255, 0.3);
                    border-radius: 20px;
                    padding: 40px;
                    max-width: 600px;
                    width: 100%;
                    backdrop-filter: blur(10px);
                }
                
                h1 {
                    color: #00a8ff;
                    margin-bottom: 20px;
                    font-size: 2.5rem;
                }
                
                p {
                    color: #dcdde1;
                    line-height: 1.6;
                    margin-bottom: 20px;
                    font-size: 1.1rem;
                }
                
                .highlight {
                    color: #fbc531;
                    font-weight: bold;
                }
                
                .instructions {
                    background: rgba(255, 255, 255, 0.05);
                    padding: 20px;
                    border-radius: 10px;
                    margin: 20px 0;
                    text-align: right;
                }
                
                .instructions li {
                    margin-bottom: 10px;
                    padding-right: 20px;
                    position: relative;
                }
                
                .instructions li:before {
                    content: '👉';
                    position: absolute;
                    right: 0;
                }
            </style>
        </head>
        <body>
            <div class="welcome-box">
                <h1>👨‍💻 مرحباً في محرر الأكواد!</h1>
                <p>هذه هي <span class="highlight">منطقة المعاينة</span>. ستظهر هنا نتيجة الكود الذي تكتبه في المحرر.</p>
                
                <div class="instructions">
                    <h3>كيفية الاستخدام:</h3>
                    <ol>
                        <li>اكتب كود HTML أو CSS أو JavaScript في المحرر</li>
                        <li>اضغط على زر <strong>"تشغيل الكود"</strong></li>
                        <li>شاهد النتيجة هنا مباشرة!</li>
                        <li>يمكنك تغيير حجم الشاشة لاختبار التجاوب</li>
                    </ol>
                </div>
                
                <p>🚀 <strong>ابدأ الآن!</strong> جرب تعديل الكود في المحرر وشاهد التغييرات تحدث أمامك.</p>
            </div>
            
            <script>
                // رسالة ترحيب في الكونسول
                console.log('%c✨ معاينة Mogame Code جاهزة!', 'color: #00a8ff; font-size: 18px; font-weight: bold;');
                console.log('%cاكتب كودك في المحرر وشاهد النتيجة هنا', 'color: #fbc531; font-size: 14px;');
                
                // تأثير بسيط
                document.addEventListener('DOMContentLoaded', function() {
                    const title = document.querySelector('h1');
                    let colors = ['#00a8ff', '#9c88ff', '#fbc531', '#e84118'];
                    let index = 0;
                    
                    setInterval(() => {
                        title.style.color = colors[index];
                        index = (index + 1) % colors.length;
                    }, 1000);
                });
            </script>
        </body>
        </html>
    `;
    
    // تعيين المحتوى الافتراضي للإطارات
    setTimeout(() => {
        updatePreviewFrame(defaultPreviewHTML);
    }, 500);
}

// تحديث إطار المعاينة
function updatePreviewFrame(htmlContent) {
    const frameIds = ['previewFrame', 'previewFrameTablet', 'previewFrameMobile'];
    
    frameIds.forEach(frameId => {
        const frame = document.getElementById(frameId);
        if (frame) {
            try {
                const doc = frame.contentDocument || frame.contentWindow.document;
                doc.open();
                doc.write(htmlContent);
                doc.close();
                
                // ضبط ارتفاع الإطار بناءً على المحتوى
                setTimeout(() => {
                    const bodyHeight = doc.body.scrollHeight;
                    const htmlHeight = doc.documentElement.scrollHeight;
                    frame.style.height = Math.max(bodyHeight, htmlHeight) + 'px';
                }, 100);
            } catch (error) {
                console.error(`خطأ في تحديث الإطار ${frameId}:`, error);
            }
        }
    });
}

// تحديث المعاينة
function updatePreview() {
    console.log('تحديث المعاينة...');
    
    // إظهار مؤشر التحميل
    const loadingElement = document.getElementById('previewLoading');
    if (loadingElement) {
        loadingElement.style.display = 'flex';
    }
    
    // الحصول على الكود
    let htmlCode = '';
    
    try {
        if (editorMode === 'single') {
            if (editors.single) {
                htmlCode = editors.single.getValue();
                console.log('جلب الكود من وضع الواحد:', htmlCode.length, 'حرف');
            }
        } else {
            const html = editors.html ? editors.html.getValue() : '';
            const css = editors.css ? editors.css.getValue() : '';
            const js = editors.js ? editors.js.getValue() : '';
            
            htmlCode = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>معاينة الكود - Mogame Code</title>
    <style>
        ${css}
    </style>
</head>
<body>
    ${html}
    <script>
        ${js}
    <\/script>
</body>
</html>`;
            
            console.log('جلب الكود من وضع المنفصل:', {
                html: html.length,
                css: css.length,
                js: js.length
            });
        }
        
        // إذا كان الكود فارغاً، استخدم المحتوى الافتراضي
        if (!htmlCode || htmlCode.trim().length < 50) {
            htmlCode = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>معاينة الكود - Mogame Code</title>
    <style>
        body {
            background: #1a1a2e;
            color: white;
            font-family: 'Cairo', sans-serif;
            padding: 20px;
            text-align: center;
        }
        
        .message {
            background: rgba(0, 168, 255, 0.1);
            border: 2px solid rgba(0, 168, 255, 0.3);
            border-radius: 15px;
            padding: 30px;
            margin: 50px auto;
            max-width: 500px;
        }
        
        h1 {
            color: #00a8ff;
        }
    </style>
</head>
<body>
    <div class="message">
        <h1>📝 اكتب كودك</h1>
        <p>اكتب كود HTML أو CSS أو JavaScript في المحرر ثم اضغط على زر "تشغيل الكود"</p>
        <p>🚀 النتيجة ستظهر هنا!</p>
    </div>
    
    <script>
        console.log('🔧 جاهز لعرض الكود...');
    <\/script>
</body>
</html>`;
        }
        
        // تحديث إطارات المعاينة
        updatePreviewFrame(htmlCode);
        
        // تحديث الإحصائيات
        updateCodeStats();
        
        // إخفاء مؤشر التحميل
        setTimeout(() => {
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            // عرض رسالة نجاح
            showNotification('تم تحديث المعاينة بنجاح!', 'success');
            console.log('تم تحديث المعاينة بنجاح');
        }, 500);
        
    } catch (error) {
        console.error('خطأ في تحديث المعاينة:', error);
        
        // عرض رسالة خطأ
        showNotification('حدث خطأ أثناء تحديث المعاينة', 'error');
        
        // إخفاء مؤشر التحميل
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
    }
}

// تغيير حجم الشاشة
function changeScreenSize(size) {
    console.log(`تغيير حجم الشاشة إلى: ${size}`);
    
    // تحديث أزرار الحجم
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.size === size) {
            btn.classList.add('active');
        }
    });
    
    // تحديث إطارات الشاشة
    document.querySelectorAll('.device-frame').forEach(frame => {
        frame.classList.remove('active');
    });
    
    if (size === 'desktop') {
        const desktopFrame = document.getElementById('desktopFrame');
        if (desktopFrame) desktopFrame.classList.add('active');
    } else if (size === 'tablet') {
        const tabletFrame = document.getElementById('tabletFrame');
        if (tabletFrame) tabletFrame.classList.add('active');
    } else if (size === 'mobile') {
        const mobileFrame = document.getElementById('mobileFrame');
        if (mobileFrame) mobileFrame.classList.add('active');
    }
    
    // إعادة حساب ارتفاع الإطارات
    setTimeout(() => {
        const activeFrame = document.querySelector('.device-frame.active');
        if (activeFrame) {
            const frame = activeFrame.querySelector('.preview-frame');
            if (frame && frame.contentDocument) {
                const bodyHeight = frame.contentDocument.body.scrollHeight;
                const htmlHeight = frame.contentDocument.documentElement.scrollHeight;
                frame.style.height = Math.max(bodyHeight, htmlHeight) + 'px';
            }
        }
    }, 200);
}

// ملء الشاشة
function toggleFullscreen() {
    const previewContainer = document.querySelector('.preview-frame-container');
    const fullscreenBtn = document.getElementById('toggleFullscreen');
    
    if (!previewContainer || !fullscreenBtn) return;
    
    if (!isFullscreen) {
        if (previewContainer.requestFullscreen) {
            previewContainer.requestFullscreen();
        } else if (previewContainer.webkitRequestFullscreen) {
            previewContainer.webkitRequestFullscreen();
        } else if (previewContainer.msRequestFullscreen) {
            previewContainer.msRequestFullscreen();
        }
        
        fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i> خروج من ملء الشاشة';
        fullscreenBtn.style.background = 'rgba(255, 71, 87, 0.1)';
        fullscreenBtn.style.color = '#ff4757';
        fullscreenBtn.style.borderColor = 'rgba(255, 71, 87, 0.3)';
        isFullscreen = true;
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        
        fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> ملء الشاشة';
        fullscreenBtn.style.background = 'rgba(253, 203, 110, 0.1)';
        fullscreenBtn.style.color = '#fdcb6e';
        fullscreenBtn.style.borderColor = 'rgba(253, 203, 110, 0.3)';
        isFullscreen = false;
    }
}

// مسح كل الكود
function clearAllCode() {
    if (confirm('هل أنت متأكد من مسح كل الكود؟ لا يمكن التراجع عن هذا الإجراء.')) {
        if (editorMode === 'single' && editors.single) {
            editors.single.setValue('');
        } else {
            if (editors.html) editors.html.setValue('');
            if (editors.css) editors.css.setValue('');
            if (editors.js) editors.js.setValue('');
        }
        
        updatePreview();
        showNotification('تم مسح كل الكود بنجاح', 'success');
    }
}

// تنسيق الكود الواحد
function formatSingleCode() {
    try {
        if (!editors.single) return;
        
        const code = editors.single.getValue();
        
        // تنسيق HTML بسيط
        let formatted = code
            .replace(/\s*>\s*/g, '>\n')
            .replace(/\s*<\s*/g, '\n<')
            .replace(/\n\n/g, '\n')
            .trim();
        
        editors.single.setValue(formatted);
        showNotification('تم تنسيق الكود بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في تنسيق الكود:', error);
        showNotification('حدث خطأ أثناء تنسيق الكود', 'error');
    }
}

// ضغط الكود الواحد
function minifySingleCode() {
    try {
        if (!editors.single) return;
        
        let code = editors.single.getValue();
        
        // إزالة المسافات الزائدة
        code = code.replace(/\s+/g, ' ');
        code = code.replace(/\s*([{}:;,])\s*/g, '$1');
        code = code.replace(/;\s*}/g, '}');
        
        editors.single.setValue(code.trim());
        showNotification('تم ضغط الكود بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في ضغط الكود:', error);
        showNotification('حدث خطأ أثناء ضغط الكود', 'error');
    }
}

// عرض نافذة حفظ الكود
function showSaveModal() {
    // تعبئة اسم ملف افتراضي
    const defaultName = `mogame-code-${Date.now()}`;
    const fileNameInput = document.getElementById('fileName');
    if (fileNameInput) {
        fileNameInput.value = defaultName;
    }
    
    const fileDescriptionInput = document.getElementById('fileDescription');
    if (fileDescriptionInput) {
        fileDescriptionInput.value = '';
    }
    
    // إظهار النافذة
    const saveModal = document.getElementById('saveModal');
    if (saveModal) {
        saveModal.classList.remove('hidden');
    }
}

// حفظ الكود إلى ملف
function saveCodeToFile() {
    const fileNameInput = document.getElementById('fileName');
    const fileDescriptionInput = document.getElementById('fileDescription');
    const includeCSSJSCheckbox = document.getElementById('includeCSSJS');
    const minifyCodeCheckbox = document.getElementById('minifyCode');
    
    if (!fileNameInput || !includeCSSJSCheckbox || !minifyCodeCheckbox) return;
    
    const fileName = fileNameInput.value.trim() || 'mogame-code';
    const description = fileDescriptionInput ? fileDescriptionInput.value.trim() : '';
    const includeCSSJS = includeCSSJSCheckbox.checked;
    const minify = minifyCodeCheckbox.checked;
    
    let code = '';
    let extension = '.html';
    
    try {
        if (editorMode === 'single' && editors.single) {
            code = editors.single.getValue();
            if (minify) {
                code = minifyCode(code);
            }
        } else {
            const html = editors.html ? editors.html.getValue() : '';
            const css = editors.css ? editors.css.getValue() : '';
            const js = editors.js ? editors.js.getValue() : '';
            
            if (includeCSSJS) {
                code = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${fileName}</title>
    ${description ? `<!-- ${description} -->` : ''}
    <style>
        ${minify ? minifyCode(css) : css}
    </style>
</head>
<body>
    ${html}
    <script>
        ${minify ? minifyCode(js) : js}
    <\/script>
</body>
</html>`;
            } else {
                // حفظ الملفات منفصلة (نصي فقط)
                code = `مشروع: ${fileName}
${description ? `الوصف: ${description}\n` : ''}
=== HTML ===
${html}

=== CSS ===
${css}

=== JavaScript ===
${js}

تم الإنشاء باستخدام Mogame Code
التاريخ: ${new Date().toLocaleDateString('ar-EG')}`;
                extension = '.txt';
            }
        }
        
        // إنشاء ملف للتحميل
        const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = `${fileName}${extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // إغلاق النافذة
        const saveModal = document.getElementById('saveModal');
        if (saveModal) {
            saveModal.classList.add('hidden');
        }
        
        // عرض رسالة نجاح
        showNotification(`تم حفظ الكود كـ ${fileName}${extension}`, 'success');
        
    } catch (error) {
        console.error('خطأ في حفظ الكود:', error);
        showNotification('حدث خطأ أثناء حفظ الكود', 'error');
    }
}

// دالة مساعدة لضغط الكود
function minifyCode(code) {
    return code
        .replace(/\/\*[\s\S]*?\*\//g, '') // إزالة التعليقات المتعددة الأسطر
        .replace(/\/\/.*$/gm, '') // إزالة التعليقات أحادية السطر
        .replace(/\s+/g, ' ') // تقليل المسافات المتعددة
        .replace(/\s*([{}:;,])\s*/g, '$1') // إزالة المسافات حول الرموز
        .replace(/;\s*}/g, '}') // إزالة الفاصلة المنقوطة قبل الأقواس
        .trim();
}

// عرض إشعار
function showNotification(message, type = 'success') {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    const bgColor = type === 'success' ? 'rgba(18, 154, 204, 0.9)' :
                    type === 'error' ? 'rgba(255, 71, 87, 0.9)' :
                    'rgba(9, 132, 227, 0.9)';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // إضافة الأنماط
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        right: 20px;
        max-width: 500px;
        margin: 0 auto;
        background: ${bgColor};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 600;
    `;
    
    // إضافة أنيميشن
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(-20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes slideOut {
            from {
                opacity: 1;
                transform: translateY(0);
            }
            to {
                opacity: 0;
                transform: translateY(-20px);
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            line-height: 1;
            padding: 0 5px;
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // إضافة حدث للإغلاق
    const closeBtn = notification.querySelector('.notification-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        });
    }
    
    // إزالة الإشعار بعد 5 ثوانٍ
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// تهيئة الصفحة عند التحميل
window.addEventListener('load', function() {
    // تأثير ظهور الصفحة
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // معالجة خروج ملء الشاشة
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    
    function handleFullscreenChange() {
        const fullscreenBtn = document.getElementById('toggleFullscreen');
        if (!fullscreenBtn) return;
        
        if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
            isFullscreen = false;
            fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> ملء الشاشة';
            fullscreenBtn.style.background = 'rgba(253, 203, 110, 0.1)';
            fullscreenBtn.style.color = '#fdcb6e';
            fullscreenBtn.style.borderColor = 'rgba(253, 203, 110, 0.3)';
        }
    }
});

// دعم اختصارات لوحة المفاتيح
document.addEventListener('keydown', function(e) {
    // Ctrl+S لحفظ الكود
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        showSaveModal();
    }
    
    // Ctrl+R لتشغيل الكود
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        updatePreview();
    }
    
    // Ctrl+E لتفريغ الكود
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        clearAllCode();
    }
});