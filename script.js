let entryCount = 1;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set default date to today for the first entry
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    document.getElementById('date-1').value = formattedDate;
    
    // Add event listeners
    document.getElementById('add-entry').addEventListener('click', addNewEntry);
    document.getElementById('calculate').addEventListener('click', calculateTotalHours);
    document.getElementById('print-btn').addEventListener('click', printTimesheet);
    
    // Add event listeners for signature uploads
    document.getElementById('signature-upload').addEventListener('change', handleSignatureUpload);
    document.getElementById('supervisor-signature-upload').addEventListener('change', handleSupervisorSignatureUpload);
    
    // Add event listener for name input to sync with signature
    document.getElementById('name').addEventListener('input', syncNameToSignature);
    document.getElementById('program').addEventListener('input', syncProgramToSignature);
    document.getElementById('supervisor-name').addEventListener('input', syncSupervisorNameToSignature);
    
    // Add event delegation for remove buttons
    document.getElementById('entries-container').addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-btn')) {
            const id = e.target.getAttribute('data-id');
            removeEntry(id);
        }
    });
});

// Handle signature upload
function handleSignatureUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('signature-preview');
            preview.src = e.target.result;
            preview.style.display = 'block';
            
            // Store the image data for printing
            localStorage.setItem('signatureImage', e.target.result);
        };
        reader.readAsDataURL(file);
    }
}

// Handle supervisor signature upload
function handleSupervisorSignatureUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('supervisor-signature-preview');
            preview.src = e.target.result;
            preview.style.display = 'block';
            
            // Store the image data for printing
            localStorage.setItem('supervisorSignatureImage', e.target.result);
        };
        reader.readAsDataURL(file);
    }
}

// Sync name to signature area
function syncNameToSignature() {
    const name = document.getElementById('name').value;
    document.getElementById('print-name').textContent = name;
}

// Sync program to signature area
function syncProgramToSignature() {
    const program = document.getElementById('program').value;
    document.getElementById('print-program').textContent = `Program: ${program}`;
}

// Sync supervisor name to signature area
function syncSupervisorNameToSignature() {
    const name = document.getElementById('supervisor-name').value;
    document.getElementById('print-supervisor-name').textContent = name;
}

// Add new entry
function addNewEntry() {
    entryCount++;
    const newEntry = document.createElement('div');
    newEntry.className = 'entry';
    newEntry.id = `entry-${entryCount}`;
    
    newEntry.innerHTML = `
        <div class="input-group">
            <label for="date-${entryCount}">Date</label>
            <input type="date" id="date-${entryCount}" class="date-input" required>
        </div>
        
        <div class="input-group">
            <label for="time-in-${entryCount}">Time In</label>
            <input type="time" id="time-in-${entryCount}" class="time-in-input" required>
        </div>
        
        <div class="input-group">
            <label for="time-out-${entryCount}">Time Out</label>
            <input type="time" id="time-out-${entryCount}" class="time-out-input" required>
        </div>
        
        <button class="remove-btn" data-id="${entryCount}">Remove</button>
    `;
    
    document.getElementById('entries-container').appendChild(newEntry);
}

// Remove entry
function removeEntry(id) {
    if (entryCount > 1) {
        const entryToRemove = document.getElementById(`entry-${id}`);
        entryToRemove.remove();
        entryCount--;
    } else {
        alert("You need at least one entry");
    }
}

// Calculate total hours
function calculateTotalHours() {
    let totalMinutes = 0;
    let hasErrors = false;
    
    for (let i = 1; i <= entryCount; i++) {
        const entry = document.getElementById(`entry-${i}`);
        if (!entry) continue;
        
        const dateInput = document.getElementById(`date-${i}`);
        const timeInInput = document.getElementById(`time-in-${i}`);
        const timeOutInput = document.getElementById(`time-out-${i}`);
        
        if (!dateInput || !timeInInput || !timeOutInput) continue;
        
        if (!dateInput.value || !timeInInput.value || !timeOutInput.value) {
            alert(`Please fill in all fields for entry ${i}`);
            hasErrors = true;
            break;
        }
        
        const startDateTime = new Date(`${dateInput.value}T${timeInInput.value}`);
        const endDateTime = new Date(`${dateInput.value}T${timeOutInput.value}`);
        
        // Check if end time is before start time (overnight shift)
        if (endDateTime < startDateTime) {
            endDateTime.setDate(endDateTime.getDate() + 1);
        }
        
        // Calculate minutes
        const minutes = (endDateTime - startDateTime) / (1000 * 60);
        totalMinutes += minutes;
    }
    
    if (hasErrors) return;
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
 
    document.getElementById('total-hours').textContent = `${hours} hours ${minutes} minutes`;
}

function printTimesheet() {
    calculateTotalHours();
    
    // Sync names and program to print area
    syncNameToSignature();
    syncProgramToSignature();
    syncSupervisorNameToSignature();
    
    // Add signature images to print area if they exist
    const signatureImage = localStorage.getItem('signatureImage');
    if (signatureImage) {
        const printSignature = document.getElementById('print-signature');
        printSignature.innerHTML = `<img src="${signatureImage}" style="max-height: 80px; max-width: 200px;">`;
    }
    
    const supervisorSignatureImage = localStorage.getItem('supervisorSignatureImage');
    if (supervisorSignatureImage) {
        const printSupervisorSignature = document.getElementById('print-supervisor-signature');
        printSupervisorSignature.innerHTML = `<img src="${supervisorSignatureImage}" style="max-height: 80px; max-width: 200px;">`;
    }
    
    window.print();
}