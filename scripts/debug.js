// Debug Logger System
var DebugLogger = (function() {
    var logs = [];      // array of {timestamp, message, type}
    var maxLogs = 500;
    
    function addLog(message, type) {
        var timestamp = new Date().toLocaleTimeString();
        logs.push({
            timestamp: timestamp,
            message: String(message),
            type: type || "info"
        });
        
        // Keep only last maxLogs entries
        while (logs.length > maxLogs) logs.shift();
        
        // If debug window is visible
        refreshDebugWindow();
    }
    
    function refreshDebugWindow() {
        var container = document.getElementById('logContainer');
        if (!container) return;
        
        var debugWin = document.getElementById('debugWindow');
        if (!debugWin || debugWin.className.indexOf('visible') === -1) return;
        
        var html = '';
        for (var i = 0; i < logs.length; i++) {
            var entry = logs[i];
            var typeClass = (entry.type === 'error') ? 'error' : (entry.type === 'success' ? 'success' : 'info');
            html += '<div class="log-entry ' + typeClass + '">';
            html += '<span class="log-timestamp">[' + entry.timestamp + ']</span> ';
            html += escapeHtml(entry.message);
            html += '</div>';
        }
        container.innerHTML = html;
        container.parentNode.scrollTop = container.parentNode.scrollHeight;
    }
    
    function escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    
    function clearLogs() {
        logs = [];
        refreshDebugWindow();
        addLog("Logs cleared", "info");
    }
    
    function showWindow() {
        var debugWin = document.getElementById('debugWindow');
        var overlay = document.getElementById('overlay');
        if (!debugWin) return;
        
        // Brooooooooooo CENTERRRRRRRRRRRRRRRRRRRRR
        debugWin.style.top = '50%';
        debugWin.style.left = '50%';
        debugWin.style.marginTop = '-200px';
        debugWin.style.marginLeft = '-300px';
        
        debugWin.className = 'debug-window visible';
        if (overlay) overlay.className = 'overlay visible';
        
        refreshDebugWindow();
    }
    
    function hideWindow() {
        var debugWin = document.getElementById('debugWindow');
        if (debugWin) debugWin.className = 'debug-window';
        var overlay = document.getElementById('overlay');
        if (overlay && overlay.className.indexOf('visible') !== -1) {
            var aboutWin = document.getElementById('aboutWindow');
            if (!aboutWin || aboutWin.className.indexOf('visible') === -1) {
                overlay.className = 'overlay';
            }
        }
    }
    
    return {
        log: addLog,
        clear: clearLogs,
        show: showWindow,
        hide: hideWindow,
        refresh: refreshDebugWindow
    };
})();

function debugClearLogs() {
    DebugLogger.clear();
}

function debugHideWindow() {
    DebugLogger.hide();
}

function showDebugWindow() {
    DebugLogger.show();
}

function makeDebugDraggable() {
    var debugWin = document.getElementById('debugWindow');
    if (!debugWin) return;
    var header = document.getElementById('debugHeader');
    if (!header) return;
    
    var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    
    header.onmousedown = function(e) {
        e = e || window.event;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDrag;
        document.onmousemove = elementDrag;
    };
    
    function elementDrag(e) {
        e = e || window.event;
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        debugWin.style.marginTop = '0';
        debugWin.style.marginLeft = '0';
        debugWin.style.top = (debugWin.offsetTop - pos2) + "px";
        debugWin.style.left = (debugWin.offsetLeft - pos1) + "px";
    }
    
    function closeDrag() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// Initialize
if (window.addEventListener) {
    window.addEventListener('load', makeDebugDraggable, false);
} else if (window.attachEvent) {
    window.attachEvent('onload', makeDebugDraggable);
}