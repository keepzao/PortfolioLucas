// config/users.js — tipos de usuario del launcher (era Component.USER_TYPES).
window.HF = window.HF || {}; HF.config = HF.config || {};
HF.config.USERS = [
    { id: 'first', label: 'First open (app just downloaded)', hint: 'Nothing stored yet: splash, then the onboarding.' },
    { id: 'anon', label: 'No session', hint: 'Not logged in. Buying does not require an account.' },
    { id: 'new', label: 'Logged in, no purchases', hint: 'Has an account, has never bought. Purchases is empty.' },
    // Estado real de producción que faltaba: cuenta con compra y la eSIM sin instalar. No es
    // 'new' (ese no ha comprado) ni 'active' (ese ya la instaló), y lo necesitan la Home, Purchases,
    // la ficha de la eSIM, la instalación y —de ahí salió— recibir una transferencia.
    { id: 'pending', label: 'Logged in, eSIM pending to install', hint: 'Bought a trip and never installed it: Purchases shows it pending.' },
    { id: 'active', label: 'Logged in, active eSIMs', hint: 'A trip installed and in use — the default fixture.' },
  ];
