import QRCode from 'qrcode';
import { electricalShop, services } from './services.js';
import { makeAppPaymentLink, makePaymentLink, paymentReady, serviceQrImage, telephoneLink } from './payment.js';
import { translations } from './translations.js';
import './style.css';

const qrImages = import.meta.glob('./qr-images/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' });
const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll('.service-card')];
const dialog = $('#booking-dialog');
const nameInput = $('#customer-name');
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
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

function renderCards() {
  cards.forEach((card) => {
    const service = services.find((item) => item.id === card.dataset.service);
    if (!service) return;
    const link = telephoneLink(service.phone);
    const call = card.querySelector('.service-call');
    call.hidden = !link;
    if (link) call.href = link;
    else call.removeAttribute('href');
    card.querySelector('.service-call-unavailable').hidden = Boolean(link);
    card.querySelector('.phone-unavailable').hidden = Boolean(link);
    const image = card.querySelector('.service-image');
    image.hidden = !service.image;
    if (service.image) image.querySelector('img').src = service.image;
  });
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
  if (selectedService) $('#booking-service').textContent = serviceName(selectedService);
  $('#copy-status').textContent = copyStatus ? t(copyStatus) : '';
  if (dialog.open) updatePayment();
  try { localStorage.setItem('hcompany-language', language); } catch { /* Storage is optional. */ }
}

async function updatePayment() {
  const service = selectedService;
  const request = ++qrGeneration;
  const ready = paymentReady(service);
  const uri = makePaymentLink(service, nameInput.value);
  $('#booking-fee').textContent = ready ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(service.bookingFee) : t('notAvailable');
  $('#payment-unavailable').textContent = t(paymentError ? 'paymentError' : 'paymentUnavailable');
  $('#payment-unavailable').hidden = ready && !paymentError;
  $('#payment-prompt').hidden = !ready || Boolean(uri) || paymentError;
  $('#payment-options').hidden = true;
  try {
    const customQr = serviceQrImage(qrImages, service.id);
    $('#name-hint').hidden = Boolean(customQr);
    $('#custom-name-hint').hidden = !customQr;
    $('#custom-qr-hint').hidden = !customQr;
    if (!uri) return;
    const qr = customQr || await QRCode.toDataURL(uri, { width: 360, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#152921', light: '#ffffff' } });
    if (customQr) await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = resolve;
      image.onerror = reject;
      image.src = customQr;
    });
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = false;
    $('#payment-unavailable').hidden = true;
    $('#payment-qr').src = qr;
    $('#upi-id').textContent = service.upiId.trim();
    $('#pay-button').href = uri;
    $('#pay-button').hidden = isIOS;
    $('#ios-pay-options').hidden = !isIOS;
    if (isIOS) {
      $('#pay-phonepe').href = makeAppPaymentLink(service, nameInput.value, 'phonepe');
      $('#pay-googlepay').href = makeAppPaymentLink(service, nameInput.value, 'googlepay');
    }
    $('#payment-options').hidden = false;
  } catch {
    if (request !== qrGeneration || !dialog.open) return;
    paymentError = true;
    $('#payment-prompt').hidden = true;
    $('#payment-unavailable').textContent = t('paymentError');
    $('#payment-unavailable').hidden = false;
  }
}

renderCards();
const shopPhone = telephoneLink(electricalShop.phone);
$('#shop-call').hidden = !shopPhone;
if (shopPhone) $('#shop-call').href = shopPhone;
$('#shop-call-unavailable').hidden = Boolean(shopPhone);
$('#shop-phone-unavailable').hidden = Boolean(shopPhone);
cards.forEach((card) => card.querySelector('.service-book').addEventListener('click', () => {
  selectedService = services.find((service) => service.id === card.dataset.service);
  if (!selectedService) return;
  $('#booking-service').textContent = serviceName(selectedService);
  nameInput.value = '';
  $('#ios-choices').open = false;
  $('#other-upi-choice').open = false;
  paymentError = false;
  copyStatus = '';
  $('#copy-status').textContent = '';
  dialog.showModal();
  updatePayment();
  nameInput.focus();
}));
document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.language)));
$('#close-booking').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { qrGeneration++; });
document.addEventListener('touchstart', (event) => {
  if (document.activeElement !== nameInput) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], label[for="customer-name"]')) return;
  nameInput.blur();
}, { passive: true });
nameInput.addEventListener('keydown', (event) => { if (event.key === 'Enter') nameInput.blur(); });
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
