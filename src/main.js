import QRCode from 'qrcode';
import { services } from './services.js';
import { makePaymentLink, paymentReady, telephoneLink } from './payment.js';
import { translations } from './translations.js';
import './style.css';

const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll('.service-card')];
const callPanel = $('#call-panel');
const dialog = $('#booking-dialog');
const nameInput = $('#customer-name');
let selectedService;
let qrGeneration = 0;
let language = 'en';
let copyStatus = '';
let paymentError = false;

try {
  const savedLanguage = localStorage.getItem('hcompany-language');
  if (Object.hasOwn(translations, savedLanguage)) language = savedLanguage;
} catch { /* The site works without stored preferences. */ }

const t = (key) => translations[language][key];
const serviceName = (service) => t(service.id) || service.name;

function renderService() {
  if (!selectedService) return;
  cards.forEach((card) => card.setAttribute('aria-pressed', String(card.dataset.service === selectedService.id)));
  $('#selected-service').textContent = serviceName(selectedService);
  const link = telephoneLink(selectedService.phone);
  const callButton = $('#call-button');
  callButton.hidden = !link;
  if (link) callButton.href = link;
  else callButton.removeAttribute('href');
  $('#phone-number').textContent = link ? selectedService.phone : t('phoneUnavailable');
  callPanel.hidden = false;
}

function setLanguage(nextLanguage) {
  if (!Object.hasOwn(translations, nextLanguage)) return;
  language = nextLanguage;
  document.documentElement.lang = language;
  document.title = t('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-alt]').forEach((element) => { element.alt = t(element.dataset.i18nAlt); });
  document.querySelectorAll('[data-language]').forEach((button) => { button.setAttribute('aria-pressed', String(button.dataset.language === language)); });
  renderService();
  if (selectedService) $('#booking-service').textContent = serviceName(selectedService);
  $('#copy-status').textContent = copyStatus ? t(copyStatus) : '';
  if (dialog.open) updatePayment();
  try { localStorage.setItem('hcompany-language', language); } catch { /* Storage is optional. */ }
}

async function updatePayment() {
  const service = selectedService;
  const request = ++qrGeneration;
  const manualQr = typeof service.qrImage === 'string' ? service.qrImage.trim() : '';
  $('#name-hint').textContent = t(manualQr ? 'manualNameHint' : 'nameHint');
  const ready = paymentReady(service);
  const uri = makePaymentLink(service, nameInput.value);
  $('#booking-fee').textContent = ready ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(service.bookingFee) : t('notAvailable');
  $('#payment-unavailable').textContent = t(paymentError ? 'paymentError' : 'paymentUnavailable');
  $('#payment-unavailable').hidden = ready && !paymentError;
  $('#payment-prompt').hidden = !ready || Boolean(uri) || paymentError;
  $('#payment-options').hidden = true;
  if (!uri) return;
  try {
    const qr = await QRCode.toDataURL(uri, { width: 360, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#152921', light: '#ffffff' } });
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = false;
    $('#payment-unavailable').hidden = true;
    const qrImage = $('#payment-qr');
    const qrNotice = $('#qr-notice');
    qrNotice.hidden = !manualQr;
    qrNotice.textContent = manualQr ? t('manualQrNotice') : '';
    qrImage.onerror = manualQr ? () => {
      if (request !== qrGeneration || !dialog.open) return;
      qrImage.onerror = null;
      qrImage.src = qr;
      qrNotice.textContent = t('qrFallbackNotice');
    } : null;
    qrImage.src = manualQr || qr;
    $('#upi-id').textContent = service.upiId.trim();
    $('#pay-button').href = uri;
    $('#payment-options').hidden = false;
  } catch {
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = true;
    $('#payment-unavailable').textContent = t('paymentError');
    $('#payment-unavailable').hidden = false;
  }
}

cards.forEach((card) => card.addEventListener('click', () => {
  selectedService = services.find((service) => service.id === card.dataset.service);
  if (!selectedService) return;
  renderService();
  callPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}));
document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.language)));
$('#open-booking').addEventListener('click', () => {
  if (!selectedService) return;
  $('#booking-service').textContent = serviceName(selectedService);
  nameInput.value = '';
  paymentError = false;
  copyStatus = '';
  $('#copy-status').textContent = '';
  dialog.showModal();
  updatePayment();
  nameInput.focus();
});
$('#close-booking').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { qrGeneration++; });
nameInput.addEventListener('input', () => { copyStatus = ''; $('#copy-status').textContent = ''; paymentError = false; updatePayment(); });
$('#copy-upi').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(selectedService.upiId.trim());
    copyStatus = 'copied';
  } catch {
    copyStatus = 'copyFailed';
  }
  $('#copy-status').textContent = t(copyStatus);
});
setLanguage(language);
