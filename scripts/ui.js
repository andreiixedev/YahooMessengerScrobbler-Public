function updateYahooStatus(artist, trackName, trackUrl) {
    var statusMessage = "♪ " + artist + " - " + trackName;
    
    // Limit message length
    if (statusMessage.length > 255) {
        statusMessage = statusMessage.substring(0, 252) + "...";
    }
    
    // Set status with text and data, probably work ??
    try {
        y.SetPluginStatus(statusMessage, "lastfm:" + trackUrl);
    } catch(e) {
        // Ignore
    }
}

// Clear status
function clearYahooStatus() {
    try {
        // Method 1: SetPluginStatus with empty string
        y.SetPluginStatus("", "");
        
        // Method 2: SetPluginStatus with space (sometimes works better, idk ¯\_(ツ)_/¯)
        y.SetPluginStatus(" ", "");
        
        // Method 3: SetCustomStatus with empty string 
        if (messenger && messenger.Me && messenger.Me.Status) {
            try {
                messenger.Me.Status.SetCustomStatus("", false, "", "");
            } catch(e) {}
        }
        
        // Method 4: Try to completely reset status with empty string
        try {
            y.SetPluginStatus("", "");
        } catch(e) {}
        
    } catch(e) {
        // Ignore all errors
    }
    
    lastTrack = "";
}

// Display track in UI
function showNowPlaying(artist, track, url) {
    var statusDiv = document.getElementById('currentStatus');
    statusDiv.className = "status-box now-playing";
    statusDiv.innerHTML = 
        '<b style="color:#8fdc8f;">' + escapeHTML(artist) + '</b><br/>' +
        '<i style="color:#b0c6ff;">' + escapeHTML(track) + '</i><br/>' +
        '<a href="#" class="track-link" onclick="openTrackUrl(); return false;"><span class="glyphicon glyphicon-headphones"></span> Listen on Last.fm</a>';
}

// Clear UI status
function clearStatusDisplay() {
    var statusDiv = document.getElementById('currentStatus');
    statusDiv.className = "status-box";
    statusDiv.innerHTML = "";
}

// Display temporary messages in UI
function showStatus(message, type) {
    var statusDiv = document.getElementById('currentStatus');
    statusDiv.className = "status-box " + type;
    statusDiv.innerHTML = '<span class="glyphicon glyphicon-info-sign"></span> ' + escapeHTML(message);
}

// Open track URL
function openTrackUrl() {
    if (lastTrackUrl) {
        y.OpenURL(lastTrackUrl, false);
    } else if (lastTrack) {
        var searchUrl = "https://www.last.fm/search?q=" + encodeURIComponent(lastTrack);
        y.OpenURL(searchUrl, false);
    } else {
        y.OpenURL("https://www.last.fm", false);
    }
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Handler for status click in buddy list
function onPluginStatus(friend, text, data) {
    // data contains "lastfm:URL" (set in updateYahooStatus)
    if (data && typeof data == "string" && data.indexOf("lastfm:") == 0) {
        var url = data.substring(7); // remove "lastfm:"
        if (url) {
            y.OpenURL(url, false);
        }
    }
}