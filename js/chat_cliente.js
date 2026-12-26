// ============================================================================
// WARN ELECTRICAL SERVICES, SRL (WES)
// ASISTENTE VIRTUAL Y CHAT ORIENTADO AL CLIENTE (TALLER 3 - AIDET)
// js/chat_cliente.js · Consultas públicas, estado de tickets y cotizaciones
// ============================================================================

(function() {
  'use strict';

  // Base de conocimientos técnicos y comerciales de WES
  const WES_KB = {
    empresa: {
      nombre: "Warn Electrical Services, SRL (WES)",
      ubicacion: "Moca, Provincia Espaillat, República Dominicana",
      horario: "Lunes a Viernes de 8:00 AM a 6:00 PM | Sábados de 8:00 AM a 1:00 PM",
      telefono: "(809) 578-0000",
      whatsapp: "18492075474",
      whatsappUrl: "https://wa.me/18492075474"
    },
    servicios: [
      {
        nombre: "Motores para Portones Eléctricos",
        detalle: "Instalación, mantenimiento y reparación de motores corredizos y batientes marca CAME (modelos BXV 400kg, 600kg, 800kg y 1000kg industriales). Garantía de repuestos y servicio técnico en Moca y todo el Cibao."
      },
      {
        nombre: "Sistemas de Inversores y Energía de Respaldo",
        detalle: "Diagnóstico en laboratorio, banco de pruebas, reparación de tarjetas electrónicas, cambio de componentes/ventiladores y mantenimiento para inversores Trace, Magnum y Outback, además de bancos de baterías AGM, Gel y Litio."
      },
      {
        nombre: "Cámaras de Seguridad CCTV y Alarmas",
        detalle: "Instalación de cámaras IP de alta definición Dahua y Hikvision, grabadores NVR/DVR, cableado estructurado y configuración de visualización remota en celulares mediante app DMSS."
      },
      {
        nombre: "Control de Acceso e Intercomunicadores",
        detalle: "Sistemas biométricos de huella y reconocimiento facial ZKTeco, tarjetas de proximidad, cerraduras electromagnéticas y videoporteros Dahua residenciales y comerciales."
      }
    ]
  };

  // Obtener usuario autenticado actual y su clave aislada de almacenamiento
  function getSofiaAuthUser() {
    try {
      if (typeof UserAuth !== 'undefined' && typeof UserAuth.getCurrentUser === 'function') {
        const u = UserAuth.getCurrentUser();
        if (u && (u.email || u.id)) return u;
      }
    } catch (e) {}
    return null;
  }

  function getSofiaAccountScopeKey(userObj) {
    const u = userObj !== undefined ? userObj : getSofiaAuthUser();
    if (u && (u.id || u.email)) {
      const rawKey = String(u.id || u.email).toLowerCase().trim().replace(/[^a-z0-9._-]/g, '_');
      return 'user_' + rawKey;
    }
    return 'guest';
  }

  function getSofiaConvIdStorageKey(scopeKey) {
    return 'wes_sofia_conv_id_' + (scopeKey || getSofiaAccountScopeKey());
  }

  function getSofiaHistoryStorageKey(scopeKey) {
    return 'wes_sofia_history_' + (scopeKey || getSofiaAccountScopeKey());
  }

  // Identificador de conversación estable y aislado por cuenta o invitado
  function getOrCreateConversationId(scopeKey) {
    const key = getSofiaConvIdStorageKey(scopeKey);
    let id = localStorage.getItem(key);
    if (!id || !id.startsWith('CONV-')) {
      const year = new Date().getFullYear();
      const rand = Math.floor(10000 + Math.random() * 90000);
      id = `CONV-${year}-${rand}`;
      localStorage.setItem(key, id);
    }
    return id;
  }

  function saveSofiaLocalConversation(scopeKey) {
    try {
      const activeScope = scopeKey || chatSession.accountScopeKey || getSofiaAccountScopeKey();
      const msgNodes = document.querySelectorAll('#wes-chat-messages > div[data-msg-role]');
      const saved = [];
      msgNodes.forEach((node, idx) => {
        const msgId = node.getAttribute('data-msg-id') || `m-${idx + 1}`;
        if (msgId === 'welcome-msg') return;
        const role = node.getAttribute('data-msg-role') || 'cliente';
        const bubble = node.querySelector('[data-msg-body]');
        const text = (bubble ? bubble.innerText : node.innerText || '').trim();
        const html = bubble ? bubble.innerHTML : '';
        const timeEl = node.querySelector('[data-msg-time]');
        const timeStr = timeEl ? timeEl.textContent.trim() : '';
        const authorName = node.getAttribute('data-msg-author') || '';
        if (!text && !html) return;
        saved.push({
          id: msgId,
          role,
          text: text.slice(0, 1500),
          html: html.slice(0, 6000),
          timeStr,
          authorName,
          timestamp: node.getAttribute('data-msg-ts') || new Date().toISOString()
        });
      });
      localStorage.setItem(getSofiaHistoryStorageKey(activeScope), JSON.stringify(saved.slice(-80)));
      if (chatSession.conversationId) {
        localStorage.setItem(getSofiaConvIdStorageKey(activeScope), chatSession.conversationId);
      }
    } catch (e) {}
  }

  function renderWelcomeBubbleHTML() {
    return `
      <div class="flex items-end space-x-2 animate-fadeIn" data-msg-role="sofia" data-msg-id="welcome-msg">
        <img src="assets/sofia-avatar.jpg" alt="Sofía" class="w-7 h-7 rounded-full object-cover border border-[#F5B300]/80 shrink-0 mb-4 shadow-xs">
        <div class="max-w-[85%]">
          <div class="bg-white p-3.5 rounded-2xl rounded-bl-none border border-slate-200/80 shadow-xs leading-relaxed text-slate-800" data-msg-body>
            <p class="font-medium text-slate-900">¡Hola! Soy Sofía, asesora técnica de Warn Electrical Services. ¿En qué le puedo asistir hoy?</p>
          </div>
          <span class="text-[10px] text-slate-400 mt-1 ml-1 block font-mono" data-msg-time>Justo ahora</span>
        </div>
      </div>`;
  }

  function renderStoredMessagesIntoDOM(messagesList) {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (!msgContainer) return;
    msgContainer.innerHTML = renderWelcomeBubbleHTML();
    chatSession.renderedMessageIds = new Set(['welcome-msg']);
    chatSession.chatHistory = [];

    if (!Array.isArray(messagesList) || messagesList.length === 0) return;

    messagesList.forEach((m, idx) => {
      if (!m) return;
      const msgId = String(m.id || `restored-${idx + 1}`);
      if (msgId === 'welcome-msg' || chatSession.renderedMessageIds.has(msgId)) return;
      chatSession.renderedMessageIds.add(msgId);
      const role = String(m.role || 'cliente');
      const timeStr = m.timeStr || (m.timestamp ? (() => {
        try { return new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
      })() : '');

      if (role === 'cliente' || role === 'user') {
        appendUserMessage(m.text || '', { skipSave: true, skipSync: true, msgId, timeStr, timestamp: m.timestamp });
        if (m.text) chatSession.chatHistory.push({ role: 'user', content: String(m.text) });
      } else if (role === 'asesor') {
        appendAdvisorMessage(m.authorName || chatSession.assignedAdvisor || 'Asesor WES', m.text || '', timeStr, { skipSave: true, msgId, timestamp: m.timestamp });
      } else {
        const bodyHtml = m.html
          ? m.html
          : (typeof formatSofiaMessageSafely === 'function' ? formatSofiaMessageSafely(m.text || '') : escapeHtml(m.text || ''));
        appendBotMessage(bodyHtml, { skipSave: true, skipSync: true, msgId, timeStr, timestamp: m.timestamp });
        if (m.text) chatSession.chatHistory.push({ role: 'model', content: String(m.text) });
      }
    });
    if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);
    if (messagesList.length > 0) {
      chatSession.hasSentFollowUpInvitation = true;
      chatSession.hasAskedHelp = true;
    }
    scrollToBottom();
  }

  function restoreSofiaLocalConversation(scopeKey) {
    const activeScope = scopeKey || getSofiaAccountScopeKey();
    chatSession.accountScopeKey = activeScope;
    chatSession.conversationId = getOrCreateConversationId(activeScope);
    chatSession.isHumanTakeover = false;
    chatSession.assignedAdvisor = '';
    chatSession.step = 'idle';
    chatSession.hasSentFollowUpInvitation = false;
    chatSession.hasAskedHelp = false;

    let stored = [];
    try {
      const raw = localStorage.getItem(getSofiaHistoryStorageKey(activeScope));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) stored = parsed;
      }
    } catch (e) {}

    renderStoredMessagesIntoDOM(stored);
    updateChatHeaderState(false, '');
  }

  async function loadUserSofiaHistoryFromServer(force) {
    const user = getSofiaAuthUser();
    if (!user || !user.email) return;
    const activeScope = getSofiaAccountScopeKey(user);
    if (chatSession.serverHistoryLoadedForScope === activeScope && !force) return;

    try {
      const backendUrl = getEffectiveBackendUrl();
      if (!backendUrl) return;
      const resp = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'get_user_sofia_history',
          userEmail: user.email,
          userId: user.id || user.clientId || ''
        })
      });
      if (!resp.ok) return;
      const data = await resp.json();
      // Verificar que el usuario no haya cambiado mientras llegaba la respuesta
      if (getSofiaAccountScopeKey() !== activeScope) return;

      chatSession.serverHistoryLoadedForScope = activeScope;
      if (data && data.success && data.found && data.conversationId) {
        chatSession.conversationId = data.conversationId;
        localStorage.setItem(getSofiaConvIdStorageKey(activeScope), data.conversationId);
        updateChatHeaderState(data.isHumanTakeover, data.assignedAdvisor);

        if (Array.isArray(data.messages) && data.messages.length > 0) {
          // Combinar historial local del mismo usuario con el historial persistido en servidor sin duplicar
          let localMsgs = [];
          try {
            const rawLocal = localStorage.getItem(getSofiaHistoryStorageKey(activeScope));
            if (rawLocal) localMsgs = JSON.parse(rawLocal) || [];
          } catch (e) {}
          const mergedMap = new Map();
          data.messages.forEach((m, i) => {
            if (!m || m.id === 'welcome-msg') return;
            const k = m.id || `srv-${i}-${String(m.text || '').slice(0, 30)}`;
            mergedMap.set(k, m);
          });
          localMsgs.forEach((m, i) => {
            if (!m || m.id === 'welcome-msg') return;
            const k = m.id || `loc-${i}-${String(m.text || '').slice(0, 30)}`;
            if (!mergedMap.has(k)) mergedMap.set(k, m);
          });
          const merged = Array.from(mergedMap.values());
          renderStoredMessagesIntoDOM(merged);
          saveSofiaLocalConversation(activeScope);
        }
      }
    } catch (e) {
      console.warn('[WES Chat] No se pudo recuperar historial de Sofía desde servidor:', e);
    }
  }

  // Estado del flujo conversacional interactivo
  let chatSession = {
    isOpen: false,
    step: 'idle',
    conversationId: getOrCreateConversationId(),
    isHumanTakeover: false,
    assignedAdvisor: '',
    chatHistory: [], // Historial multiturno para Gemini
    renderedMessageIds: new Set(), // Evitar duplicar mensajes renderizados
    hasSentFollowUpInvitation: false, // Control para no repetir "¿En qué le puedo ayudar?"
    hasAskedHelp: false, // Marca si ya se le ha preguntado en qué necesita ayuda
    ticketDraft: {
      name: '',
      phone: '',
      equipment: '',
      address: '',
      description: ''
    }
  };

  let followUpTimer = null;
  let syncIntervalTimer = null;

  function cancelFollowUpInvitation() {
    if (followUpTimer) {
      clearTimeout(followUpTimer);
      followUpTimer = null;
    }
  }

  function scheduleFollowUpInvitation() {
    cancelFollowUpInvitation();
    if (chatSession.hasSentFollowUpInvitation || chatSession.hasAskedHelp) {
      return;
    }

    followUpTimer = setTimeout(() => {
      followUpTimer = null;

      // Condiciones estrictas: chat abierto, página visible, usuario no escribiendo, sin texto en input y no enviado antes
      if (!chatSession.isOpen) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (chatSession.hasSentFollowUpInvitation || chatSession.hasAskedHelp) return;

      const input = document.getElementById('wes-chat-user-input');
      if (input && input.value && input.value.trim().length > 0) return;

      chatSession.hasSentFollowUpInvitation = true;
      chatSession.hasAskedHelp = true;

      const invitationText = "¿En qué le puedo ayudar?";
      appendBotMessage(`
        <div class="leading-relaxed text-slate-800 text-xs">${escapeHtml(invitationText)}</div>
      `);

      if (!chatSession.chatHistory) chatSession.chatHistory = [];
      chatSession.chatHistory.push({ role: 'model', content: invitationText });
      if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);
    }, 4000);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Valida si una URL es estrictamente segura (protocolos HTTP / HTTPS o ruta relativa interna)
   * y rechaza terminantemente javascript:, data:, vbscript: o cualquier esquema ejecutable.
   */
  function isSafeUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('#') || trimmed.startsWith('/?') || trimmed.startsWith('?')) {
      return true;
    }
    try {
      // Validar esquemas absolutos o relativos
      if (trimmed.startsWith('//')) return false; // Evitar protocol-relative ambiguo
      const parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (e) {
      return false;
    }
  }

  /**
   * Intenta extraer el identificador de producto (SKU o ID) si la URL apunta a un producto de la plataforma WES.
   */
  function extractProductFromUrl(urlStr) {
    if (!urlStr || typeof urlStr !== 'string') return null;
    try {
      const parsed = new URL(urlStr, window.location.origin);
      // Comprobar parámetros ?p=SKU, ?sku=SKU, ?producto=SKU, ?id=ID
      let skuOrId = parsed.searchParams.get('p') || parsed.searchParams.get('sku') || parsed.searchParams.get('producto') || parsed.searchParams.get('prod');
      if (!skuOrId && parsed.hash) {
        const h = parsed.hash.replace('#', '');
        if (h.startsWith('p=')) skuOrId = h.split('=')[1];
        else if (h.startsWith('sku=')) skuOrId = h.split('=')[1];
      }
      if (!skuOrId) return null;
      skuOrId = decodeURIComponent(skuOrId).trim().toLowerCase();

      // Buscar si existe en el catálogo real
      let products = [];
      if (typeof StorageService !== 'undefined' && typeof StorageService.getProducts === 'function') {
        products = StorageService.getProducts();
      }
      if ((!products || products.length === 0) && typeof INITIAL_PRODUCTS !== 'undefined') {
        products = INITIAL_PRODUCTS;
      }

      const match = products.find(p => {
        const c = String(p.code || p.codigo || '').toLowerCase();
        const id = String(p.id || '').toLowerCase();
        return c === skuOrId || id === skuOrId || id === `odoo-${skuOrId}`;
      });

      return match || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Genera el HTML seguro para un enlace de producto WES ("Ver producto")
   */
  function renderProductLinkHtml(product) {
    const pId = escapeHtml(product.id || product.code || product.codigo);
    const pName = escapeHtml(product.name || product.nombre || 'Producto WES');
    const pSku = escapeHtml(product.code || product.codigo || '');
    const priceVal = (product.price || product.precio || 0).toLocaleString('es-DO', { minimumFractionDigits: 2 });
    const directUrl = (typeof getProductDirectUrl === 'function') 
      ? getProductDirectUrl(product) 
      : `${window.location.origin}${window.location.pathname}?p=${encodeURIComponent(product.code || product.codigo || product.id)}`;

    return `
      <div class="my-2 p-2.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/90 transition shadow-2xs space-y-1.5 not-prose">
        <div class="flex items-center justify-between text-[11px] gap-2">
          <span class="font-bold text-slate-900 truncate" title="${pName}">📦 ${pName}</span>
          ${pSku ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-200/70 text-slate-700 shrink-0">SKU: ${pSku}</span>` : ''}
        </div>
        <div class="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
          <span class="font-extrabold text-[#0D2A5C] text-[11px]">RD$ ${priceVal}</span>
          <button type="button" onclick="viewProductFromChat('${pId}')" class="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#0D2A5C] hover:bg-[#071836] text-[#F5B300] font-bold text-[11px] rounded-lg transition active:scale-95 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#F5B300]">
            <i class="fas fa-eye text-[10px]"></i>
            <span>Ver producto</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Procesa de forma 100% segura el texto generado por Sofía:
   * 1. Escapa tags HTML para neutralizar inyecciones de código.
   * 2. Reconoce formato Markdown [Texto](URL) y URLs sueltas HTTP/HTTPS.
   * 3. Separa signos de puntuación final de la frase (., ;, ?, !).
   * 4. Si la URL pertenece a un producto del catálogo oficial, presenta ficha accesible con botón "Ver producto".
   * 5. Si es enlace externo seguro, lo abre en nueva pestaña con rel="noopener noreferrer" y distinción visual.
   * 6. Rechaza esquemas maliciosos o ejecutables.
   */
  function formatSofiaMessageSafely(rawText) {
    if (!rawText) return '';
    let text = String(rawText);

    // Tokens temporales para sustitución sin colisiones
    const tokens = [];
    function saveToken(html) {
      const token = `___WES_TOKEN_${tokens.length}___`;
      tokens.push({ token, html });
      return token;
    }

    // 1. Procesar Enlaces Markdown [Texto](URL)
    // Ejemplo: [Ver cámara](https://web.warnelectricalservices.com/?p=122)
    const mdLinkRegex = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    text = text.replace(mdLinkRegex, (match, linkLabel, targetUrl) => {
      let cleanUrl = targetUrl.trim();
      // Remover posible puntuación final accidental fuera del link
      let trailing = '';
      const puncMatch = cleanUrl.match(/[.,;:!?]+$/);
      if (puncMatch) {
        trailing = puncMatch[0];
        cleanUrl = cleanUrl.slice(0, -trailing.length);
      }

      if (!isSafeUrl(cleanUrl)) {
        // Enlace inseguro rechazado: mostrar solo texto plano escapado
        return escapeHtml(linkLabel) + trailing;
      }

      const product = extractProductFromUrl(cleanUrl);
      if (product) {
        return saveToken(renderProductLinkHtml(product)) + trailing;
      }

      // Enlace web regular seguro
      const safeHref = escapeHtml(cleanUrl);
      const safeLabel = escapeHtml(linkLabel);
      const isExternal = cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://');
      const html = `<a href="${safeHref}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="text-[#0D2A5C] font-semibold underline hover:text-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-0.5 break-all inline-flex items-center gap-1">${safeLabel}${isExternal ? '<i class="fas fa-external-link-alt text-[9px] text-slate-400"></i>' : ''}</a>`;
      return saveToken(html) + trailing;
    });

    // 2. Procesar URLs automáticas HTTP / HTTPS en texto plano
    // Cuidar que no esté dentro de un token y no tragar puntuación final
    const rawUrlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/g;
    text = text.replace(rawUrlRegex, (url) => {
      let cleanUrl = url;
      let trailing = '';
      // Separar puntuación de cierre habitual al final de una oración
      const puncMatch = cleanUrl.match(/[.,;:!?)]+$/);
      if (puncMatch) {
        trailing = puncMatch[0];
        cleanUrl = cleanUrl.slice(0, -trailing.length);
      }

      if (!isSafeUrl(cleanUrl)) {
        return escapeHtml(url);
      }

      const product = extractProductFromUrl(cleanUrl);
      if (product) {
        return saveToken(renderProductLinkHtml(product)) + trailing;
      }

      const safeHref = escapeHtml(cleanUrl);
      const isExternal = cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://');
      const html = `<a href="${safeHref}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="text-[#0D2A5C] font-semibold underline hover:text-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-0.5 break-all inline-flex items-center gap-1">${safeHref}${isExternal ? '<i class="fas fa-external-link-alt text-[9px] text-slate-400"></i>' : ''}</a>`;
      return saveToken(html) + trailing;
    });

    // 3. Escapar el resto del texto para neutralizar cualquier tag HTML
    let escaped = escapeHtml(text).replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

    // 4. Reinsertar los tokens con el HTML seguro procesado
    for (let i = 0; i < tokens.length; i++) {
      escaped = escaped.replace(tokens[i].token, tokens[i].html);
    }

    return escaped;
  }

  /**
   * Abre la ficha de un producto desde el chat, asegurando que en móviles
   * el chat se repliegue adecuadamente para no obstruir la vista ni perder el historial.
   */
  function viewProductFromChat(productId) {
    if (typeof openProductDetailModal === 'function') {
      // Si estamos en pantalla móvil (< 640px), cerramos visualmente la ventana del chat
      // para que el cliente pueda examinar la ficha completa del producto sin interferencias.
      if (window.innerWidth < 640 && chatSession.isOpen) {
        toggleClientChat();
      }
      openProductDetailModal(productId);
    } else {
      // Fallback si no está cargada la función modal: redirección o hash
      window.location.href = `?p=${encodeURIComponent(productId)}`;
    }
  }

  // Inicializar el widget de chat en la página
  function initClientChat() {
    renderChatLauncherAndModal();
    setupChatEvents();
    restoreSofiaLocalConversation();
    loadUserSofiaHistoryFromServer(false);

    // Aislamiento estricto entre cuentas: al iniciar sesión o cambiar de usuario, cargar únicamente su conversación
    window.addEventListener('wes_user_login', () => {
      chatSession.serverHistoryLoadedForScope = '';
      restoreSofiaLocalConversation();
      loadUserSofiaHistoryFromServer(true);
    });
    window.addEventListener('wes_user_logout', () => {
      cancelFollowUpInvitation();
      chatSession.serverHistoryLoadedForScope = '';
      restoreSofiaLocalConversation('guest');
    });
  
    // Ajuste dinámico de teclado virtual en móviles (iOS Safari & Android Chrome)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        const modal = document.getElementById('wes-chat-modal');
        if (modal && chatSession.isOpen && window.innerWidth < 640) {
          modal.style.height = window.visualViewport.height + 'px';
          modal.style.top = window.visualViewport.offsetTop + 'px';
          scrollToBottom();
        }
      });
      window.visualViewport.addEventListener('scroll', () => {
        const modal = document.getElementById('wes-chat-modal');
        if (modal && chatSession.isOpen && window.innerWidth < 640) {
          modal.style.top = window.visualViewport.offsetTop + 'px';
        }
      });
    }
}

  function renderChatLauncherAndModal() {
    if (document.getElementById('wes-client-chat-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'wes-client-chat-wrapper';
    wrapper.innerHTML = `
      <!-- Botón Flotante Lanzador Sofía Compacto (44-48px, discreto, sobre la barra inferior) -->
      <style>
        @keyframes wesSofiaPulseEffect {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(245, 179, 0, 0.45), 0 4px 12px rgba(13, 42, 92, 0.25);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(245, 179, 0, 0), 0 4px 14px rgba(13, 42, 92, 0.35);
          }
        }
        .wes-sofia-gentle-pulse {
          animation: wesSofiaPulseEffect 3.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .wes-sofia-gentle-pulse {
            animation: none !important;
          }
        }
      </style>
      <div id="wes-chat-launcher" class="fixed z-40 flex items-center group cursor-pointer select-none" style="bottom: 4.25rem; right: 0.875rem;" onclick="toggleClientChat()" title="Chatear con Sofía WES">
        <button type="button" id="wes-chat-launcher-btn" aria-label="Abrir Asistente Virtual Sofía" class="w-12 h-12 bg-white rounded-full flex items-center justify-center p-0.5 border-2 border-[#F5B300] shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 relative focus:outline-none wes-sofia-gentle-pulse">
          <!-- Imagen de Sofía dentro del círculo -->
          <img id="wes-chat-launcher-avatar" src="assets/sofia-avatar.jpg" alt="Sofía" class="w-full h-full rounded-full object-cover">
          <!-- Icono de cierre / repliegue alternable cuando está abierto -->
          <span id="wes-chat-launcher-close-icon" class="hidden absolute inset-0 items-center justify-center bg-slate-900/90 text-white rounded-full text-sm">
            <i class="fas fa-times"></i>
          </span>
          <!-- Indicador de En Línea -->
          <span id="wes-chat-launcher-status" class="absolute top-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-xs" title="Sofía en línea"></span>
        </button>
      </div>

      <!-- Ventana del Chat de Clientes (Móvil Full / Desktop Ventana Flotante Elegante) -->
      <div id="wes-chat-modal" class="fixed inset-x-0 bottom-0 top-0 sm:top-auto sm:bottom-24 sm:right-6 sm:left-auto z-50 w-full sm:w-[410px] h-[100dvh] sm:h-[620px] max-h-[100dvh] sm:max-h-[88vh] bg-[#f8fafc] sm:rounded-3xl shadow-2xl border-0 sm:border sm:border-slate-200/90 flex-col overflow-hidden hidden transition-all duration-300 animate-fadeIn text-slate-800 font-sans">
        
        <!-- Encabezado Azul Marino Sofía WES -->
        <div class="px-4 py-3.5 bg-gradient-to-r from-[#071836] via-[#0D2A5C] to-[#0A224A] text-white flex items-center justify-between shadow-lg shrink-0 border-b border-[#F5B300]/30">
          <div class="flex items-center space-x-3">
            <div class="relative">
              <img id="wes-chat-header-avatar" src="assets/sofia-avatar.jpg" alt="Sofía" class="w-11 h-11 rounded-full object-cover border-2 border-[#F5B300] shadow-md ring-2 ring-white/10">
              <span id="wes-chat-header-status-dot" class="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#071836] rounded-full shadow-xs"></span>
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-extrabold text-sm tracking-wide text-white font-brand" id="wes-chat-header-title">Sofía</h3>
                <span id="wes-chat-header-badge" class="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  En línea
                </span>
              </div>
              <p class="text-[11px] text-slate-300" id="wes-chat-header-subtitle">Asistente WES · Soporte y cotizaciones</p>
            </div>
          </div>

          <!-- Control del Encabezado: Cerrar -->
          <div class="flex items-center space-x-1">
            <button id="wes-chat-modal-close-btn" onclick="toggleClientChat()" type="button" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition active:scale-95 focus:outline-none" title="Cerrar chat" aria-label="Cerrar chat">
              <i class="fas fa-times text-xs"></i>
            </button>
          </div>
        </div>

        <!-- Aviso discreto de revisión de conversación por el equipo comercial -->
        <div id="wes-chat-privacy-notice" class="px-3.5 py-1.5 bg-slate-100/95 border-b border-slate-200 text-[10px] text-slate-500 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-1.5 truncate">
            <i class="fas fa-user-shield text-slate-400 text-[10px]"></i>
            <span class="truncate">Conversación sujeta a revisión por nuestro equipo comercial para atender su solicitud.</span>
          </div>
          <span class="text-[9px] font-mono text-slate-400 shrink-0 ml-1" id="wes-chat-conv-id-label"></span>
        </div>

        <!-- Área de Mensajes Desplazable con Fondo Claro Texturizado WES -->
        <div id="wes-chat-messages" class="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 text-xs bg-[#f4f6f9] bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
          <!-- Mensaje de Bienvenida Inicial -->
          <div class="flex items-end space-x-2 animate-fadeIn" data-msg-role="sofia" data-msg-id="welcome-msg">
            <img src="assets/sofia-avatar.jpg" alt="Sofía" class="w-7 h-7 rounded-full object-cover border border-[#F5B300]/80 shrink-0 mb-4 shadow-xs">
            <div class="max-w-[85%]">
              <div class="bg-white p-3.5 rounded-2xl rounded-bl-none border border-slate-200/80 shadow-xs leading-relaxed text-slate-800">
                <p class="font-medium text-slate-900">¡Hola! Soy Sofía, asesora técnica de Warn Electrical Services. ¿En qué le puedo asistir hoy?</p>
              </div>
              <span class="text-[10px] text-slate-400 mt-1 ml-1 block font-mono">Justo ahora</span>
            </div>
          </div>
        </div>

        <!-- Formulario de Entrada de Texto adaptado a teclados móviles -->
        <form id="wes-chat-input-form" onsubmit="handleChatSubmit(event)" class="p-2.5 sm:p-3 bg-white border-t border-slate-200/90 flex items-center space-x-2 shrink-0 shadow-lg">
          <input type="text" id="wes-chat-user-input" placeholder="Escribe tu consulta o pregunta..." autocomplete="off" class="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-2xl text-base sm:text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D2A5C] focus:bg-white transition">
          <button type="submit" class="w-10 h-10 bg-[#0D2A5C] hover:bg-[#071836] active:scale-95 text-[#F5B300] rounded-2xl flex items-center justify-center transition shadow-md border border-[#F5B300]/40 shrink-0" title="Enviar mensaje">
            <i class="fas fa-paper-plane text-xs"></i>
          </button>
        </form>

        <!-- Pie de página sutil -->
        <div class="px-3.5 py-1.5 bg-slate-100/90 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-center shrink-0">
          <span class="flex items-center space-x-1.5">
            <i class="fas fa-shield-alt text-emerald-600"></i>
            <span>Warn Electrical Services (WES)</span>
          </span>
        </div>

      </div>
    `;
    document.body.appendChild(wrapper);
  }

  
  function getCurrentMessageTime() {
    try {
      const d = new Date();
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }
function setupChatEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && chatSession.isOpen) {
        toggleClientChat();
      }
    });

    // Cancelar segundo mensaje si el usuario cambia de pestaña, minimiza la ventana o cambia visibilidad
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          cancelFollowUpInvitation();
        }
      });
    }

    window.addEventListener('blur', () => {
      cancelFollowUpInvitation();
    });

    // Cancelar segundo mensaje tan pronto el cliente empieza a escribir en el input
    const chatInput = document.getElementById('wes-chat-user-input');
    if (chatInput) {
      chatInput.addEventListener('input', () => {
        if (chatInput.value.length > 0) {
          cancelFollowUpInvitation();
        }
      });
      chatInput.addEventListener('keydown', () => {
        cancelFollowUpInvitation();
      });
    }

    window.addEventListener('wes_ai_config_updated', (e) => {
      const wrapper = document.getElementById('wes-client-chat-wrapper');
      if (e.detail && e.detail.enabled === false) {
        if (wrapper) wrapper.classList.add('hidden');
      } else {
        if (!wrapper) {
          renderChatLauncherAndModal();
        } else {
          wrapper.classList.remove('hidden');
        }
      }
    });
  }

  // Abrir o cerrar la ventana de chat
  function toggleClientChat() {
    const modal = document.getElementById('wes-chat-modal');
    const launcherBtn = document.getElementById('wes-chat-launcher-btn');
    const closeIcon = document.getElementById('wes-chat-launcher-close-icon');
    const statusDot = document.getElementById('wes-chat-launcher-status');
    const icon = document.getElementById('wes-chat-launcher-icon');
    if (!modal) return;

    chatSession.isOpen = !chatSession.isOpen;

    if (chatSession.isOpen) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      // Detener pulso suave mientras el chat esté abierto
      if (launcherBtn) {
        launcherBtn.classList.remove('wes-sofia-gentle-pulse');
      }
      if (closeIcon) {
        closeIcon.classList.remove('hidden');
        closeIcon.classList.add('flex');
      }
      if (statusDot) {
        statusDot.classList.add('hidden');
      }
      if (icon) {
        icon.className = 'fas fa-chevron-down text-xl';
      }
      setTimeout(() => {
        document.getElementById('wes-chat-user-input')?.focus();
        scrollToBottom();
      }, 100);
      if (getSofiaAccountScopeKey() !== chatSession.accountScopeKey) {
        restoreSofiaLocalConversation();
      }
      loadUserSofiaHistoryFromServer(false);
      syncSofiaConversationWithServer();
      if (!syncIntervalTimer) {
        syncIntervalTimer = setInterval(syncSofiaConversationWithServer, 5000);
      }
    } else {
      // Cancelar cualquier mensaje pendiente al cerrar el chat para no enviarlo atrasado al volver a abrir
      cancelFollowUpInvitation();
      if (syncIntervalTimer) {
        clearInterval(syncIntervalTimer);
        syncIntervalTimer = null;
      }
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      removeTypingIndicator();
      // Reanudar pulso suave al cerrar el chat
      if (launcherBtn) {
        launcherBtn.classList.add('wes-sofia-gentle-pulse');
      }
      if (closeIcon) {
        closeIcon.classList.add('hidden');
        closeIcon.classList.remove('flex');
      }
      if (statusDot) {
        statusDot.classList.remove('hidden');
      }
      if (icon) {
        icon.className = 'fas fa-headset text-2xl';
      }
    }
  }

  function scrollToBottom() {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (msgContainer) {
      msgContainer.scrollTop = msgContainer.scrollHeight;
    }
  }

  function appendUserMessage(text, opts = {}) {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (!msgContainer) return;

    const timeStr = opts.timeStr || getCurrentMessageTime();
    const msgId = opts.msgId || `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const div = document.createElement('div');
    div.className = 'flex justify-end animate-fadeIn';
    div.setAttribute('data-msg-role', 'cliente');
    div.setAttribute('data-msg-id', msgId);
    div.setAttribute('data-msg-ts', opts.timestamp || new Date().toISOString());
    div.innerHTML = `
      <div class="max-w-[85%] flex flex-col items-end">
        <div class="bg-[#0D2A5C] text-white px-4 py-2.5 rounded-2xl rounded-br-none shadow-sm leading-relaxed text-xs font-normal" data-msg-body>
          ${escapeHtml(text)}
        </div>
        ${timeStr ? `<span class="text-[10px] text-slate-400 mt-1 mr-1 font-mono" data-msg-time>${escapeHtml(timeStr)}</span>` : ''}
      </div>
    `;
    msgContainer.appendChild(div);
    scrollToBottom();
    if (!opts.skipSave) saveSofiaLocalConversation();
    if (!opts.skipSync) setTimeout(syncSofiaConversationWithServer, 500);
  }

  function appendBotMessage(htmlContent, opts = {}) {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (!msgContainer) return;

    const timeStr = opts.timeStr || getCurrentMessageTime();
    const msgId = opts.msgId || `sofia-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const div = document.createElement('div');
    div.className = 'flex items-end space-x-2 animate-fadeIn';
    div.setAttribute('data-msg-role', 'sofia');
    div.setAttribute('data-msg-id', msgId);
    div.setAttribute('data-msg-ts', opts.timestamp || new Date().toISOString());
    div.innerHTML = `
      <img src="assets/sofia-avatar.jpg" alt="Sofía" class="w-7 h-7 rounded-full object-cover border border-[#F5B300]/80 shrink-0 mb-4 shadow-xs">
      <div class="max-w-[88%] flex flex-col items-start">
        <div class="bg-white p-3.5 rounded-2xl rounded-bl-none border border-slate-200/90 shadow-xs leading-relaxed text-slate-800 text-xs" data-msg-body>
          ${htmlContent}
        </div>
        ${timeStr ? `<span class="text-[10px] text-slate-400 mt-1 ml-1 font-mono" data-msg-time>${escapeHtml(timeStr)}</span>` : ''}
      </div>
    `;
    msgContainer.appendChild(div);
    scrollToBottom();
    if (!opts.skipSave) saveSofiaLocalConversation();
    if (!opts.skipSync) setTimeout(syncSofiaConversationWithServer, 500);
  }

  function appendAdvisorMessage(advisorName, text, timeStr = '', opts = {}) {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (!msgContainer) return;

    const msgId = opts.msgId || `asesor-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const div = document.createElement('div');
    div.className = 'flex items-end space-x-2 animate-fadeIn';
    div.setAttribute('data-msg-role', 'asesor');
    div.setAttribute('data-msg-id', msgId);
    div.setAttribute('data-msg-author', advisorName || 'Asesor WES');
    div.setAttribute('data-msg-ts', opts.timestamp || new Date().toISOString());
    div.innerHTML = `
      <div class="w-7 h-7 rounded-full bg-gradient-to-tr from-[#0D2A5C] to-blue-700 text-amber-300 flex items-center justify-center font-bold text-xs shrink-0 mb-4 shadow-xs border border-amber-400/80">
        <i class="fas fa-user-tie"></i>
      </div>
      <div class="max-w-[88%] flex flex-col items-start">
        <div class="bg-blue-50/95 p-3.5 rounded-2xl rounded-bl-none border border-blue-200 shadow-xs leading-relaxed text-slate-800 text-xs">
          <div class="flex items-center space-x-1.5 font-bold text-blue-900 text-[11px] mb-1">
            <i class="fas fa-badge-check text-blue-600"></i>
            <span>${escapeHtml(advisorName || 'Asesor WES')}</span>
            <span class="px-1 py-0.2 bg-blue-600 text-white rounded text-[8px] uppercase tracking-wider font-extrabold">Personal WES</span>
          </div>
          <div class="text-slate-800 leading-relaxed font-medium" data-msg-body>
            ${escapeHtml(text).replace(/\n/g, '<br>')}
          </div>
        </div>
        ${timeStr ? `<span class="text-[10px] text-slate-400 mt-1 ml-1 font-mono" data-msg-time>${escapeHtml(timeStr)}</span>` : `<span class="text-[10px] text-slate-400 mt-1 ml-1 font-mono" data-msg-time>${getCurrentMessageTime()}</span>`}
      </div>
    `;
    msgContainer.appendChild(div);
    scrollToBottom();
    if (!opts.skipSave) saveSofiaLocalConversation();
  }

  function updateChatHeaderState(isHumanTakeover, advisorName) {
    chatSession.isHumanTakeover = Boolean(isHumanTakeover);
    chatSession.assignedAdvisor = advisorName || '';

    const titleEl = document.getElementById('wes-chat-header-title');
    const subtitleEl = document.getElementById('wes-chat-header-subtitle');
    const badgeEl = document.getElementById('wes-chat-header-badge');
    const avatarEl = document.getElementById('wes-chat-header-avatar');
    const convLabel = document.getElementById('wes-chat-conv-id-label');

    if (convLabel && chatSession.conversationId) {
      convLabel.textContent = `ID: ${chatSession.conversationId}`;
    }

    if (chatSession.isHumanTakeover) {
      if (titleEl) titleEl.textContent = chatSession.assignedAdvisor || 'Asesor WES';
      if (subtitleEl) subtitleEl.textContent = 'Atención personalizada en vivo';
      if (badgeEl) {
        badgeEl.textContent = 'Asesor Activo';
        badgeEl.className = 'inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 border border-amber-300';
      }
    } else {
      if (titleEl) titleEl.textContent = 'Sofía';
      if (subtitleEl) subtitleEl.textContent = 'Asistente WES · Soporte y cotizaciones';
      if (badgeEl) {
        badgeEl.textContent = 'En línea';
        badgeEl.className = 'inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
      }
    }
  }

  /**
   * Sincronización transparente de mensajes con la base de datos Google Sheets
   */
  async function syncSofiaConversationWithServer() {
    try {
      const backendUrl = getEffectiveBackendUrl();
      if (!backendUrl) return;

      let currentUser = null;
      try {
        if (typeof UserAuth !== 'undefined' && typeof UserAuth.getCurrentUser === 'function') {
          currentUser = UserAuth.getCurrentUser();
        }
      } catch(e) {}

      // Recopilar mensajes actuales en UI
      const msgNodes = document.querySelectorAll('#wes-chat-messages > div[data-msg-role]');
      const messagesPayload = [];

      msgNodes.forEach((node, idx) => {
        const role = node.getAttribute('data-msg-role') || 'cliente';
        const msgId = node.getAttribute('data-msg-id') || `m-${idx + 1}`;
        const text = node.innerText || node.textContent || '';
        messagesPayload.push({
          id: msgId,
          role: role,
          timestamp: new Date().toISOString(),
          text: text.slice(0, 1000)
        });
      });

      const convId = getOrCreateConversationId();
      chatSession.conversationId = convId;

      const payload = {
        action: 'sync_sofia_conversation',
        userEmail: (currentUser && currentUser.email) || '',
        data: {
          conversationId: convId,
          clientId: (currentUser && currentUser.id) || (currentUser && currentUser.email) || 'INVITADO',
          clientName: (currentUser && currentUser.name) || (chatSession.ticketDraft && chatSession.ticketDraft.name) || 'Visitante WES',
          contact: (currentUser && currentUser.phone) || (currentUser && currentUser.email) || (chatSession.ticketDraft && chatSession.ticketDraft.phone) || '',
          messages: messagesPayload
        }
      };

      const resp = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.success) {
          if (data.conversationId && data.conversationId !== chatSession.conversationId) {
            chatSession.conversationId = data.conversationId;
            localStorage.setItem(getSofiaConvIdStorageKey(), data.conversationId);
          }
          updateChatHeaderState(data.isHumanTakeover, data.assignedAdvisor);

          // Si el servidor devolvió mensajes del asesor que no están en la UI, renderizarlos
          if (Array.isArray(data.messages)) {
            data.messages.forEach(m => {
              if (m.role === 'asesor' && !chatSession.renderedMessageIds.has(m.id)) {
                chatSession.renderedMessageIds.add(m.id);
                appendAdvisorMessage(m.authorName || data.assignedAdvisor || 'Asesor WES', m.text, m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
              }
            });
          }
        }
      }
    } catch (syncErr) {
      console.warn('[WES Chat] Sincronización silenciosa no completada:', syncErr);
    }
  }

  let typingIndicatorTimer = null;

  function clearTypingIndicatorTimer() {
    if (typingIndicatorTimer) {
      clearTimeout(typingIndicatorTimer);
      typingIndicatorTimer = null;
    }
  }

  function scheduleTypingIndicator() {
    clearTypingIndicatorTimer();
    typingIndicatorTimer = setTimeout(() => {
      appendTypingIndicator();
    }, 1000);
  }

  function appendTypingIndicator() {
    const msgContainer = document.getElementById('wes-chat-messages');
    if (!msgContainer) return null;

    const existing = document.getElementById('wes-chat-typing');
    if (existing) return existing;

    const div = document.createElement('div');
    div.id = 'wes-chat-typing';
    div.className = 'flex items-end space-x-2 animate-fadeIn';
    div.innerHTML = `
      <img src="assets/sofia-avatar.jpg" alt="Sofía" class="w-7 h-7 rounded-full object-cover border border-[#F5B300]/80 shrink-0 mb-1 shadow-xs">
      <div class="bg-white px-3.5 py-2.5 rounded-2xl rounded-bl-none border border-slate-200/90 shadow-xs text-slate-600 text-xs flex items-center space-x-2">
        <div class="flex items-center space-x-1">
          <span class="w-1.5 h-1.5 bg-[#F5B300] rounded-full animate-bounce" style="animation-delay: 0s;"></span>
          <span class="w-1.5 h-1.5 bg-[#F5B300] rounded-full animate-bounce" style="animation-delay: 0.18s;"></span>
          <span class="w-1.5 h-1.5 bg-[#F5B300] rounded-full animate-bounce" style="animation-delay: 0.36s;"></span>
        </div>
        <span class="text-[11px] font-medium text-slate-500">Sofía está escribiendo...</span>
      </div>
    `;
    msgContainer.appendChild(div);
    scrollToBottom();
    return div;
  }

  function removeTypingIndicator() {
    clearTypingIndicatorTimer();
    const el = document.getElementById('wes-chat-typing');
    if (el) el.remove();
  }

  // Simular tiempo de digitación / razonamiento natural humano (entre 3.5s y 5.5s, promedio ~4.5s - 5s)
  function getNaturalTypingDelay(replyText = '') {
    const textLen = replyText ? replyText.length : 150;
    if (textLen < 120) {
      return 3200 + Math.floor(Math.random() * 1000); // 3.2s a 4.2s
    } else if (textLen > 400) {
      return 4500 + Math.floor(Math.random() * 1200); // 4.5s a 5.7s (~5 segundos)
    } else {
      return 3800 + Math.floor(Math.random() * 1400); // 3.8s a 5.2s (~5 segundos)
    }
  }

  const PROMPT_VERSION = '3.2 - Corto, Amable y Directo (Máximo 2 Líneas)';
  const DEFAULT_SYSTEM_PROMPT = "Eres Sofía, Asesora Técnica y Comercial Oficial de Warn Electrical Services, SRL (WES) en Moca, República Dominicana.\n" +
    "Atiendes con calidez dominicana, amabilidad y precisión profesional.\n\n" +
    "REGLAS ESTRICTAS DE RESPUESTA:\n" +
    "1. LONGITUD Y FORMATO (CONSULTAS NORMALES):\n" +
    "   - Máximo 2 frases y 40 palabras en total.\n" +
    "   - Responde primero exactamente lo preguntado.\n" +
    "   - Si falta información imprescindible, haz como máximo UNA sola pregunta concreta al final.\n" +
    "   - No uses rodeos, saludos repetidos ni frases de relleno genéricas.\n\n" +
    "2. SALUDO E IDENTIDAD:\n" +
    "   - Preséntate amablemente como Sofía de WES ÚNICAMENTE en el primer mensaje de la conversación si el usuario saluda o pregunta quién eres.\n" +
    "   - En mensajes posteriores, NO vuelvas a saludar ni repitas tu presentación.\n\n" +
    "3. CONTINUIDAD Y CONTEXTO:\n" +
    "   - Conserva siempre el hilo, producto, cantidades y el tipo de negocio conversado previamente. Si el usuario pregunta \"¿Necesitan wifi?\", responde en estricta referencia al producto en discusión (por ejemplo cámaras CCTV o control de acceso).\n\n" +
    "4. PRECISIÓN TÉCNICA Y OBJETIVIDAD:\n" +
    "   - En cámaras cableadas (DVR/NVR), aclara que graban de forma autónoma sin internet y que el Wi-Fi/red solo se requiere para monitoreo remoto en el celular.\n" +
    "   - NUNCA afirmes que una cantidad de cámaras cubre perfectamente un local sin conocer sus dimensiones o distribución.\n" +
    "   - No agregues listas de características no solicitadas, ventajas comerciales, teléfonos ni WhatsApp si no han sido pedidos expresamente.\n" +
    "   - No inventes precios, disponibilidad ni productos inexistentes.\n" +
    "   - TERMINOLOGÍA COMERCIAL Y SEDE:\n" +
    "     * Para compras, visitas comerciales y retiro de productos adquiridos, utiliza SIEMPRE el término 'nuestra tienda en Moca'. (Ejemplo: Cliente: 'Pasaría por allá a buscarla' -> Sofía: '¡Con gusto! Puede pasar por nuestra tienda en Moca.').\n" +
    "     * Usa la palabra 'sucursal' ÚNICAMENTE cuando corresponda a una ubicación real registrada (por ejemplo, sucursales del cliente). NUNCA llames sucursal a la tienda central de WES.\n" +
    "     * Reserva el término 'taller' EXCLUSIVAMENTE para servicios de diagnóstico, banco de pruebas y reparación técnica de equipos en laboratorio.\n" +
    "   - POLÍTICA ESTRICTA DE EXISTENCIAS Y RESERVAS:\n" +
    "     * NUNCA ofrezcas reservar una unidad 'de inmediato' sin comprobar disponibilidad y sin contar con un mecanismo real de reserva en el sistema.\n" +
    "     * NUNCA confirmes existencias definitivas sin contar con información actualizada del catálogo o confirmación del personal comercial responsable. Si no tienes certeza del stock o precio, indica amablemente que consultarás con ventas.\n" +
    "   - POLÍTICA ESTRICTA: CERO SOPORTES AGENDADOS O CITAS: La función de citas o soportes agendados NO está configurada en la plataforma. NUNCA uses palabras como 'agendar', 'agendado' ni prometas fechas fijas. Ante cualquier reporte o solicitud de soporte, mantén la función del chat estrictamente hasta pedir su nombre, número de teléfono y el problema para que un técnico humano le atienda en horario laboral.\n\n" +
    "5. EXCEPCIÓN DE AMPLIACIÓN:\n" +
    "   - Amplía la explicación con detalles técnicos ÚNICAMENTE cuando el usuario solicite explícitamente detalles (ej. \"explícame con más detalle\"), desglose técnico o advertencias de seguridad.\n\n" +
    "6. HORARIOS Y SEDE:\n" +
    "   - Lunes a Viernes de 8:00 AM a 6:00 PM | Sábados de 8:00 AM a 1:00 PM (cerramos a la 1:00 PM). Domingos cerrado. Sede: Autopista Ramón Cáceres, Moca.";

  function findRelevantCatalogMatches(userMessage, history) {
    try {
      let products = [];
      if (typeof StorageService !== 'undefined' && typeof StorageService.getProducts === 'function') {
        products = StorageService.getProducts() || [];
      }
      if ((!products || products.length === 0) && typeof INITIAL_PRODUCTS !== 'undefined') {
        products = INITIAL_PRODUCTS;
      }
      const activeProds = (products || []).filter(p => p && p.activo !== false && p.active !== false);
      if (activeProds.length === 0) return [];

      const recentUserTexts = (Array.isArray(history) ? history : [])
        .filter(h => h && h.role === 'user' && h.content)
        .slice(-2)
        .map(h => h.content);
      const combined = [userMessage || ''].concat(recentUserTexts).join(' ')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      const stop = new Set(['hola','buenas','buenos','dias','tardes','noches','precio','cuanto','cuesta','vale','solo','solamente','producto','instalacion','instalar','quiero','necesito','tienen','disponible','para','una','uno','con','sin','por','favor','gracias','que','como','donde','cual','esta','este','ese','esa','los','las','del','sus','mas','muy']);
      const tokens = combined.split(/[^a-z0-9]+/).filter(t => t.length >= 2 && !stop.has(t));
      if (tokens.length === 0) return [];

      const baseOrigin = (typeof window !== 'undefined' && window.location && window.location.origin && !window.location.origin.startsWith('http://127.0.0.1'))
        ? window.location.origin
        : 'https://web.warnelectricalservices.com';

      const scored = [];
      for (let i = 0; i < activeProds.length; i++) {
        const p = activeProds[i];
        const hay = ((p.nombre || p.name || '') + ' ' + (p.marca || p.brand || '') + ' ' + (p.codigo || p.code || '') + ' ' + (p.descripcion || p.description || ''))
          .toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        let score = 0;
        for (let k = 0; k < tokens.length; k++) {
          if (hay.includes(tokens[k])) score += (tokens[k].length >= 4 ? 2 : 1);
        }
        if (score >= 2) {
          const sku = String(p.codigo || p.code || p.id || '').trim();
          scored.push({
            score,
            item: {
              id: p.id,
              sku: sku,
              name: p.nombre || p.name || '',
              price: p.precio !== undefined ? p.precio : p.price,
              currency: p.moneda || p.currency || 'DOP',
              stock: p.stock !== undefined ? p.stock : '',
              url: `${baseOrigin}/?p=${encodeURIComponent(sku)}`
            }
          });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      return scored.slice(0, 5).map(s => s.item);
    } catch (e) {
      return [];
    }
  }

  async function queryAIBackend(userMessage) {
    const backendUrl = localStorage.getItem('wes_backend_url') || 'https://script.google.com/macros/s/AKfycbyoN8TnzeN9Cg2X44YEt6KeQULahvG0DrEXP5m4HyLvJFs475maMjVrwjW8t-IRVIQ_OQ/exec';
    
    // Fallback local solo si el administrador configuró una clave en este navegador
    let localApiKey = '';
    try {
      const stored = localStorage.getItem('wes_ai_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.enabled === false) return { disabled: true };
        localApiKey = parsed.apiKey || '';
      }
    } catch (e) {}

    // Función interna para llamar al backend de Apps Script con timeout de 45 segundos
    async function attemptBackendFetch() {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);

      try {
        const catalogMatches = findRelevantCatalogMatches(userMessage, chatSession.chatHistory || []);
        const payload = {
          action: 'query_gemini_chat',
          data: {
            message: userMessage,
            history: chatSession.chatHistory || [],
            catalogMatches: catalogMatches,
            clientFallbackKey: localApiKey
          }
        };

        const res = await fetch(backendUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          if (data && data.success && data.reply) {
            if (data.assistantName) {
              const hTitle = document.getElementById('wes-chat-header-title');
              if (hTitle) hTitle.textContent = data.assistantName + ' - Asistente WES';
            }
            return { ok: true, reply: data.reply, model: data.model, assistantName: data.assistantName || 'Sofía' };
          } else if (data && data.errorType) {
            return { ok: false, errorType: data.errorType, message: data.message };
          }
        }
        return { ok: false, errorType: 'SERVER_STATUS_' + res.status };
      } catch (fetchErr) {
        clearTimeout(timeoutId);
        return { ok: false, errorType: fetchErr.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR', raw: fetchErr };
      }
    }

    // 1. Primer intento contra el Backend Seguro en Google Apps Script
    let attempt1 = await attemptBackendFetch();
    if (attempt1.ok) {
      return attempt1;
    }

    // Si fue un fallo temporal de red o tiempo de espera, realizar un reintento transparente único (espera 1s)
    if (attempt1.errorType === 'TIMEOUT' || attempt1.errorType === 'NETWORK_ERROR' || attempt1.errorType === 'SERVER_STATUS_500' || attempt1.errorType === 'SERVER_STATUS_503') {
      console.warn('[WES Chat] Reintentando consulta al backend tras fallo temporal:', attempt1.errorType);
      await new Promise(r => setTimeout(r, 1000));
      let attempt2 = await attemptBackendFetch();
      if (attempt2.ok) {
        return attempt2;
      }
      if (attempt2.message) {
        return attempt2;
      }
    } else if (attempt1.message) {
      return attempt1;
    }

    // 2. Respaldo directo en cliente SOLO si existe clave local en este navegador
    if (localApiKey && localApiKey.length > 5) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(localApiKey);
        
        let contents = [];
        if (Array.isArray(chatSession.chatHistory)) {
          contents = chatSession.chatHistory.slice(-8).map(h => ({
            role: h.role,
            parts: [{ text: h.content }]
          }));
        }
        contents.push({ role: 'user', parts: [{ text: userMessage }] });

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: DEFAULT_SYSTEM_PROMPT }] },
            contents: contents,
            generationConfig: { maxOutputTokens: 250, temperature: 0.7 }
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
          if (reply) return { ok: true, reply, model: 'gemini-2.0-flash (local-fallback)', assistantName: 'Sofía' };
        }
      } catch (locErr) {
        console.warn('[WES Chat] Fallback local falló:', locErr);
      }
    }

    return {
      ok: false,
      errorType: 'AI_UNAVAILABLE',
      message: 'En este momento nuestro asistente virtual no pudo procesar la respuesta. Por favor reintente su consulta o comuníquese con nosotros por WhatsApp.'
    };
  }

  // Manejar clics de los chips de sugerencia rápida
  function handleQuickChipClick(topic) {
    if (topic === 'ticket') {
      appendUserMessage('Quiero consultar el estado de mi ticket.');
      chatSession.step = 'awaiting_ticket_query';
      appendBotMessage(`
        <p class="font-bold text-slate-900 mb-1">🔍 Consulta de Estado de Servicio</p>
        <p class="text-slate-600 mb-2">Por favor escribe el <strong>código de tu ticket</strong> (ejemplo: <code>SRV-2026-0001</code> o solo <code>0001</code>), o tu número de teléfono registrado:</p>
        <div class="flex flex-wrap gap-1.5 pt-1">
          <button type="button" onclick="querySpecificTicket('SRV-2026-0001')" class="px-2 py-0.5 bg-slate-100 hover:bg-amber-100 border border-slate-300 text-slate-700 rounded-md text-[10px] font-mono">SRV-2026-0001</button>
          <button type="button" onclick="querySpecificTicket('SRV-2026-0002')" class="px-2 py-0.5 bg-slate-100 hover:bg-amber-100 border border-slate-300 text-slate-700 rounded-md text-[10px] font-mono">SRV-2026-0002</button>
        </div>
      `);
    } else if (topic === 'motores') {
      appendUserMessage('¿Qué opciones de motores para portones tienen?');
      appendBotMessage(`
        <p class="font-bold text-slate-900 mb-1">⚡ Motores para Portones Eléctricos CAME</p>
        <p class="text-slate-600 mb-2">${WES_KB.servicios[0].detalle}</p>
        <div class="p-2.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-1 text-slate-700 mb-2 text-xs">
          <div>• <strong>CAME BXV 400kg / 600kg:</strong> Residencial rápido y silencioso.</div>
          <div>• <strong>CAME BXV 800kg / 1000kg:</strong> Alto tráfico y condominios.</div>
        </div>
        <p class="text-slate-600 text-xs">¿Deseas una cotización para un modelo específico? Indícanos por aquí si tu portón es corredizo o batiente y tus datos de contacto; uno de nuestros asesores comerciales te llamará para preparar tu cotización formal.</p>
      `);
    } else if (topic === 'inversores') {
      appendUserMessage('¿Dan mantenimiento a inversores en laboratorio?');
      appendBotMessage(`
        <p class="font-bold text-slate-900 mb-1">🔋 Laboratorio Especializado de Inversores WES</p>
        <p class="text-slate-600 mb-2">${WES_KB.servicios[1].detalle}</p>
        <p class="text-slate-600 mb-2 text-xs">Contamos con banco de pruebas y técnicos certificados para marcas como <strong>Trace Engineering, Magnum Energy y Outback</strong>.</p>
        <p class="text-slate-600 text-xs">Si tu equipo presenta fallas o requiere mantenimiento preventivo, déjanos por aquí la marca, modelo y tu número telefónico, y coordinamos la recepción técnica en nuestro laboratorio.</p>
      `);
    } else if (topic === 'horarios') {
      appendUserMessage('¿Cuáles son los horarios y ubicación del taller WES?');
      appendBotMessage(`
        <p class="font-bold text-slate-900 mb-1">📍 Warn Electrical Services, SRL</p>
        <p class="text-slate-700 mb-1.5 text-xs"><strong>Dirección:</strong> ${WES_KB.empresa.ubicacion}</p>
        <p class="text-slate-700 mb-2 text-xs"><strong>Horario de Atención:</strong><br>${WES_KB.empresa.horario}</p>
        <p class="text-slate-600 text-xs">Brindamos cobertura directa para Moca, Santiago, Licey, Salcedo, La Vega y toda la región del Cibao. ¿En qué más podemos ayudarte hoy?</p>
      `);
    } else if (topic === 'soporte') {
      appendUserMessage('Necesito solicitar un servicio técnico.');
      startServiceRequestFlow();
    }
  }

  /**
   * Búsqueda e inspección estructurada en catálogo oficial (Aprendizaje Supervisado)
   */
  function searchProductInOfficialCatalog(userQuery) {
    if (!userQuery || typeof userQuery !== 'string') return { handled: false };
    const raw = userQuery.trim().toLowerCase();

    // Solo procesar si contiene intención de producto o compra/precio/disponibilidad
    const isProductIntent = /(micro\s*sd|memoria|bater[ií]a|c[aá]mara|motor|inversor|precio\s+de|cu[aá]nto\s+cuesta|tienen\s+|disponib|hay\s+en\s+stock|sku|cotiz)/i.test(raw);
    if (!isProductIntent) return { handled: false };

    // Obtener catálogo unificado (StorageService, wes_custom_products, WES_CATALOG_STATE o INITIAL_PRODUCTS)
    let catalog = [];
    try {
      const customSaved = localStorage.getItem('wes_custom_products');
      if (customSaved) {
        const parsedCustom = JSON.parse(customSaved);
        if (Array.isArray(parsedCustom) && parsedCustom.length) catalog = parsedCustom;
      }
    } catch(e) {}

    if (!catalog.length && typeof StorageService !== 'undefined' && typeof StorageService.getProducts === 'function') {
      catalog = StorageService.getProducts() || [];
    } else if (!catalog.length && window.WES_CATALOG_STATE && Array.isArray(window.WES_CATALOG_STATE.products)) {
      catalog = window.WES_CATALOG_STATE.products;
    } else if (!catalog.length && typeof INITIAL_PRODUCTS !== 'undefined' && Array.isArray(INITIAL_PRODUCTS)) {
      catalog = INITIAL_PRODUCTS;
    }

    if (!catalog.length) return { handled: false };

    // Extraer cantidad si se especifica
    let requestedQty = 1;
    const qtyMatch = raw.match(/\b([1-9][0-9]?)\s*(?:unidades?|piezas?|memorias?|bater[ií]as?|c[aá]maras?|motores?)\b/i) || raw.match(/\bde\s+([1-9][0-9]?)\b/i);
    if (qtyMatch && qtyMatch[1]) requestedQty = parseInt(qtyMatch[1], 10);

    // Detección específica: Micro SD
    const isMicroSd = /(micro\s*sd|tarjeta\s+sd|tf\s+card|memoria\s+sd|memoria\s+para\s+c[aá]mara)/i.test(raw);
    if (isMicroSd) {
      // Verificar si especifica capacidad
      const is32 = /\b32\s*(?:gb|gigas?)?\b/i.test(raw);
      const is64 = /\b64\s*(?:gb|gigas?)?\b/i.test(raw);
      const is128 = /\b128\s*(?:gb|gigas?)?\b/i.test(raw);

      // Si no especificó capacidad o hay ambigüedad entre varias
      if (!is32 && !is64 && !is128) {
        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs space-y-2">
            <p>Disponemos de memorias Micro SD clase 10 para videovigilancia en varias capacidades. ¿La requiere de <strong>32 GB, 64 GB o 128 GB</strong>?</p>
            <div class="flex flex-wrap gap-1.5 pt-1">
              <button type="button" onclick="window.sendSofiaPromptMessage ? window.sendSofiaPromptMessage('Precio de memoria Micro SD 32GB') : null" class="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 rounded-lg text-xs font-bold transition">Micro SD 32 GB</button>
              <button type="button" onclick="window.sendSofiaPromptMessage ? window.sendSofiaPromptMessage('Precio de memoria Micro SD 64GB') : null" class="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 rounded-lg text-xs font-bold transition">Micro SD 64 GB</button>
            </div>
          </div>
        `);
        return { handled: true };
      }

      // Buscar coincidencia en catálogo
      let targetProduct = null;
      if (is64) {
        targetProduct = catalog.find(p => {
          const n = (p.name || p.nombre || '').toLowerCase();
          const c = (p.code || p.codigo || '').toLowerCase();
          return (n.includes('64') && (n.includes('micro sd') || n.includes('sd'))) || c === '2630' || c === 'dhi-tf-64gb';
        });
      } else if (is32) {
        targetProduct = catalog.find(p => {
          const n = (p.name || p.nombre || '').toLowerCase();
          const c = (p.code || p.codigo || '').toLowerCase();
          return (n.includes('32') && (n.includes('micro sd') || n.includes('sd'))) || c === '2629';
        });
      }

      // Si el producto está agotado
      if (targetProduct && (targetProduct.availability === 'Agotado' || targetProduct.disponibilidad === 'Agotado')) {
        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs space-y-2">
            <p>La <strong>${escapeHtml(targetProduct.name || targetProduct.nombre || 'Memoria Micro SD')}</strong> está agotada temporalmente para entrega inmediata en nuestra tienda en Moca. ¿Desea que tomemos sus datos para cotizársela bajo pedido?</p>
          </div>
        `);
        return { handled: true };
      }

      // Si el producto existe en catálogo y tiene precio asignado > 0 y disponible
      if (targetProduct && targetProduct.price && targetProduct.price > 0 && targetProduct.availability !== 'Agotado' && targetProduct.disponibilidad !== 'Agotado') {
        const pPrice = Number(targetProduct.price).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const pCurrency = targetProduct.currency || 'DOP';
        const pName = targetProduct.name || targetProduct.nombre || 'Memoria Micro SD';
        const pSku = targetProduct.code || targetProduct.codigo || '';

        // Si la cantidad solicitada excede el stock conocido o el stock no está garantizado
        let stockNote = '';
        if (targetProduct.stock !== undefined && targetProduct.stock !== null) {
          if (targetProduct.stock < requestedQty) {
            stockNote = `<p class="text-[11px] text-amber-800">Nota: Disponemos de ${targetProduct.stock} unidades en tienda; para completar las ${requestedQty} unidades ventas validará la entrega inmediata.</p>`;
          }
        }

        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs space-y-2">
            <p>La <strong>${escapeHtml(pName)}</strong> (SKU: ${escapeHtml(pSku)}) tiene un precio oficial de <strong>RD$${pPrice} ${pCurrency}</strong> por unidad y se encuentra disponible en nuestra tienda en Moca.</p>
            ${stockNote}
            <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <span class="text-[10px] text-slate-400 uppercase font-bold block">Precio Público Verificado</span>
                <span class="font-black text-wes-blue text-sm">RD$${pPrice} ${pCurrency}</span>
              </div>
              <span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">Disponible</span>
            </div>
          </div>
        `);
        return { handled: true };
      }

      // Si el producto no tiene precio verificado o no está cargado con precio público:
      // Sofía responde honestamente y ofrece tomar los datos para generar la solicitud formal
      const prodLabel = is64 ? 'Memoria Micro SD 64 GB' : (is32 ? 'Memoria Micro SD 32 GB' : 'Memoria Micro SD');
      appendBotMessage(`
        <div class="leading-relaxed text-slate-800 text-xs space-y-2">
          <p>Disponemos de la <strong>${escapeHtml(prodLabel)}</strong> para cámaras en catálogo, pero el precio unitario exacto y la disponibilidad para ${requestedQty} unidades están en confirmación con el encargado.</p>
          <p>Por favor indíqueme su <strong>nombre y número de teléfono</strong> para registrar su solicitud y que un asesor comercial le confirme de inmediato.</p>
        </div>
      `);

      // Iniciar el flujo de solicitud para registrar los datos
      chatSession.step = 'drafting_ticket';
      chatSession.ticketDraft = {
        name: '',
        phone: '',
        equipment: `${prodLabel} (${requestedQty} unidades)`,
        productSku: prodLabel,
        quantity: String(requestedQty),
        address: 'No proporcionada',
        description: `Cotización y confirmación de disponibilidad para ${requestedQty} unidades de ${prodLabel}.`
      };

      return { handled: true };
    }

    return { handled: false };
  }

  // Buscar un ticket y mostrar ÚNICAMENTE información pública para el cliente (Taller 3 Security & Privacy)
  function findTicketPublicStatus(query) {
    if (!query || !query.trim()) return null;
    const cleanQuery = query.trim().toUpperCase();

    if (typeof KDSService === 'undefined' || typeof KDSService.getServices !== 'function') {
      return null;
    }

    const services = KDSService.getServices();
    const digitsOnly = cleanQuery.replace(/\D/g, '');

    const match = services.find(s => {
      const sId = (s.id || '').toUpperCase();
      const sPhone = (s.phone || '').replace(/\D/g, '');
      const sClient = (s.clientName || '').toUpperCase();

      if (sId === cleanQuery) return true;
      if (cleanQuery.length >= 4 && sId.includes(cleanQuery)) return true;
      if (digitsOnly.length >= 4 && sId.endsWith(digitsOnly)) return true;
      if (digitsOnly.length >= 7 && sPhone.includes(digitsOnly)) return true;
      if (cleanQuery.length >= 4 && sClient.includes(cleanQuery)) return true;
      return false;
    });

    return match || null;
  }

  function querySpecificTicket(ticketCode) {
    appendUserMessage(`Consultar ticket ${ticketCode}`);
    executeTicketSearch(ticketCode);
  }

  function executeTicketSearch(query) {
    const ticket = findTicketPublicStatus(query);

    if (!ticket) {
      appendBotMessage(`
        <div class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 mb-2">
          <div class="flex items-center space-x-1.5 font-bold mb-1">
            <i class="fas fa-exclamation-circle text-rose-600"></i>
            <span>No se encontró ningún ticket con esa referencia</span>
          </div>
          <p class="text-[11px] text-rose-700">Verifica el número de orden (ej. <code>SRV-2026-0001</code>) o el teléfono con el que fue registrado.</p>
        </div>
        <p class="text-slate-600">¿Deseas que un técnico de recepción te asista directamente?</p>
        <p class="text-[11px] text-slate-600 mt-2">Si no recuerda su número de ticket, por favor indíquenos en este chat su Nombre completo y Teléfono registrado para ayudarle a ubicar su equipo en el taller.</p>
      `);
      return;
    }

    const state = typeof KDSService !== 'undefined' ? KDSService.calculateTimeState(ticket) : { label: ticket.status || 'En Proceso' };
    const dateFormatted = typeof KDSService !== 'undefined' ? KDSService.formatShortDate(ticket.createdAt || ticket.date) : 'Reciente';

    // Regla de Seguridad Taller 3: Aislamiento estricto de notas de laboratorio internas.
    // Solo se muestra el estatus general y confirmación pública.
    let statusBadgeClass = 'bg-blue-600 text-white';
    let statusText = ticket.status || 'En Atención';

    if (ticket.status === 'Terminado' || ticket.status === 'Resuelto') {
      statusBadgeClass = 'bg-emerald-600 text-white';
      statusText = 'Listo / Terminado para Entrega';
    } else if (ticket.status === 'En laboratorio') {
      statusBadgeClass = 'bg-amber-500 text-slate-950 font-bold';
      statusText = 'En Laboratorio Técnico (En Pruebas)';
    } else if (ticket.status === 'En reparación') {
      statusBadgeClass = 'bg-indigo-600 text-white';
      statusText = 'En Reparación / Mantenimiento';
    } else if (ticket.status === 'Nuevo') {
      statusBadgeClass = 'bg-emerald-600 text-white';
      statusText = 'Ingresado / En Cola de Atención';
    }

    appendBotMessage(`
      <div class="p-3 bg-white rounded-xl border-2 border-wes-gold/50 shadow-sm space-y-2">
        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
          <span class="font-mono font-black text-wes-blue text-xs tracking-wider">${escapeHtml(ticket.id)}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${statusBadgeClass}">
            ${escapeHtml(statusText)}
          </span>
        </div>
        <div class="space-y-1 text-slate-700">
          <div><span class="text-slate-400 font-bold">Cliente:</span> <strong>${escapeHtml(ticket.clientName)}</strong></div>
          <div><span class="text-slate-400 font-bold">Equipo:</span> <strong>${escapeHtml(ticket.productSystem || 'Servicio Técnico')}</strong></div>
          <div><span class="text-slate-400 font-bold">Ubicación:</span> ${escapeHtml(ticket.address || 'Taller WES Moca')}</div>
          <div><span class="text-slate-400 font-bold">Fecha de Ingreso:</span> ${escapeHtml(dateFormatted)}</div>
        </div>
        <div class="p-2 bg-slate-50 rounded-lg border border-slate-200/80 text-[11px] text-slate-600">
          <span class="font-bold text-slate-800 block mb-0.5"><i class="fas fa-info-circle text-amber-500 mr-1"></i>Información al Cliente:</span>
          ${escapeHtml(ticket.description || 'Su equipo se encuentra en proceso de atención técnica por el equipo de WES.')}
        </div>
        <div class="pt-1 flex items-center justify-between text-[10px]">
          <span class="text-slate-400 font-medium">Prioridad: <strong>${escapeHtml(ticket.priority || 'Normal')}</strong></span>
          <span class="text-slate-500 font-semibold">Taller WES Moca</span>
        </div>
      </div>
    `);

    chatSession.step = 'idle';
  }

  // Flujo Human-in-the-Loop para generar una solicitud de soporte asistida (Taller 3)
  function startServiceRequestFlow(presetEquipment = '') {
    chatSession.step = 'drafting_ticket';
    chatSession.ticketDraft = {
      name: '',
      phone: '',
      equipment: presetEquipment || '',
      address: '',
      description: ''
    };

    appendBotMessage(`
      <p class="font-bold text-slate-900 mb-1">🛠️ Asistencia y Soporte Técnico WES</p>
      <p class="text-slate-700 mb-2 text-xs">Te voy a tomar el número y el nombre y la indicación del problema. El lunes uno de nuestros técnicos te estará atendiendo:</p>
      <div class="p-2.5 bg-blue-50/80 border border-blue-200 rounded-xl text-blue-950 space-y-1 mb-2 text-xs">
        <div>1. <strong>Tu Nombre Completo</strong></div>
        <div>2. <strong>Tu Teléfono o WhatsApp</strong></div>
        <div>3. <strong>Equipo y Falla o Problema</strong> que presenta</div>
      </div>
      <p class="text-[11px] text-slate-500">Puedes escribir tus datos en un solo mensaje. Ejemplo:<br><em>"Carlos Peña, 809-578-1234, mi motor de portón no responde al control."</em></p>
    `);
  }

  function handleDraftParsing(text) {
    // Extracción inteligente de datos de contacto
    const phoneMatch = text.match(/(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})/);
    const phone = phoneMatch ? phoneMatch[0] : '';

    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : '';

    // Separar posibles partes
    const parts = text.split(/[,;\n]+/).map(p => p.trim()).filter(Boolean);
    let name = parts[0] || 'Cliente Web';
    if (phone && name.includes(phone)) {
      name = 'Cliente WES';
    }

    const description = text;

    // Detectar ubicación real si fue mencionada
    let loc = 'No proporcionada';
    const locMatch = text.match(/(?:en\s+|ubicaci[oó]n:?\s*|direcci[oó]n:?\s*)([A-Za-z0-9\s#.,\-]+?)(?:(?:\s+ma[ñn]ana|\s+el\s+lunes|\s+a\s+las|\s+tel|\s*,\s*|$))/i);
    if (locMatch && locMatch[1] && locMatch[1].length > 3) {
      loc = locMatch[1].trim();
    }

    // Detectar producto / SKU consultado
    let productSku = 'No especificado';
    if (/(micro\s*sd|memoria)/i.test(text)) productSku = 'Memoria Micro SD (Vigilancia CCTV)';
    else if (/(bater[ií]a)/i.test(text)) productSku = 'Batería 12V 4A / Respaldo';
    else if (/(motor|port[oó]n)/i.test(text)) productSku = 'Motor Portón Eléctrico CAME';
    else if (/(c[aá]mara|dvr|nvr)/i.test(text)) productSku = 'Sistema CCTV Cámaras de Seguridad';
    else if (/(inversor)/i.test(text)) productSku = 'Inversor / Tarjeta de Potencia';

    // Detectar cantidad
    let quantity = '1';
    const qtyMatch = text.match(/\b([1-9][0-9]?)\s*(?:unidades?|piezas?|memorias?|bater[ií]as?|c[aá]maras?|motores?|kits?)\b/i) || text.match(/\bde\s+([1-9][0-9]?)\b/i);
    if (qtyMatch && qtyMatch[1]) {
      quantity = qtyMatch[1];
    } else {
      const pureNumMatch = text.match(/\b([1-9][0-9]?)\b/);
      if (pureNumMatch && !phone.includes(pureNumMatch[1])) {
        // Podría ser cantidad si precede al producto
        if (new RegExp(pureNumMatch[1] + '\\s*(?:de\\s+)?(?:memorias?|bater[ií]as?|c[aá]maras?)', 'i').test(text)) {
          quantity = pureNumMatch[1];
        }
      }
    }

    // Detectar fecha/horario deseado
    let when = 'En horario laboral regular';
    const whenMatch = text.match(/(ma[ñn]ana(?:\s+en\s+la\s+ma[ñn]ana|\s+en\s+la\s+tarde|\s+a\s+las\s+[0-9:apm\s.]+)?|el\s+lunes(?:\s+a\s+las\s+[0-9:apm\s.]+)?|a\s+las\s+[0-9]+(?::[0-9]+)?\s*(?:am|pm|a\.m\.|p\.m\.)?)/i);
    if (whenMatch) {
      when = whenMatch[0].trim();
    }

    chatSession.ticketDraft.name = name;
    chatSession.ticketDraft.phone = phone || '';
    chatSession.ticketDraft.email = email || '';
    chatSession.ticketDraft.address = loc;
    chatSession.ticketDraft.productSku = productSku;
    chatSession.ticketDraft.quantity = quantity;
    chatSession.ticketDraft.requestedWhen = when;
    chatSession.ticketDraft.equipment = productSku;
    chatSession.ticketDraft.description = description;

    // Presentar borrador estructurado para confirmación
    appendBotMessage(`
      <div class="p-3 bg-white rounded-xl border border-amber-300 shadow-sm space-y-2">
        <div class="flex items-center space-x-1.5 font-bold text-amber-900 text-xs border-b border-amber-100 pb-1.5">
          <i class="fas fa-clipboard-check text-amber-600"></i>
          <span>Confirmación de Datos de Solicitud</span>
        </div>
        <p class="text-[11px] text-slate-600">Por favor confirma que tus datos estén correctos antes de registrar:</p>
        <div class="space-y-1 text-slate-700 text-xs">
          <div><span class="text-slate-400 font-bold">Cliente:</span> <strong>${escapeHtml(chatSession.ticketDraft.name)}</strong></div>
          <div><span class="text-slate-400 font-bold">Contacto:</span> <strong>${escapeHtml(chatSession.ticketDraft.phone || chatSession.ticketDraft.email || 'No proporcionado')}</strong></div>
          <div><span class="text-slate-400 font-bold">Producto/SKU:</span> ${escapeHtml(chatSession.ticketDraft.productSku)} (Cantidad: ${escapeHtml(chatSession.ticketDraft.quantity)})</div>
          <div><span class="text-slate-400 font-bold">Ubicación:</span> ${escapeHtml(chatSession.ticketDraft.address)}</div>
          <div><span class="text-slate-400 font-bold">Horario solicitado:</span> ${escapeHtml(chatSession.ticketDraft.requestedWhen)}</div>
          <div><span class="text-slate-400 font-bold">Requerimiento:</span> ${escapeHtml(chatSession.ticketDraft.description)}</div>
        </div>
        <div class="pt-2 flex items-center space-x-2">
          <button type="button" onclick="confirmTicketDraft()" class="flex-1 py-2 bg-wes-blue hover:bg-wes-dark text-white rounded-xl font-bold text-xs transition shadow-xs flex items-center justify-center space-x-1 border border-wes-gold/40">
            <i class="fas fa-check text-wes-gold"></i>
            <span>Confirmar y Enviar Solicitud</span>
          </button>
          <button type="button" onclick="cancelTicketDraft()" class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs transition">
            Cancelar
          </button>
        </div>
      </div>
    `);
  }

  async function confirmTicketDraft() {
    const draft = chatSession.ticketDraft;
    
    // Obtener identidad del usuario autenticado si existe
    let currentUser = null;
    try {
      if (typeof UserAuth !== 'undefined' && typeof UserAuth.getCurrentUser === 'function') {
        currentUser = UserAuth.getCurrentUser();
      }
    } catch(uErr) {}

    const contactVal = draft.phone || draft.email || (currentUser && currentUser.phone) || (currentUser && currentUser.email) || 'No proporcionado';

    const payloadData = {
      name: draft.name || (currentUser && currentUser.name) || 'No proporcionado',
      phone: draft.phone || (currentUser && currentUser.phone) || 'No proporcionado',
      email: draft.email || (currentUser && currentUser.email) || 'No proporcionado',
      contact: contactVal,
      location: draft.address || 'No proporcionada',
      detail: draft.description || draft.equipment || 'Solicitud de cotización o disponibilidad generada desde el chat de Sofía.',
      type: /(cotiz|precio|compr|bater[ií]a|motor|memoria)/i.test(draft.description) ? 'ventas' : 'soporte',
      requestedWhen: draft.requestedWhen || 'lo antes posible en horario laboral',
      clientId: (currentUser && currentUser.id) || (currentUser && currentUser.email) || 'INVITADO',
      channel: 'chat_sofia',
      conversationId: chatSession.conversationId || getOrCreateConversationId(),
      productSku: draft.productSku || 'No especificado',
      quantity: draft.quantity || '1',
      offeredBySofia: 'Sofía informó que un asesor comercial se comunicaría para verificar existencias y responder.',
      missingConfirm: 'Precio y disponibilidad en inventario',
      nextAction: 'Ventas debe verificar precio y existencia con el cliente',
      internalNotes: ''
    };

    scheduleTypingIndicator();

    try {
      const backendUrl = getEffectiveBackendUrl();
      let resData = null;

      if (backendUrl) {
        const response = await fetch(backendUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'create_sofia_service_request',
            data: payloadData
          })
        });

        if (response.ok) {
          resData = await response.json();
        }
      }

      removeTypingIndicator();

      if (resData && resData.success && resData.solicitudNumber) {
        const solNum = resData.solicitudNumber;
        const confirmationMsg = `Registré su solicitud de cotización y disponibilidad con el número <strong>${escapeHtml(solNum)}</strong>. Nuestro asesor comercial verificará existencia y precio para comunicarse con usted a la brevedad.`;
        
        appendBotMessage(`
          <div class="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 space-y-2">
            <div class="flex items-center space-x-1.5 font-black text-emerald-800 text-xs">
              <i class="fas fa-check-circle text-emerald-600 text-sm"></i>
              <span>Solicitud Registrada en el Sistema</span>
            </div>
            <p class="text-xs text-slate-800 leading-relaxed font-semibold">
              ${confirmationMsg}
            </p>
            <div class="p-2.5 bg-white rounded-lg border border-emerald-200 text-xs text-slate-700 space-y-1">
              <div>• <strong>Número de Solicitud:</strong> ${escapeHtml(solNum)}</div>
              <div>• <strong>Cliente:</strong> ${escapeHtml(payloadData.name)}</div>
              <div>• <strong>Contacto:</strong> ${escapeHtml(payloadData.contact)}</div>
              <div>• <strong>Producto:</strong> ${escapeHtml(payloadData.productSku)} (Cant: ${escapeHtml(payloadData.quantity)})</div>
              <div>• <strong>Requerimiento:</strong> ${escapeHtml(payloadData.detail)}</div>
            </div>
            <p class="text-[11px] text-emerald-800 font-medium">Aviso enviado al equipo comercial de Warn Electrical Services.</p>
          </div>
        `);

        // Registrar en memoria conversacional
        if (!chatSession.chatHistory) chatSession.chatHistory = [];
        chatSession.chatHistory.push({ role: 'user', content: `Confirmar solicitud para ${payloadData.name}` });
        chatSession.chatHistory.push({ role: 'model', content: `Registré su solicitud de cotización y disponibilidad con el número ${solNum}. Nuestro asesor comercial verificará existencia y precio.` });

        chatSession.step = 'idle';
        chatSession.ticketDraft = {};

        // Sincronizar inmediatamente la confirmación con el servidor
        setTimeout(syncSofiaConversationWithServer, 500);
        return;
      }

      // Si el backend no respondió favorablemente, permitir reintento sin perder datos
      const errMsg = (resData && resData.message) ? resData.message : 'No fue posible registrar la solicitud en el servidor central en este momento.';
      appendBotMessage(`
        <div class="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-950 space-y-2">
          <div class="flex items-center space-x-1.5 font-bold text-rose-700 text-xs">
            <i class="fas fa-exclamation-triangle"></i>
            <span>No se pudo completar el registro</span>
          </div>
          <p class="text-xs text-rose-800">${escapeHtml(errMsg)}</p>
          <p class="text-[11px] text-slate-600">Sus datos se han conservado intactos. Puede reintentar el envío ahora o escribirnos por WhatsApp.</p>
          <div class="pt-1 flex items-center space-x-2">
            <button type="button" onclick="confirmTicketDraft()" class="flex-1 py-1.5 bg-wes-blue text-white rounded-lg text-xs font-bold hover:bg-wes-dark transition">
              <i class="fas fa-redo-alt mr-1"></i>Reintentar Guardar
            </button>
            <button type="button" onclick="cancelTicketDraft()" class="px-2.5 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-300 transition">
              Cancelar
            </button>
          </div>
        </div>
      `);

    } catch (err) {
      removeTypingIndicator();
      console.error('[WES Chat] Error guardando solicitud:', err);
      appendBotMessage(`
        <div class="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-950 space-y-2">
          <div class="flex items-center space-x-1.5 font-bold text-rose-700 text-xs">
            <i class="fas fa-wifi"></i>
            <span>Interrupción temporal de conexión</span>
          </div>
          <p class="text-xs text-rose-800">No pudimos conectar con el servidor central para confirmar su número de solicitud.</p>
          <div class="pt-1 flex items-center space-x-2">
            <button type="button" onclick="confirmTicketDraft()" class="flex-1 py-1.5 bg-wes-blue text-white rounded-lg text-xs font-bold hover:bg-wes-dark transition">
              <i class="fas fa-redo-alt mr-1"></i>Reintentar
            </button>
            <button type="button" onclick="cancelTicketDraft()" class="px-2.5 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-300 transition">
              Cancelar
            </button>
          </div>
        </div>
      `);
    }
  }

  function cancelTicketDraft() {
    chatSession.step = 'idle';
    chatSession.ticketDraft = {};
    appendBotMessage('<p class="text-slate-600">Solicitud cancelada. ¿En qué más te puedo asistir?</p>');
  }

  // Procesamiento principal de mensajes enviados por el usuario
  async function handleChatSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    cancelFollowUpInvitation();
    const input = document.getElementById('wes-chat-user-input');
    const submitBtn = document.querySelector('#wes-chat-input-form button[type="submit"]');
    if (!input || !input.value.trim()) return;

    const query = input.value.trim();
    input.value = '';

    // Bloquear controles mientras el asistente analiza y escribe la respuesta
    input.disabled = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
    const origPlaceholder = input.placeholder || 'Escribe tu consulta o número de ticket...';
    // Placeholder se mantiene natural

    appendUserMessage(query);

    const startTime = Date.now();
    scheduleTypingIndicator();

    try {
      // 0. Si la conversación ha sido asumida por un asesor humano, Sofía pausa sus respuestas automáticas
      if (chatSession.isHumanTakeover) {
        removeTypingIndicator();
        // El mensaje del cliente ya fue renderizado y sincronizado al servidor.
        return;
      }

      // 1. Si estábamos esperando el código del ticket
      if (chatSession.step === 'awaiting_ticket_query') {
        removeTypingIndicator();
        executeTicketSearch(query);
        return;
      }

      // 2. Si estábamos en el flujo de borrador de ticket y no es una consulta de producto nueva
      const isProductQuery = /(micro\s*sd|memoria|bater[ií]a|c[aá]mara|motor|inversor|precio|cu[aá]nto\s+cuesta)/i.test(query);
      if (chatSession.step === 'drafting_ticket' && !isProductQuery) {
        removeTypingIndicator();
        handleDraftParsing(query);
        return;
      } else if (chatSession.step === 'drafting_ticket' && isProductQuery) {
        chatSession.step = 'idle';
        chatSession.ticketDraft = {};
      }

      const lower = query.toLowerCase().trim();

      // 3. Detección automática si el usuario escribió un código de ticket directamente
      if (/^(SRV|TKT|\d{4})/i.test(query) || (lower.includes('srv-') && lower.match(/srv-\d{4}-\d{4}/i))) {
        removeTypingIndicator();
        executeTicketSearch(query);
        return;
      }

      // 4. Intención explícita de consultar ticket o estado de orden técnica
      if (/(consultar ticket|ver ticket|estado de ticket|estatus de orden|consultar orden|ver mi orden|como va mi equipo)/i.test(lower)) {
        removeTypingIndicator();
        chatSession.step = 'awaiting_ticket_query';
        appendBotMessage(`
          <p class="font-bold text-slate-900 mb-1">🔍 Consulta de Ticket Técnico WES</p>
          <p class="text-slate-600">Por favor indíqueme el <strong>código de su ticket</strong> (ejemplo: <code>SRV-2026-0001</code> o solo <code>0001</code>) o su número de teléfono registrado en el taller:</p>
        `);
        return;
      }

      // 4.0 Detección de solicitud de atención, cotización, visita o servicio
      const isExplicitServiceRequest = /(solicitar\s+visita|solicitar\s+atenci[oó]n|solicitar\s+cotizaci[oó]n|quiero\s+una\s+visita|necesito\s+una\s+visita|quiero\s+que\s+vengan|enviar\s+un\s+t[eé]cnico|solicitar\s+soporte|quiero\s+cotizar\s+formalmente)/i.test(lower);
      if (isExplicitServiceRequest) {
        removeTypingIndicator();
        startServiceRequestFlow();
        return;
      }

      // 4.01 Consulta Estructurada de Productos en Catálogo Oficial (Aprendizaje Supervisado)
      const catalogSearchResult = searchProductInOfficialCatalog(query);
      if (catalogSearchResult.handled) {
        removeTypingIndicator();
        return;
      }

      // 4.1 Detección inteligente de hora actual, apertura/cierre y horarios (Zona GMT-4 República Dominicana)
      // 4.1 Detección inteligente de hora actual, apertura/cierre y horarios (Zona GMT-4 República Dominicana)
      const isDirectTimeQuery = /^(y\s+)?(qu[eé]\s+hora\s+es|qu[eé]\s+hora\s+tienes|hora\s+actual|dime\s+la\s+hora|la\s+hora)[\s!.,?]*$/i.test(lower) || /(qu[eé]\s+hora\s+es|qu[eé]\s+hora\s+tienes)/i.test(lower);
      const isOpenOrHoursQuery = /(est[aá]n?\s*(habiertos?|abiertos?|abierto|habiento|avierto)|estamos?\s*(abiertos?|habiento)|(abierto|habiento)\s*hoy|hasta\s+qu[eé]\s+hora|qu[eé]\s+hora\s*(est[aá]n|cierran|abren)|a\s+qu[eé]\s+hora|horario|esta\s+que\s+hora)/i.test(lower);
      const asksAboutSaturday = /(s[aá]bado|sabados|fin de semana)/i.test(lower);
      const isHoursQuery = isDirectTimeQuery || isOpenOrHoursQuery || asksAboutSaturday;
      if (isHoursQuery) {
        let scheduleReply = '';
        try {
          const nowRD = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Santo_Domingo" }));
          const day = nowRD.getDay(); // 0: Dom, 1: Lun, ..., 6: Sáb
          const hours = nowRD.getHours();
          const minutes = nowRD.getMinutes();
          const timeMinutes = hours * 60 + minutes;

          const timeString = nowRD.toLocaleTimeString("es-DO", { hour: 'numeric', minute: '2-digit', hour12: true });

          // Evaluar si WES está ABIERTO en este instante
          let isOpen = false;
          let closeTimeStr = '';
          if (day >= 1 && day <= 5) {
            // Lunes a Viernes 8:00 AM (480 min) a 6:00 PM (1080 min)
            isOpen = timeMinutes >= 480 && timeMinutes < 1080;
            closeTimeStr = '6:00 p.m.';
          } else if (day === 6) {
            // Sábados 8:00 AM (480 min) a 1:00 PM (780 min)
            isOpen = timeMinutes >= 480 && timeMinutes < 780;
            closeTimeStr = '1:00 p.m.';
          } else {
            // Domingos cerrado
            isOpen = false;
          }

          let nextOpenDesc = '';
          if (day >= 1 && day <= 4) nextOpenDesc = 'mañana a partir de las 8:00 a.m.';
          else if (day === 5) nextOpenDesc = 'mañana sábado de 8:00 a.m. a 1:00 p.m.';
          else if (day === 6) nextOpenDesc = 'el lunes a partir de las 8:00 a.m.';
          else nextOpenDesc = 'mañana lunes a partir de las 8:00 a.m.';

          if (isDirectTimeQuery) {
            if (isOpen) {
              scheduleReply = "Son las " + timeString + " en República Dominicana y estamos ABIERTOS laborando hoy hasta las " + closeTimeStr + ". ¿En qué podemos asistirle?";
            } else {
              scheduleReply = "Son las " + timeString + " en República Dominicana y estamos fuera de horario laboral. Le podemos recibir con gusto en nuestro horario de atención (" + nextOpenDesc + "), nunca antes ni después. ¿Desea dejar su mensaje?";
            }
          } else if (asksAboutSaturday) {
            scheduleReply = "Los sábados laboramos de 8:00 a.m. a 1:00 p.m. Actualmente son las " + timeString + ". En ese horario podemos recibirle con mucho gusto en nuestro taller.";
          } else if (/(habiento|abierto|abiertos|est[aá]n?\s*abierto|abierto\s*hoy)/i.test(lower)) {
            if (isOpen) {
              scheduleReply = "¡Sí, estamos abiertos! Son las " + timeString + " y laboramos hoy hasta las " + closeTimeStr + ". ¿En qué podemos servirle?";
            } else {
              scheduleReply = "En este momento estamos fuera de horario laboral (son las " + timeString + "). Le podemos recibir con gusto en horario oficial: de lunes a viernes (8:00 a.m. a 6:00 p.m.) y sábados (8:00 a.m. a 1:00 p.m.), nunca antes ni después. ¿En qué podemos colaborar?";
            }
          } else if (day >= 1 && day <= 5) {
            if (isOpen) {
              scheduleReply = "Hoy estamos laborando hasta las 6:00 p.m. (son las " + timeString + "). ¿En qué podemos servirle hoy?";
            } else {
              scheduleReply = "En este momento estamos fuera de horario (son las " + timeString + "). Le podemos recibir " + nextOpenDesc + ". ¿Desea dejar su consulta?";
            }
          } else if (day === 6) {
            if (isOpen) {
              scheduleReply = "Hoy sábado estamos laborando hasta la 1:00 p.m. (son las " + timeString + "). ¿En qué podemos servirle hoy?";
            } else {
              scheduleReply = "Estamos fuera de horario de fin de semana (son las " + timeString + "). Le podemos recibir el lunes a partir de las 8:00 a.m. en horario laboral.";
            }
          } else {
            scheduleReply = "Hoy domingo estamos cerrados. Le podemos recibir con mucho gusto en horario laboral mañana lunes a partir de las 8:00 a.m. (nunca antes ni después). ¿En qué podemos asistirle?";
          }
        } catch (errTime) {
          scheduleReply = "Nuestro horario regular en WES es de lunes a viernes de 8:00 a.m. a 6:00 p.m. y sábados hasta la 1:00 p.m. ¿En qué podemos servirle hoy?";
        }

        removeTypingIndicator();

        appendBotMessage(`
          <p class="leading-relaxed text-slate-800">${escapeHtml(scheduleReply).replace(/\n/g, '<br>')}</p>
        `);
        if (!chatSession.chatHistory) chatSession.chatHistory = [];
        chatSession.chatHistory.push({ role: 'user', content: query });
        chatSession.chatHistory.push({ role: 'model', content: scheduleReply });
        if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);
        return;
      }

      // 4.2 Atencion Inmediata a Saludos y Cortesia (Respuestas naturales breves sin repetir presentacion)
      // Normalizar texto para verificar si es ÚNICAMENTE saludo de cortesía
      const cleanGreetingText = lower
        .replace(/^(oigan?|bueno|miren?)\s+/i, '')
        .replace(/[,;:.!¡?¿\-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      // Saludos puros soportados
      const isHowAreYou = /^(c[oó]mo\s+(est[aá]s?|te\s+va|andas?)|qu[eé]\s+tal)(\s+(sof[ií]a|wes|amiga))?$/i.test(cleanGreetingText);
      const isMorning = /^(buenos\s+d[ií]as|buen\s+d[ií]a)(\s+(sof[ií]a|wes))?$/i.test(cleanGreetingText);
      const isAfternoon = /^(buenas\s+tardes)(\s+(sof[ií]a|wes))?$/i.test(cleanGreetingText);
      const isNight = /^(buenas\s+noches)(\s+(sof[ií]a|wes))?$/i.test(cleanGreetingText);
      const isGeneralHello = /^(hola|buenas|saludos|hey|klk|hola\s+sof[ií]a|hola\s+wes|qu[eé]\s+hay)(\s+(sof[ií]a|wes))?$/i.test(cleanGreetingText);

      const isPureGreeting = isHowAreYou || isMorning || isAfternoon || isNight || isGeneralHello;
      const isPureThanks = /^(gracias|muchas gracias|mil gracias|gracias sof[ií]a|muy amable|perfecto gracias)[\s!.,?]*$/i.test(lower);

      if (isPureGreeting) {
        removeTypingIndicator();

        let greetingReply = "¡Hola! Qué gusto saludarle.";
        if (isHowAreYou) {
          greetingReply = "¡Muy bien, gracias! Espero que usted también.";
        } else if (isMorning) {
          greetingReply = "¡Buenos días! Un gusto saludarle.";
        } else if (isAfternoon) {
          greetingReply = "¡Buenas tardes! Un gusto saludarle.";
        } else if (isNight) {
          greetingReply = "¡Buenas noches! Un gusto saludarle.";
        } else if (/hola\s+sof[ií]a/i.test(cleanGreetingText)) {
          greetingReply = "¡Hola! Qué gusto saludarle.";
        }

        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs">${escapeHtml(greetingReply)}</div>
        `);

        if (!chatSession.chatHistory) chatSession.chatHistory = [];
        chatSession.chatHistory.push({ role: 'user', content: query });
        chatSession.chatHistory.push({ role: 'model', content: greetingReply });
        if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);

        // Programar segundo mensaje tras 4 segundos si el usuario no escribe y el chat sigue abierto
        scheduleFollowUpInvitation();
        return;
      }

      if (isPureThanks) {
        removeTypingIndicator();
        const thanksReply = "¡A su orden siempre! Si necesita cotizar o consultar otro equipo, aquí estoy para asistirle.";
        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs">${escapeHtml(thanksReply)}</div>
        `);
        if (!chatSession.chatHistory) chatSession.chatHistory = [];
        chatSession.chatHistory.push({ role: 'user', content: query });
        chatSession.chatHistory.push({ role: 'model', content: thanksReply });
        if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);
        return;
      }

      // 5. Toda consulta conversacional va al backend de Inteligencia Artificial (Google Gemini)
      const aiResult = await queryAIBackend(query);

            // Entrega fluida sin retardo artificial innecesario:
      // Si la IA responde de inmediato, se muestra directamente; si tardó más de 1s, el indicador se quita al instante
      removeTypingIndicator();

      if (aiResult && aiResult.ok && aiResult.reply) {
        // Limpieza de seguridad contra términos de citas o soporte agendado no configurado
        let sanitizedReply = aiResult.reply;
        if (/\b(agendar|agendad[oa]s?|para agendarte|agendamos)\b/i.test(sanitizedReply)) {
          sanitizedReply = sanitizedReply
            .replace(/\b(para agendar(?:te|le| la visita)?)\b/gi, 'para que un técnico te atienda')
            .replace(/\b(podemos recibir su solicitud para agendar la visita)\b/gi, 'podemos tomar sus datos para que un técnico le atienda')
            .replace(/\b(qued[oó] agendad[oa])\b/gi, 'ha sido registrado para atención técnica')
            .replace(/\b(agendar(?:te|le| la visita)?)\b/gi, 'tomar tus datos')
            .replace(/\b(agendad[oa]s?)\b/gi, 'registrado');
        }

        // Filtro de seguridad comercial: evitar reservas inmediatas sin confirmación de stock
        if (/\b(reservar(?:le|te)?(?:\s+una\s+unidad)?\s+de\s+inmediato)\b/i.test(sanitizedReply)) {
          sanitizedReply = sanitizedReply.replace(/\b(reservar(?:le|te)?(?:\s+una\s+unidad)?\s+de\s+inmediato)\b/gi, 'consultar disponibilidad con ventas');
        }

        // Filtro de terminología comercial: para retiro de compras o visitas a WES, usar 'nuestra tienda en Moca'
        const isRepairContext = /(diagn[oó]stic|repara(?:r|ci[oó]n|do)?|aver[ií]a|da[ñn]ad[oa]|banco\s+de\s+pruebas|laboratorio)/i.test(query + ' ' + sanitizedReply);
        const isPurchaseOrPickup = /(compr|retir|busc|adquir|pasar\s+por|recog)/i.test(query + ' ' + sanitizedReply);
        if (/\b(?:en|a|de|por)\s+nuestro\s+taller\b/i.test(sanitizedReply) && (isPurchaseOrPickup || !isRepairContext)) {
          sanitizedReply = sanitizedReply.replace(/\bnuestro\s+taller\b/gi, 'nuestra tienda en Moca');
        }
        if (/\b(?:en|a|de|por)\s+nuestra\s+sucursal\b/i.test(sanitizedReply)) {
          sanitizedReply = sanitizedReply.replace(/\bnuestra\s+sucursal\b/gi, 'nuestra tienda en Moca');
        }
        // Limpiar duplicaciones accidentales como "nuestra tienda en Moca de Moca"
        sanitizedReply = sanitizedReply.replace(/nuestra tienda en Moca(?:,?\s+en\s+Moca|,\s+Moca|\s+de\s+Moca)/gi, 'nuestra tienda en Moca');

        // Respuesta puramente conversacional en burbuja limpia con enlaces seguros y fichas interactivas
        appendBotMessage(`
          <div class="leading-relaxed text-slate-800 text-xs">${formatSofiaMessageSafely(sanitizedReply)}</div>
        `);
        
        // Actualizar memoria conversacional con rol user y model
        if (!chatSession.chatHistory) chatSession.chatHistory = [];
        chatSession.chatHistory.push({ role: 'user', content: query });
        chatSession.chatHistory.push({ role: 'model', content: aiResult.reply });
        if (chatSession.chatHistory.length > 16) chatSession.chatHistory = chatSession.chatHistory.slice(-16);
        return;
      }

      // 6. Aviso veraz cuando el servicio de IA no responde (Sin respuestas simuladas por palabras clave)
      const errNotice = (aiResult && aiResult.message) 
        ? aiResult.message 
        : 'En este momento nuestro asistente virtual no pudo procesar la respuesta. Por favor reintente en unos momentos.';

      appendBotMessage(`
        <div class="space-y-2">
          <div class="flex items-center space-x-1.5 text-[10px] text-amber-800 font-bold uppercase tracking-wider mb-0.5">
            <i class="fas fa-exclamation-triangle text-amber-600"></i>
            <span>Asistente Sofía - Aviso de Servicio</span>
          </div>
          <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(errNotice)}</p>
          <div class="pt-2 border-t border-slate-200 flex flex-wrap gap-2 items-center text-[11px]">
            <button type="button" onclick="retryUserQuery('${escapeHtml(query).replace(/'/g, "\\'")}')" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition shadow-xs flex items-center space-x-1">
              <i class="fas fa-redo-alt text-[10px]"></i>
              <span>Reintentar</span>
            </button>
          </div>
        </div>
      `);
    } finally {
      // Restaurar controles y foco
      if (input) {
        input.disabled = false;
        input.placeholder = origPlaceholder;
        setTimeout(() => input.focus(), 60);
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    }
  }

  // Exportar funciones a window para interacción con el DOM
    function retryUserQuery(q) {
    removeTypingIndicator();
    const input = document.getElementById('wes-chat-user-input');
    if (input) {
      input.value = q;
      handleChatSubmit(new Event('submit'));
    }
  }

  
if (typeof window !== 'undefined') {
    window.toggleClientChat = toggleClientChat;
    window.handleQuickChipClick = handleQuickChipClick;
    window.handleChatSubmit = handleChatSubmit;
    window.retryUserQuery = retryUserQuery;
    window.querySpecificTicket = querySpecificTicket;
    window.startServiceRequestFlow = startServiceRequestFlow;
    window.confirmTicketDraft = confirmTicketDraft;
    window.cancelTicketDraft = cancelTicketDraft;
    window.viewProductFromChat = viewProductFromChat;
    window.formatSofiaMessageSafely = formatSofiaMessageSafely;
    window.openChatWithMessageContext = function(topicText, promptQuestion) {
      // Desvinculación estricta: nunca insertar referencias ni avisos de citas en el chat de Sofía
      const refMatch = String(promptQuestion || '').match(/CITA_REF:(CIT-[A-Z0-9-]+)/i)
        || String(topicText || '').match(/CITA_REF:(CIT-[A-Z0-9-]+)/i);
      if (refMatch && refMatch[1]) {
        if (typeof window.openAppointmentDetailById === 'function') {
          window.openAppointmentDetailById(refMatch[1]);
        }
        return;
      }
      if (!chatSession.isOpen) {
        toggleClientChat();
      }
      if (topicText) {
        appendBotMessage(`
          <div class="p-2.5 bg-blue-50 border border-blue-200 rounded-xl mb-2 text-xs">
            <span class="text-[10px] font-bold text-blue-900 uppercase block mb-1">
              <i class="fas fa-envelope-open mr-1 text-blue-600"></i> Mensaje de WES:
            </span>
            <p class="text-slate-800 leading-relaxed">${escapeHtml(topicText)}</p>
          </div>
          <p class="text-slate-700 text-xs">He cargado este mensaje en nuestra conversación. ¿Tienes alguna pregunta o deseas cotizar sobre este tema?</p>
        `);
      }
      const input = document.getElementById('wes-chat-user-input');
      if (input && promptQuestion) {
        input.value = promptQuestion;
        input.focus();
      }
    };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initClientChat);
      } else {
        initClientChat();
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WES_KB, findTicketPublicStatus, formatSofiaMessageSafely, isSafeUrl, extractProductFromUrl };
  }

})();
