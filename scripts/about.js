function showAbout() {
    var aboutWindow = document.getElementById('aboutWindow');
    aboutWindow.style.top = '50%';
    aboutWindow.style.left = '50%';
    aboutWindow.style.marginTop = '-220px';
    aboutWindow.style.marginLeft = '-200px';
    
    var logo = document.getElementById('aboutLogo');
    if (logo) {
        logo.onerror = function() { this.style.display = 'none'; };
    }
    
    aboutWindow.className = 'about-window visible';
    document.getElementById('overlay').className = 'overlay visible';
    
    setupTripleClickOnLogo();
    setupThemeButton();
}

function hideAbout() {
    document.getElementById('aboutWindow').className = 'about-window';
    document.getElementById('overlay').className = 'overlay';
    var themePanel = document.getElementById('themePanel');
    if (themePanel) themePanel.className = 'theme-panel';
}

function makeDraggable(element) {
    var pos1=0,pos2=0,pos3=0,pos4=0;
    var header = document.getElementById('aboutHeader');
    if (!header) return;
    header.onmousedown = dragMouseDown;
    function dragMouseDown(e) {
        e = e || window.event;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }
    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        element.style.marginTop = '0';
        element.style.marginLeft = '0';
        element.style.top = (element.offsetTop - pos2) + "px";
        element.style.left = (element.offsetLeft - pos1) + "px";
    }
    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

var clickCount = 0, clickTimer = null;
function setupTripleClickOnLogo() {
    var logo = document.getElementById('aboutLogo');
    if (!logo) return;
    logo.onclick = function(e) {
        clickCount++;
        if (clickTimer) clearTimeout(clickTimer);
        clickTimer = setTimeout(function(){ clickCount=0; }, 500);
        if (clickCount === 3) {
            clickCount = 0;
            showDebugButton();
        }
    };
}

function showDebugButton() {
    var footer = document.querySelector('.about-footer');
    if (!footer) return;
    if (document.getElementById('debugToggleBtn')) return;
    var debugBtn = document.createElement('button');
    debugBtn.id = 'debugToggleBtn';
    debugBtn.className = 'debug-btn';
    debugBtn.innerHTML = (typeof isWindowsXP !== 'undefined' && isWindowsXP) ? "[Debug]" : "🐞 Debug";
    debugBtn.onclick = function() { if (window.showDebugWindow) showDebugWindow(); };
    footer.insertBefore(debugBtn, footer.firstChild);
    if (typeof DebugLogger !== 'undefined') DebugLogger.log("Debug mode activated", "info");
}

function setupThemeButton() {
    var footer = document.querySelector('.about-footer');
    if (!footer) return;
    if (document.getElementById('themeBtn')) return;
    var themeBtn = document.createElement('button');
    themeBtn.id = 'themeBtn';
    themeBtn.className = 'theme-btn';
    themeBtn.innerHTML = (typeof isWindowsXP !== 'undefined' && isWindowsXP) ? "[Theme]" : "🎨 Theme";
    themeBtn.onclick = function() { toggleThemePanel(); };
    var debugBtn = document.getElementById('debugToggleBtn');
    if (debugBtn) footer.insertBefore(themeBtn, debugBtn);
    else footer.insertBefore(themeBtn, footer.firstChild);
    
    // Inițializare evenimente pentru slider-e
    initThemeSliders();
    document.getElementById('applyThemeBtn').onclick = function() {
        saveThemeFromSliders();
        applyTheme();
        DebugLogger.log("Theme applied and saved", "success");
    };
    document.getElementById('resetThemeBtn').onclick = function() {
        resetThemeToDefault();
        loadThemeToSliders();
        applyTheme();
        DebugLogger.log("Theme reset to default", "info");
    };
    document.getElementById('closeThemeBtn').onclick = function() {
        document.getElementById('themePanel').className = 'theme-panel';
    };
}

function toggleThemePanel() {
    var panel = document.getElementById('themePanel');
    if (panel.className.indexOf('visible') !== -1) panel.className = 'theme-panel';
    else {
        panel.className = 'theme-panel visible';
        loadThemeToSliders();
    }
}

function rgbToHex(r,g,b) {
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function getColorFromSliders(target) {
    var r = parseInt(document.querySelector('.rgb-slider[data-target="'+target+'"][data-comp="r"]').value,10);
    var g = parseInt(document.querySelector('.rgb-slider[data-target="'+target+'"][data-comp="g"]').value,10);
    var b = parseInt(document.querySelector('.rgb-slider[data-target="'+target+'"][data-comp="b"]').value,10);
    return {r:r, g:g, b:b};
}

function setColorSliders(target, rgb) {
    var sliders = document.querySelectorAll('.rgb-slider[data-target="'+target+'"]');
    for (var i=0; i<sliders.length; i++) {
        var comp = sliders[i].getAttribute('data-comp');
        if (comp === 'r') sliders[i].value = rgb.r;
        else if (comp === 'g') sliders[i].value = rgb.g;
        else if (comp === 'b') sliders[i].value = rgb.b;
    }
    updatePreview(target, rgb);
}

function updatePreview(target, rgb) {
    var preview = document.getElementById('preview_'+target);
    if (preview) preview.style.backgroundColor = rgbToHex(rgb.r, rgb.g, rgb.b);
}

function loadThemeToSliders() {
    var theme = getThemeFromCookie();
    if (!theme) theme = getDefaultTheme();
    var keys = ['bodyBg','containerBg','textColor','buttonBg','buttonText','borderColor','linkColor','nowBorder','errorBorder','infoBorder'];
    for (var i=0; i<keys.length; i++) {
        var hex = theme[keys[i]];
        var rgb = hexToRgb(hex);
        if (rgb) {
            setColorSliders(keys[i], rgb);
        }
    }
}

function saveThemeFromSliders() {
    var theme = {};
    var keys = ['bodyBg','containerBg','textColor','buttonBg','buttonText','borderColor','linkColor','nowBorder','errorBorder','infoBorder'];
    for (var i=0; i<keys.length; i++) {
        var rgb = getColorFromSliders(keys[i]);
        theme[keys[i]] = rgbToHex(rgb.r, rgb.g, rgb.b);
    }
    cookieWriteJSON('theme_settings', theme);
}

function hexToRgb(hex) {
    if (!hex || hex.length !== 7) return null;
    var r = parseInt(hex.slice(1,3),16);
    var g = parseInt(hex.slice(3,5),16);
    var b = parseInt(hex.slice(5,7),16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
    return {r:r, g:g, b:b};
}

function getThemeFromCookie() {
    return cookieReadJSON('theme_settings');
}

function getDefaultTheme() {
    return {
        bodyBg: '#1e1e1e',
        containerBg: '#2d2d2d',
        textColor: '#e0e0e0',
        buttonBg: '#3a3a3a',
        buttonText: '#ffffff',
        borderColor: '#3d3d3d',
        linkColor: '#8cb0ff',
        nowBorder: '#2e6b2e',
        errorBorder: '#b22222',
        infoBorder: '#2b4f8c'
    };
}

function resetThemeToDefault() {
    var def = getDefaultTheme();
    cookieWriteJSON('theme_settings', def);
}

// Load
function initThemeSliders() {
    var sliders = document.querySelectorAll('.rgb-slider');
    for (var i=0; i<sliders.length; i++) {
        sliders[i].oninput = function() {
            var target = this.getAttribute('data-target');
            var rgb = getColorFromSliders(target);
            updatePreview(target, rgb);
        };
    }
}