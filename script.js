// Initialize local storage
let productionRecords = JSON.parse(localStorage.getItem('productionRecords')) || [];
// ensure old records have date field
productionRecords = productionRecords.map(rec => ({
    date: rec.date,
    delaymanCaps: rec.delaymanCaps || 0,
    delaymanCapsSpoiled: rec.delaymanCapsSpoiled || 0,
    lawcareMixture: rec.lawcareMixture || 0,
    lawcareMixtureSpoiled: rec.lawcareMixtureSpoiled || 0,
    lawsonHerbalMixture: rec.lawsonHerbalMixture || 0,
    lawsonHerbalMixtureSpoiled: rec.lawsonHerbalMixtureSpoiled || 0,
    employees: rec.employees || 0,
    noWorkDay: rec.noWorkDay || false,
    noWorkReason: rec.noWorkReason || ''
}));

// Hold data for the currently displayed weekly report so it can be printed
let currentWeeklyData = null;

// Save to local storage
function saveToLocalStorage() {
    localStorage.setItem('productionRecords', JSON.stringify(productionRecords));
}

// Toggle No Work Day - show/hide reason dropdown and enable/disable production inputs
function toggleNoWorkDay() {
    const noWorkDayCheckbox = document.getElementById('noWorkDay');
    const noWorkReasonGroup = document.getElementById('noWorkReasonGroup');
    const productionInputs = document.querySelector('.production-inputs');
    const delaymanCapsInput = document.getElementById('delaymanCaps');
    const delaymanCapsSpoiledInput = document.getElementById('delaymanCapsSpoiled');
    const lawcareMixtureInput = document.getElementById('lawcareMixture');
    const lawcareMixtureSpoiledInput = document.getElementById('lawcareMixtureSpoiled');
    const lawsonHerbalMixtureInput = document.getElementById('lawsonHerbalMixture');
    const lawsonHerbalMixtureSpoiledInput = document.getElementById('lawsonHerbalMixtureSpoiled');
    const employeesInput = document.getElementById('employees');

    if (noWorkDayCheckbox.checked) {
        noWorkReasonGroup.style.display = 'block';
        productionInputs.style.opacity = '0.5';
        delaymanCapsInput.disabled = true;
        delaymanCapsSpoiledInput.disabled = true;
        lawcareMixtureInput.disabled = true;
        lawcareMixtureSpoiledInput.disabled = true;
        lawsonHerbalMixtureInput.disabled = true;
        lawsonHerbalMixtureSpoiledInput.disabled = true;
        employeesInput.disabled = true;
    } else {
        noWorkReasonGroup.style.display = 'none';
        productionInputs.style.opacity = '1';
        delaymanCapsInput.disabled = false;
        delaymanCapsSpoiledInput.disabled = false;
        lawcareMixtureInput.disabled = false;
        lawcareMixtureSpoiledInput.disabled = false;
        lawsonHerbalMixtureInput.disabled = false;
        lawsonHerbalMixtureSpoiledInput.disabled = false;
        employeesInput.disabled = false;
    }
}

// Show selected tab
function showTab(tabName, button) {
    // Update tab buttons
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    button.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');

    // Save active tab to localStorage
    localStorage.setItem('activeTab', tabName);

    // Refresh data if needed
    if (tabName === 'records') {
        displayAllRecords();
    } else if (tabName === 'weekly') {
        // Set default week to current week
        const today = new Date();
        const year = today.getFullYear();
        const week = getWeekNumber(today);
        document.getElementById('weekSelector').value = `${year}-W${week.toString().padStart(2, '0')}`;
    }
}

// Get week number
function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = message;

    const container = document.querySelector('.tab-pane.active');
    container.insertBefore(messageDiv, container.firstChild);

    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Handle form submission
document.getElementById('productionForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const date = document.getElementById('date').value;
    const noWorkDay = document.getElementById('noWorkDay').checked;
    const noWorkReason = document.getElementById('noWorkReason').value;

    let delaymanCaps, delaymanCapsSpoiled, lawcareMixture, lawcareMixtureSpoiled, lawsonHerbalMixture, lawsonHerbalMixtureSpoiled, employees;

    if (noWorkDay) {
        // For no work days, set production to 0
        delaymanCaps = 0;
        delaymanCapsSpoiled = 0;
        lawcareMixture = 0;
        lawcareMixtureSpoiled = 0;
        lawsonHerbalMixture = 0;
        lawsonHerbalMixtureSpoiled = 0;
        employees = 0;

        // Require a reason for no work days
        if (!noWorkReason) {
            showMessage('Please select a reason for no work.', 'error');
            return;
        }
    } else {
        delaymanCaps = parseFloat(document.getElementById('delaymanCaps').value) || 0;
        delaymanCapsSpoiled = parseFloat(document.getElementById('delaymanCapsSpoiled').value) || 0;
        lawcareMixture = parseFloat(document.getElementById('lawcareMixture').value) || 0;
        lawcareMixtureSpoiled = parseFloat(document.getElementById('lawcareMixtureSpoiled').value) || 0;
        lawsonHerbalMixture = parseFloat(document.getElementById('lawsonHerbalMixture').value) || 0;
        lawsonHerbalMixtureSpoiled = parseFloat(document.getElementById('lawsonHerbalMixtureSpoiled').value) || 0;
        employees = parseInt(document.getElementById('employees').value) || 0;
    }

    // Check if record for this date already exists
    const existingRecordIndex = productionRecords.findIndex(record => record.date === date);

    if (existingRecordIndex !== -1) {
        if (!confirm('A record for this date already exists. Do you want to update it?')) {
            return;
        }
        // Update existing record
        productionRecords[existingRecordIndex] = {
            date,
            delaymanCaps,
            delaymanCapsSpoiled,
            lawcareMixture,
            lawcareMixtureSpoiled,
            lawsonHerbalMixture,
            lawsonHerbalMixtureSpoiled,
            employees,
            noWorkDay,
            noWorkReason: noWorkDay ? noWorkReason : ''
        };
    } else {
        // Add new record
        productionRecords.push({
            date,
            delaymanCaps,
            delaymanCapsSpoiled,
            lawcareMixture,
            lawcareMixtureSpoiled,
            lawsonHerbalMixture,
            lawsonHerbalMixtureSpoiled,
            employees,
            noWorkDay,
            noWorkReason: noWorkDay ? noWorkReason : ''
        });
    }

    // Sort records by date
    productionRecords.sort((a, b) => new Date(b.date) - new Date(a.date));

    saveToLocalStorage();
    showMessage('Record saved successfully!', 'success');

    // Reset form
    this.reset();
    // Reset no work day UI
    toggleNoWorkDay();

    // Refresh records display if on that tab
    if (document.getElementById('records').classList.contains('active')) {
        displayAllRecords();
    }
});

// Display all records
function displayAllRecords() {
    const tbody = document.getElementById('recordsBody');

    if (productionRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No records found</td></tr>';
        return;
    }

    tbody.innerHTML = productionRecords.map(record => {
        let rowClass = '';
        let statusText = '';

        if (record.noWorkDay) {
            rowClass = 'no-work-day';
            statusText = `<span class="no-work-badge">🚫 No Work - ${record.noWorkReason}</span>`;
        }

        const totalGood = record.delaymanCaps + record.lawcareMixture + record.lawsonHerbalMixture;
        const productivity = record.employees > 0 ? (totalGood / record.employees).toFixed(2) : '0.00';

        return `
            <tr class="${rowClass}">
                <td>${formatDate(record.date)} ${statusText}</td>
                <td>${record.noWorkDay ? '-' : record.delaymanCaps.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.delaymanCapsSpoiled.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.lawcareMixture.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.lawcareMixtureSpoiled.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.lawsonHerbalMixture.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.lawsonHerbalMixtureSpoiled.toFixed(1)}</td>
                <td>${record.noWorkDay ? '-' : record.employees}</td>
                <td>${record.noWorkDay ? 'N/A' : productivity + '/emp'}</td>
                <td>
                    <button class="btn-update" onclick="openEditModal('${record.date}')" style="padding: 5px 10px; font-size: 0.9em; margin-right: 5px;">Update</button>
                    <button class="btn-danger" onclick="deleteRecord('${record.date}')" style="padding: 5px 10px; font-size: 0.9em;">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Open edit modal
function openEditModal(date) {
    const record = productionRecords.find(r => r.date === date);
    if (!record) return;

    // Store original date
    window.editingRecordDate = date;

    // Populate modal with record data
    document.getElementById('editDate').value = record.date;
    document.getElementById('editDelaymanCaps').value = record.delaymanCaps;
    document.getElementById('editDelaymanCapsSpoiled').value = record.delaymanCapsSpoiled;
    document.getElementById('editLawcareMixture').value = record.lawcareMixture;
    document.getElementById('editLawcareMixtureSpoiled').value = record.lawcareMixtureSpoiled;
    document.getElementById('editLawsonHerbalMixture').value = record.lawsonHerbalMixture;
    document.getElementById('editLawsonHerbalMixtureSpoiled').value = record.lawsonHerbalMixtureSpoiled;
    document.getElementById('editEmployees').value = record.employees;

    // Show modal
    document.getElementById('editModal').style.display = 'block';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    window.editingRecordDate = null;
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const originalDate = window.editingRecordDate;
    const newDate = document.getElementById('editDate').value;
    const delaymanCaps = parseFloat(document.getElementById('editDelaymanCaps').value) || 0;
    const delaymanCapsSpoiled = parseFloat(document.getElementById('editDelaymanCapsSpoiled').value) || 0;
    const lawcareMixture = parseFloat(document.getElementById('editLawcareMixture').value) || 0;
    const lawcareMixtureSpoiled = parseFloat(document.getElementById('editLawcareMixtureSpoiled').value) || 0;
    const lawsonHerbalMixture = parseFloat(document.getElementById('editLawsonHerbalMixture').value) || 0;
    const lawsonHerbalMixtureSpoiled = parseFloat(document.getElementById('editLawsonHerbalMixtureSpoiled').value) || 0;
    const employees = parseInt(document.getElementById('editEmployees').value) || 0;

    // Check if new date already exists (and is different)
    if (newDate !== originalDate) {
        const exists = productionRecords.some(record => record.date === newDate);
        if (exists) {
            showMessage('A record for this date already exists. Please choose a different date.', 'error');
            return;
        }
    }

    // Find and update the record
    const recordIndex = productionRecords.findIndex(r => r.date === originalDate);
    if (recordIndex !== -1) {
        productionRecords[recordIndex] = {
            date: newDate,
            delaymanCaps,
            delaymanCapsSpoiled,
            lawcareMixture,
            lawcareMixtureSpoiled,
            lawsonHerbalMixture,
            lawsonHerbalMixtureSpoiled,
            employees,
            noWorkDay: productionRecords[recordIndex].noWorkDay || false,
            noWorkReason: productionRecords[recordIndex].noWorkReason || ''
        };

        // Sort records by date
        productionRecords.sort((a, b) => new Date(b.date) - new Date(a.date));

        saveToLocalStorage();
        displayAllRecords();
        showMessage('Record updated successfully!', 'success');
        closeEditModal();
    }
});

// Delete record
function deleteRecord(date) {
    if (confirm('Are you sure you want to delete this record?')) {
        productionRecords = productionRecords.filter(record => record.date !== date);
        saveToLocalStorage();
        displayAllRecords();
        showMessage('Record deleted successfully!', 'success');
    }
}

// Clear all records
function clearAllRecords() {
    if (confirm('Are you sure you want to delete all records? This action cannot be undone.')) {
        productionRecords = [];
        saveToLocalStorage();
        displayAllRecords();
        showMessage('All records cleared!', 'success');
    }
}

// Generate weekly report
function generateWeeklyReport() {
    const weekValue = document.getElementById('weekSelector').value;
    if (!weekValue) {
        showMessage('Please select a week', 'error');
        return;
    }

    const [year, week] = weekValue.split('-W');
    const weekNumber = parseInt(week);

    // Filter records for the selected week
    const weeklyRecords = productionRecords.filter(record => {
        const recordDate = new Date(record.date);
        const recordYear = recordDate.getFullYear();
        const recordWeek = getWeekNumber(recordDate);
        return recordYear === parseInt(year) && recordWeek === weekNumber;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (weeklyRecords.length === 0) {
        document.getElementById('weeklyReport').innerHTML = '<p>No records found for this week.</p>';
        currentWeeklyData = null;
        return;
    }

    // Separate work days and no work days
    const workDays = weeklyRecords.filter(r => !r.noWorkDay);
    const noWorkDays = weeklyRecords.filter(r => r.noWorkDay);

    // Calculate weekly totals (only from work days)
    const totalDelaymanCaps = workDays.reduce((sum, record) => sum + record.delaymanCaps, 0);
    const totalDelaymanCapsSpoiled = workDays.reduce((sum, record) => sum + record.delaymanCapsSpoiled, 0);
    const totalLawcareMixture = workDays.reduce((sum, record) => sum + record.lawcareMixture, 0);
    const totalLawcareMixtureSpoiled = workDays.reduce((sum, record) => sum + record.lawcareMixtureSpoiled, 0);
    const totalLawsonHerbalMixture = workDays.reduce((sum, record) => sum + record.lawsonHerbalMixture, 0);
    const totalLawsonHerbalMixtureSpoiled = workDays.reduce((sum, record) => sum + record.lawsonHerbalMixtureSpoiled, 0);
    const avgEmployees = workDays.length > 0 ? (workDays.reduce((sum, record) => sum + record.employees, 0) / workDays.length).toFixed(1) : '0';

    // Calculate daily productivity (only from work days)
    const dailyProductivity = workDays.map(record => {
        const totalGood = record.delaymanCaps + record.lawcareMixture + record.lawsonHerbalMixture;
        return record.employees > 0 ? (totalGood / record.employees).toFixed(2) : '0.00';
    });

    const avgProductivity = dailyProductivity.length > 0 ? (dailyProductivity.reduce((sum, val) => sum + parseFloat(val), 0) / dailyProductivity.length).toFixed(2) : '0.00';

    // store report data for PDF
    currentWeeklyData = {
        weekLabel: weekValue,
        totalDelaymanCaps,
        totalDelaymanCapsSpoiled,
        totalLawcareMixture,
        totalLawcareMixtureSpoiled,
        totalLawsonHerbalMixture,
        totalLawsonHerbalMixtureSpoiled,
        avgEmployees,
        avgProductivity,
        weeklyRecords,
        workDaysCount: workDays.length,
        noWorkDaysCount: noWorkDays.length
    };

    // Generate report HTML
    const reportHTML = `
        <div class="summary-cards">
            <div class="summary-card">
                <h3>Delayman Caps (Good)</h3>
                <div class="value">${totalDelaymanCaps.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Delayman Caps (Spoiled)</h3>
                <div class="value" style="color: #e74c3c;">${totalDelaymanCapsSpoiled.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Lawcare Mixture (Good)</h3>
                <div class="value">${totalLawcareMixture.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Lawcare Mixture (Spoiled)</h3>
                <div class="value" style="color: #e74c3c;">${totalLawcareMixtureSpoiled.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Lawson Herbal (Good)</h3>
                <div class="value">${totalLawsonHerbalMixture.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Lawson Herbal (Spoiled)</h3>
                <div class="value" style="color: #e74c3c;">${totalLawsonHerbalMixtureSpoiled.toFixed(1)}</div>
            </div>
            <div class="summary-card">
                <h3>Avg. Employees</h3>
                <div class="value">${avgEmployees}</div>
            </div>
            <div class="summary-card">
                <h3>Avg. Productivity</h3>
                <div class="value">${avgProductivity}/emp</div>
            </div>
            <div class="summary-card" style="background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);">
                <h3>Work Days</h3>
                <div class="value">${workDays.length}</div>
            </div>
            <div class="summary-card" style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);">
                <h3>No Work Days</h3>
                <div class="value">${noWorkDays.length}</div>
            </div>
        </div>

        ${noWorkDays.length > 0 ? `
        <h3>No Work Days</h3>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Day</th>
                        <th>Date</th>
                        <th>Reason</th>
                    </tr>
                </thead>
                <tbody>
                    ${noWorkDays.map((record,index) => {
                        const dayName = new Date(record.date).toLocaleDateString('en-US', { weekday: 'long' });
                        return `
                            <tr class="no-work-day">
                                <td>${index+1}</td>
                                <td>${dayName}</td>
                                <td>${formatDate(record.date)}</td>
                                <td>${record.noWorkReason}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
        ` : ''}

        <h3>Daily Breakdown</h3>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Day</th>
                        <th>Date</th>
                        <th>Delayman (Good)</th>
                        <th>Delayman (Spoiled)</th>
                        <th>Lawcare (Good)</th>
                        <th>Lawcare (Spoiled)</th>
                        <th>Lawson (Good)</th>
                        <th>Lawson (Spoiled)</th>
                        <th>Emp</th>
                        <th>Prod.</th>
                    </tr>
                </thead>
                <tbody>
                    ${weeklyRecords.map((record,index) => {
                        const totalGood = record.delaymanCaps + record.lawcareMixture + record.lawsonHerbalMixture;
                        const productivity = record.employees > 0 ? (totalGood / record.employees).toFixed(2) : '0.00';
                        const dayName = new Date(record.date).toLocaleDateString('en-US', { weekday: 'long' });
                        const rowClass = record.noWorkDay ? 'no-work-day' : '';

                        return `
                            <tr class="${rowClass}">
                                <td>${index+1}</td>
                                <td>${dayName}</td>
                                <td>${formatDate(record.date)}</td>
                                <td>${record.noWorkDay ? '-' : record.delaymanCaps.toFixed(1)}</td>
                                <td style="color: #e74c3c;">${record.noWorkDay ? '-' : record.delaymanCapsSpoiled.toFixed(1)}</td>
                                <td>${record.noWorkDay ? '-' : record.lawcareMixture.toFixed(1)}</td>
                                <td style="color: #e74c3c;">${record.noWorkDay ? '-' : record.lawcareMixtureSpoiled.toFixed(1)}</td>
                                <td>${record.noWorkDay ? '-' : record.lawsonHerbalMixture.toFixed(1)}</td>
                                <td style="color: #e74c3c;">${record.noWorkDay ? '-' : record.lawsonHerbalMixtureSpoiled.toFixed(1)}</td>
                                <td>${record.noWorkDay ? '-' : record.employees}</td>
                                <td>${record.noWorkDay ? 'N/A' : productivity + '/emp'}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;

    document.getElementById('weeklyReport').innerHTML = reportHTML;
}

// Download report as PDF using jsPDF text rendering - LANDSCAPE MODE
function printReport() {
    // If no report data exists, generate it first
    if (!currentWeeklyData) {
        generateWeeklyReport();
        // If still no data after generation, show error
        if (!currentWeeklyData) {
            showMessage('Please select a week and generate a report first', 'error');
            return;
        }
    }
    const { jsPDF } = window.jspdf;
    // Use LANDSCAPE mode for better table fit
    const doc = new jsPDF('landscape');
    let y = 20;

    // Title
    doc.setFontSize(16);
    doc.text('Weekly Production Report', 140, y);
    y += 10;

    // Week info
    doc.setFontSize(12);
    doc.text(`Week: ${currentWeeklyData.weekLabel}`, 20, y);
    y += 12;

    // Summary section - 2 columns
    doc.setFontSize(11);
    doc.text(`Delayman Caps (Good): ${currentWeeklyData.totalDelaymanCaps.toFixed(1)}`, 20, y);
    doc.text(`Delayman Caps (Spoiled): ${currentWeeklyData.totalDelaymanCapsSpoiled.toFixed(1)}`, 120, y);
    y += 7;
    doc.text(`Lawcare Mixture (Good): ${currentWeeklyData.totalLawcareMixture.toFixed(1)}`, 20, y);
    doc.text(`Lawcare Mixture (Spoiled): ${currentWeeklyData.totalLawcareMixtureSpoiled.toFixed(1)}`, 120, y);
    y += 7;
    doc.text(`Lawson Herbal Mixture (Good): ${currentWeeklyData.totalLawsonHerbalMixture.toFixed(1)}`, 20, y);
    doc.text(`Lawson Herbal Mixture (Spoiled): ${currentWeeklyData.totalLawsonHerbalMixtureSpoiled.toFixed(1)}`, 120, y);
    y += 7;
    doc.text(`Avg. Employees: ${currentWeeklyData.avgEmployees}`, 20, y);
    doc.text(`Avg. Productivity: ${currentWeeklyData.avgProductivity}/emp`, 120, y);
    y += 7;
    doc.text(`Work Days: ${currentWeeklyData.workDaysCount}`, 20, y);
    doc.text(`No Work Days: ${currentWeeklyData.noWorkDaysCount}`, 120, y);
    y += 15;

    // Table section
    doc.setFontSize(12);
    doc.text('Daily Breakdown', 20, y);
    y += 8;
    doc.setFontSize(9);

    // Table configuration - wider for landscape
    const tableStartX = 15;
    const tableStartY = y;
    // Compact columns: No, Day, Date, then 3 products with Good+Bad each, Emp, Prod
    const colWidths = [8, 18, 28, 14, 14, 14, 14, 14, 14, 12, 14];
    const colLabels = ['#', 'Day', 'Date', 'Del G', 'Del S', 'Law G', 'Law S', 'LSN G', 'LSN S', 'Emp', 'Prod'];
    const rowHeight = 8;
    let currentY = tableStartY;

    // Draw header background
    doc.setFillColor(44, 62, 80);
    let xPos = tableStartX;
    for (let i = 0; i < colWidths.length; i++) {
        doc.rect(xPos, currentY, colWidths[i], rowHeight, 'F');
        xPos += colWidths[i];
    }

    // Draw header text (white)
    doc.setTextColor(255, 255, 255);
    xPos = tableStartX;
    for (let i = 0; i < colWidths.length; i++) {
        doc.rect(xPos, currentY, colWidths[i], rowHeight);
        doc.text(colLabels[i], xPos + 1, currentY + 5);
        xPos += colWidths[i];
    }
    currentY += rowHeight;
    doc.setTextColor(0, 0, 0);

    // Draw data rows
    currentWeeklyData.weeklyRecords.forEach((rec, index) => {
        if (currentY > 180) {
            doc.addPage();
            currentY = 20;
        }

        const dayName = new Date(rec.date).toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = rec.date;

        // Format values
        const delaymanG = rec.noWorkDay ? '-' : rec.delaymanCaps.toFixed(0);
        const delaymanS = rec.noWorkDay ? '-' : rec.delaymanCapsSpoiled.toFixed(0);
        const lawcareG = rec.noWorkDay ? '-' : rec.lawcareMixture.toFixed(0);
        const lawcareS = rec.noWorkDay ? '-' : rec.lawcareMixtureSpoiled.toFixed(0);
        const lawsonG = rec.noWorkDay ? '-' : rec.lawsonHerbalMixture.toFixed(0);
        const lawsonS = rec.noWorkDay ? '-' : rec.lawsonHerbalMixtureSpoiled.toFixed(0);
        const emp = rec.noWorkDay ? '-' : rec.employees.toString();

        const totalGood = rec.delaymanCaps + rec.lawcareMixture + rec.lawsonHerbalMixture;
        const productivity = rec.employees > 0 ? (totalGood / rec.employees).toFixed(1) : 'N/A';

        const rowData = [
            (index+1).toString(),
            dayName,
            dateStr,
            delaymanG,
            delaymanS,
            lawcareG,
            lawcareS,
            lawsonG,
            lawsonS,
            emp,
            productivity
        ];

        // Draw cell borders and text
        xPos = tableStartX;
        for (let i = 0; i < colWidths.length; i++) {
            doc.rect(xPos, currentY, colWidths[i], rowHeight);
            doc.text(rowData[i], xPos + 1, currentY + 5);
            xPos += colWidths[i];
        }
        currentY += rowHeight;
    });

    // Save with timestamp filename
    doc.save(`weekly_report_${currentWeeklyData.weekLabel}.pdf`);
}

// Initial display
displayAllRecords();

// Set default date to today
document.getElementById('date').valueAsDate = new Date();

// Initialize week selector
const weekSelector = document.getElementById('weekSelector');
const today = new Date();
const year = today.getFullYear();
const week = getWeekNumber(today);
weekSelector.value = `${year}-W${week.toString().padStart(2, '0')}`;

// Handle week selector changes on mobile
weekSelector.addEventListener('change', function() {
    // Automatically generate report when week is selected on mobile
    if (window.innerWidth <= 768) {
        setTimeout(() => {
            generateWeeklyReport();
        }, 100);
    }
});

// Restore active tab on page load
window.addEventListener('load', function() {
    const savedTab = localStorage.getItem('activeTab') || 'daily';
    const tabButton = document.querySelector(`button[onclick="showTab('${savedTab}', this)"]`);
    if (tabButton) {
        showTab(savedTab, tabButton);
    }
});
