// Write cookie (expires in 1 year)
function cookieWrite(key, value) {
    try {
        var expires = new Date();
        expires.setTime(expires.getTime() + 365 * 24 * 60 * 60 * 1000);
        document.cookie = key + "=" + value + "; expires=" + expires.toUTCString() + "; path=/";
        DebugLogger.log("Cookie saved: " + key + "=" + value.substring(0, 20) + (value.length > 20 ? "..." : ""), "info");
        return true;
    } catch(e) {
        DebugLogger.log("Cookie write error for " + key + ": " + e.message, "error");
        return false;
    }
}

// Read cookie
function cookieRead(key) {
    try {
        var nameEQ = key + "=";
        var ca = document.cookie.split(';');
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) {
                var value = c.substring(nameEQ.length, c.length);
                DebugLogger.log("Cookie read: " + key + "=" + (value ? value.substring(0, 20) + (value.length > 20 ? "..." : "") : "(empty)"), "info");
                return value;
            }
        }
        DebugLogger.log("Cookie not found: " + key, "info");
        return null;
    } catch(e) {
        DebugLogger.log("Cookie read error for " + key + ": " + e.message, "error");
        return null;
    }
}

// Read JSON from cookie
function cookieReadJSON(key) {
    var str = cookieRead(key);
    if (str && str !== "null" && str !== "") {
        try {
            return eval('(' + str + ')');
        } catch(e) {
            DebugLogger.log("Failed to parse JSON for " + key, "error");
            return null;
        }
    }
    return null;
}

// write JSON on the cookie
function cookieWriteJSON(key, obj) {
    try {
        var jsonStr = JSON.stringify(obj);
        return cookieWrite(key, jsonStr);
    } catch(e) {
        DebugLogger.log("Failed to stringify JSON for " + key, "error");
        return false;
    }
}

// Load Settings, HMMMMMMMMMMMMMM
function loadSavedData() {
    try {
        var savedUser = cookieRead("lastfm_username");
        var savedApiKey = cookieRead("lastfm_apikey");
        var autoStart = cookieRead("lastfm_autostart");
        
        DebugLogger.log("Loaded saved data - user: " + (savedUser ? savedUser : "(none)") + ", autoStart: " + autoStart, "info");
        
        var usernameField = document.getElementById('username');
        var apikeyField = document.getElementById('apikey');
        var autostartCheck = document.getElementById('autostart');
        
        if (savedUser && savedUser !== "null" && savedUser !== "" && usernameField) {
            usernameField.value = savedUser;
        }
        if (savedApiKey && savedApiKey !== "null" && savedApiKey !== "" && apikeyField) {
            apikeyField.value = savedApiKey;
        }
        if (autoStart === "true" && autostartCheck) {
            autostartCheck.checked = true;
            if (savedUser && savedApiKey && savedUser !== "" && savedApiKey !== "") {
                setTimeout(function() { startTracking(true); }, 1000);
            }
        }
    } catch(e) {
        DebugLogger.log("Error in loadSavedData: " + e.message, "error");
    }
}

// Just save
function saveData(silent) {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    var autostart = document.getElementById('autostart').checked;
    
    if (!username || !apikey) {
        showStatus("Please enter username and API key", "error");
        DebugLogger.log("Save failed: missing username or API key", "error");
        return false;
    }
    
    var ok = true;
    ok = cookieWrite("lastfm_username", username) && ok;
    ok = cookieWrite("lastfm_apikey", apikey) && ok;
    ok = cookieWrite("lastfm_autostart", autostart ? "true" : "false") && ok;
    
    if (ok) {
        DebugLogger.log("Settings saved successfully (cookies)", "success");
    } else {
        DebugLogger.log("Error saving settings (cookie write failed)", "error");
    }
    
    if (!silent) {
        if (ok) {
            showStatus("Settings saved!", "info");
        } else {
            showStatus("Error saving settings", "error");
        }
    }
    return ok;
}

// Theme?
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