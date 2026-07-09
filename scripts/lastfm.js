function checkNowPlaying() {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    
    if (!username || !apikey) {
        if (trackingActive) {
            showStatus("Please enter username and API key", "error");
            DebugLogger.log("Cannot check: missing username or API key", "error");
        }
        return;
    }
    
    var url = "http://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=" + 
              encodeURIComponent(username) + 
              "&api_key=" + apikey + 
              "&format=json&limit=1";
    
    DebugLogger.log("Sending HTTP request to Last.fm for user: " + username, "info");
    y.SendHTTPRequest("lastfm_request", url);
}

// Handler for HTTP request complete
function onHttpRequestCompleted(id, textstring) {
    if (id == "lastfm_request") {
        DebugLogger.log("HTTP request completed, response length: " + (textstring ? textstring.length : 0), "info");
        try {
            var data = eval('(' + textstring + ')');
            parseLastFMResponse(data);
        } catch(e) {
            DebugLogger.log("Error parsing JSON response: " + e.message, "error");
            if (trackingActive) {
                showStatus("Error parsing response: " + e.message, "error");
            }
        }
    }
}

// Handler for HTTP error
function onHttpRequestError(id, errortype) {
    if (id == "lastfm_request" && trackingActive) {
        DebugLogger.log("HTTP error from Last.fm: " + errortype, "error");
        showStatus("Error connecting to Last.fm: " + errortype, "error");
        // On connection error, don't clear status - shit
    }
}

// Parse Last.fm response
function parseLastFMResponse(data) {
    if (!trackingActive) {
        DebugLogger.log("parseLastFMResponse called but tracking is inactive", "info");
        return;
    }
    
    if (data.error) {
        DebugLogger.log("Last.fm API error: " + data.message, "error");
        showStatus("Last.fm error: " + data.message, "error");
        clearYahooStatus(); // clear status on error
        clearStatusDisplay();
        return;
    }
    
    // Check if recenttracks exists
    if (data.recenttracks && data.recenttracks.track && data.recenttracks.track.length > 0) {
        var track = data.recenttracks.track[0];
        
        // Check if now playing
        var isNowPlaying = false;
        if (track["@attr"]) {
            isNowPlaying = (track["@attr"].nowplaying == "true" || track["@attr"].nowplaying == true);
        }
        
        if (isNowPlaying) {
            // Extract artist
            var artist = "";
            if (typeof track.artist == "object") {
                artist = track.artist["#text"] || "";
            } else {
                artist = track.artist || "";
            }
            
            var trackName = track.name || "";
            var url = track.url || "";
            
            var currentTrack = artist + " - " + trackName;
            
            // If it's the same track, don't update
            if (currentTrack != lastTrack) {
                lastTrackArtist = artist;
                lastTrackName = trackName;
                lastTrackUrl = url;
                lastTrack = currentTrack;
                DebugLogger.log("New track detected: " + currentTrack, "success");
                updateYahooStatus(artist, trackName, url);
            } else {
                DebugLogger.log("Same track, no update needed", "info");
            }
            
            showNowPlaying(artist, trackName, url);
        } else {
            // No track currently playing
            DebugLogger.log("No track currently playing", "info");
            clearYahooStatus();
            clearStatusDisplay();
            lastTrack = "";
            showStatus("No track currently playing", "info");
        }
    } else {
        // No tracks at all
        DebugLogger.log("No recent tracks found in response", "info");
        clearYahooStatus();
        clearStatusDisplay();
        lastTrack = "";
        showStatus("No tracks found", "info");
    }
}

// Test
function testConnection() {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    
    if (!username || !apikey) {
        showStatus("Please enter username and API key", "error");
        DebugLogger.log("Test failed: missing credentials", "error");
        return;
    }
    
    showStatus("Testing connection...", "info");
    DebugLogger.log("Testing connection to Last.fm", "info");
    checkNowPlaying();
}