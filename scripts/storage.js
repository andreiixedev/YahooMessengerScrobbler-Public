function getStorageAdapter() {
    if (!y) return null;
    
    // Try Yahoo Messenger native methods in order of probability ಠ_ಠ, seems it's work lol
    if (typeof y.StorageRead === 'function' && typeof y.StorageWrite === 'function') {
        return {
            read: function(key) { try { return y.StorageRead(key); } catch(e) { return null; } },
            write: function(key, value) { try { y.StorageWrite(key, value); return true; } catch(e) { return false; } }
        };
    }
    if (typeof y.GetValue === 'function' && typeof y.SetValue === 'function') {
        return {
            read: function(key) { try { return y.GetValue(key); } catch(e) { return null; } },
            write: function(key, value) { try { y.SetValue(key, value); return true; } catch(e) { return false; } }
        };
    }
    if (typeof y.GetPluginConfig === 'function' && typeof y.SetPluginConfig === 'function') {
        return {
            read: function(key) { try { return y.GetPluginConfig(key); } catch(e) { return null; } },
            write: function(key, value) { try { y.SetPluginConfig(key, value); return true; } catch(e) { return false; } }
        };
    }
    if (typeof y.LoadSetting === 'function' && typeof y.SaveSetting === 'function') {
        return {
            read: function(key) { try { return y.LoadSetting(key); } catch(e) { return null; } },
            write: function(key, value) { try { y.SaveSetting(key, value); return true; } catch(e) { return false; } }
        };
    }
    if (y.Plugin && y.Plugin.Storage && typeof y.Plugin.Storage.Read === 'function' && typeof y.Plugin.Storage.Write === 'function') {
        return {
            read: function(key) { try { return y.Plugin.Storage.Read(key); } catch(e) { return null; } },
            write: function(key, value) { try { y.Plugin.Storage.Write(key, value); return true; } catch(e) { return false; } }
        };
    }
    
    // Fallback: use cookies. why not
    return {
        read: function(key) {
            try {
                var nameEQ = key + "=";
                var ca = document.cookie.split(';');
                for (var i = 0; i < ca.length; i++) {
                    var c = ca[i];
                    while (c.charAt(0) == ' ') c = c.substring(1, c.length);
                    if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
                }
            } catch(e) {}
            return null;
        },
        write: function(key, value) {
            try {
                var expires = new Date();
                expires.setTime(expires.getTime() + 365 * 24 * 60 * 60 * 1000); // 1 year
                document.cookie = key + "=" + value + "; expires=" + expires.toUTCString() + "; path=/";
                return true;
            } catch(e) {
                return false;
            }
        }
    };
}

// Load saved data
function loadSavedData() {
    try {
        var adapter = getStorageAdapter();
        if (!adapter) return;
        
        var savedUser = adapter.read("lastfm_username");
        var savedApiKey = adapter.read("lastfm_apikey");
        var autoStart = adapter.read("lastfm_autostart");
        
        var usernameField = document.getElementById('username');
        var apikeyField = document.getElementById('apikey');
        var autostartCheck = document.getElementById('autostart');
        
        if (savedUser && savedUser != "null" && savedUser != "" && usernameField) {
            usernameField.value = savedUser;
        }
        if (savedApiKey && savedApiKey != "null" && savedApiKey != "" && apikeyField) {
            apikeyField.value = savedApiKey;
        }
        if (autoStart == "true" && autostartCheck) {
            autostartCheck.checked = true;
            if (savedUser && savedApiKey && savedUser != "" && savedApiKey != "") {
                setTimeout(function() { startTracking(true); }, 1000);
            }
        }
    } catch(e) {
        // Ignore read errors – fallback deja asigurat
    }
}

// shhhhhh
function saveData(silent) {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    var autostart = document.getElementById('autostart').checked;
    
    if (!username || !apikey) {
        showStatus("Please enter username and API key", "error");
        return false;
    }
    
    var adapter = getStorageAdapter();
    if (!adapter) {
        showStatus("No storage method available", "error");
        return false;
    }
    
    var ok = true;
    ok = adapter.write("lastfm_username", username) && ok;
    ok = adapter.write("lastfm_apikey", apikey) && ok;
    ok = adapter.write("lastfm_autostart", autostart ? "true" : "false") && ok;
    
    if (!silent) {
        if (ok) {
            showStatus("Settings saved!", "info");
        } else {
            showStatus("Error saving settings", "error");
        }
    }
    return ok;
}