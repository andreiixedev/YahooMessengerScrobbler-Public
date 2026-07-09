var isWindowsXP = false; //Windows XP Fall back for emojis

function detectWindowsXP() {
    var ua = navigator.userAgent;
    if (ua.indexOf("Windows NT 5.1") !== -1 || ua.indexOf("Windows NT 5.2") !== -1) {
        isWindowsXP = true;
    }
    return isWindowsXP;
}

// Just now only this
function replaceIconsForXP() {
    if (!isWindowsXP) return;
    
    var buttons = document.getElementsByTagName('button');
    for (var i = 0; i < buttons.length; i++) {
        var txt = buttons[i].innerHTML;
        txt = txt.replace('▶', '[Play]');
        txt = txt.replace('■', '[Stop]');
        txt = txt.replace('?', '[Test]');
        txt = txt.replace('💾', '[Save]');
        txt = txt.replace('ℹ', '[Info]');
        txt = txt.replace('🗑', '[Clear]');
        txt = txt.replace('✖', '[Close]');
        txt = txt.replace('🐞', '[Debug]');
        txt = txt.replace('🎨', '[Theme]');
        buttons[i].innerHTML = txt;
    }
    
    var h3 = document.querySelector('h3');
    if (h3) h3.innerHTML = h3.innerHTML.replace('♪', '[Listen]');
    
    var aboutIcon = document.querySelector('.about-content p:last-child');
    if (aboutIcon && aboutIcon.innerHTML.indexOf('♪') !== -1) {
        aboutIcon.innerHTML = aboutIcon.innerHTML.replace('♪', '[Listen]');
    }
    
    var debugHeader = document.getElementById('debugHeader');
    if (debugHeader) debugHeader.innerHTML = debugHeader.innerHTML.replace('🐞', '[Debug]');
    
    var footerInfo = document.querySelector('.footer-info');
    if (footerInfo) footerInfo.innerHTML = footerInfo.innerHTML.replace('⏱', '[Time]');
    
    var themeHeader = document.querySelector('.theme-header');
    if (themeHeader) themeHeader.innerHTML = themeHeader.innerHTML.replace('🎨', '[Theme]');
    
    DebugLogger.log("Windows XP detected - icons replaced with text", "info");
}

// Theme
function applyTheme() {
    var theme = getThemeFromCookie();
    if (!theme) theme = getDefaultTheme();
    
    document.body.style.backgroundColor = theme.bodyBg;
    document.body.style.color = theme.textColor;
    
    var container = document.querySelector('.container');
    if (container) {
        container.style.backgroundColor = theme.containerBg;
        container.style.borderColor = theme.borderColor;
    }
    
    var buttons = document.getElementsByTagName('button');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].style.backgroundColor = theme.buttonBg;
        buttons[i].style.color = theme.buttonText;
        buttons[i].style.borderColor = theme.borderColor;
    }
    
    var inputs = document.getElementsByTagName('input');
    for (var i = 0; i < inputs.length; i++) {
        inputs[i].style.backgroundColor = theme.containerBg;
        inputs[i].style.color = theme.textColor;
        inputs[i].style.borderColor = theme.borderColor;
    }
    
    var links = document.getElementsByClassName('track-link');
    for (var i = 0; i < links.length; i++) {
        links[i].style.color = theme.linkColor;
    }
    
    var oldStyle = document.getElementById('dynamic-theme-style');
    if (oldStyle) oldStyle.parentNode.removeChild(oldStyle);
    
    var newStyle = document.createElement('style');
    newStyle.id = 'dynamic-theme-style';
    newStyle.type = 'text/css';
    newStyle.innerHTML = 
        '.now-playing { border-left-color: ' + theme.nowBorder + ' !important; }' +
        '.error { border-left-color: ' + theme.errorBorder + ' !important; }' +
        '.info { border-left-color: ' + theme.infoBorder + ' !important; }' +
        '.about-window, .debug-window, .theme-panel { border-color: ' + theme.borderColor + ' !important; }' +
        '.about-header, .debug-header, .theme-header { background-color: ' + theme.buttonBg + ' !important; color: ' + theme.buttonText + ' !important; }' +
        '.about-content, .debug-content, .theme-content { background-color: ' + theme.containerBg + ' !important; color: ' + theme.textColor + ' !important; }' +
        '.about-footer, .debug-footer, .theme-buttons { background-color: ' + theme.buttonBg + ' !important; border-top-color: ' + theme.borderColor + ' !important; }' +
        'a, .track-link { color: ' + theme.linkColor + ' !important; }' +
        'button:hover { background-color: ' + adjustBrightness(theme.buttonBg, -20) + ' !important; }';
    
    document.head.appendChild(newStyle);
    DebugLogger.log("Theme applied", "info");
}

function adjustBrightness(hex, percent) {
    if (!hex || hex.length !== 7) return '#4a4a4a';
    var r = parseInt(hex.substr(1,2), 16);
    var g = parseInt(hex.substr(3,2), 16);
    var b = parseInt(hex.substr(5,2), 16);
    r = Math.min(255, Math.max(0, r + percent));
    g = Math.min(255, Math.max(0, g + percent));
    b = Math.min(255, Math.max(0, b + percent));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Load Plugin
function onLoad() {
    y = window.external;
    DebugLogger.log("Plugin onLoad - initializing", "info");
    
    detectWindowsXP();
    
    y.SetEventHandler("HTTPRequestCompleted", onHttpRequestCompleted);
    y.SetEventHandler("HTTPRequestError", onHttpRequestError);
    y.SetEventHandler("PluginStatus", onPluginStatus);
    y.SetEventHandler("Unloaded", onUnloaded);
    
    messenger = y.Messenger;
    mainWindow = messenger.MainWindow;
    
    loadSavedData();
    
    y.LocalReady();
    y.ContentTabTitle = "Last.fm Status";
    
    clearYahooStatus();
    clearStatusDisplay();
    
    replaceIconsForXP();
    
    applyTheme();
    
    DebugLogger.log("Plugin initialized successfully", "success");
}

function startTracking() {
    if (!saveData()) {
        DebugLogger.log("startTracking aborted because saveData failed", "error");
        return;
    }
    
    if (updateInterval) clearInterval(updateInterval);
    
    trackingActive = true;
    showStatus("Checking Last.fm...", "info");
    DebugLogger.log("Tracking started", "success");
    checkNowPlaying();
    updateInterval = setInterval(checkNowPlaying, 15000);
}

function stopTracking() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
    trackingActive = false;
    clearYahooStatus();
    clearStatusDisplay();
    showStatus("Tracking stopped", "info");
    DebugLogger.log("Tracking stopped", "info");
}

function onUnloaded() {
    if (updateInterval) clearInterval(updateInterval);
    clearYahooStatus();
    DebugLogger.log("Plugin unloaded", "info");
}

window.onload = function() {
    onLoad();
    var aboutWindow = document.getElementById('aboutWindow');
    makeDraggable(aboutWindow);
};