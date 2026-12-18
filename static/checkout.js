const checkoutForm = document.getElementById('checkout');
const paymentFields = document.querySelectorAll('[data-payment-form]');
const review = document.getElementById('payment-review');
const reviewButton = document.getElementById('pay');
const marker = document.getElementById('payment-confirmation');
const errorMessage = document.getElementById('payment-error');
const field = id => document.getElementById(id);
const paymentMethod = () => checkoutForm.querySelector('input[name="method"]:checked').value;
let reviewed = false;
function resetReview() {
    reviewed = false;
    marker.value = '';
    review.hidden = true;
    reviewButton.hidden = false;
    errorMessage.hidden = true;
}
function showPaymentForm() {
    const method = paymentMethod();
    paymentFields.forEach(panel => {
        const active = panel.dataset.paymentForm === method;
        panel.hidden = !active;
        panel.querySelectorAll('input, select').forEach(input => input.disabled = !active);
    });
    resetReview();
}
function updateCardPreview() {
    field('card-preview-number').textContent = field('card-number').value ? '•••• •••• •••• ' + field('card-number').value.replace(/\D/g, '').slice(-4) : '•••• •••• •••• ••••';
    field('card-preview-holder').textContent = field('card-holder').value.toUpperCase() || 'CARDHOLDER';
    field('card-preview-expiry').textContent = field('card-expiry').value || 'MM/YY';
}
field('card-number').addEventListener('input', event => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 16);
    event.target.value = digits.match(/.{1,4}/g)?.join(' ') || '';
    updateCardPreview();
});
field('card-expiry').addEventListener('input', event => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
    event.target.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
    updateCardPreview();
});
field('card-holder').addEventListener('input', updateCardPreview);
['card-cvv', 'kaspi-code', 'wallet-code'].forEach(id => field(id).addEventListener('input', event => event.target.value = event.target.value.replace(/\D/g, '')));
checkoutForm.querySelectorAll('input[name="method"]').forEach(input => input.addEventListener('change', showPaymentForm));
paymentFields.forEach(panel => {
    panel.addEventListener('input', resetReview);
    panel.addEventListener('change', resetReview);
});
['customer', 'address'].forEach(id => field(id).addEventListener('input', resetReview));
field('edit-payment').addEventListener('click', resetReview);
function validatePayment() {
    const method = paymentMethod();
    if (method === 'card') {
        const number = field('card-number').value.replace(/\s/g, '');
        if (!/^\d{16}$/.test(number) || !field('card-holder').value.trim() || !/^\d{2}\/\d{2}$/.test(field('card-expiry').value) || !/^\d{3,4}$/.test(field('card-cvv').value)) return null;
        return 'CARD-CONFIRMED';
    }
    if (method === 'kaspi') return /^\d{6}$/.test(field('kaspi-code').value) ? 'KASPI-CONFIRMED' : null;
    if (method === 'wallet') return field('wallet-provider').value && field('wallet-id').value.trim() && /^\d{6}$/.test(field('wallet-code').value) ? 'WALLET-CONFIRMED' : null;
    return null;
}
reviewButton.addEventListener('click', () => {
    if (reviewButton.disabled || !checkoutForm.reportValidity()) return;
    const confirmation = validatePayment();
    if (!confirmation) {
        errorMessage.textContent = 'Please complete the fields using the indicated number of digits. Use invented details only.';
        errorMessage.hidden = false;
        return;
    }
    errorMessage.hidden = true;
    const labels = {card: 'Bank card', kaspi: 'Kaspi QR', wallet: 'Digital wallet'};
    field('review-summary').textContent = Number(checkoutForm.dataset.count) + (Number(checkoutForm.dataset.count) === 1 ? ' treat · ' : ' treats · ') + labels[paymentMethod()] + ' · ' + field('total').textContent + ' · ' + field('address').value;
    marker.value = confirmation;
    reviewed = true;
    review.hidden = false;
    reviewButton.hidden = true;
    field('confirm-payment').focus();
});
checkoutForm.addEventListener('submit', event => {
    if (!reviewed || !Number(checkoutForm.dataset.count) || marker.value !== validatePayment()) {
        event.preventDefault();
        resetReview();
        return;
    }
  
    paymentFields.forEach(panel => panel.querySelectorAll('input, select').forEach(input => { input.value = ''; input.disabled = true; }));
    field('confirm-payment').disabled = true;
});
showPaymentForm();
