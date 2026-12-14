import QRCode from 'qrcode';
import { services } from './services.js';
import { makePaymentLink, paymentReady, telephoneLink } from './payment.js';
import './style.css';

const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll('.service-card')];
const callPanel = $('#call-panel');
const dialog = $('#booking-dialog');
const nameInput = $('#customer-name');
let selectedService;
let qrGeneration = 0;

function selectService(id) {
  selectedService = services.find((service) => service.id === id);
  if (!selectedService) return;
  cards.forEach((card) => card.setAttribute('aria-pressed', String(card.dataset.service === id)));
  $('#selected-service').textContent = selectedService.name.toLowerCase();
  const link = telephoneLink(selectedService.phone);
  const callButton = $('#call-button');
  callButton.hidden = !link;
  if (link) callButton.href = link;
  else callButton.removeAttribute('href');
  $('#phone-number').textContent = link ? selectedService.phone : 'Phone number coming soon';
  callPanel.hidden = false;
  callPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function updatePayment() {
  const service = selectedService;
  const request = ++qrGeneration;
  const ready = paymentReady(service);
  const uri = makePaymentLink(service, nameInput.value);
  $('#booking-fee').textContent = ready ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(service.bookingFee) : 'Not available yet';
  $('#payment-unavailable').hidden = ready;
  $('#payment-prompt').hidden = !ready || Boolean(uri);
  $('#payment-options').hidden = true;
  $('#copy-status').textContent = '';
  if (!uri) return;
  try {
    const qr = await QRCode.toDataURL(uri, { width: 360, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#152921', light: '#ffffff' } });
    if (request !== qrGeneration || !dialog.open) return;
    $('#payment-qr').src = qr;
    $('#upi-id').textContent = service.upiId.trim();
    $('#pay-button').href = uri;
    $('#payment-options').hidden = false;
  } catch {
    if (request !== qrGeneration) return;
    $('#payment-unavailable').textContent = 'Payment options could not be prepared. Please contact our team.';
    $('#payment-unavailable').hidden = false;
  }
}

cards.forEach((card) => card.addEventListener('click', () => selectService(card.dataset.service)));
$('#open-booking').addEventListener('click', () => {
  if (!selectedService) return;
  $('#booking-service').textContent = selectedService.name;
  $('#payment-unavailable').textContent = "Payment details for this service aren't available yet. Please contact our team.";
  nameInput.value = '';
  dialog.showModal();
  updatePayment();
  nameInput.focus();
});
$('#close-booking').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { qrGeneration++; });
nameInput.addEventListener('input', updatePayment);
$('#copy-upi').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(selectedService.upiId.trim());
    $('#copy-status').textContent = 'UPI ID copied.';
  } catch {
    $('#copy-status').textContent = 'Could not copy. Please select the UPI ID to copy it.';
  }
});
