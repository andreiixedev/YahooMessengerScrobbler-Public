function checkNowPlaying() {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    
    if (!username || !apikey) {
        if (trackingActive) {
            showStatus("Please enter username and API key", "error");
        }
        return;
    }
    
    var url = "http://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=" + 
              encodeURIComponent(username) + 
              "&api_key=" + apikey + 
              "&format=json&limit=1";
    
    y.SendHTTPRequest("lastfm_request", url);
}

// Handler for HTTP request complete
function onHttpRequestCompleted(id, textstring) {
    if (id == "lastfm_request") {
        try {
            // Use eval instead of JSON.parse for compatibility
            var data = eval('(' + textstring + ')');
            parseLastFMResponse(data);
        } catch(e) {
            if (trackingActive) {
                showStatus("Error parsing response: " + e.message, "error");
            }
        }
    }
}

// Handler for HTTP error
function onHttpRequestError(id, errortype) {
    if (id == "lastfm_request" && trackingActive) {
        showStatus("Error connecting to Last.fm: " + errortype, "error");
        // On connection error, don't clear status - keep last known
    }
}

// Parse Last.fm response
function parseLastFMResponse(data) {
    if (!trackingActive) return; // if tracking is stopped, do nothing
    
    if (data.error) {
        showStatus("Last.fm error: " + data.message, "error");
        clearYahooStatus(); // clear status on error
        clearStatusDisplay();
        return;
    }
    
    // Check if recenttracks exists
    if (data.recenttracks && data.recenttracks.track && data.recenttracks.track.length > 0) {
        var track = data.recenttracks.track[0];
        
        // Check if now playing (different possible formats)
        var isNowPlaying = false;
        if (track["@attr"]) {
            isNowPlaying = (track["@attr"].nowplaying == "true" || track["@attr"].nowplaying == true);
        }
        
        if (isNowPlaying) {
            // Extract artist (can be object or string)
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
                updateYahooStatus(artist, trackName, url);
            }
            
            showNowPlaying(artist, trackName, url);
        } else {
            // No track currently playing
            clearYahooStatus();
            clearStatusDisplay();
            lastTrack = "";
            showStatus("No track currently playing", "info");
        }
    } else {
        // No tracks at all
        clearYahooStatus();
        clearStatusDisplay();
        lastTrack = "";
        showStatus("No tracks found", "info");
    }
}

// Test connection
function testConnection() {
    var username = document.getElementById('username').value;
    var apikey = document.getElementById('apikey').value;
    
    if (!username || !apikey) {
        showStatus("Please enter username and API key", "error");
        return;
    }
    
    showStatus("Testing connection...", "info");
    checkNowPlaying();
}