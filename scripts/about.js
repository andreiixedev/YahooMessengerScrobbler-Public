function showAbout() {
    // Reset position to center before showing
    var aboutWindow = document.getElementById('aboutWindow');
    aboutWindow.style.top = '50%';
    aboutWindow.style.left = '50%';
    aboutWindow.style.marginTop = '-220px';
    aboutWindow.style.marginLeft = '-200px';
    
    // Handle logo loading for IE8 hmmm
    var logo = document.getElementById('aboutLogo');
    if (logo) {
        logo.onerror = function() {
            // If logo fails to load, hide it. Simple :]]]
            this.style.display = 'none';
        };
    }
    
    aboutWindow.className = 'about-window visible';
    document.getElementById('overlay').className = 'overlay visible';
}

function hideAbout() {
    document.getElementById('aboutWindow').className = 'about-window';
    document.getElementById('overlay').className = 'overlay';
}

// Drag for About window
function makeDraggable(element) {
    var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    var header = document.getElementById('aboutHeader');
    
    if (header) {
        header.onmousedown = dragMouseDown;
    }
    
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
        
        // After user moves window, remove negative margins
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