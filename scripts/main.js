function onLoad() {
    y = window.external;
    
    // Set event handlers for HTTP requests
    y.SetEventHandler("HTTPRequestCompleted", onHttpRequestCompleted);
    y.SetEventHandler("HTTPRequestError", onHttpRequestError);
    
    // Handler for status click in buddy list
    y.SetEventHandler("PluginStatus", onPluginStatus);
    
    // Handler for unload
    y.SetEventHandler("Unloaded", onUnloaded);
    
    messenger = y.Messenger;
    mainWindow = messenger.MainWindow;
    
    // Load saved data
    loadSavedData();
    
    // Notify Messenger that plugin is ready
    y.LocalReady();
    y.ContentTabTitle = "Last.fm Status";
    
    // Initially clear status
    clearYahooStatus();
    clearStatusDisplay();
}

// Start tracking
function startTracking() {
    if (!saveData()) return;
    
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    trackingActive = true;
    showStatus("Checking Last.fm...", "info");
    checkNowPlaying();
    updateInterval = setInterval(checkNowPlaying, 15000); // 15 seconds
}

// Stop tracking
function stopTracking() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
    trackingActive = false;
    clearYahooStatus(); // clear status from Messenger
    clearStatusDisplay(); // clear status from UI
    showStatus("Tracking stopped", "info");
}

// Handler for unload
function onUnloaded() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    clearYahooStatus();
}

// Initialization
window.onload = function() {
    onLoad();
    var aboutWindow = document.getElementById('aboutWindow');
    makeDraggable(aboutWindow);
};