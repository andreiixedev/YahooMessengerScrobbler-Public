function updateYahooStatus(artist, trackName, trackUrl) {
    var icon = (typeof isWindowsXP !== 'undefined' && isWindowsXP) ? "[Listen] " : "♪ ";
    var statusMessage = icon + artist + " - " + trackName;
    
    if (statusMessage.length > 255) {
        statusMessage = statusMessage.substring(0, 252) + "...";
    }
    
    // Set status with text and data
    try {
        y.SetPluginStatus(statusMessage, "lastfm:" + trackUrl);
        DebugLogger.log("Status updated: " + statusMessage, "success");
    } catch(e) {
        DebugLogger.log("Error updating status: " + e.message, "error");
    }
}

// Clear status, somehow it's works
function clearYahooStatus() {
    try {
        y.SetPluginStatus("", "");
        y.SetPluginStatus(" ", "");
        if (messenger && messenger.Me && messenger.Me.Status) {
            try {
                messenger.Me.Status.SetCustomStatus("", false, "", "");
            } catch(e) {}
        }
        try {
            y.SetPluginStatus("", "");
        } catch(e) {}
        
        DebugLogger.log("Yahoo! status cleared", "info");
    } catch(e) {
        DebugLogger.log("Error clearing status: " + e.message, "error");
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
        '<a href="#" class="track-link" onclick="openTrackUrl(); return false;">[Listen]</a>';
    DebugLogger.log("UI updated: " + artist + " - " + track, "success");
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
    statusDiv.innerHTML = '<span style="margin-right:5px;">[i]</span> ' + escapeHTML(message);
    DebugLogger.log("UI status: [" + type + "] " + message, type);
}

// Open track URL from LastFM, probably need to spotify
function openTrackUrl() {
    if (lastTrackUrl) {
        y.OpenURL(lastTrackUrl, false);
        DebugLogger.log("Opening track URL: " + lastTrackUrl, "info");
    } else if (lastTrack) {
        var searchUrl = "https://www.last.fm/search?q=" + encodeURIComponent(lastTrack);
        y.OpenURL(searchUrl, false);
        DebugLogger.log("Opening search URL: " + searchUrl, "info");
    } else {
        y.OpenURL("https://www.last.fm", false);
        DebugLogger.log("Opening Last.fm home", "info");
    }
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Status link?
function onPluginStatus(friend, text, data) {
    if (data && typeof data == "string" && data.indexOf("lastfm:") == 0) {
        var url = data.substring(7);
        if (url) {
            y.OpenURL(url, false);
            DebugLogger.log("Status clicked - opened URL: " + url, "info");
        }
    } else {
        DebugLogger.log("Status clicked but no valid data", "info");
    }
}