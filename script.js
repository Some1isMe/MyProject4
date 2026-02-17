// Initialize items array
let items = [];

// Get DOM elements
const addItemBtn = document.getElementById('addItemBtn');
const itemsTableBody = document.getElementById('itemsTableBody');
const emptyMessage = document.getElementById('emptyMessage');
const subtotalEl = document.getElementById('subtotal');
const taxRateInput = document.getElementById('taxRate');
const taxAmountEl = document.getElementById('taxAmount');
const grandTotalEl = document.getElementById('grandTotal');
const previewBtn = document.getElementById('previewBtn');
const printBtn = document.getElementById('printBtn');
const clearBtn = document.getElementById('clearBtn');
const previewModal = document.getElementById('previewModal');
const closeModal = document.querySelector('.close');
const quotePreview = document.getElementById('quotePreview');

// Set default date to today
document.getElementById('quoteDate').valueAsDate = new Date();

// Add item event listener
addItemBtn.addEventListener('click', addItem);

// Allow Enter key to add item
document.getElementById('itemDescription').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});
document.getElementById('itemQuantity').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});
document.getElementById('itemPrice').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});

// Tax rate change listener
taxRateInput.addEventListener('input', calculateTotals);

// Preview button
previewBtn.addEventListener('click', showPreview);

// Print button
printBtn.addEventListener('click', printQuote);

// Clear button
clearBtn.addEventListener('click', clearAll);

// Modal close
closeModal.addEventListener('click', () => {
    previewModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === previewModal) {
        previewModal.style.display = 'none';
    }
});

// Add item function
function addItem() {
    const description = document.getElementById('itemDescription').value.trim();
    const quantity = parseFloat(document.getElementById('itemQuantity').value);
    const price = parseFloat(document.getElementById('itemPrice').value);

    // Validation
    if (!description) {
        alert('Please enter a description');
        return;
    }
    if (!quantity || quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    if (!price || price < 0) {
        alert('Please enter a valid price');
        return;
    }

    // Create item object
    const item = {
        id: Date.now(),
        description,
        quantity,
        price,
        total: quantity * price
    };

    // Add to items array
    items.push(item);

    // Clear input fields
    document.getElementById('itemDescription').value = '';
    document.getElementById('itemQuantity').value = '1';
    document.getElementById('itemPrice').value = '';
    document.getElementById('itemDescription').focus();

    // Update display
    renderItems();
    calculateTotals();
}

// Render items in table
function renderItems() {
    if (items.length === 0) {
        itemsTableBody.innerHTML = '';
        emptyMessage.style.display = 'block';
        document.getElementById('itemsTable').style.display = 'none';
        return;
    }

    emptyMessage.style.display = 'none';
    document.getElementById('itemsTable').style.display = 'table';

    itemsTableBody.innerHTML = items.map(item => `
        <tr>
            <td>${item.description}</td>
            <td>${item.quantity}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>$${item.total.toFixed(2)}</td>
            <td>
                <button class="btn-remove" onclick="removeItem(${item.id})">Remove</button>
            </td>
        </tr>
    `).join('');
}

// Remove item function
function removeItem(id) {
    items = items.filter(item => item.id !== id);
    renderItems();
    calculateTotals();
}

// Calculate totals
function calculateTotals() {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxRate = parseFloat(taxRateInput.value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const grandTotal = subtotal + taxAmount;

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    taxAmountEl.textContent = `$${taxAmount.toFixed(2)}`;
    grandTotalEl.textContent = `$${grandTotal.toFixed(2)}`;
}

// Show preview
function showPreview() {
    if (items.length === 0) {
        alert('Please add at least one item to the quote');
        return;
    }

    const previewHTML = generateQuoteHTML();
    quotePreview.innerHTML = previewHTML;
    previewModal.style.display = 'block';
}

// Generate quote HTML
function generateQuoteHTML() {
    const companyName = document.getElementById('companyName').value || 'Your Company';
    const contactName = document.getElementById('contactName').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const clientName = document.getElementById('clientName').value || 'Client Name';
    const clientAddress = document.getElementById('clientAddress').value;
    const quoteDate = document.getElementById('quoteDate').value;
    const notes = document.getElementById('notes').value;

    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxRate = parseFloat(taxRateInput.value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const grandTotal = subtotal + taxAmount;

    let html = `
        <h1>QUOTE</h1>

        <div class="company-info">
            <h3>From:</h3>
            <p><strong>${companyName}</strong></p>
            ${contactName ? `<p>${contactName}</p>` : ''}
            ${phone ? `<p>Phone: ${phone}</p>` : ''}
            ${email ? `<p>Email: ${email}</p>` : ''}
        </div>

        <div class="client-info">
            <h3>To:</h3>
            <p><strong>${clientName}</strong></p>
            ${clientAddress ? `<p>${clientAddress}</p>` : ''}
            ${quoteDate ? `<p>Date: ${new Date(quoteDate).toLocaleDateString()}</p>` : ''}
        </div>

        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(item => `
                    <tr>
                        <td>${item.description}</td>
                        <td>${item.quantity}</td>
                        <td>$${item.price.toFixed(2)}</td>
                        <td>$${item.total.toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="totals-section">
            <div class="total-row">
                <span class="total-label">Subtotal:</span>
                <span class="total-value">$${subtotal.toFixed(2)}</span>
            </div>
            ${taxRate > 0 ? `
                <div class="total-row">
                    <span class="total-label">Tax (${taxRate}%):</span>
                    <span class="total-value">$${taxAmount.toFixed(2)}</span>
                </div>
            ` : ''}
            <div class="total-row grand-total">
                <span class="total-label">Total:</span>
                <span class="total-value">$${grandTotal.toFixed(2)}</span>
            </div>
        </div>

        ${notes ? `
            <div class="notes-section">
                <h3>Notes:</h3>
                <p>${notes.replace(/\n/g, '<br>')}</p>
            </div>
        ` : ''}
    `;

    return html;
}

// Print quote
function printQuote() {
    if (items.length === 0) {
        alert('Please add at least one item to the quote');
        return;
    }

    const quoteHTML = generateQuoteHTML();

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Quote - ${document.getElementById('clientName').value || 'Client'}</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    padding: 40px;
                    max-width: 800px;
                    margin: 0 auto;
                }
                h1 {
                    color: #667eea;
                    text-align: center;
                    margin-bottom: 30px;
                }
                h3 {
                    color: #764ba2;
                    margin-bottom: 10px;
                    font-size: 1.2em;
                }
                .company-info, .client-info {
                    margin-bottom: 30px;
                }
                p {
                    margin: 5px 0;
                    color: #333;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }
                thead {
                    background: #667eea;
                    color: white;
                }
                th, td {
                    padding: 12px;
                    text-align: left;
                    border-bottom: 1px solid #e0e0e0;
                }
                th {
                    font-weight: 600;
                    text-transform: uppercase;
                    font-size: 0.85em;
                }
                .totals-section {
                    background: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    margin-top: 20px;
                }
                .total-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 10px 0;
                    font-size: 1.1em;
                }
                .total-label {
                    font-weight: 600;
                }
                .total-value {
                    font-weight: 700;
                    color: #667eea;
                }
                .grand-total {
                    border-top: 2px solid #667eea;
                    margin-top: 10px;
                    padding-top: 15px;
                    font-size: 1.3em;
                }
                .grand-total .total-value {
                    color: #764ba2;
                }
                .notes-section {
                    margin-top: 30px;
                    padding: 20px;
                    background: #f8f9fa;
                    border-radius: 8px;
                }
                @media print {
                    body {
                        padding: 20px;
                    }
                }
            </style>
        </head>
        <body>
            ${quoteHTML}
        </body>
        </html>
    `);

    printWindow.document.close();

    // Wait for content to load, then print
    setTimeout(() => {
        printWindow.print();
    }, 250);
}

// Clear all data
function clearAll() {
    if (items.length > 0 || document.getElementById('companyName').value ||
        document.getElementById('clientName').value) {
        if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            return;
        }
    }

    // Clear items
    items = [];
    renderItems();
    calculateTotals();

    // Clear form fields
    document.getElementById('companyName').value = '';
    document.getElementById('contactName').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('email').value = '';
    document.getElementById('clientName').value = '';
    document.getElementById('clientAddress').value = '';
    document.getElementById('quoteDate').valueAsDate = new Date();
    document.getElementById('itemDescription').value = '';
    document.getElementById('itemQuantity').value = '1';
    document.getElementById('itemPrice').value = '';
    document.getElementById('taxRate').value = '0';
    document.getElementById('notes').value = '';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    renderItems();
    calculateTotals();
});
