// config/pages.js — censo de pantallas del launcher/controlador (era Component.PAGES).
window.HF = window.HF || {}; HF.config = HF.config || {};

HF.config.PAGES = [
    ['home', 'Home'], ['search', 'Search'], ['country', 'Destination'],
    ['checkout', 'Checkout'], ['processing', 'Payment in validation'],
    ['payError', 'Payment error'], ['confirm', 'Confirmation'], ['purchases', 'Purchases'],
    ['notifications', 'Notifications'], ['coinsHistory', 'HolaCoins history'],
    ['esimDetail', 'eSIM detail'], ['history', 'History'], ['receipt', 'Receipt'],
    ['holacoins', 'HolaCoins'], ['referral', 'Referral'], ['profile', 'Profile'],
    ['personalInfo', 'Personal info'], ['settings', 'Settings'],
    ['plans', 'Monthly plans'], ['planCheckout', 'Plan checkout'], ['planTyp', 'Plan confirmed'],
    ['planFail', 'Plan payment failed'], ['planDetail', 'Plan eSIM details'], ['planCancel', 'Cancel plan'],
    ['planReceipts', 'Invoices and receipts'], ['cancelOrder', 'Cancel plan charge'],
    ['esimInstall', 'Install eSIM (iOS)'],
    ['login', 'Log in'], ['otp', 'Verification code'], ['language', 'Language'],
    ['deleteAccount', 'Delete account'], ['accountDeleted', 'Account deleted'],
    ['onboarding', 'Onboarding'], ['sysError', 'System error'],
    ['invoice', 'Invoice request'],
    ['support', 'Contact support'],
    ['howItWorks', 'How the eSIM works'], ['alwaysOnInfo', 'Always On benefit'], ['refunds', 'Refunds'],
    ['discounts', 'Discounts'], ['rewardsFaq', 'Rewards FAQs'], ['webview', 'Webview'],
  ];

// Presencia del nav = producción, verificada con capturas del 27 jul: sólo en las 4 pantallas
// raíz. Destination, Refer friends, Notifications, Checkout y el historial de HolaCoins NO lo
// llevan. Si algún día se amplía, basta añadir claves aquí (ver REQUIREMENTS.md, decisión 1).
HF.config.DETAIL_WITH_NAV = [];
