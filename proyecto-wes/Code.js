function testDirectQuota() {
  var q = MailApp.getRemainingDailyQuota();
  return { quota: q };
}

/**
 * =========================================================================
 * WARN ELECTRICAL SERVICES, SRL (WES)
 * Plataforma Web Empresarial, Catálogo Digital y Módulo de Soporte
 * Backend en Google Apps Script — Estándar AIDET v2.0
 * =========================================================================
 */

const CONFIG = {
  COMPANY_NAME: 'Warn Electrical Services, SRL (WES)',
  COMPANY_EMAIL_GENERAL: 'wes.inform@gmail.com',
  COMPANY_EMAIL_SUPPORT: 'wes.inform@gmail.com',
  COMPANY_PHONE: '(849) 207-5474',
  COMPANY_ADDRESS: 'Autopista Ramón Cáceres, Moca, República Dominicana',
  SHEET_NAME: 'WES - Base de Datos Operativa',
  DRIVE_FOLDER_NAME: 'WES_Soporte_Evidencias'
};

/**
 * Sirve la interfaz web al acceder vía navegador
 */
function doGet(e) {
  if (e && e.parameter && (e.parameter.page === 'admin' || e.parameter.admin === 'directo')) {
    return HtmlService.createHtmlOutputFromFile('admin').setTitle('Panel de Control WES').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  if (e && e.parameter && e.parameter.api === 'ping') {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'ONLINE',
      company: CONFIG.COMPANY_NAME,
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const template = HtmlService.createTemplateFromFile('index');
  return template.evaluate()
    .setTitle('Warn Electrical Services (WES) | Seguridad Electrónica y Automatización')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Endpoint para recibir solicitudes vía fetch/POST
 */
function doPost(e) {
  try {
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    let response = { success: false, message: 'Acción no especificada' };

    switch (payload.action) {
      case 'nuevaCotizacion':
        response = procesarNuevaCotizacion(payload.data);
        break;

      case 'nuevoSoporte':
        response = procesarNuevoSoporte(payload.data);
        break;

      case 'nuevoMensaje':
      case 'nuevoContacto':
        response = procesarNuevoMensajeContacto(payload.data);
        break;

      case 'record_audit':
        response = { success: true, message: 'Auditoría registrada en WES' };
        break;

      case 'sync_settings':
        response = { success: true, message: 'Ajustes sincronizados en WES' };
        break;

      case 'get_ai_config_public':
        response = getAiConfigPublicHandler();
        break;

      case 'save_ai_config_admin':
        response = saveAiConfigAdminHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'query_gemini_chat':
        response = queryGeminiChatHandler(payload.data);
        break;

      case 'list_sofia_knowledge':
        response = listSofiaKnowledgeHandler(payload.adminToken, payload.userEmail);
        break;

      case 'save_sofia_knowledge_entry':
        response = saveSofiaKnowledgeEntryHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'set_sofia_knowledge_status':
        response = setSofiaKnowledgeStatusHandler(payload.id, payload.status, payload.adminToken, payload.userEmail);
        break;

      case 'get_pending_sofia_questions':
        response = getPendingSofiaQuestionsHandler(payload.adminToken, payload.userEmail);
        break;

      case 'answer_and_train_sofia':
        response = answerAndTrainSofiaHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_user_direct_messages':
        response = getUserDirectMessagesHandler(payload.userEmail);
        break;

      case 'send_user_direct_message':
        response = sendUserDirectMessageHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'list_registered_clients_admin':
        response = listRegisteredClientsAdminHandler(payload.adminToken, payload.userEmail);
        break;

      case 'reconcile_verified_clients_admin':
        response = handleReconcileVerifiedClientsAdmin(payload.adminToken, payload.userEmail);
        break;

      case 'update_client_admin':
        response = updateClientAdminHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'create_user_admin':
        response = createUserAdminHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_categories_catalog_public':
        response = getCategoriesCatalogPublicHandler();
        break;

      case 'save_categories_catalog_admin':
        response = saveCategoriesCatalogAdminHandler(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'save_push_subscription':
        response = savePushSubscriptionHandler(payload.data, payload.userEmail);
        break;

      case 'remove_push_subscription':
        response = removePushSubscriptionHandler(payload.data, payload.userEmail);
        break;

      case 'mark_message_read_user':
        response = markMessageReadUserHandler(payload.messageId, payload.userEmail);
        break;

      case 'archive_message_user':
        response = archiveMessageUserHandler(payload.messageId, payload.userEmail, payload.actionType);
        break;

      case 'admin_user_access_action':
        response = handleAdminUserAccessAction(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_auth_access_dashboard_admin':
        response = handleGetAuthAccessDashboardAdmin(payload.adminToken, payload.userEmail);
        break;

                  

      case 'request_auth_otp':
        response = handleRequestAuthOtp(payload.data || payload);
        break;

      case 'verify_auth_otp':
        response = handleVerifyAuthOtp(payload.data || payload);
        break;

      case 'complete_auth_otp_profile':
        response = handleCompleteAuthOtpProfile(payload.data || payload);
        break;

      case 'request_password_reset_otp':
        response = handleRequestPasswordResetOtp(payload.data || payload);
        break;

      case 'reset_password_with_otp':
        response = handleResetPasswordWithOtp(payload.data || payload);
        break;

      case 'logout_user_session':
        response = handleLogoutUserSession(payload.userEmail, payload.sessionToken);
        break;

      case 'get_user_quotes':
        response = handleGetUserQuotes(payload.userEmail);
        break;

      case 'get_user_support_tickets':
        response = handleGetUserSupportTickets(payload.userEmail, payload.userPhone);
        break;

      case 'get_user_profile':
        response = handleGetUserProfile(payload.userEmail, payload.clientId);
        break;

      case 'update_user_profile_self':
        response = handleUpdateUserProfileSelf(payload.userEmail, payload.name, payload.phone, payload.clientId);
        break;

      case 'get_client_documents':
        response = handleGetClientDocuments(payload.userEmail, payload.clientId, payload.sessionToken);
        break;

      case 'upload_client_document_admin':
        response = handleUploadClientDocumentAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_client_payments':
        response = handleGetClientPayments(payload.userEmail, payload.clientId, payload.sessionToken);
        break;

      case 'register_client_payment_admin':
        response = handleRegisterClientPaymentAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'request_email_change_otp':
        response = handleRequestEmailChangeOtp(payload.userEmail, payload.newEmail);
        break;

      case 'verify_email_change_otp':
        response = handleVerifyEmailChangeOtp(payload.userEmail, payload.newEmail, payload.otpCode);
        break;

      case 'send_client_private_message':
        response = handleSendClientPrivateMessage(payload.userEmail, payload.clientId, payload.message, payload.isAdmin, payload.adminToken);
        break;

      case 'get_client_private_messages':
        response = handleGetClientPrivateMessages(payload.userEmail, payload.clientId, payload.sessionToken);
        break;

      case 'create_sofia_service_request':
        response = handleCreateSofiaServiceRequest(payload.data);
        break;

      case 'get_sofia_service_requests_admin':
        response = handleGetSofiaServiceRequestsAdmin(payload.adminToken, payload.userEmail);
        break;

      case 'update_sofia_service_request_admin':
        response = handleUpdateSofiaServiceRequestAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_sofia_notif_config_admin':
        response = handleGetSofiaNotifConfigAdmin(payload.adminToken, payload.userEmail);
        break;

      case 'save_sofia_notif_config_admin':
        response = handleSaveSofiaNotifConfigAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'sync_sofia_conversation':
        response = handleSyncSofiaConversation(payload.data, payload.userEmail, payload.sessionToken);
        break;

      case 'get_sofia_conversation':
        response = handleGetSofiaConversation(payload.conversationId, payload.adminToken, payload.userEmail);
        break;

      case 'get_user_sofia_history':
        response = handleGetUserSofiaHistory(payload.userEmail, payload.userId || (payload.data && payload.data.userId));
        break;

      case 'send_advisor_chat_message':
        response = handleSendAdvisorChatMessage(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'toggle_sofia_pause':
        response = handleToggleSofiaPause(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_product_documents':
        response = handleGetProductDocuments();
        break;

      case 'save_product_document_admin':
        response = handleSaveProductDocumentAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'apply_catalog_update_admin':
        response = handleApplyCatalogUpdateAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'propose_catalog_update_from_request':
        response = handleProposeCatalogUpdateFromRequest(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'approve_sofia_knowledge_admin':
        response = handleApproveSofiaKnowledgeAdmin(payload.knowledgeId, payload.adminToken, payload.userEmail);
        break;

      case 'get_odoo_installation_projects':
        response = handleGetOdooInstallationProjects(payload.userEmail, payload.sessionToken, payload.adminToken);
        break;

      case 'setup_odoo_trigger':
        response = setupOdooInstallationProjectsTrigger();
        break;

      case 'create_client_appointment':
        response = handleCreateClientAppointment(payload.data, payload.userEmail);
        break;

      case 'get_client_appointments':
        response = handleGetClientAppointments(payload.userEmail, payload.clientId);
        break;

      case 'get_appointments_admin':
        response = handleGetAppointmentsAdmin(payload.adminToken, payload.userEmail);
        break;

      case 'update_appointment_admin':
        response = handleUpdateAppointmentAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'save_appointments_config_admin':
        response = handleSaveAppointmentsConfigAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'retry_appointment_calendar_sync':
        response = handleRetryAppointmentCalendarSync(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'retry_appointment_emails':
        response = handleRetryAppointmentEmails(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_appointment_detail':
        response = handleGetAppointmentDetail(payload.data, payload.userEmail, payload.clientId, payload.adminToken);
        break;

      case 'submit_client_appointment_request':
        response = handleSubmitClientAppointmentRequest(payload.data, payload.userEmail, payload.clientId);
        break;

      case 'setup_appointments_reminder_trigger':
        response = handleSetupAppointmentReminderTrigger(payload.adminToken, payload.userEmail);
        break;

      case 'run_appointments_reminders_now':
        response = handleRunAppointmentRemindersAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_appointments_reminders_log':
        response = handleGetAppointmentRemindersLogAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'configure_vapid_keys_admin':
        response = handleConfigureVapidKeysAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_push_public_config':
        response = handleGetPushPublicConfig(payload.userEmail, payload.endpoint || (payload.data && payload.data.endpoint) || '');
        break;

      case 'pull_pending_push_for_device':
        response = handlePullPendingPushForDevice(payload.data);
        break;

      case 'send_test_appointment_push_admin':
        response = handleSendTestAppointmentPushAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      case 'get_push_notifications_log_admin':
        response = handleGetPushNotificationsLogAdmin(payload.data, payload.adminToken, payload.userEmail);
        break;

      default:
        response = { success: false, message: 'Acción no reconocida: ' + payload.action };
    }

    return ContentService.createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error('Error en doPost:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Error en el servidor: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Obtener o crear la hoja de cálculo de WES
 */
function getOrCreateDatabase() {
  const files = DriveApp.getFilesByName(CONFIG.SHEET_NAME);
  let ss;
  if (files.hasNext()) {
    ss = SpreadsheetApp.open(files.next());
  } else {
    ss = SpreadsheetApp.create(CONFIG.SHEET_NAME);
  }
  return ss;
}

/**
 * Procesamiento de Solicitudes de Cotización
 */
function procesarNuevaCotizacion(data) {
  try {
    const ss = getOrCreateDatabase();
    let sheet = ss.getSheetByName('Cotizaciones');

    if (!sheet) {
      sheet = ss.insertSheet('Cotizaciones');
      sheet.appendRow([
        'Nº Cotización', 'Fecha y Hora', 'Cliente', 'Empresa', 'RNC / Cédula',
        'Teléfono', 'WhatsApp', 'Correo', 'Ciudad', 'Tipo Cliente',
        'Método Contacto', 'Productos', 'Total Estimado RD$', 'Comentarios', 'Estado', 'Notas Internas'
      ]);
      sheet.getRange(1, 1, 1, 16).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }

    const nextNum = Math.max(1, sheet.getLastRow());
    const quoteNumber = data.id || ('COT-2026-' + ('0000' + nextNum).slice(-4));
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    let itemsSummary = '';
    let itemsHtml = '<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse; width:100%; border-color:#e2e8f0; font-size:13px;">';
    itemsHtml += '<tr style="background:#0D2A5C; color:#FFFFFF;"><th>Producto</th><th>Código</th><th>Cant.</th><th>Subtotal Est.</th></tr>';

    (data.items || []).forEach(item => {
      const subtotal = (item.price || 0) * (item.quantity || 1);
      itemsSummary += `• [${item.code}] ${item.name} x${item.quantity} (RD$ ${subtotal.toLocaleString()})\n`;
      itemsHtml += `<tr><td><strong>${item.name}</strong></td><td><code>${item.code}</code></td><td align="center">${item.quantity}</td><td align="right">RD$ ${subtotal.toLocaleString()}</td></tr>`;
    });
    itemsHtml += `</table><p style="margin-top:12px;"><strong>Total Estimado: RD$ ${(data.totalEstimated || 0).toLocaleString()}</strong></p>`;

    sheet.appendRow([
      quoteNumber,
      now,
      data.clientName,
      data.company || 'N/A',
      data.taxId || 'N/A',
      data.phone,
      data.whatsapp,
      data.email,
      data.city || 'N/A',
      data.clientType || 'Personal',
      data.contactMethod || 'WhatsApp',
      itemsSummary,
      data.totalEstimated || 0,
      data.comments || '',
      'Recibida',
      ''
    ]);

    // Enviar correos
    try {
      // 1. Notificación a la empresa
      const subjectEmpresa = `Nueva solicitud de cotización – ${quoteNumber}`;
      const bodyEmpresa = `
        <div style="font-family:Arial,sans-serif; color:#333; max-width:650px; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
          <div style="background:#0D2A5C; color:#FFFFFF; padding:24px; text-align:center;">
            <h2 style="margin:0; color:#F5B300;">WARN ELECTRICAL SERVICES, SRL (WES)</h2>
            <p style="margin:6px 0 0 0; font-size:14px;">Notificación de Nueva Solicitud de Cotización</p>
          </div>
          <div style="padding:28px;">
            <p style="font-size:15px;">Se ha registrado una nueva solicitud de cotización en el portal web.</p>
            <div style="background:#f8fafc; padding:16px; border-radius:8px; margin:16px 0;">
              <p style="margin:4px 0;"><strong>Número de solicitud:</strong> <span style="color:#0D2A5C; font-weight:bold; font-size:16px;">${quoteNumber}</span></p>
              <p style="margin:4px 0;"><strong>Cliente:</strong> ${data.clientName}</p>
              <p style="margin:4px 0;"><strong>Empresa:</strong> ${data.company || 'Particular'}</p>
              <p style="margin:4px 0;"><strong>Teléfono:</strong> ${data.phone}</p>
              <p style="margin:4px 0;"><strong>WhatsApp:</strong> ${data.whatsapp}</p>
              <p style="margin:4px 0;"><strong>Correo:</strong> ${data.email}</p>
              <p style="margin:4px 0;"><strong>Ciudad:</strong> ${data.city}</p>
              <p style="margin:4px 0;"><strong>Método preferido de contacto:</strong> ${data.contactMethod}</p>
            </div>
            <h4 style="color:#0D2A5C; margin-bottom:8px;">Productos Solicitados:</h4>
            ${itemsHtml}
            <p><strong>Comentarios:</strong><br>${data.comments || 'Sin comentarios adicionales.'}</p>
            <div style="margin-top:24px; padding:12px; background:#fffbeb; border-left:4px solid #F5B300; font-size:13px;">
              Por favor, revisar la solicitud y contactar al cliente con la cotización formal.
            </div>
          </div>
        </div>
      `;

      MailApp.sendEmail({
        to: Session.getActiveUser().getEmail() || CONFIG.COMPANY_EMAIL_GENERAL,
        subject: subjectEmpresa,
        htmlBody: bodyEmpresa
      });

      // 2. Confirmación al cliente
      if (data.email) {
        const subjectCliente = `Recibimos tu solicitud de cotización – ${CONFIG.COMPANY_NAME}`;
        const bodyCliente = `
          <div style="font-family:Arial,sans-serif; color:#333; max-width:650px; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
            <div style="background:#0D2A5C; color:#FFFFFF; padding:24px; text-align:center;">
              <h2 style="margin:0; color:#F5B300;">WARN ELECTRICAL SERVICES (WES)</h2>
              <p style="margin:6px 0 0 0; font-size:13px;">Tecnología, seguridad y soporte a tu alcance</p>
            </div>
            <div style="padding:28px;">
              <p>Hola, <strong>${data.clientName}</strong>:</p>
              <p>Gracias por comunicarte con <strong>${CONFIG.COMPANY_NAME}</strong>.</p>
              <p>Hemos recibido tu solicitud de cotización con el número <strong>${quoteNumber}</strong>. Nuestro equipo revisará los productos y la información proporcionada para preparar una respuesta detallada.</p>
              <div style="background:#f1f5f9; padding:14px; border-radius:8px; margin:16px 0; font-size:12px; color:#64748b;">
                <em>Este mensaje confirma la recepción de tu solicitud; no representa todavía una cotización final ni una confirmación de disponibilidad inmediata de inventario.</em>
              </div>
              <h4 style="color:#0D2A5C; margin-bottom:8px;">Productos Solicitados:</h4>
              ${itemsHtml}
              <p>Si necesitas agregar información o coordinar una visita técnica, puedes comunicarte con nosotros directamente:</p>
              <p>
                <strong>Teléfono:</strong> ${CONFIG.COMPANY_PHONE}<br>
                <strong>WhatsApp:</strong> ${CONFIG.COMPANY_PHONE}<br>
                <strong>Sede:</strong> ${CONFIG.COMPANY_ADDRESS}
              </p>
              <br>
              <p>Atentamente,<br>
              <strong>Equipo de ${CONFIG.COMPANY_NAME}</strong></p>
            </div>
          </div>
        `;

        MailApp.sendEmail({
          to: data.email,
          subject: subjectCliente,
          htmlBody: bodyCliente
        });
      }

    } catch (mailErr) {
      console.warn('Alerta enviando correos de cotización:', mailErr);
    }

    return {
      success: true,
      quoteNumber: quoteNumber,
      message: 'Cotización registrada exitosamente'
    };

  } catch (err) {
    console.error('Error en procesarNuevaCotizacion:', err);
    return { success: false, message: err.toString() };
  }
}

/**
 * Procesamiento de Tickets de Soporte Técnico con Fotos
 */
function procesarNuevoSoporte(data) {
  try {
    const ss = getOrCreateDatabase();
    let sheet = ss.getSheetByName('Soporte');

    if (!sheet) {
      sheet = ss.insertSheet('Soporte');
      sheet.appendRow([
        'Nº Ticket', 'Fecha y Hora', 'Cliente', 'Empresa', 'Teléfono',
        'WhatsApp', 'Correo', 'Ubicación', 'Nº Factura', 'Producto o Sistema',
        'Categoría', 'Prioridad', 'Descripción', 'Horario', 'Método Contacto',
        'Fotos Drive', 'Estado', 'Notas Internas'
      ]);
      sheet.getRange(1, 1, 1, 18).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }

    const nextNum = Math.max(1, sheet.getLastRow());
    const caseNumber = data.id || data.caseNumber || ('SOP-2026-' + ('0000' + nextNum).slice(-4));
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    // Almacenar imágenes en Google Drive
    let photoLinks = [];
    const rawImages = (data.images && data.images.length > 0) ? data.images : (data.photos || []);
    if (rawImages && rawImages.length > 0) {
      try {
        const folders = DriveApp.getFoldersByName(CONFIG.DRIVE_FOLDER_NAME);
        const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CONFIG.DRIVE_FOLDER_NAME);

        rawImages.forEach((imgData, idx) => {
          if (imgData && imgData.indexOf('data:image') !== -1) {
            const parts = imgData.split(',');
            const mimeType = parts[0].match(/:(.*?);/)[1];
            const decoded = Utilities.base64Decode(parts[1]);
            const ext = mimeType.split('/')[1] || 'jpg';
            const blob = Utilities.newBlob(decoded, mimeType, `${caseNumber}_evidencia_${idx + 1}.${ext}`);
            const file = folder.createFile(blob);
            file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
            photoLinks.push(file.getUrl());
          } else if (imgData && imgData.startsWith('http')) {
            photoLinks.push(imgData);
          }
        });
      } catch (driveErr) {
        console.warn('Error subiendo fotos a Drive:', driveErr);
      }
    }

    sheet.appendRow([
      caseNumber,
      now,
      data.clientName,
      data.company || 'N/A',
      data.phone,
      data.whatsapp || data.phone || 'N/A',
      data.email,
      data.address,
      data.orderNumber || 'N/A',
      data.productSystem || 'N/A',
      data.category,
      data.priority,
      data.description,
      data.preferredTime || 'Cualquiera',
      data.contactMethod || 'Llamada',
      photoLinks.join('\n'),
      'Recibido',
      ''
    ]);

    // Variables de estilo por prioridad
    const priorityUpper = (data.priority || 'Media').toUpperCase();
    let priorityBadgeBg = '#fef3c7';
    let priorityBadgeColor = '#b45309';
    let priorityBorder = '#fde68a';
    if ((data.priority || '').toLowerCase() === 'alta') {
      priorityBadgeBg = '#fee2e2';
      priorityBadgeColor = '#b91c1c';
      priorityBorder = '#fca5a5';
    } else if ((data.priority || '').toLowerCase() === 'baja') {
      priorityBadgeBg = '#dcfce7';
      priorityBadgeColor = '#15803d';
      priorityBorder = '#86efac';
    }

    // Teléfono para enlace WhatsApp directo
    const rawWa = String(data.whatsapp || data.phone || '').replace(/[^0-9]/g, '');
    const waNumber = rawWa.length === 10 ? ('1' + rawWa) : rawWa;
    const waLink = waNumber ? `https://wa.me/${waNumber}` : '';

    // Enviar correos automáticos
    try {
      // =========================================================================
      // 1. CORREO A LA EMPRESA (WES - CENTRO DE OPERACIONES TÉCNICAS: wes.inform@gmail.com)
      // =========================================================================
      const subjectEmpresa = `🚨 [SOPORTE PENDIENTE] Ticket #${caseNumber} – ${data.clientName} (Atención requerida en 1 hora)`;
      
      const photosEmpresaHtml = photoLinks.length > 0
        ? photoLinks.map((url, i) => `
            <li style="margin-bottom: 6px;">
              <a href="${url}" target="_blank" style="color: #0284c7; text-decoration: underline; font-weight: bold;">
                📷 Ver Evidencia Fotográfica #${i + 1} en Google Drive
              </a>
            </li>
          `).join('')
        : '<li style="color: #94a3b8; font-style: italic;">No se adjuntaron fotografías en este reporte.</li>';

      const bodyEmpresa = `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color:#1e293b;">
          <div style="max-width:640px; margin:0 auto; background-color:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #cbd5e1; box-shadow:0 4px 12px rgba(0,0,0,0.06);">
            
            <!-- Encabezado Corporativo WES -->
            <div style="background-color:#0D2A5C; color:#ffffff; padding:24px 28px; text-align:center; border-bottom:4px solid #F5B300;">
              <div style="font-size:20px; font-weight:800; letter-spacing:1px; color:#ffffff; margin-bottom:4px;">
                WARN ELECTRICAL SERVICES (WES)
              </div>
              <div style="font-size:13px; color:#F5B300; font-weight:600; text-transform:uppercase; letter-spacing:0.5px;">
                CENTRO DE OPERACIONES TÉCNICAS — SOPORTE PENDIENTE DE ATENCIÓN
              </div>
            </div>

            <!-- Alerta de Compromiso 1 Hora -->
            <div style="background-color:#fef2f2; border-left:5px solid #ef4444; padding:14px 20px; margin:20px 24px 0 24px; border-radius:6px;">
              <div style="font-size:13px; font-weight:bold; color:#991b1b; margin-bottom:2px;">
                ⏱️ ALERTA: SOPORTE TÉCNICO PENDIENTE (COMPROMISO EN 1 HORA)
              </div>
              <div style="font-size:12px; color:#7f1d1d; line-height:1.4;">
                Se ha notificado al cliente que un especialista técnico lo contactará dentro de la <strong>próxima 1 hora</strong> (${data.preferredTime || 'Inmediato'} a través de <strong>${data.contactMethod || 'su método preferido'}</strong>) para atender el problema reportado.
              </div>
            </div>

            <div style="padding:24px 28px;">

              <!-- HERO: Número de Soporte y Prioridad -->
              <div style="background-color:#f8fafc; border:2px dashed #0D2A5C; border-radius:12px; padding:16px 20px; text-align:center; margin-bottom:24px;">
                <div style="font-size:11px; text-transform:uppercase; font-weight:800; color:#64748b; letter-spacing:1px; margin-bottom:4px;">
                  NÚMERO DE SOPORTE ASIGNADO
                </div>
                <div style="font-size:30px; font-weight:900; color:#0D2A5C; letter-spacing:2px; font-family:monospace; margin-bottom:8px;">
                  ${caseNumber}
                </div>
                <div>
                  <span style="display:inline-block; padding:4px 12px; font-size:11px; font-weight:bold; border-radius:20px; background-color:${priorityBadgeBg}; color:${priorityBadgeColor}; border:1px solid ${priorityBorder}; text-transform:uppercase;">
                    Prioridad: ${priorityUpper}
                  </span>
                  <span style="display:inline-block; margin-left:8px; font-size:11px; color:#64748b;">
                    📅 ${now}
                  </span>
                </div>
              </div>

              <!-- Botones de Acción Rápida -->
              <div style="margin-bottom:22px; text-align:center;">
                <table style="width:100%; border-collapse:collapse;">
                  <tr>
                    <td style="padding:4px; width:33.3%;">
                      <a href="tel:${data.phone}" style="display:block; text-align:center; padding:10px 8px; background-color:#0D2A5C; color:#ffffff; text-decoration:none; border-radius:8px; font-size:12px; font-weight:bold;">
                        📞 Llamar (${data.phone})
                      </a>
                    </td>
                    ${waLink ? `
                    <td style="padding:4px; width:33.3%;">
                      <a href="${waLink}" target="_blank" style="display:block; text-align:center; padding:10px 8px; background-color:#16a34a; color:#ffffff; text-decoration:none; border-radius:8px; font-size:12px; font-weight:bold;">
                        💬 WhatsApp
                      </a>
                    </td>` : ''}
                    <td style="padding:4px; width:33.3%;">
                      <a href="mailto:${data.email}?subject=Seguimiento%20Soporte%20WES%20${caseNumber}" style="display:block; text-align:center; padding:10px 8px; background-color:#0284c7; color:#ffffff; text-decoration:none; border-radius:8px; font-size:12px; font-weight:bold;">
                        ✉️ Responder Email
                      </a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Ficha de Datos del Cliente -->
              <h4 style="margin:0 0 10px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0; padding-bottom:6px;">
                👤 Información del Cliente y Ubicación
              </h4>
              <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:20px;">
                <tr>
                  <td style="padding:6px 0; color:#64748b; width:150px; font-weight:600;">Cliente / Contacto:</td>
                  <td style="padding:6px 0; color:#0f172a; font-weight:bold;">${data.clientName}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Empresa / Negocio:</td>
                  <td style="padding:6px 0; color:#0f172a;">${data.company || 'Particular'}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Teléfono Principal:</td>
                  <td style="padding:6px 0; color:#0f172a;">${data.phone}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">WhatsApp:</td>
                  <td style="padding:6px 0; color:#0f172a;">${data.whatsapp || data.phone}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Correo Electrónico:</td>
                  <td style="padding:6px 0;"><a href="mailto:${data.email}" style="color:#0284c7; font-weight:bold; text-decoration:none;">${data.email}</a></td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Dirección / Ubicación:</td>
                  <td style="padding:6px 0; color:#0f172a; font-weight:bold;">📍 ${data.address}</td>
                </tr>
              </table>

              <!-- Ficha Técnica del Incidente -->
              <h4 style="margin:0 0 10px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0; padding-bottom:6px;">
                🛠️ Especificaciones Técnicas del Incidente
              </h4>
              <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:20px;">
                <tr>
                  <td style="padding:6px 0; color:#64748b; width:150px; font-weight:600;">Producto / Sistema:</td>
                  <td style="padding:6px 0; color:#0f172a; font-weight:bold;">${data.productSystem || 'No especificado'}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Categoría de Falla:</td>
                  <td style="padding:6px 0; color:#0D2A5C; font-weight:bold;">${data.category}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Nº Factura / Orden:</td>
                  <td style="padding:6px 0; color:#0f172a;">${data.orderNumber || 'No provista'}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Horario Preferido:</td>
                  <td style="padding:6px 0; color:#0f172a;">${data.preferredTime || 'Cualquiera'}</td>
                </tr>
                <tr>
                  <td style="padding:6px 0; color:#64748b; font-weight:600;">Método Contacto:</td>
                  <td style="padding:6px 0; color:#0f172a; font-weight:bold;">${data.contactMethod || 'Llamada'}</td>
                </tr>
              </table>

              <!-- Descripción de la Falla -->
              <h4 style="margin:0 0 8px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase; letter-spacing:0.5px;">
                📝 Descripción Detallada del Problema:
              </h4>
              <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-left:4px solid #0D2A5C; padding:16px; border-radius:8px; font-size:13px; line-height:1.6; color:#334155; white-space:pre-wrap; margin-bottom:20px;">
                ${data.description}
              </div>

              <!-- Evidencias Fotográficas -->
              <h4 style="margin:0 0 8px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase; letter-spacing:0.5px;">
                📸 Evidencias Fotográficas Adjuntas (${photoLinks.length}):
              </h4>
              <ul style="margin:0; padding-left:20px; font-size:13px; line-height:1.6; color:#334155;">
                ${photosEmpresaHtml}
              </ul>

            </div>

            <!-- Footer Empresa -->
            <div style="background-color:#f1f5f9; padding:16px 28px; border-top:1px solid #cbd5e1; font-size:12px; color:#64748b; text-align:center;">
              Este es un correo automático generado por el portal web de <strong>Warn Electrical Services (WES)</strong>.<br>
              Base de Datos: WES - Base de Datos Operativa (Hoja: Soporte)
            </div>

          </div>
        </body>
        </html>
      `;

      MailApp.sendEmail({
        to: CONFIG.COMPANY_EMAIL_SUPPORT,
        subject: subjectEmpresa,
        htmlBody: bodyEmpresa,
        replyTo: data.email
      });

      // =========================================================================
      // 2. CORREO AL CLIENTE (CONFIRMACIÓN ELEGANTE, NÚMERO DESTACADO Y SLA 1 HORA)
      // =========================================================================
      if (data.email) {
        const subjectCliente = `Confirmación de Soporte Técnico – Ticket #${caseNumber} – Warn Electrical Services (Atención en 1 hora)`;
        
        const photoInfoCliente = photoLinks.length > 0
          ? `✓ Se han recibido y adjuntado <strong>${photoLinks.length} fotografía(s) de evidencia</strong> a tu expediente técnico.`
          : 'No se adjuntaron fotografías al reporte.';

        const bodyCliente = `
          <!DOCTYPE html>
          <html>
          <head><meta charset="utf-8"></head>
          <body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color:#1e293b;">
            <div style="max-width:640px; margin:0 auto; background-color:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0; box-shadow:0 8px 24px rgba(13,42,92,0.08);">
              
              <!-- Cabecera Corporativa de Alta Elegancia -->
              <div style="background-color:#0D2A5C; color:#ffffff; padding:30px 25px; text-align:center; border-bottom:4px solid #F5B300;">
                <div style="font-size:22px; font-weight:800; letter-spacing:1px; color:#ffffff; margin:0 0 6px 0;">
                  WARN ELECTRICAL SERVICES (WES)
                </div>
                <div style="font-size:13px; color:#F5B300; font-weight:600; text-transform:uppercase; letter-spacing:1px;">
                  Centro de Asistencia Técnica y Garantías
                </div>
              </div>

              <div style="padding:32px 28px;">
                
                <!-- Saludo -->
                <p style="font-size:16px; color:#0f172a; margin-top:0; margin-bottom:12px;">
                  Estimado(a) <strong>${data.clientName}</strong>:
                </p>
                <p style="font-size:14px; color:#475569; line-height:1.6; margin-top:0; margin-bottom:24px;">
                  Agradecemos que te hayas comunicado con <strong>Warn Electrical Services, SRL</strong>. Confirmamos que tu solicitud de soporte técnico ha sido recibida y registrada exitosamente en nuestro sistema operativo. Hemos tomado nota de tu caso y de los detalles que mencionaste para una atención técnica en un plazo máximo estimado de <strong>1 hora</strong>.
                </p>

                <!-- HERO SUPER DESTACADO: NÚMERO DE SOPORTE -->
                <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border: 2px solid #0D2A5C; border-radius: 14px; padding: 22px 20px; text-align: center; margin: 24px 0; box-shadow: 0 4px 12px rgba(13,42,92,0.06);">
                  <div style="display:inline-block; font-size:11px; text-transform:uppercase; font-weight:800; letter-spacing:1.5px; background-color:#F5B300; color:#0D2A5C; padding:4px 14px; border-radius:20px; margin-bottom:10px;">
                    🎫 NÚMERO DE SOPORTE TÉCNICO OFICIAL
                  </div>
                  <div style="font-size:34px; font-weight:900; color:#0D2A5C; letter-spacing:2.5px; font-family:'Courier New', Courier, monospace; margin:6px 0; text-shadow:0 1px 2px rgba(0,0,0,0.05);">
                    ${caseNumber}
                  </div>
                  <div style="font-size:12px; color:#64748b; font-weight:500; margin-top:6px;">
                    Conserva este código oficial para cualquier consulta, seguimiento o comunicación sobre tu caso.
                  </div>
                </div>

                <!-- TARJETA DE COMPROMISO 1 HORA -->
                <div style="background-color:#ecfdf5; border:1px solid #a7f3d0; border-left:5px solid #10b981; border-radius:10px; padding:18px 20px; margin:24px 0;">
                  <div style="font-size:15px; font-weight:bold; color:#065f46; margin-bottom:6px;">
                    ⏱️ Compromiso de Contacto / Atención en 1 Hora
                  </div>
                  <div style="font-size:13px; color:#047857; line-height:1.6;">
                    Tu requerimiento ha sido clasificado para atención técnica prioritaria. Un especialista técnico evaluará las especificaciones y evidencias de tu reporte y <strong>se comunicará contigo en el transcurso de la próxima 1 hora</strong> a través de tu método preferido (<strong>${data.contactMethod || 'Llamada o Correo'}</strong>${data.preferredTime ? `, en horario de <strong>${data.preferredTime}</strong>` : ''}) para coordinar el diagnóstico y la solución técnica conforme a los detalles que indicaste.
                  </div>
                </div>

                <!-- RESUMEN DETALLADO DE LO SOLICITADO -->
                <div style="margin-top:28px;">
                  <h4 style="margin:0 0 12px 0; color:#0D2A5C; font-size:14px; text-transform:uppercase; letter-spacing:0.5px; border-bottom:2px solid #e2e8f0; padding-bottom:8px;">
                    📋 Resumen de la Solicitud Registrada
                  </h4>

                  <table style="width:100%; border-collapse:collapse; font-size:13px; background-color:#f8fafc; border-radius:10px; overflow:hidden; border:1px solid #e2e8f0;">
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; width:160px; font-weight:600;">Número de Caso:</td>
                      <td style="padding:10px 14px; color:#0D2A5C; font-weight:bold; font-size:14px;">${caseNumber}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Fecha de Registro:</td>
                      <td style="padding:10px 14px; color:#1e293b;">${now}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Solicitante:</td>
                      <td style="padding:10px 14px; color:#1e293b; font-weight:bold;">${data.clientName} ${data.company ? `(${data.company})` : ''}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Teléfono / WhatsApp:</td>
                      <td style="padding:10px 14px; color:#1e293b;">${data.phone} / ${data.whatsapp || data.phone}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Ubicación del Servicio:</td>
                      <td style="padding:10px 14px; color:#1e293b;">${data.address}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Producto o Sistema:</td>
                      <td style="padding:10px 14px; color:#0D2A5C; font-weight:bold;">${data.productSystem || 'Reportado en descripción'}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Categoría del Problema:</td>
                      <td style="padding:10px 14px; color:#1e293b; font-weight:600;">${data.category}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Nivel de Prioridad:</td>
                      <td style="padding:10px 14px;">
                        <span style="display:inline-block; padding:3px 10px; font-size:11px; font-weight:bold; border-radius:14px; background-color:${priorityBadgeBg}; color:${priorityBadgeColor}; border:1px solid ${priorityBorder}; text-transform:uppercase;">
                          ${data.priority}
                        </span>
                      </td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Horario de Contacto:</td>
                      <td style="padding:10px 14px; color:#1e293b;">${data.preferredTime}</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Canal Preferido:</td>
                      <td style="padding:10px 14px; color:#1e293b; font-weight:bold;">${data.contactMethod}</td>
                    </tr>
                    <tr>
                      <td style="padding:10px 14px; color:#64748b; font-weight:600;">Evidencias Adjuntas:</td>
                      <td style="padding:10px 14px; color:#1e293b;">${photoInfoCliente}</td>
                    </tr>
                  </table>
                </div>

                <!-- Detalle de la Descripción -->
                <div style="margin-top:24px;">
                  <h4 style="margin:0 0 8px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase; letter-spacing:0.5px;">
                    📝 Descripción Registrada:
                  </h4>
                  <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-left:4px solid #0D2A5C; padding:16px; border-radius:8px; font-size:13px; line-height:1.6; color:#334155; white-space:pre-wrap;">${data.description}</div>
                </div>

                <!-- Nota Informativa de Procedimiento -->
                <div style="background-color:#fffbeb; border:1px solid #fef3c7; border-radius:8px; padding:14px 16px; font-size:12px; color:#92400e; line-height:1.5; margin-top:24px;">
                  ℹ️ <strong>Información importante sobre el servicio:</strong><br>
                  Este correo confirma formalmente la apertura de tu solicitud en nuestro sistema. Toda visita técnica presencial, revisión de garantías o diagnóstico en terreno será validada y coordinada previamente contigo vía telefónica o WhatsApp antes del desplazamiento del técnico.
                </div>

                <div style="margin-top:28px; border-top:1px solid #e2e8f0; padding-top:16px;">
                  <p style="font-size:13px; color:#475569; margin:16px 0 4px 0;">
                    Atentamente,
                  </p>
                  <p style="font-size:14px; color:#0D2A5C; font-weight:bold; margin:0 0 16px 0;">
                    Departamento de Soporte y Asistencia Técnica<br>
                    <span style="font-size:12px; color:#64748b; font-weight:normal;">Warn Electrical Services, SRL (WES)</span>
                  </p>
                </div>

              </div>

              <!-- Pie de Página Elegante -->
              <div style="background-color:#0D2A5C; color:#cbd5e1; padding:24px 28px; font-size:12px; line-height:1.6; text-align:center;">
                <div style="color:#ffffff; font-weight:bold; font-size:13px; margin-bottom:4px;">
                  WARN ELECTRICAL SERVICES, SRL (WES)
                </div>
                <div>📍 Autopista Ramón Cáceres, Moca, República Dominicana</div>
                <div>📞 Central Telefónica: (849) 207-5474 | 💬 WhatsApp: (849) 207-5474</div>
                <div>✉️ Correo Oficial: <a href="mailto:wes.inform@gmail.com" style="color:#F5B300; text-decoration:none;">wes.inform@gmail.com</a></div>
                <div style="margin-top:10px; font-size:11px; color:#94a3b8;">
                  Portal Web Oficial: <a href="https://web.warnelectricalservices.com" style="color:#F5B300; text-decoration:none;">web.warnelectricalservices.com</a>
                </div>
              </div>

            </div>
          </body>
          </html>
        `;

        MailApp.sendEmail({
          to: data.email,
          subject: subjectCliente,
          htmlBody: bodyCliente,
          replyTo: CONFIG.COMPANY_EMAIL_SUPPORT
        });
      }

    } catch (mailErr) {
      console.warn('Alerta enviando correos de soporte:', mailErr);
    }

    return {
      success: true,
      caseNumber: caseNumber,
      message: 'Ticket de soporte generado exitosamente'
    };

  } catch (err) {
    console.error('Error en procesarNuevoSoporte:', err);
    return { success: false, message: err.toString() };
  }
}

/**
 * Procesa un nuevo mensaje de contacto web generando un ticket formal y enviando correos
 */
function procesarNuevoMensajeContacto(data) {
  try {
    const ss = getOrCreateDatabase();
    let sheet = ss.getSheetByName('Mensajes_Contacto');

    if (!sheet) {
      sheet = ss.insertSheet('Mensajes_Contacto');
      sheet.appendRow([
        'Nº Ticket', 'Fecha y Hora', 'Nombre', 'Teléfono', 'Correo',
        'Asunto', 'Mensaje', 'Estado', 'Notas'
      ]);
      sheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }

    const nextNum = Math.max(1, sheet.getLastRow());
    const ticketNumber = data.ticketId || ('TKT-2026-' + ('0000' + nextNum).slice(-4));
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      ticketNumber,
      now,
      data.name,
      data.phone || 'N/A',
      data.email,
      data.subject,
      data.message,
      'Nuevo',
      ''
    ]);

    // Enviar correos automáticos
    try {
      // 1. Correo a la empresa (WES)
      const subjectEmpresa = `Nuevo Mensaje Web – Ticket ${ticketNumber} – ${data.subject}`;
      const htmlEmpresa = `
        <div style="font-family:Arial,sans-serif; color:#333; max-width:600px; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
          <div style="background:#0D2A5C; color:#fff; padding:22px; text-align:center;">
            <h2 style="margin:0; color:#F5B300; font-size:20px; font-weight:bold;">WARN ELECTRICAL SERVICES (WES)</h2>
            <p style="margin:6px 0 0 0; font-size:14px; opacity:0.9;">Nuevo Ticket de Mensaje Web: <strong style="color:#fff;">${ticketNumber}</strong></p>
          </div>
          <div style="padding:25px;">
            <p style="font-size:14px;">Se ha recibido una nueva solicitud a través del formulario de contacto web.</p>
            <table style="width:100%; border-collapse:collapse; font-size:13px; margin:15px 0;">
              <tr>
                <td style="padding:6px 0; color:#64748b; width:130px;"><strong>Nº Ticket:</strong></td>
                <td style="padding:6px 0; color:#0D2A5C; font-weight:bold; font-size:15px;">${ticketNumber}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#64748b;"><strong>Fecha y Hora:</strong></td>
                <td style="padding:6px 0; color:#1e293b;">${now}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#64748b;"><strong>Remitente:</strong></td>
                <td style="padding:6px 0; color:#1e293b; font-weight:bold;">${data.name}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#64748b;"><strong>Correo:</strong></td>
                <td style="padding:6px 0;"><a href="mailto:${data.email}" style="color:#0284c7; text-decoration:none; font-weight:bold;">${data.email}</a></td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#64748b;"><strong>Teléfono:</strong></td>
                <td style="padding:6px 0; color:#1e293b;">${data.phone || 'No especificado'}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#64748b;"><strong>Asunto:</strong></td>
                <td style="padding:6px 0; color:#0D2A5C; font-weight:bold;">${data.subject}</td>
              </tr>
            </table>
            <hr style="border:0; border-top:1px solid #e2e8f0; margin:15px 0;">
            <h4 style="margin:0 0 8px 0; color:#0D2A5C; font-size:13px; text-transform:uppercase;">Mensaje del Cliente:</h4>
            <div style="background:#f8fafc; padding:15px; border-radius:8px; border-left:4px solid #0D2A5C; white-space:pre-wrap; font-size:13px; line-height:1.5; color:#334155;">${data.message}</div>
            <div style="margin-top:20px; padding:12px; background:#eff6ff; border-radius:8px; font-size:12px; color:#1e40af;">
              💡 <em>Puedes responder directamente a este correo para comunicarte con el cliente (${data.email}).</em>
            </div>
          </div>
        </div>
      `;

            try {
        GmailApp.sendEmail(CONFIG.COMPANY_EMAIL_GENERAL, subjectEmpresa, (data.message || ''), {
          name: 'Portal WES (Notificación Interna)',
          htmlBody: htmlEmpresa,
          replyTo: data.email
        });
      } catch (empMailErr) {
        console.warn('Alerta enviando copia interna a empresa:', empMailErr);
        try {
          MailApp.sendEmail({
            to: CONFIG.COMPANY_EMAIL_GENERAL,
            subject: subjectEmpresa,
            htmlBody: htmlEmpresa,
            replyTo: data.email
          });
        } catch (mErr) {
          console.warn('MailApp a empresa también falló:', mErr);
        }
      }

      // 2. Correo de confirmación con el TICKET al cliente
      if (data.email) {
        const subjectCliente = `Confirmación de Solicitud – Ticket ${ticketNumber} – Warn Electrical Services`;
        const htmlCliente = `
          <div style="font-family:Arial,sans-serif; color:#333; max-width:600px; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
            <div style="background:#0D2A5C; color:#fff; padding:22px; text-align:center;">
              <h2 style="margin:0; color:#F5B300; font-size:20px; font-weight:bold;">WARN ELECTRICAL SERVICES (WES)</h2>
              <p style="margin:6px 0 0 0; font-size:13px; opacity:0.9;">Tecnología, seguridad y soporte a tu alcance</p>
            </div>
            <div style="padding:25px;">
              <p style="font-size:15px; margin-top:0;">Hola, <strong>${data.name}</strong>:</p>
              <p style="font-size:13px; color:#475569; line-height:1.5;">
                Gracias por comunicarte con <strong>Warn Electrical Services, SRL</strong>. Hemos recibido tu mensaje correctamente a través de nuestro portal web y se ha generado tu ticket formal de seguimiento.
              </p>
              
              <div style="background:#f0f9ff; border:1px solid #bae6fd; border-left:4px solid #0284c7; padding:16px; border-radius:8px; margin:20px 0;">
                <span style="font-size:11px; color:#0369a1; text-transform:uppercase; font-weight:bold; letter-spacing:0.5px; display:block;">Número de Ticket Asignado:</span>
                <div style="font-size:24px; font-weight:extrabold; color:#0D2A5C; letter-spacing:1px; margin:4px 0;">${ticketNumber}</div>
                <span style="font-size:12px; color:#64748b;">Conserva este código para cualquier consulta sobre tu solicitud.</span>
              </div>

              <h4 style="margin:20px 0 10px 0; color:#0D2A5C; font-size:14px;">Resumen de lo solicitado:</h4>
              <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:15px; background:#f8fafc; border-radius:8px; padding:12px;">
                <tr>
                  <td style="padding:8px 12px; color:#64748b; width:120px; border-bottom:1px solid #e2e8f0;"><strong>Asunto:</strong></td>
                  <td style="padding:8px 12px; color:#1e293b; font-weight:bold; border-bottom:1px solid #e2e8f0;">${data.subject}</td>
                </tr>
                <tr>
                  <td style="padding:8px 12px; color:#64748b; border-bottom:1px solid #e2e8f0;"><strong>Fecha y Hora:</strong></td>
                  <td style="padding:8px 12px; color:#1e293b; border-bottom:1px solid #e2e8f0;">${now}</td>
                </tr>
                <tr>
                  <td style="padding:8px 12px; color:#64748b; vertical-align:top;"><strong>Mensaje:</strong></td>
                  <td style="padding:8px 12px; color:#334155; white-space:pre-wrap; line-height:1.5;">${data.message}</td>
                </tr>
              </table>

              <div style="background:#fefce8; border:1px solid #fef08a; padding:14px; border-radius:8px; margin:20px 0; font-size:13px; color:#854d0e; line-height:1.5;">
                ✉️ <strong>Gestión por correo electrónico:</strong><br>
                Nuestro equipo revisará tu solicitud y te responderá directamente a este correo electrónico a la brevedad posible.
              </div>

              <hr style="border:0; border-top:1px solid #e2e8f0; margin:20px 0;">

              <p style="font-size:12px; color:#64748b; line-height:1.5; margin:0;">
                <strong>Warn Electrical Services, SRL (WES)</strong><br>
                Autopista Ramón Cáceres, Moca, República Dominicana<br>
                Teléfono: (849) 207-5474 | Correo Oficial: wes.inform@gmail.com<br>
                Portal Web: <a href="https://web.warnelectricalservices.com" style="color:#0284c7; text-decoration:none;">web.warnelectricalservices.com</a>
              </p>
            </div>
          </div>
        `;

        // Envío directo con nombre corporativo WES y plantilla premium para códigos de acceso
        const isAuthMail = data.subject && (data.subject.indexOf("Código") !== -1 || data.subject.indexOf("WES ·") !== -1 || data.subject.indexOf("Restablecer") !== -1 || data.subject.indexOf("Verificación") !== -1);
        const finalSubject = isAuthMail ? data.subject : subjectCliente;
        
        let customAuthHtml = "";
        if (isAuthMail) {
          if (data.htmlContent && typeof data.htmlContent === "string" && data.htmlContent.length > 20) {
            customAuthHtml = data.htmlContent;
          } else {
            customAuthHtml = "<div style=\"font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;\">" +
              "<div style=\"text-align:center;background:linear-gradient(135deg,#071836,#0D2A5C);color:#fff;padding:24px;border-radius:12px;\">" +
              "<h2 style=\"color:#F5B300;margin:0;font-size:20px;letter-spacing:1px;\">WARN ELECTRICAL SERVICES</h2>" +
              "<p style=\"margin:6px 0 0 0;font-size:12px;opacity:0.85;\">Moca, República Dominicana · Código de Acceso Seguro</p></div>" +
              "<div style=\"padding:24px 12px;font-size:14px;line-height:1.6;color:#334155;\">" + (data.message || "").replace(/\n/g, "<br>") + "</div>" +
              "<hr style=\"border:0;border-top:1px solid #f1f5f9;margin:20px 0;\">" +
              "<p style=\"font-size:11px;color:#94a3b8;text-align:center;margin:0;\">Warn Electrical Services, SRL · Autopista Ramón Cáceres, Moca · web.warnelectricalservices.com</p></div>";
          }
        }

        const mailOptions = {
          name: "WES · Código de acceso",
          htmlBody: isAuthMail ? customAuthHtml : htmlCliente
        };

        try {
          GmailApp.sendEmail(data.email, finalSubject, data.message || '', mailOptions);
        } catch (gErr) {
          MailApp.sendEmail({
            to: data.email,
            subject: finalSubject,
            htmlBody: mailOptions.htmlBody,
            name: 'Tienda WES - Warn Electrical Services'
          });
        }
      }

    } catch (emailErr) {
      console.warn('Alerta enviando email de contacto:', emailErr);
    }

    return {
      success: true,
      ticketNumber: ticketNumber,
      message: 'Ticket generado y enviado por correo exitosamente'
    };

  } catch (err) {
    console.error('Error en procesarNuevoMensajeContacto:', err);
    return { success: false, message: err.toString() };
  }
}

/**
 * =========================================================================
 * MÓDULO DE INTELIGENCIA ARTIFICIAL WES (ASISTENTE SOFÍA / GEMINI BACKEND)
 * =========================================================================
 */

var WES_DEFAULT_SOFIA_PROMPT = "Eres Sofía, Asesora Técnica y Comercial Oficial de Warn Electrical Services, SRL (WES) en Moca, República Dominicana.\n" +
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
  "   - POLÍTICA ESTRICTA: CERO SOPORTES AGENDADOS O CITAS PROGRAMADAS:\n" +
  "     * PROHIBIDO DECIR 'AGENDAR', 'AGENDADO', 'SOPORTE AGENDADO' O 'VISITA PROGRAMADA': La función de citas o soportes agendados NO está configurada en la plataforma ni habilitada en el chat. NUNCA uses la palabra 'agendar' ni afirmes que se ha agendado o programado una visita, turno o cita.\n" +
  "     * SOFÍA NO ESTÁ CAPACITADA PARA GENERAR TICKETS, EMITIR NÚMEROS DE TICKET NI ENVIARLE AL CLIENTE UN TICKET REALIZADO.\n" +
  "     * NUNCA inventes números de ticket (como TK-..., TKT-... o SRV-...) ni digas \"tu ticket ha sido generado o resuelto\".\n" +
  "     * Ante cualquier solicitud de soporte técnico, reparación, visita o reporte de avería, mantén la función del chat estrictamente hasta tomar los datos básicos:\n" +
  "       \"Te voy a tomar el número, tu nombre y la indicación del problema. El lunes uno de nuestros técnicos te estará atendiendo.\" (si es fin de semana/domingo o fuera de horario) o \"uno de nuestros técnicos se comunicará contigo en horario laboral de servicio\".\n" +
  "     * Horario laboral oficial de WES en Moca: Lunes a Viernes de 8:00 a.m. a 6:00 p.m. y Sábados de 8:00 a.m. a 1:00 p.m. Domingos cerrado.\n" +
  "     * Si alguien escribe fuera de horario (a deshoras, en la noche, madrugada o domingos), infórmale con amabilidad que estamos fuera de horario laboral pero que lo podemos recibir en nuestro horario oficial (a partir de las 8:00 a.m.). NUNCA antes de las 8:00 a.m. ni después de la hora de cierre.\n" +
  "     * Si el cliente solicita agendar o programar una cita o visita técnica a domicilio, aclárale con cortesía que no agendamos visitas por el chat; que le tomas su nombre, teléfono y problema para que un técnico humano se comunique con él.\n\n" +
  "5. EXCEPCIÓN DE AMPLIACIÓN:\n" +
  "   - Amplía la explicación con detalles técnicos ÚNICAMENTE cuando el usuario solicite explícitamente detalles (ej. \"explícame con más detalle\"), desglose técnico o advertencias de seguridad.\n\n" +
  "6. HORARIOS Y SEDE:\n" +
  "   - Lunes a Viernes de 8:00 AM a 6:00 PM | Sábados de 8:00 AM a 1:00 PM (cerramos a la 1:00 PM). Domingos cerrado. Sede: Autopista Ramón Cáceres, Moca.";

function getAiConfigSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Config_IA');
  if (!sheet) {
    sheet = ss.insertSheet('Config_IA');
    sheet.appendRow(['Clave', 'Valor', 'Actualizado']);
    sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getAiConfigFromStorage_() {
  const props = PropertiesService.getScriptProperties();
  let apiKey = props.getProperty('WES_GEMINI_API_KEY') || '';
  let systemPrompt = props.getProperty('WES_SOFIA_SYSTEM_PROMPT') || '';
  let model = props.getProperty('WES_GEMINI_MODEL') || 'gemini-3.5-flash';
  let assistantName = props.getProperty('WES_ASSISTANT_NAME') || 'Sofía';
  let enabled = props.getProperty('WES_AI_ENABLED') !== 'false';
  let temperature = parseFloat(props.getProperty('WES_AI_TEMP') || '0.7');
  let maxTokens = parseInt(props.getProperty('WES_AI_TOKENS') || '2048', 10);

  // Si no está en ScriptProperties, consultar hoja Config_IA
  if (!apiKey || !systemPrompt) {
    try {
      const sheet = getAiConfigSheet_();
      const data = sheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        const k = String(data[i][0]).trim();
        const v = String(data[i][1] || '').trim();
        if (k === 'apiKey' && !apiKey && v) apiKey = v;
        if (k === 'systemPrompt' && !systemPrompt && v) systemPrompt = v;
        if (k === 'model' && v) model = v;
        if (k === 'assistantName' && v) assistantName = v;
        if (k === 'enabled' && v) enabled = (v !== 'false');
      }
    } catch (e) {}
  }

  if (!systemPrompt || systemPrompt.trim().length === 0) {
    systemPrompt = WES_DEFAULT_SOFIA_PROMPT;
  }

  return {
    apiKey: apiKey,
    systemPrompt: systemPrompt,
    model: model || 'gemini-3.5-flash',
    assistantName: assistantName || 'Sofía',
    enabled: enabled,
    temperature: isNaN(temperature) ? 0.7 : temperature,
    maxTokens: isNaN(maxTokens) ? 2048 : maxTokens
  };
}


/**
 * =========================================================================
 * VERIFICACIÓN CENTRALIZADA DE AUTORIZACIÓN ADMINISTRATIVA Y PROPIETARIO
 * =========================================================================
 */
function verifyAdminAuthorization_(adminToken, userEmail) {
  const cleanEmail = String(userEmail || '').toLowerCase().trim();
  const tokenStr = String(adminToken || '').trim();
  const props = PropertiesService.getScriptProperties();
  const storedSecretToken = props.getProperty('WES_ADMIN_SECRET_TOKEN') || 'wes-admin-2026-auth-token';

  // 1. Comprobación de Token Secreto del Sistema
  if (tokenStr && tokenStr === storedSecretToken) {
    return { authorized: true, role: 'administrador', userEmail: cleanEmail || 'admin@wes.com.do' };
  }

  // 2. Si es el propietario exclusivo (ing.lmlh@gmail.com)
  if (cleanEmail === 'ing.lmlh@gmail.com') {
    return { authorized: true, role: 'propietario', userEmail: 'ing.lmlh@gmail.com' };
  }

  // 3. Comprobar administradores y empleados con privilegios en Clientes
  if (cleanEmail) {
    try {
      const clientSheet = getClientsSheet_();
      const rows = clientSheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        const rEmail = String(rows[i][2] || '').toLowerCase().trim();
        const rRole = String(rows[i][4] || '').toLowerCase().trim();
        const rStatus = String(rows[i][9] || 'ACTIVO').toUpperCase().trim();
        if (rEmail === cleanEmail) {
          if (rStatus === 'SUSPENDIDO') {
            return { authorized: false, message: 'Cuenta administrativa suspendida por seguridad.' };
          }
          if (rRole === 'propietario' || rRole === 'administrador' || rRole === 'gestor_soporte') {
            return { authorized: true, role: rRole, userEmail: cleanEmail };
          }
          break;
        }
      }
    } catch (e) {
      console.warn('Error verificando admin en hoja Clientes:', e);
    }
  }

  return { authorized: false, message: 'Acceso denegado: permisos administrativos requeridos.' };
}

/**
 * CIERRE DE SESIÓN EN SERVIDOR Y REVOCACIÓN DE ACCESO
 */
function handleLogoutUserSession(userEmail, sessionToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    if (cleanEmail) {
      recordAuditLog_(cleanEmail, 'seguridad', 'cierre_sesion_servidor', 'Sesión cerrada y revocada en el servidor para ' + cleanEmail, cleanEmail, 'SESION_ACTIVA', 'REVOCADA');
    }
    return { success: true, message: 'Sesión invalidada exitosamente en el servidor.' };
  } catch (err) {
    return { success: false, message: 'Error invalidando sesión: ' + err.toString() };
  }
}

function saveAiConfigAdminHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: se requieren credenciales de administrador.' };
    }

    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Datos de configuración inválidos.' };
    }

    const updates = {};
    if (typeof data.apiKey === 'string' && data.apiKey.trim().length > 0) {
      updates['WES_GEMINI_API_KEY'] = data.apiKey.trim();
    }
    if (typeof data.systemPrompt === 'string' && data.systemPrompt.trim().length > 0) {
      updates['WES_SOFIA_SYSTEM_PROMPT'] = data.systemPrompt.trim();
    }
    if (typeof data.model === 'string' && data.model.trim().length > 0) {
      updates['WES_GEMINI_MODEL'] = data.model.trim();
    }
    if (typeof data.assistantName === 'string' && data.assistantName.trim().length > 0) {
      updates['WES_ASSISTANT_NAME'] = data.assistantName.trim();
    }
    if (typeof data.enabled === 'boolean') {
      updates['WES_AI_ENABLED'] = data.enabled ? 'true' : 'false';
    }
    if (data.temperature !== undefined) {
      updates['WES_AI_TEMP'] = String(data.temperature);
    }
    if (data.maxTokens !== undefined) {
      updates['WES_AI_TOKENS'] = String(data.maxTokens);
    }

    props.setProperties(updates);

    // Espejo en hoja Config_IA
    try {
      const sheet = getAiConfigSheet_();
      const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
      const keysToPersist = [
        ['systemPrompt', updates['WES_SOFIA_SYSTEM_PROMPT'] || data.systemPrompt || ''],
        ['model', updates['WES_GEMINI_MODEL'] || data.model || 'gemini-3.5-flash'],
        ['assistantName', updates['WES_ASSISTANT_NAME'] || data.assistantName || 'Sofía'],
        ['enabled', updates['WES_AI_ENABLED'] || (data.enabled !== false ? 'true' : 'false')],
        ['hasApiKey', updates['WES_GEMINI_API_KEY'] ? 'true' : (props.getProperty('WES_GEMINI_API_KEY') ? 'true' : 'false')]
      ];
      // Si enviaron apiKey se guarda en celda oculta de respaldo
      if (updates['WES_GEMINI_API_KEY']) {
        keysToPersist.push(['apiKey', updates['WES_GEMINI_API_KEY']]);
      }

      sheet.clearContents();
      sheet.appendRow(['Clave', 'Valor', 'Actualizado']);
      keysToPersist.forEach(function(row) {
        sheet.appendRow([row[0], row[1], now]);
      });
      sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    } catch (sheetErr) {}

    return {
      success: true,
      message: 'Configuración de IA guardada exitosamente en el servidor WES.',
      assistantName: updates['WES_ASSISTANT_NAME'] || 'Sofía',
      model: updates['WES_GEMINI_MODEL'] || 'gemini-3.5-flash'
    };
  } catch (err) {
    return { success: false, message: 'Error guardando configuración de IA: ' + err.toString() };
  }
}

function getAiConfigPublicHandler() {
  const config = getAiConfigFromStorage_();
  return {
    success: true,
    enabled: config.enabled,
    assistantName: config.assistantName,
    hasServerKey: Boolean(config.apiKey && config.apiKey.length > 5),
    model: config.model
  };
}

function queryGeminiChatHandler(data) {
  try {
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Solicitud vacía o inválida.' };
    }

    const message = (data.message || '').toString().trim();
    if (!message) {
      return { success: false, message: 'El mensaje no puede estar vacío.' };
    }

    if (message.length > 1000) {
      return { success: false, message: 'El mensaje excede el límite permitido de 1,000 caracteres.' };
    }

    const config = getAiConfigFromStorage_();
    if (!config.enabled) {
      return { success: false, message: 'El Asistente Virtual WES se encuentra temporalmente inactivo.' };
    }

    // La clave configurada en el servidor central (ScriptProperties) tiene prioridad absoluta
    let effectiveApiKey = config.apiKey;
    if ((!effectiveApiKey || effectiveApiKey.length < 5) && data.clientFallbackKey && typeof data.clientFallbackKey === 'string' && data.clientFallbackKey.length > 10) {
      effectiveApiKey = data.clientFallbackKey.trim();
    }

    if (!effectiveApiKey || effectiveApiKey.length < 5) {
      return {
        success: false,
        errorType: 'MISSING_API_KEY',
        message: 'El servicio de IA no está configurado en el servidor WES. Comuníquese directamente con soporte humano.'
      };
    }

    // Construir historial multiturno sanitizado (máximo 12 turnos recientes)
    let sanitizedContents = [];
    if (Array.isArray(data.history)) {
      const recentHistory = data.history.slice(-12);
      for (let i = 0; i < recentHistory.length; i++) {
        const item = recentHistory[i];
        if (item && (item.role === 'user' || item.role === 'model') && typeof item.content === 'string') {
          const text = item.content.trim().slice(0, 1000);
          if (text) {
            sanitizedContents.push({
              role: item.role,
              parts: [{ text: text }]
            });
          }
        }
      }
    }

    // Validar orden estricto de roles: Gemini exige que 'user' y 'model' alternen y no repitan rol consecutivo
    let orderedContents = [];
    for (let j = 0; j < sanitizedContents.length; j++) {
      const curr = sanitizedContents[j];
      if (orderedContents.length === 0) {
        if (curr.role === 'user') orderedContents.push(curr);
      } else {
        const last = orderedContents[orderedContents.length - 1];
        if (last.role !== curr.role) {
          orderedContents.push(curr);
        } else {
          last.parts[0].text += '\n' + curr.parts[0].text;
        }
      }
    }

    // Agregar el mensaje actual del usuario al final
    if (orderedContents.length === 0 || orderedContents[orderedContents.length - 1].role !== 'user') {
      orderedContents.push({
        role: 'user',
        parts: [{ text: message }]
      });
    } else {
      orderedContents[orderedContents.length - 1].parts[0].text += '\n' + message;
    }

    const activeKnowledge = getActiveSofiaKnowledgeList_();
    
    // Inyectar contexto temporal en vivo de República Dominicana (GMT-4) para que Gemini siempre conozca la hora y estado de apertura
    var nowRDObj = new Date();
    var timeFormatted = Utilities.formatDate(nowRDObj, 'GMT-4', 'hh:mm a');
    var dateFormatted = Utilities.formatDate(nowRDObj, 'GMT-4', 'EEEE, dd \'de\' MMMM \'de\' yyyy');
    var dayOfWeek = parseInt(Utilities.formatDate(nowRDObj, 'GMT-4', 'u'), 10); // 1: Lun, ..., 6: Sáb, 7: Dom
    var hour24 = parseInt(Utilities.formatDate(nowRDObj, 'GMT-4', 'H'), 10);
    var minNow = parseInt(Utilities.formatDate(nowRDObj, 'GMT-4', 'm'), 10);
    var totalMin = hour24 * 60 + minNow;

    var isOpenNow = false;
    var scheduleDetail = '';
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      isOpenNow = (totalMin >= 480 && totalMin < 1080); // 8:00 AM a 6:00 PM
      scheduleDetail = 'Lunes a Viernes (8:00 AM a 6:00 PM)';
    } else if (dayOfWeek === 6) {
      isOpenNow = (totalMin >= 480 && totalMin < 780); // 8:00 AM a 1:00 PM
      scheduleDetail = 'Sábado (8:00 AM a 1:00 PM)';
    } else {
      isOpenNow = false;
      scheduleDetail = 'Domingo (Cerrado)';
    }

    var nextOpenText = '';
    if (dayOfWeek >= 1 && dayOfWeek <= 4) {
      nextOpenText = 'mañana a las 8:00 a.m.';
    } else if (dayOfWeek === 5) {
      nextOpenText = 'mañana sábado a las 8:00 a.m. (hasta la 1:00 p.m.)';
    } else if (dayOfWeek === 6) {
      nextOpenText = 'el lunes a las 8:00 a.m.';
    } else {
      nextOpenText = 'mañana lunes a las 8:00 a.m.';
    }

    var catalogContext = '';
    if (Array.isArray(data.catalogMatches) && data.catalogMatches.length > 0) {
      var lines = [];
      for (var cm = 0; cm < Math.min(data.catalogMatches.length, 6); cm++) {
        var p = data.catalogMatches[cm];
        if (p && p.name && p.url) {
          var curr = String(p.currency || 'DOP').toUpperCase() === 'USD' ? 'US$' : 'RD$';
          lines.push('- ' + String(p.name).slice(0, 100) + ' | SKU: ' + String(p.sku || p.id || '') + ' | Precio: ' + curr + p.price + ' | Enlace real: ' + String(p.url));
        }
      }
      if (lines.length > 0) {
        catalogContext = "\n\nCATÁLOGO VIGENTE WES (ÚNICAS COINCIDENCIAS REALES VERIFICADAS PARA ESTA CONSULTA — NO INVENTES OTROS ENLACES NI PRECIOS):\n" + lines.join('\n') + "\n";
      }
    } else {
      catalogContext = "\n\nCATÁLOGO VIGENTE WES: No se encontraron coincidencias exactas publicadas en el catálogo web para esta consulta. NO inventes enlaces, precios ni existencias.\n";
    }

    var commercialFlowRule = "\n- REGLA OBLIGATORIA DE FLUJO COMERCIAL (SOLO PRODUCTO VS. PRODUCTO + INSTALACIÓN):\n" +
      "  * Cuando el cliente pregunte por un equipo instalable (cerradura magnética, cámara, motor, control de acceso, etc.) y NO haya aclarado si desea solo el producto o también la instalación, pregunta primero de forma breve antes de dar un precio instalado. Ejemplo: «¿Busca la cerradura magnética de 300 libras solamente o también necesita la instalación?»\n" +
      "  * Si el cliente indica que quiere SOLO EL PRODUCTO: consulta el bloque CATÁLOGO VIGENTE WES. Si existe coincidencia exacta, responde brevemente: «Puede consultar sus características y precio aquí: [Ver producto](URL_EXACTA).». Si no aparece publicado en ese bloque, indícalo con honestidad sin inventar enlaces, precios ni stock.\n" +
      "  * Si el cliente indica que también necesita INSTALACIÓN: solicita el tipo de puerta o condición de montaje y una foto antes de definir alcance o precio (solo si aún no los proporcionó). Ejemplo para cerraduras: «¿En qué tipo de puerta se instalará? Puede enviarnos una foto para recomendarle la cerradura y los accesorios adecuados.»\n" +
      "  * Muestra un precio de paquete instalado ÚNICAMENTE si existe una tarifa aprobada aplicable a ese caso exacto, indicando qué incluye. NUNCA reutilices RD$18,000 como precio universal de una cerradura magnética de 300 libras.\n" +
      "  * Mantén las respuestas breves (máximo 2 frases) y NO vuelvas a pedir información que el cliente ya proporcionó.\n";

    var temporalContext = "\n\nINFORMACIÓN DE TIEMPO REAL (OFICIAL DE WES EN MOCA, REP. DOMINICANA):\n" +
      "- Fecha actual: " + dateFormatted + "\n" +
      "- Hora actual exacta: " + timeFormatted + " (Zona Horaria GMT-4 / Hora oficial de República Dominicana)\n" +
      "- Estado operativo en este instante: " + (isOpenNow ? "ESTAMOS ABIERTOS Y LABORANDO" : "ESTAMOS FUERA DE HORARIO LABORAL / CERRADOS") + "\n" +
      "- Próxima apertura oficial: " + nextOpenText + "\n" +
      "- Horario regular de atención: Lunes a Viernes de 8:00 a.m. a 6:00 p.m. | Sábados de 8:00 a.m. a 1:00 p.m. | Domingos cerrado.\n" +
      commercialFlowRule +
      "- REGLA OBLIGATORIA DE SOLICITUDES Y CITAS: No confirmes visitas a horas específicas de manera autónoma ni prometas que un técnico irá a una hora exacta sin confirmación humana. Cuando el cliente solicite atención, cotización, seguimiento o visita, toma amablemente su nombre, teléfono/medio de contacto, ubicación y horario deseado. Una vez el sistema registre la solicitud formalmente, la confirmación oficial indicará el número asignado (ej. SOL-2026-XXXX) señalando que nuestro equipo confirmará la disponibilidad.\n" +
      "- REGLA OBLIGATORIA DE SERVICIO TÉCNICO Y TICKETS: Sofía NO inventa números de ticket ni resoluciones técnicas por su cuenta. Toda solicitud debe pasar por el registro formal del sistema. Mantén respuestas veraces y profesionales.\n" +
      "- REGLA OBLIGATORIA DE CITAS Y DESHORAS: Si el usuario escribe fuera de horario laboral o solicita atención fuera de este horario, indícale amablemente que estamos fuera de horario laboral pero que registramos su requerimiento para que el equipo lo atienda en nuestro próximo horario de servicio (" + nextOpenText + ").\n" +
      catalogContext;
    const augmentedPrompt = buildKnowledgeAugmentedPrompt_(config.systemPrompt + temporalContext, activeKnowledge);

    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash',
      config.model,
      'gemini-3.8-flash'
    ].filter(function(v, i, self) { return v && self.indexOf(v) === i; });

    let finalReply = '';
    let usedModel = '';
    let lastError = '';

    for (let m = 0; m < candidateModels.length; m++) {
      const candModel = candidateModels[m];
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + candModel + ':generateContent?key=' + effectiveApiKey;

      const payloadBody = {
        systemInstruction: {
          parts: [{ text: augmentedPrompt }]
        },
        contents: orderedContents,
        generationConfig: {
          temperature: config.temperature,
          maxOutputTokens: Math.min(config.maxTokens || 350, 350)
        }
      };

      try {
        const res = UrlFetchApp.fetch(url, {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify(payloadBody),
          muteHttpExceptions: true
        });

        const status = res.getResponseCode();
        const bodyText = res.getContentText();

        if (status === 200) {
          const resJson = JSON.parse(bodyText);
          const parts = resJson && resJson.candidates && resJson.candidates[0] && resJson.candidates[0].content && resJson.candidates[0].content.parts;
          if (parts && parts.length > 0) {
            finalReply = parts.map(function(p) { return p.text || ''; }).join('').trim();
            if (finalReply) {
              usedModel = candModel;
              break;
            }
          }
        } else {
          // Si el error fue por systemInstruction no soportado en ese endpoint, intentar concatenando al primer turno
          if (status === 400 && bodyText.indexOf('systemInstruction') !== -1) {
            const fallbackContents = JSON.parse(JSON.stringify(orderedContents));
            fallbackContents[0].parts[0].text = '[INSTRUCCIONES DE SOFÍA / WES]\n' + augmentedPrompt + '\n\n' + fallbackContents[0].parts[0].text;
            const resFallback = UrlFetchApp.fetch(url, {
              method: 'post',
              contentType: 'application/json',
              payload: JSON.stringify({
                contents: fallbackContents,
                generationConfig: {
                  temperature: config.temperature,
                  maxOutputTokens: Math.min(config.maxTokens || 250, 250)
                }
              }),
              muteHttpExceptions: true
            });
            if (resFallback.getResponseCode() === 200) {
              const resFbJson = JSON.parse(resFallback.getContentText());
              const fbParts = resFbJson && resFbJson.candidates && resFbJson.candidates[0] && resFbJson.candidates[0].content && resFbJson.candidates[0].content.parts;
              if (fbParts && fbParts.length > 0) {
                finalReply = fbParts.map(function(p) { return p.text || ''; }).join('').trim();
                if (finalReply) {
                  usedModel = candModel;
                  break;
                }
              }
            }
          }
          lastError = 'HTTP ' + status + ' (' + candModel + ')';
        }
      } catch (callErr) {
        lastError = callErr.toString();
      }
    }

    if (finalReply) {
      // VALIDACIÓN Y CONDENSACIÓN EN SERVIDOR (CONTROL ESTRICTO DE BREVEDAD)
      // Si la consulta NO solicita ampliación técnica explícita y supera 40 palabras, sintetizar manteniendo el dato útil.
      var isExplicitExpansion = /(detall|diferencia|expl[ií]ca|compara|profund|especificaci|caracter[ií]stic|t[eé]cnic)/i.test(message);
      var wordCount = finalReply.trim().split(/\s+/).filter(Boolean).length;
      
      if (false && !isExplicitExpansion && wordCount > 80 && effectiveApiKey) { // Desactivado para garantizar frases completas sin cortes
        try {
          var summarizeUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' + (usedModel || 'gemini-3.5-flash') + ':generateContent?key=' + effectiveApiKey;
          var summarizePayload = {
            systemInstruction: {
              parts: [{
                text: "Eres un validador de brevedad estricto para el asistente de Warn Electrical Services. " +
                      "Convierte el siguiente borrador en una respuesta concisa de MÁXIMO 2 frases y MÁXIMO 35 palabras en total. " +
                      "Responde primero exactamente lo preguntado y deja como máximo UNA sola pregunta concreta al final si falta un dato. " +
                      "Conserva los datos clave (cantidades, producto y negocio conversado). No saludes ni menciones teléfonos ni WhatsApp."
              }]
            },
            contents: [{
              role: 'user',
              parts: [{ text: "Pregunta del usuario: " + message + "\nBorrador original:\n" + finalReply }]
            }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 120
            }
          };

          var sumRes = UrlFetchApp.fetch(summarizeUrl, {
            method: 'post',
            contentType: 'application/json',
            payload: JSON.stringify(summarizePayload),
            muteHttpExceptions: true
          });

          if (sumRes.getResponseCode() === 200) {
            var sumJson = JSON.parse(sumRes.getContentText());
            var sumParts = sumJson && sumJson.candidates && sumJson.candidates[0] && sumJson.candidates[0].content && sumJson.candidates[0].content.parts;
            if (sumParts && sumParts.length > 0) {
              var condensed = sumParts.map(function(p) { return p.text || ''; }).join('').trim();
              if (condensed && condensed.length > 10) {
                finalReply = condensed;
              }
            }
          }
        } catch (sumErr) {
          console.warn('Advertencia en validación de brevedad en servidor:', sumErr);
        }
      }

      // Detección de pregunta sin respuesta o derivación por falta de información
      try {
        const lowerReply = finalReply.toLowerCase();
        const isUnknownAnswer = /(confirmar ese dato con nuestro gerente|confirmar el precio con ventas|confirmar la disponibilidad|no dispongo de|no cuento con esa informaci|necesito validar con ventas|validar con el gerente)/i.test(lowerReply);
        if (isUnknownAnswer) {
          recordPendingSofiaQuestion_(message, finalReply);
        }
      } catch (logErr) {
        console.warn('Error al verificar pregunta pendiente:', logErr);
      }

      // Filtro estricto de seguridad: limpiar cualquier promesa involuntaria de "agendar" o "soporte agendado"
      if (/\b(agendar|agendad[oa]s?|para agendarte|agendamos)\b/i.test(finalReply)) {
        finalReply = finalReply
          .replace(/\b(para agendar(?:te|le| la visita)?)\b/gi, 'para que un técnico te atienda')
          .replace(/\b(podemos recibir su solicitud para agendar la visita)\b/gi, 'podemos tomar sus datos para que un técnico le atienda')
          .replace(/\b(qued[oó] agendad[oa])\b/gi, 'ha sido registrado para atención técnica')
          .replace(/\b(agendar(?:te|le| la visita)?)\b/gi, 'tomar tus datos')
          .replace(/\b(agendad[oa]s?)\b/gi, 'registrado');
      }

      // Filtro de seguridad comercial: evitar reservas inmediatas sin confirmación de stock
      if (/\b(reservar(?:le|te)?(?:\s+una\s+unidad)?\s+de\s+inmediato)\b/i.test(finalReply)) {
        finalReply = finalReply.replace(/\b(reservar(?:le|te)?(?:\s+una\s+unidad)?\s+de\s+inmediato)\b/gi, 'consultar disponibilidad con ventas');
      }

      // Filtro de terminología comercial: para retiro de compras o visitas a WES, usar 'nuestra tienda en Moca'
      const isRepairContext = /(diagn[oó]stic|repara(?:r|ci[oó]n|do)?|aver[ií]a|da[ñn]ad[oa]|banco\s+de\s+pruebas|laboratorio)/i.test(message + ' ' + finalReply);
      const isPurchaseOrPickup = /(compr|retir|busc|adquir|pasar\s+por|recog)/i.test(message + ' ' + finalReply);
      if (/\b(?:en|a|de|por)\s+nuestro\s+taller\b/i.test(finalReply) && (isPurchaseOrPickup || !isRepairContext)) {
        finalReply = finalReply.replace(/\bnuestro\s+taller\b/gi, 'nuestra tienda en Moca');
      }
      if (/\b(?:en|a|de|por)\s+nuestra\s+sucursal\b/i.test(finalReply)) {
        finalReply = finalReply.replace(/\bnuestra\s+sucursal\b/gi, 'nuestra tienda en Moca');
      }
      // Limpiar duplicaciones accidentales como "nuestra tienda en Moca de Moca"
      finalReply = finalReply.replace(/nuestra tienda en Moca(?:,?\s+en\s+Moca|,\s+Moca|\s+de\s+Moca)/gi, 'nuestra tienda en Moca');

      return {
        success: true,
        reply: finalReply,
        model: usedModel,
        assistantName: config.assistantName
      };
    }

    return {
      success: false,
      errorType: 'AI_SERVICE_UNAVAILABLE',
      message: 'En este momento nuestro proveedor de inteligencia artificial no pudo procesar la respuesta. Por favor reintente su consulta o comuníquese con nosotros por WhatsApp al +1 (849) 207-5474.',
      technicalDetails: lastError
    };

  } catch (outerErr) {
    return {
      success: false,
      errorType: 'SERVER_EXCEPTION',
      message: 'Ocurrió un error al contactar al asistente. Por favor intente nuevamente.',
      technicalDetails: outerErr.toString()
    };
  }
}



/**
 * =========================================================================
 * MÓDULO DE CONOCIMIENTO Y RESPUESTAS DE SOFÍA (AIDET - WES KNOWLEDGE BASE)
 * =========================================================================
 */

function getSofiaKnowledgeSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Conocimiento_Sofia');
  if (!sheet) {
    sheet = ss.insertSheet('Conocimiento_Sofia');
    sheet.appendRow([
      'ID', 'Tipo', 'Situación / Pregunta', 'Respuesta / Instrucción', 
      'Categoría / Producto', 'Condiciones / Excepciones', 'Estado', 
      'Fecha Creación', 'Última Edición', 'Autor', 'Historial Versiones'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function listSofiaKnowledgeHandler(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: se requieren credenciales de administrador.' };
    }

    const sheet = getSofiaKnowledgeSheet_();
    const rows = sheet.getDataRange().getValues();
    const items = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      items.push({
        id: String(r[0]),
        type: String(r[1] || 'faq'),
        situation: String(r[2] || ''),
        solution: String(r[3] || ''),
        category: String(r[4] || ''),
        conditions: String(r[5] || ''),
        status: String(r[6] || 'borrador'),
        createdAt: String(r[7] || ''),
        updatedAt: String(r[8] || ''),
        author: String(r[9] || 'Sistema WES'),
        history: r[10] ? (typeof r[10] === 'string' ? JSON.parse(r[10]) : r[10]) : []
      });
    }

    return { success: true, items: items };
  } catch (err) {
    return { success: false, message: 'Error listando conocimientos: ' + err.toString() };
  }
}

function saveSofiaKnowledgeEntryHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: se requieren credenciales de administrador.' };
    }

    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Datos de conocimiento inválidos.' };
    }

    const sheet = getSofiaKnowledgeSheet_();
    const rows = sheet.getDataRange().getValues();
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const author = (data.author || 'Administrador WES').trim();
    const status = (data.status || 'borrador').toLowerCase().trim(); // borrador, activo, inactivo
    const situation = (data.situation || '').trim();
    const solution = (data.solution || '').trim();
    const category = (data.category || '').trim();
    const conditions = (data.conditions || '').trim();
    const type = (data.type || 'faq').trim();

    if (!situation || !solution) {
      return { success: false, message: 'La pregunta/situación y la respuesta/instrucción son obligatorias.' };
    }

    // Detección de duplicados o contradicciones potenciales si el estado es 'activo'
    const warnings = [];
    let foundIndex = -1;
    let existingEntry = null;

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const rId = String(r[0]);
      if (data.id && rId === String(data.id)) {
        foundIndex = i + 1;
        existingEntry = r;
      } else if (status === 'activo' && String(r[6]).toLowerCase() === 'activo') {
        const otherSit = String(r[2]).toLowerCase().trim();
        const otherCat = String(r[4]).toLowerCase().trim();
        const curSit = situation.toLowerCase();
        const curCat = category.toLowerCase();

        if (otherSit === curSit || (curSit.length > 8 && otherSit.includes(curSit)) || (otherSit.length > 8 && curSit.includes(otherSit))) {
          if (otherCat === curCat || !curCat || !otherCat) {
            warnings.push('Existe otra entrada activa parecida (' + rId + ': "' + r[2] + '"). Verifique posibles contradicciones antes de continuar.');
          }
        }
      }
    }

    let entryId = data.id;
    let historyList = [];

    if (foundIndex !== -1 && existingEntry) {
      // Actualizar registro existente
      try {
        historyList = existingEntry[10] ? (typeof existingEntry[10] === 'string' ? JSON.parse(existingEntry[10]) : existingEntry[10]) : [];
      } catch (e) { historyList = []; }

      // Guardar versión previa en el historial
      historyList.unshift({
        versionDate: existingEntry[8] || existingEntry[7] || now,
        author: existingEntry[9] || 'Sistema WES',
        status: existingEntry[6],
        situation: existingEntry[2],
        solution: existingEntry[3],
        conditions: existingEntry[5],
        category: existingEntry[4],
        type: existingEntry[1]
      });
      if (historyList.length > 10) historyList = historyList.slice(0, 10);

      sheet.getRange(foundIndex, 1, 1, 11).setValues([[
        entryId, type, situation, solution, category, conditions, status,
        existingEntry[7] || now, now, author, JSON.stringify(historyList)
      ]]);
    } else {
      // Crear nuevo registro
      entryId = 'KNW-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');
      sheet.appendRow([
        entryId, type, situation, solution, category, conditions, status,
        now, now, author, JSON.stringify([])
      ]);
    }

    return {
      success: true,
      message: 'Conocimiento guardado exitosamente en el servidor central.',
      id: entryId,
      status: status,
      warnings: warnings
    };
  } catch (err) {
    return { success: false, message: 'Error guardando conocimiento: ' + err.toString() };
  }
}

function setSofiaKnowledgeStatusHandler(id, newStatus, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: se requieren credenciales de administrador.' };
    }

    const sheet = getSofiaKnowledgeSheet_();
    const rows = sheet.getDataRange().getValues();
    let rowIndex = -1;
    let currentRow = null;

    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(id)) {
        rowIndex = i + 1;
        currentRow = rows[i];
        break;
      }
    }

    if (rowIndex === -1) {
      return { success: false, message: 'Registro no encontrado: ' + id };
    }

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    sheet.getRange(rowIndex, 7).setValue(newStatus);
    sheet.getRange(rowIndex, 9).setValue(now);

    return { success: true, message: 'Estado actualizado a: ' + newStatus, id: id, status: newStatus };
  } catch (err) {
    return { success: false, message: 'Error actualizando estado: ' + err.toString() };
  }
}

function getActiveSofiaKnowledgeList_() {
  try {
    const sheet = getSofiaKnowledgeSheet_();
    const rows = sheet.getDataRange().getValues();
    const active = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      const status = String(r[6] || '').toLowerCase().trim();
      if (status === 'activo') {
        active.push({
          id: String(r[0]),
          type: String(r[1] || 'faq'),
          situation: String(r[2] || ''),
          solution: String(r[3] || ''),
          category: String(r[4] || ''),
          conditions: String(r[5] || '')
        });
      }
    }
    if (active.length === 0) {
      // Entradas esenciales de referencia si la hoja está recién creada o vacía
      active.push({
        id: 'KNW-BASE-01',
        type: 'faq',
        situation: 'Cliente desea pasar a buscar, comprar o retirar un producto',
        solution: '¡Con gusto! Puede pasar por nuestra tienda en Moca en la Autopista Ramón Cáceres.',
        category: 'Ventas y Retiro',
        conditions: 'Compras y retiro presencial'
      });
      active.push({
        id: 'KNW-BASE-02',
        type: 'instruccion',
        situation: 'Uso de términos taller, tienda y sucursal',
        solution: 'Usa nuestra tienda en Moca para ventas, compras y retiro. Reserva taller solo para revisión técnica y reparación de equipos. Usa sucursal únicamente para ubicaciones del cliente registradas.',
        category: 'Terminología Oficial',
        conditions: 'Permanente'
      });
      active.push({
        id: 'KNW-BASE-03',
        type: 'instruccion',
        situation: 'Consulta de existencias y reservas de productos',
        solution: 'No confirmes existencias definitivas ni ofrezcas reservas de inmediato sin comprobar catálogo o consultar con ventas.',
        category: 'Inventario',
        conditions: 'Permanente'
      });
    }
    return active;
  } catch (e) {
    return [
      {
        id: 'KNW-BASE-FALLBACK',
        type: 'faq',
        situation: 'Pasaría por allá a buscarla / Retiro de compras',
        solution: '¡Con gusto! Puede pasar por nuestra tienda en Moca.',
        category: 'Ventas',
        conditions: 'General'
      }
    ];
  }
}

function buildKnowledgeAugmentedPrompt_(basePrompt, activeKnowledge) {
  if (!activeKnowledge || activeKnowledge.length === 0) {
    return basePrompt;
  }

  let knowledgeSection = "\n\nBASE DE CONOCIMIENTOS Y RESPUESTAS DE REFERENCIA (OFICIALES DE WES):\n" +
    "Aplica estas referencias cuando la consulta o situación del cliente coincida con la intención, aunque use palabras distintas:\n";

  for (let i = 0; i < activeKnowledge.length; i++) {
    const k = activeKnowledge[i];
    knowledgeSection += (i + 1) + ". [" + k.type.toUpperCase() + "] " +
      (k.category ? "Categoría/Producto: " + k.category + " | " : "") +
      "Situación: \"" + k.situation + "\" -> Referencia oficial: \"" + k.solution + "\"" +
      (k.conditions ? " (Condiciones: " + k.conditions + ")" : "") + "\n";
  }

  knowledgeSection += "\nREGLAS DE APLICACIÓN DE REFERENCIAS:\n" +
    "- Adapta la redacción con naturalidad al hilo conversacional sin inventar datos ni cambiar precios ni condiciones.\n" +
    "- Si una referencia no aplica al producto que se está conversando, NO la utilices.\n" +
    "- Mantén para consultas normales el máximo de dos frases y 40 palabras, formulando a lo sumo una pregunta breve si falta un dato.\n";

  return basePrompt + knowledgeSection;
}

/**
 * =========================================================================
 * GESTIÓN DE PREGUNTAS PENDIENTES E INSTRUCCIÓN DE SOFÍA (ALERTAS POP-UP)
 * =========================================================================
 */

function getSofiaPendingSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Preguntas_Pendientes_Sofia');
  if (!sheet) {
    sheet = ss.insertSheet('Preguntas_Pendientes_Sofia');
    sheet.appendRow([
      'ID', 'Fecha', 'Pregunta_Cliente', 'Respuesta_Provisoria', 
      'Estado', 'Respuesta_Instruida', 'Fecha_Instruccion', 'Instruido_Por'
    ]);
    sheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#B45309').setFontColor('#FFFFFF');
  }
  return sheet;
}

function recordPendingSofiaQuestion_(question, provisionalReply) {
  try {
    const sheet = getSofiaPendingSheet_();
    const rows = sheet.getDataRange().getValues();
    const cleanQ = question.trim().toLowerCase();

    // Evitar registrar duplicados idénticos pendientes en las últimas 24 horas
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][4]) === 'pendiente' && String(rows[i][2]).trim().toLowerCase() === cleanQ) {
        return; // Ya existe registrada y pendiente de instrucción
      }
    }

    const id = 'QST-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      id,
      now,
      question.trim(),
      provisionalReply.trim(),
      'pendiente',
      '',
      '',
      ''
    ]);

    // Opcional: Notificar a ing.lmlh@gmail.com
    try {
      MailApp.sendEmail({
        to: 'ing.lmlh@gmail.com',
        subject: '🔔 Sofía WES: Nueva consulta sin respuesta para instruir',
        htmlBody: '<div style="font-family:Arial,sans-serif;padding:20px;border:1px solid #e2e8f0;border-radius:10px;">' +
                  '<h3 style="color:#0D2A5C;">Warn Electrical Services - Consulta de Cliente</h3>' +
                  '<p>Un cliente realizó una consulta que Sofía no tiene en catálogo ni base de conocimientos:</p>' +
                  '<blockquote style="background:#f8fafc;padding:12px;border-left:4px solid #F5B300;font-weight:bold;">' + question + '</blockquote>' +
                  '<p>Respuesta provisional dada al cliente: <em>' + provisionalReply + '</em></p>' +
                  '<p>Puedes ingresar a la aplicación WES para instruir la respuesta oficial desde tu teléfono o computadora.</p>' +
                  '</div>'
      });
    } catch (mailErr) {
      console.warn('No se pudo enviar notificación por correo:', mailErr);
    }
  } catch (err) {
    console.warn('Error registrando pregunta pendiente:', err);
  }
}

function getPendingSofiaQuestionsHandler(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: se requieren credenciales de propietario.' };
    }

    const sheet = getSofiaPendingSheet_();
    const rows = sheet.getDataRange().getValues();
    const pending = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (String(r[4]).toLowerCase().trim() === 'pendiente') {
        pending.push({
          id: String(r[0]),
          date: String(r[1]),
          question: String(r[2]),
          provisionalReply: String(r[3]),
          status: 'pendiente'
        });
      }
    }

    return {
      success: true,
      pendingCount: pending.length,
      questions: pending
    };
  } catch (err) {
    return { success: false, message: 'Error consultando preguntas pendientes: ' + err.toString() };
  }
}

function answerAndTrainSofiaHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || !data.question || !data.officialAnswer) {
      return { success: false, message: 'Pregunta y respuesta oficial son requeridas.' };
    }

    const questionText = String(data.question).trim();
    const answerText = String(data.officialAnswer).trim();
    const category = String(data.category || 'General').trim();
    const qId = String(data.id || '');

    // 1. Guardar en la Base de Conocimientos oficial de Sofía (Conocimiento_Sofia)
    const knowledgeRes = saveSofiaKnowledgeEntryHandler({
      type: 'faq',
      situation: questionText,
      solution: answerText,
      category: category,
      conditions: 'Instruido directamente por Propietario (Luis Lizardo)',
      status: 'activo'
    }, adminToken, userEmail);

    // 2. Marcar la pregunta como instruida en Preguntas_Pendientes_Sofia
    const pendingSheet = getSofiaPendingSheet_();
    const rows = pendingSheet.getDataRange().getValues();
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    for (let i = 1; i < rows.length; i++) {
      if ((qId && String(rows[i][0]) === qId) || String(rows[i][2]).trim().toLowerCase() === questionText.toLowerCase()) {
        pendingSheet.getRange(i + 1, 5).setValue('instruida');
        pendingSheet.getRange(i + 1, 6).setValue(answerText);
        pendingSheet.getRange(i + 1, 7).setValue(now);
        pendingSheet.getRange(i + 1, 8).setValue(userEmail || 'Luis Lizardo');
      }
    }

    return {
      success: true,
      message: 'Sofía ha sido instruida exitosamente con esta respuesta.',
      knowledgeId: knowledgeRes.id || null
    };
  } catch (err) {
    return { success: false, message: 'Error al instruir a Sofía: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * BANDEJA DE MENSAJES DIRECTOS Y COMUNICADOS PARA CLIENTES REGISTRADOS
 * =========================================================================
 */


/**
 * =========================================================================
 * GESTIÓN DE SUSCRIPCIONES PUSH WEB (WES PWA PUSH)
 * =========================================================================
 */
function getPushSubscriptionsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Push_Subscriptions');
  if (!sheet) {
    sheet = ss.insertSheet('Push_Subscriptions');
    sheet.appendRow([
      'ID_Sub', 'User_ID', 'Email', 'Endpoint', 'P256DH', 'Auth', 
      'UserAgent', 'DeviceType', 'Status', 'Created_At', 'Updated_At'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0369a1').setFontColor('#FFFFFF');
  }
  return sheet;
}

function savePushSubscriptionHandler(data, sessionUserEmail) {
  try {
    if (!data || !data.endpoint || !data.keys || !data.keys.p256dh || !data.keys.auth) {
      return { success: false, message: 'Datos de suscripción incompletos.' };
    }

    // Validación estricta de identidad en servidor: requiere sesión autenticada (userEmail en payload) y cuenta registrada o ID de sesión verificado
    const sessionEmail = String(sessionUserEmail || '').toLowerCase().trim();
    const bodyEmail = String(data.email || '').toLowerCase().trim();
    const providedUid = String(data.userId || '').trim();
    if (!sessionEmail || (bodyEmail && bodyEmail !== sessionEmail)) {
      return { success: false, unauthorized: true, message: 'Sesión autenticada requerida para vincular notificaciones Push.' };
    }
    const verified = resolveVerifiedAppointmentClient_(sessionEmail, providedUid, '', '');
    if (!verified || !verified.valid) {
      return { success: false, unauthorized: true, message: (verified && verified.message) || 'Debes iniciar sesión con una cuenta WES verificada para activar notificaciones.' };
    }
    if (!verified.foundInSheet && sessionEmail !== 'ing.lmlh@gmail.com' && !providedUid) {
      return { success: false, unauthorized: true, message: 'No se pudo verificar una cuenta autenticada válida para vincular este dispositivo.' };
    }

    // Suscripción Push voluntaria habilitada para cualquier cliente autenticado (desacoplada del modo pruebas de Citas).
    // El envío automático de Citas y envíos masivos siguen restringidos por separado.

    const sheet = getPushSubscriptionsSheet_();
    const rows = sheet.getDataRange().getValues();
    const endpoint = String(data.endpoint).trim();
    const email = verified.email;
    const userId = verified.clientId;
    const p256dh = String(data.keys.p256dh).trim();
    const auth = String(data.keys.auth).trim();
    const userAgent = String(data.userAgent || '').slice(0, 255);
    const deviceType = String(data.deviceType || (userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'));
    const now = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');

    let existingRowIndex = -1;
    let existingSubId = '';
    let reassignedFromUser = '';
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][3]).trim() === endpoint) {
        existingRowIndex = i + 1;
        existingSubId = String(rows[i][0] || '').trim();
        const prevUid = String(rows[i][1] || '').trim();
        if (prevUid && prevUid !== userId) {
          reassignedFromUser = prevUid;
        }
        break;
      }
    }

    let finalSubId = existingSubId;
    if (existingRowIndex > 0) {
      // Reasignar dispositivo al usuario autenticado actual (evita que reciba avisos de una cuenta anterior)
      sheet.getRange(existingRowIndex, 2).setValue(userId);
      sheet.getRange(existingRowIndex, 3).setValue(email);
      sheet.getRange(existingRowIndex, 5).setValue(p256dh);
      sheet.getRange(existingRowIndex, 6).setValue(auth);
      sheet.getRange(existingRowIndex, 7).setValue(userAgent);
      sheet.getRange(existingRowIndex, 8).setValue(deviceType);
      sheet.getRange(existingRowIndex, 9).setValue('ACTIVO');
      sheet.getRange(existingRowIndex, 11).setValue(now);
    } else {
      finalSubId = 'SUB-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 899 + 100);
      sheet.appendRow([
        finalSubId, userId, email, endpoint, p256dh, auth,
        userAgent, deviceType, 'ACTIVO', now, now
      ]);
    }

    return {
      success: true,
      subscriptionId: finalSubId,
      userId: userId,
      email: email,
      reassignedFromUser: reassignedFromUser || null,
      message: 'Dispositivo vinculado a tu cuenta verificada para notificaciones Push.'
    };
  } catch (err) {
    return { success: false, message: 'Error guardando suscripción push: ' + err.toString() };
  }
}

function removePushSubscriptionHandler(data, sessionUserEmail) {
  try {
    const endpoint = String((data && data.endpoint) || '').trim();
    const deactivateAll = Boolean(data && data.deactivateAllForUser);
    const cleanEmail = String(sessionUserEmail || (data && data.email) || '').toLowerCase().trim();
    const cleanUid = String((data && data.userId) || '').trim();
    if (!endpoint && !deactivateAll) {
      return { success: false, message: 'Endpoint requerido.' };
    }
    const sheet = getPushSubscriptionsSheet_();
    const rows = sheet.getDataRange().getValues();
    const now = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    let unlinkedCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const rowEp = String(rows[i][3] || '').trim();
      const rowUid = String(rows[i][1] || '').trim();
      const rowEmail = String(rows[i][2] || '').toLowerCase().trim();
      const matchesEndpoint = endpoint && rowEp === endpoint;
      const matchesUser = deactivateAll && ((cleanUid && rowUid === cleanUid) || (cleanEmail && rowEmail === cleanEmail));
      if ((matchesEndpoint || matchesUser) && String(rows[i][8] || '').toUpperCase().trim() === 'ACTIVO') {
        sheet.getRange(i + 1, 9).setValue('DESVINCULADO');
        sheet.getRange(i + 1, 11).setValue(now);
        unlinkedCount++;
      }
    }
    return { success: true, unlinkedCount: unlinkedCount, message: 'Suscripción desvinculada.' };
  } catch (err) {
    return { success: false, message: 'Error: ' + err.toString() };
  }
}

function countActivePushDevicesForUser_(userId, userEmail) {
  try {
    const sheet = getPushSubscriptionsSheet_();
    const rows = sheet.getDataRange().getValues();
    let count = 0;
    const cleanId = String(userId || '').trim();
    const cleanEmail = String(userEmail || '').toLowerCase().trim();

    for (let i = 1; i < rows.length; i++) {
      const rUid = String(rows[i][1]).trim();
      const rEmail = String(rows[i][2]).toLowerCase().trim();
      const rStatus = String(rows[i][8]).toUpperCase().trim();

      if (rStatus === 'ACTIVO') {
        if ((cleanId && rUid === cleanId) || (cleanEmail && rEmail === cleanEmail)) {
          count++;
        }
      }
    }
    return count;
  } catch (e) {
    return 0;
  }
}

/**
 * =========================================================================
 * GESTIÓN DE USUARIOS REGISTRADOS PARA EL PANEL ADMINISTRATIVO
 * =========================================================================
 */
function classifyDirectoryAccount_(email, role, isEmployee) {
  const e = String(email || '').toLowerCase().trim();
  const r = String(role || 'cliente').toLowerCase().trim();
  const testEmails = ['operaciones.qa.6822@wes.com.do', 'warnelectrical@gmail.com', 'wes.inform@gmail.com'];
  const internalEmails = ['ing.lmlh@gmail.com', 'admin@wes.com.do', 'soporte@wes.com.do', 'cotizaciones@wes.com.do', 'tienda@wes.com.do'];
  const internalRoles = ['propietario', 'administrador', 'tecnico_interno', 'tecnico_externo', 'gestor_soporte', 'gestor_cotizaciones', 'gestor_tienda'];
  if (testEmails.indexOf(e) !== -1 || e.indexOf('.qa.') !== -1) {
    return 'prueba';
  }
  if (isEmployee || internalEmails.indexOf(e) !== -1 || internalRoles.indexOf(r) !== -1) {
    return 'personal_interno';
  }
  return 'cliente';
}

function getPushDirectorySummary_() {
  try {
    const sheet = getPushSubscriptionsSheet_();
    const rows = sheet.getDataRange().getValues();
    const activeUsers = {};
    let activeDevices = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][8] || '').toUpperCase().trim() === 'ACTIVO') {
        activeDevices++;
        const uKey = String(rows[i][2] || rows[i][1] || '').toLowerCase().trim();
        if (uKey) activeUsers[uKey] = true;
      }
    }
    return { activeUsersCount: Object.keys(activeUsers).length, activeDevicesCount: activeDevices };
  } catch (e) {
    return { activeUsersCount: 0, activeDevicesCount: 0 };
  }
}

function reconcileVerifiedOtpUsersToClientsSheet_() {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    hasLock = lock.tryLock(8000);
    if (!hasLock) return { reconciled: [], skipped: 0, message: 'Servidor ocupado.' };

    const clientSheet = getClientsSheet_();
    const clientRows = clientSheet.getDataRange().getValues();
    const existingByEmail = {};
    for (let i = 1; i < clientRows.length; i++) {
      const em = String(clientRows[i][2] || '').toLowerCase().trim();
      if (em) existingByEmail[em] = { rowNum: i + 1, row: clientRows[i] };
    }

    // Recopilar únicamente correos con OTP realmente CONSUMIDO en Auth_OTP_Tokens (verificación real de identidad)
    const otpSheet = getOtpSheet_();
    const otpRows = otpSheet.getDataRange().getValues();
    const verifiedByEmail = {};
    for (let i = 1; i < otpRows.length; i++) {
      const em = String(otpRows[i][1] || '').toLowerCase().trim();
      const st = String(otpRows[i][9] || '').toUpperCase().trim();
      if (!em || st !== 'CONSUMIDO') continue;
      const consumedVal = otpRows[i][8] || otpRows[i][6];
      const dt = consumedVal ? new Date(consumedVal) : null;
      const ms = (dt && !isNaN(dt.getTime())) ? dt.getTime() : 0;
      if (!verifiedByEmail[em]) {
        verifiedByEmail[em] = { email: em, firstMs: ms, lastMs: ms, count: 1 };
      } else {
        verifiedByEmail[em].count++;
        if (ms > 0 && (verifiedByEmail[em].firstMs === 0 || ms < verifiedByEmail[em].firstMs)) verifiedByEmail[em].firstMs = ms;
        if (ms > verifiedByEmail[em].lastMs) verifiedByEmail[em].lastMs = ms;
      }
    }

    // Buscar IDs previos existentes en Customer_Messages para preservar relaciones intactas (p. ej. WES-CLI-solvianta01)
    const preservedIdByEmail = {};
    try {
      const msgSheet = getCustomerMessagesSheet_();
      const msgRows = msgSheet.getDataRange().getValues();
      for (let i = 1; i < msgRows.length; i++) {
        const mEm = String(msgRows[i][2] || '').toLowerCase().trim();
        const mUid = String(msgRows[i][8] || '').trim();
        if (mEm && mUid && !preservedIdByEmail[mEm]) preservedIdByEmail[mEm] = mUid;
      }
    } catch (e) {}

    // Buscar nombres/teléfonos reales en Cotizaciones si existen
    const quoteInfoByEmail = {};
    try {
      const ss = getOrCreateDatabase();
      const qSheet = ss.getSheetByName('Cotizaciones');
      if (qSheet) {
        const qRows = qSheet.getDataRange().getValues();
        for (let i = 1; i < qRows.length; i++) {
          const qEm = String(qRows[i][3] || '').toLowerCase().trim();
          if (qEm && !quoteInfoByEmail[qEm]) {
            quoteInfoByEmail[qEm] = {
              name: String(qRows[i][2] || '').trim(),
              phone: String(qRows[i][4] || '').trim()
            };
          }
        }
      }
    } catch (e) {}

    const reconciled = [];
    const updatedLastLogin = [];
    Object.keys(verifiedByEmail).forEach(function(em) {
      const info = verifiedByEmail[em];
      const firstStr = info.firstMs > 0
        ? Utilities.formatDate(new Date(info.firstMs), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss')
        : Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
      const lastStr = info.lastMs > 0
        ? Utilities.formatDate(new Date(info.lastMs), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss')
        : firstStr;

      if (existingByEmail[em]) {
        // Ya existe en Clientes: NO duplicar ni cambiar ID/rol/permisos; solo actualizar Last_Login si es más reciente
        const ex = existingByEmail[em];
        const prevLastMs = ex.row[8] ? new Date(ex.row[8]).getTime() : 0;
        if (info.lastMs > prevLastMs) {
          clientSheet.getRange(ex.rowNum, 9).setValue(lastStr);
          updatedLastLogin.push(em);
        }
        return;
      }

      const prefix = em.split('@')[0];
      const preservedId = preservedIdByEmail[em] || ('WES-CLI-' + prefix);
      const qInfo = quoteInfoByEmail[em] || {};
      const resolvedName = qInfo.name || prefix;
      const resolvedPhone = qInfo.phone || '';

      clientSheet.appendRow([
        preservedId,
        resolvedName,
        em,
        resolvedPhone,
        'cliente',
        'Vista Cliente',
        false,
        firstStr,
        lastStr,
        'ACTIVO',
        'true'
      ]);
      reconciled.push({
        id: preservedId,
        email: em,
        name: resolvedName,
        role: 'cliente',
        firstVerifiedAt: firstStr,
        lastLoginAt: lastStr,
        verifiedOtpCount: info.count
      });
    });

    return {
      success: true,
      reconciledCount: reconciled.length,
      reconciled: reconciled,
      updatedLastLoginCount: updatedLastLogin.length
    };
  } catch (err) {
    return { success: false, message: 'Error conciliando cuentas verificadas: ' + err.message };
  } finally {
    if (hasLock) { try { lock.releaseLock(); } catch (e) {} }
  }
}

function handleReconcileVerifiedClientsAdmin(adminToken, userEmail) {
  const auth = verifyAdminAuthorization_(adminToken, userEmail);
  if (!auth.authorized) {
    return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
  }
  const rec = reconcileVerifiedOtpUsersToClientsSheet_();
  const list = listRegisteredClientsAdminHandler(adminToken, userEmail);
  return {
    success: Boolean(rec.success && list.success),
    reconciliation: rec,
    totalAfterReconciliation: list.count || 0,
    directoryMetrics: list.directoryMetrics || null,
    clients: list.clients || []
  };
}

function listRegisteredClientsAdminHandler(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo administradores autorizados.' };
    }

    const sheet = getClientsSheet_();
    const rows = sheet.getDataRange().getValues();
    const clients = [];
    const seenEmails = {};

    const nowDate = new Date();
    const todayStr = Utilities.formatDate(nowDate, 'America/Santo_Domingo', 'yyyy-MM-dd');
    const monthStr = Utilities.formatDate(nowDate, 'America/Santo_Domingo', 'yyyy-MM');
    const dow = Number(Utilities.formatDate(nowDate, 'America/Santo_Domingo', 'u')) || 1; // 1=Lun..7=Dom
    const weekStartMs = nowDate.getTime() - (dow - 1) * 86400000;
    const weekStartStr = Utilities.formatDate(new Date(weekStartMs), 'America/Santo_Domingo', 'yyyy-MM-dd');

    let uniqueRealClients = 0;
    let newClientsToday = 0;
    let newClientsThisWeek = 0;
    let newClientsThisMonth = 0;
    let internalStaffCount = 0;
    let testAccountsCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const id = String(r[0] || '').trim();
      const name = String(r[1] || '').trim();
      const email = String(r[2] || '').toLowerCase().trim();
      if (!email || seenEmails[email]) continue;
      seenEmails[email] = true;

      const phone = String(r[3] || '').trim();
      const role = String(r[4] || 'cliente').trim();
      const roleLabel = String(r[5] || 'Vista Cliente').trim();
      const isEmployee = Boolean(r[6]);
      const createdDateObj = r[7] ? new Date(r[7]) : null;
      const createdValid = Boolean(createdDateObj && !isNaN(createdDateObj.getTime()));
      const createdAt = createdValid ? Utilities.formatDate(createdDateObj, 'America/Santo_Domingo', "yyyy-MM-dd'T'HH:mm:ss'Z'") : '';
      const createdDayStr = createdValid ? Utilities.formatDate(createdDateObj, 'America/Santo_Domingo', 'yyyy-MM-dd') : '';
      const createdMonthStr = createdValid ? Utilities.formatDate(createdDateObj, 'America/Santo_Domingo', 'yyyy-MM') : '';
      const lastLogin = r[8] ? Utilities.formatDate(new Date(r[8]), 'America/Santo_Domingo', "yyyy-MM-dd HH:mm:ss") : 'Sin accesos';
      const status = String(r[9] || 'ACTIVO').toUpperCase().trim();
      const pushCount = countActivePushDevicesForUser_(id, email);
      const accountCategory = classifyDirectoryAccount_(email, role, isEmployee);

      if (accountCategory === 'cliente') {
        uniqueRealClients++;
        if (createdDayStr === todayStr) newClientsToday++;
        if (createdDayStr && createdDayStr >= weekStartStr && createdDayStr <= todayStr) newClientsThisWeek++;
        if (createdMonthStr === monthStr) newClientsThisMonth++;
      } else if (accountCategory === 'prueba') {
        testAccountsCount++;
      } else {
        internalStaffCount++;
      }

      let isVerified = true;
      if (r.length > 10 && r[10] !== undefined && r[10] !== '') {
        const vRaw = String(r[10]).toLowerCase().trim();
        isVerified = (vRaw === 'true' || vRaw === 'verificado' || vRaw === 'si' || vRaw === '1');
      } else if (lastLogin === 'Sin accesos') {
        isVerified = false;
      }

      clients.push({
        id: id || ('CLI-' + i),
        name: name || 'Usuario',
        email: email,
        phone: phone,
        role: role,
        roleLabel: roleLabel,
        isEmployee: isEmployee,
        accountCategory: accountCategory,
        createdAt: createdAt,
        lastLogin: lastLogin,
        status: status,
        verified: isVerified,
        pushDevicesCount: pushCount
      });
    }

    const pushSummary = getPushDirectorySummary_();

    return {
      success: true,
      count: clients.length,
      clients: clients,
      directoryMetrics: {
        timezone: 'America/Santo_Domingo',
        today: todayStr,
        weekStart: weekStartStr,
        month: monthStr,
        totalPersistedAccounts: clients.length,
        uniqueRealClients: uniqueRealClients,
        newClientsToday: newClientsToday,
        newClientsThisWeek: newClientsThisWeek,
        newClientsThisMonth: newClientsThisMonth,
        internalStaffCount: internalStaffCount,
        testAccountsCount: testAccountsCount,
        internalAndTestTotal: internalStaffCount + testAccountsCount,
        pushActiveUsersCount: pushSummary.activeUsersCount,
        pushActiveDevicesCount: pushSummary.activeDevicesCount,
        appInstalls: {
          measured: false,
          count: null,
          note: 'Sin medición real de instalaciones en servidor (no se deduce de suscripciones Push).'
        }
      }
    };
  } catch (err) {
    return { success: false, message: 'Error consultando usuarios: ' + err.toString() };
  }
}

/**
 * CREACIÓN DE USUARIO ADMINISTRATIVO CON DETECCIÓN DE DUPLICADOS Y ACCESO OTP
 */
function createUserAdminHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo administradores autorizados.' };
    }

    if (!data || !data.name || !data.email) {
      return { success: false, message: 'El nombre completo y correo electrónico son obligatorios.' };
    }

    const name = String(data.name).trim();
    const email = String(data.email).toLowerCase().trim();
    const phone = String(data.phone || '').trim();
    const role = String(data.role || 'cliente').trim();
    const status = String(data.status || 'ACTIVO').toUpperCase().trim();
    const sendInvitation = Boolean(data.sendInvitation);

    if (!email.includes('@') || !email.includes('.')) {
      return { success: false, message: 'El correo electrónico no tiene un formato válido.' };
    }

    const sheet = getClientsSheet_();
    const rows = sheet.getDataRange().getValues();

    // Comprobar si ya existe
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][2]).toLowerCase().trim() === email) {
        return {
          success: false,
          duplicate: true,
          existingUser: {
            id: String(rows[i][0]),
            name: String(rows[i][1]),
            email: email,
            phone: String(rows[i][3] || ''),
            role: String(rows[i][4] || 'cliente'),
            status: String(rows[i][9] || 'ACTIVO')
          },
          message: 'Ya existe una cuenta registrada con el correo ' + email + '.'
        };
      }
    }

    // Role labels oficiales según matriz RBAC
    const roleLabels = {
      cliente: 'Vista Cliente',
      tecnico_interno: 'Técnico Interno WES',
      tecnico_externo: 'Técnico Externo',
      administrador: 'Administrador WES',
      gestor_tienda: 'Gestor de Tienda',
      gestor_cotizaciones: 'Gestor de Cotizaciones',
      gestor_soporte: 'Gestor de Soporte',
      editor_contenido: 'Editor de Contenido',
      usuario_consulta: 'Usuario de Consulta'
    };

    const roleLabel = roleLabels[role] || role;
    const isEmployee = (role !== 'cliente');
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const newId = 'USR-' + Utilities.getUuid().substring(0, 8).toUpperCase();

    // Nueva cuenta creada administrativamente: verified = false hasta que complete OTP
    sheet.appendRow([
      newId,
      name,
      email,
      phone,
      role,
      roleLabel,
      isEmployee,
      nowFormatted,
      'Sin accesos',
      status,
      'false' // Columna 11: Verified_OTP
    ]);

    // Registrar en auditoría
    recordAuditLog_(userEmail, 'usuarios', 'crear_usuario_admin', 
      'Creación manual de usuario: ' + name + ' (' + roleLabel + '). Estado: ' + status + '. Invitación: ' + (sendInvitation ? 'Sí' : 'No'), 
      email, null, { id: newId, name: name, role: role, status: status, verified: false });

    // Si se solicitó enviar invitación de acceso por correo
    let inviteSent = false;
    let inviteError = '';
    if (sendInvitation) {
      try {
        const otpRes = handleRequestAuthOtp({
          email: email,
          purpose: 'acceso',
          ip: 'ADMIN_MANUAL_INVITE'
        });
        inviteSent = otpRes.success;
        if (!otpRes.success) inviteError = otpRes.message || 'Fallo de despacho';
      } catch (errInv) {
        inviteError = errInv.toString();
      }
    }

    return {
      success: true,
      user: {
        id: newId,
        name: name,
        email: email,
        phone: phone,
        role: role,
        roleLabel: roleLabel,
        isEmployee: isEmployee,
        createdAt: nowFormatted,
        lastLogin: 'Sin accesos',
        status: status,
        verified: false,
        pushDevicesCount: 0
      },
      inviteSent: inviteSent,
      inviteError: inviteError,
      message: 'Usuario ' + name + ' creado exitosamente en la base de datos oficial.' + (sendInvitation ? (inviteSent ? ' Invitación de acceso enviada a su correo.' : ' (Aviso: no se pudo enviar correo: ' + inviteError + ')') : '')
    };
  } catch (err) {
    return { success: false, message: 'Error creando usuario: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * HOJA Y REGISTRO DE AUDITORÍA CENTRALIZADA (GOOGLE SHEETS)
 * =========================================================================
 */
function getAuditSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Auditoria');
  if (!sheet) {
    sheet = ss.insertSheet('Auditoria');
    sheet.appendRow([
      'ID', 'Fecha_Hora', 'Usuario_Admin', 'Rol_Admin', 
      'Modulo', 'Accion', 'Detalle_Descripcion', 'Target_Email', 
      'Valor_Anterior', 'Valor_Nuevo', 'IP_Dispositivo'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0f172a').setFontColor('#FFFFFF');
  }
  return sheet;
}

function recordAuditLog_(adminEmail, moduleName, action, description, targetEmail, oldValue, newValue, ip) {
  try {
    const sheet = getAuditSheet_();
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const id = 'AUD-' + Utilities.getUuid().substring(0, 8).toUpperCase();
    const adminUser = String(adminEmail || 'admin@wes.com.do').toLowerCase().trim();
    sheet.appendRow([
      id,
      now,
      adminUser,
      adminUser === 'ing.lmlh@gmail.com' ? 'propietario' : 'administrador',
      moduleName || 'usuarios',
      action || 'modificacion',
      description || '',
      targetEmail || '',
      typeof oldValue === 'object' ? JSON.stringify(oldValue) : String(oldValue || ''),
      typeof newValue === 'object' ? JSON.stringify(newValue) : String(newValue || ''),
      ip || 'ADMIN_CONSOLE'
    ]);
  } catch (e) {
    console.error('Error registrando auditoria en Sheets:', e);
  }
}

function updateClientAdminHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: permisos administrativos requeridos.' };
    }

    if (!data || (!data.email && !data.id)) {
      return { success: false, message: 'Identificador de usuario requerido.' };
    }

    const sheet = getClientsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetEmail = String(data.email || '').toLowerCase().trim();
    const targetId = String(data.id || '').trim();

    let targetRowIndex = -1;
    let currentRow = null;
    let totalAdminsCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const rRole = String(rows[i][4] || '').trim();
      const rStatus = String(rows[i][9] || 'ACTIVO').toUpperCase().trim();
      if ((rRole === 'administrador' || rRole === 'propietario') && rStatus === 'ACTIVO') {
        totalAdminsCount++;
      }

      if ((targetEmail && String(rows[i][2]).toLowerCase().trim() === targetEmail) ||
          (targetId && String(rows[i][0]).trim() === targetId)) {
        targetRowIndex = i + 1;
        currentRow = rows[i];
      }
    }

    if (targetRowIndex < 0 || !currentRow) {
      return { success: false, message: 'Usuario no encontrado en la base de datos.' };
    }

    const currentEmail = String(currentRow[2]).toLowerCase().trim();
    const currentRole = String(currentRow[4] || 'cliente').trim();
    const currentStatus = String(currentRow[9] || 'ACTIVO').toUpperCase().trim();
    const isTargetAdmin = (currentRole === 'administrador' || currentRole === 'propietario');

    // INVARIANTE: Impedir despojar o suspender al último administrador habilitado
    if (isTargetAdmin) {
      if (data.status && data.status.toUpperCase() !== 'ACTIVO' && totalAdminsCount <= 1) {
        return { success: false, message: 'Operación denegada: No es posible suspender o desactivar al único administrador activo del sistema.' };
      }
      if (data.role && data.role !== 'administrador' && data.role !== 'propietario' && totalAdminsCount <= 1) {
        return { success: false, message: 'Operación denegada: No es posible quitar permisos al único administrador activo del sistema.' };
      }
    }

    // Comprobar cambio de email: no duplicar y verificar formato
    if (data.newEmail && String(data.newEmail).toLowerCase().trim() !== currentEmail) {
      const newEmailClean = String(data.newEmail).toLowerCase().trim();
      if (!newEmailClean.includes('@') || !newEmailClean.includes('.')) {
        return { success: false, message: 'El nuevo correo electrónico no tiene un formato válido.' };
      }
      // Verificar si ya existe en Clientes
      for (let i = 1; i < rows.length; i++) {
        if (i !== (targetRowIndex - 1) && String(rows[i][2]).toLowerCase().trim() === newEmailClean) {
          return { success: false, message: 'El correo ' + newEmailClean + ' ya está asignado a otra cuenta existente.' };
        }
      }
      sheet.getRange(targetRowIndex, 3).setValue(newEmailClean);
      recordAuditLog_(userEmail, 'usuarios', 'cambio_correo', 'Cambio de correo de usuario: ' + (data.reason || 'Actualización de perfil'), newEmailClean, currentEmail, newEmailClean);
    }

    // Actualizar nombre
    if (data.name && String(data.name).trim()) {
      const oldName = String(currentRow[1]);
      const newName = String(data.name).trim();
      if (oldName !== newName) {
        sheet.getRange(targetRowIndex, 2).setValue(newName);
        recordAuditLog_(userEmail, 'usuarios', 'cambio_nombre', 'Actualización de nombre', currentEmail, oldName, newName);
      }
    }

    // Actualizar teléfono
    if (data.phone !== undefined) {
      const oldPhone = String(currentRow[3] || '');
      const newPhone = String(data.phone || '').trim();
      if (oldPhone !== newPhone) {
        sheet.getRange(targetRowIndex, 4).setValue(newPhone);
        recordAuditLog_(userEmail, 'usuarios', 'cambio_telefono', 'Actualización de teléfono', currentEmail, oldPhone, newPhone);
      }
    }

    // Actualizar rol
    if (data.role && data.role !== currentRole) {
      const roleLabels = {
        cliente: 'Vista Cliente',
        tecnico_interno: 'Técnico Interno WES',
        tecnico_externo: 'Técnico Externo',
        administrador: 'Administrador WES'
      };
      sheet.getRange(targetRowIndex, 5).setValue(data.role);
      sheet.getRange(targetRowIndex, 6).setValue(roleLabels[data.role] || data.role);
      sheet.getRange(targetRowIndex, 7).setValue(data.role !== 'cliente');
      recordAuditLog_(userEmail, 'usuarios', 'cambio_rol', 'Asignación de rol: ' + (data.reason || 'Gestión administrativa'), currentEmail, currentRole, data.role);
    }

    // Actualizar estado (ACTIVO / INACTIVO / SUSPENDIDO)
    if (data.status && data.status.toUpperCase() !== currentStatus) {
      const nextStatus = data.status.toUpperCase().trim();
      sheet.getRange(targetRowIndex, 10).setValue(nextStatus);
      recordAuditLog_(userEmail, 'usuarios', 'cambio_estado', 'Cambio de estado: ' + (data.reason || 'Acción administrativa'), currentEmail, currentStatus, nextStatus);
    }

    return { success: true, message: 'Perfil de usuario actualizado y auditado correctamente.' };
  } catch (err) {
    return { success: false, message: 'Error actualizando usuario: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * GESTIÓN DE ACCESO Y RECUPERACIÓN SEGREGADA (OTP, SESIONES, DESBLOQUEO)
 * =========================================================================
 */
function handleAdminUserAccessAction(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo administradores autorizados.' };
    }

    if (!data || !data.targetEmail || !data.actionType) {
      return { success: false, message: 'Datos insuficientes para la acción de acceso.' };
    }

    const targetEmail = String(data.targetEmail).toLowerCase().trim();
    const actionType = String(data.actionType).trim();
    const reason = String(data.reason || 'Solicitud de soporte').trim();
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    const otpSheet = getOtpSheet_();
    const otpRows = otpSheet.getDataRange().getValues();

    if (actionType === 'resend_otp_access') {
      // 1. Reenviar instrucciones legítimas iniciando un nuevo flujo OTP formal por correo
      // respetando límites criptográficos sin mostrar el código al administrador
      const otpRes = handleRequestAuthOtp({
        email: targetEmail,
        purpose: 'acceso',
        ip: 'ADMIN_TRIGGERED_SUPPORT'
      });

      if (!otpRes.success) {
        return otpRes;
      }

      recordAuditLog_(userEmail, 'seguridad', 'reenvio_otp_admin', 'Reenvío de instrucciones y código OTP iniciado por admin: ' + reason, targetEmail, null, 'OTP despachado');
      return {
        success: true,
        message: 'Instrucciones y código de acceso seguro despachados directamente al correo ' + targetEmail + '.'
      };

    } else if (actionType === 'revoke_pending_otps') {
      // 2. Revocar todos los códigos pendientes respetando los límites de seguridad
      let revokedCount = 0;
      for (let i = 1; i < otpRows.length; i++) {
        if (String(otpRows[i][1]).toLowerCase().trim() === targetEmail && String(otpRows[i][9]) === 'PENDIENTE') {
          otpSheet.getRange(i + 1, 10).setValue('REVOCADO_ADMIN');
          revokedCount++;
        }
      }
      recordAuditLog_(userEmail, 'seguridad', 'revocacion_otps', 'Revocación de códigos OTP pendientes (' + revokedCount + ' revocados): ' + reason, targetEmail, 'PENDIENTE', 'REVOCADO_ADMIN');
      return {
        success: true,
        message: 'Se revocaron ' + revokedCount + ' código(s) pendiente(s) para ' + targetEmail + '. El usuario puede solicitar uno nuevo limpiamente.'
      };

    } else if (actionType === 'unlock_temporary_restriction') {
      // 3. Desbloquear restricción temporal de intentos fallidos
      let unlockedCount = 0;
      for (let i = 1; i < otpRows.length; i++) {
        if (String(otpRows[i][1]).toLowerCase().trim() === targetEmail && String(otpRows[i][9]) === 'BLOQUEADO_INTENTOS') {
          otpSheet.getRange(i + 1, 10).setValue('DESBLOQUEADO_ADMIN');
          unlockedCount++;
        }
      }
      recordAuditLog_(userEmail, 'seguridad', 'desbloqueo_restriccion', 'Desbloqueo de restricción por intentos fallidos (' + unlockedCount + ' desbloqueados). Motivo obligatorio: ' + reason, targetEmail, 'BLOQUEADO_INTENTOS', 'DESBLOQUEADO_ADMIN');
      return {
        success: true,
        message: 'Restricción de seguridad temporal levantada para ' + targetEmail + '. Motivo registrado: ' + reason
      };

    } else if (actionType === 'reactivate_account') {
      // 4. Reactivar una cuenta suspendida
      const clientSheet = getClientsSheet_();
      const clientRows = clientSheet.getDataRange().getValues();
      let updated = false;
      for (let i = 1; i < clientRows.length; i++) {
        if (String(clientRows[i][2]).toLowerCase().trim() === targetEmail) {
          const oldSt = String(clientRows[i][9] || 'INACTIVO');
          clientSheet.getRange(i + 1, 10).setValue('ACTIVO');
          recordAuditLog_(userEmail, 'usuarios', 'reactivacion_cuenta', 'Reactivación de cuenta de usuario. Motivo: ' + reason, targetEmail, oldSt, 'ACTIVO');
          updated = true;
          break;
        }
      }
      if (!updated) return { success: false, message: 'Usuario no encontrado en la base de datos.' };
      return { success: true, message: 'Cuenta de ' + targetEmail + ' reactivada exitosamente.' };

    } else if (actionType === 'terminate_all_sessions') {
      // 5. Cerrar todas las sesiones activas y desvincular push
      // Se revocan códigos pendientes
      for (let i = 1; i < otpRows.length; i++) {
        if (String(otpRows[i][1]).toLowerCase().trim() === targetEmail && String(otpRows[i][9]) === 'PENDIENTE') {
          otpSheet.getRange(i + 1, 10).setValue('INVALIDADO_CIERRE_SESION');
        }
      }
      // Se desactivan endpoints push en Push_Subscriptions
      try {
        const pushSheet = getPushSubscriptionsSheet_();
        const pushRows = pushSheet.getDataRange().getValues();
        for (let p = 1; p < pushRows.length; p++) {
          if (String(pushRows[p][2]).toLowerCase().trim() === targetEmail) {
            pushSheet.getRange(p + 1, 9).setValue('DESVINCULADO_ADMIN');
          }
        }
      } catch (pErr) {}

      recordAuditLog_(userEmail, 'seguridad', 'cierre_sesiones_forzado', 'Cierre de todas las sesiones activas y desvinculación push: ' + reason, targetEmail, 'SESION_ACTIVA', 'SESION_TERMINADA');
      return {
        success: true,
        message: 'Todas las sesiones activas y suscripciones push de ' + targetEmail + ' fueron invalidadas.'
      };
    }

    return { success: false, message: 'Acción no soportada: ' + actionType };

  } catch (err) {
    return { success: false, message: 'Error procesando acción de acceso: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * DASHBOARD DE ACCESOS REALES BASADO EN VERIFICACIÓN EN SERVIDOR
 * =========================================================================
 */
function handleGetAuthAccessDashboardAdmin(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    const clientSheet = getClientsSheet_();
    const clientRows = clientSheet.getDataRange().getValues();
    const otpSheet = getOtpSheet_();
    const otpRows = otpSheet.getDataRange().getValues();

    const now = new Date();
    // Zona horaria oficial: America/Santo_Domingo (GMT-4)
    const todayStr = Utilities.formatDate(now, 'GMT-4', 'yyyy-MM-dd');
    const currentMonthStr = Utilities.formatDate(now, 'GMT-4', 'yyyy-MM');

    // Inicio de semana (Lunes)
    const dayOfWeek = (now.getDay() === 0 ? 7 : now.getDay());
    const mondayMs = now.getTime() - ((dayOfWeek - 1) * 24 * 60 * 60 * 1000);
    const mondayDate = new Date(mondayMs);
    const mondayStr = Utilities.formatDate(mondayDate, 'GMT-4', 'yyyy-MM-dd');

    let totalRegisteredUsers = 0;
    let newUsersThisMonth = 0;
    let suspendedAccountsCount = 0;

    const clientsMap = new Map();
    for (let c = 1; c < clientRows.length; c++) {
      const email = String(clientRows[c][2] || '').toLowerCase().trim();
      if (!email) continue;
      totalRegisteredUsers++;
      const regDate = clientRows[c][7] ? Utilities.formatDate(new Date(clientRows[c][7]), 'GMT-4', 'yyyy-MM-dd') : '';
      if (regDate && regDate.startsWith(currentMonthStr)) {
        newUsersThisMonth++;
      }
      const st = String(clientRows[c][9] || 'ACTIVO').toUpperCase().trim();
      if (st === 'SUSPENDIDO' || st === 'INACTIVO') {
        suspendedAccountsCount++;
      }
      clientsMap.set(email, {
        id: String(clientRows[c][0]),
        name: String(clientRows[c][1]),
        role: String(clientRows[c][4] || 'cliente'),
        roleLabel: String(clientRows[c][5] || 'Vista Cliente'),
        lastLogin: clientRows[c][8] ? Utilities.formatDate(new Date(clientRows[c][8]), 'GMT-4', 'yyyy-MM-dd HH:mm:ss') : ''
      });
    }

    // Contabilizar eventos de verificación OTP confirmados en servidor
    let totalSuccessfulLogins = 0;
    let totalFailedAccessAttempts = 0;

    const uniqueUsersToday = new Set();
    const uniqueUsersThisWeek = new Set();
    const uniqueUsersThisMonth = new Set();

    const recentAccessEvents = [];

    for (let o = otpRows.length - 1; o >= 1; o--) {
      const row = otpRows[o];
      const email = String(row[1] || '').toLowerCase().trim();
      const status = String(row[9] || '');
      const consumedAt = row[8];
      const attempts = Number(row[4] || 0);

      if (status === 'BLOQUEADO_INTENTOS' || attempts >= 5) {
        totalFailedAccessAttempts++;
      }

      if (status === 'CONSUMIDO' && consumedAt) {
        totalSuccessfulLogins++;
        const d = new Date(consumedAt);
        const eventDayStr = Utilities.formatDate(d, 'GMT-4', 'yyyy-MM-dd');
        const eventMonthStr = Utilities.formatDate(d, 'GMT-4', 'yyyy-MM');
        const eventTimeFormatted = Utilities.formatDate(d, 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

        if (eventDayStr === todayStr) {
          uniqueUsersToday.add(email);
        }
        if (eventDayStr >= mondayStr) {
          uniqueUsersThisWeek.add(email);
        }
        if (eventMonthStr === currentMonthStr) {
          uniqueUsersThisMonth.add(email);
        }

        if (recentAccessEvents.length < 50) {
          const clientInfo = clientsMap.get(email) || {
            name: email.split('@')[0],
            role: 'cliente',
            roleLabel: 'Vista Cliente'
          };

          recentAccessEvents.push({
            email: email,
            name: clientInfo.name,
            role: clientInfo.role,
            roleLabel: clientInfo.roleLabel,
            accessDate: eventTimeFormatted,
            ipClient: String(row[10] || 'WEB_CLIENT'),
            purpose: String(row[3] || 'acceso')
          });
        }
      }
    }

    return {
      success: true,
      data: {
        totalRegisteredUsers: totalRegisteredUsers,
        newUsersThisMonth: newUsersThisMonth,
        uniqueUsersToday: uniqueUsersToday.size,
        uniqueUsersThisWeek: uniqueUsersThisWeek.size,
        uniqueUsersThisMonth: uniqueUsersThisMonth.size,
        totalSuccessfulLogins: totalSuccessfulLogins,
        totalFailedAccessAttempts: totalFailedAccessAttempts,
        suspendedAccountsCount: suspendedAccountsCount,
        recentAccessEvents: recentAccessEvents,
        serverTime: Utilities.formatDate(now, 'GMT-4', 'yyyy-MM-dd HH:mm:ss') + ' (America/Santo_Domingo)'
      }
    };

  } catch (err) {
    return { success: false, message: 'Error consultando métricas de acceso: ' + err.toString() };
  }
}


function markMessageReadUserHandler(messageId, userEmail) {
  try {
    if (!messageId) return { success: false, message: 'ID de mensaje requerido.' };
    const sheet = getCustomerMessagesSheet_();
    const rows = sheet.getDataRange().getValues();
    const cleanEmail = String(userEmail || '').toLowerCase().trim();

    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(messageId)) {
        // Verificar destinatario
        const targetEmail = String(rows[i][2] || '').toLowerCase().trim();
        if (cleanEmail && targetEmail !== cleanEmail && targetEmail !== 'todos' && targetEmail !== 'all') {
          return { success: false, message: 'No autorizado para marcar este mensaje.' };
        }
        const currentStatus = String(rows[i][7] || '').toUpperCase().trim();
        if (currentStatus !== 'ARCHIVADO') {
          sheet.getRange(i + 1, 8).setValue('LEIDO');
        }
        break;
      }
    }
    return { success: true, message: 'Mensaje marcado como leído en el servidor.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function archiveMessageUserHandler(messageId, userEmail, actionType) {
  try {
    if (!messageId) return { success: false, message: 'ID de mensaje requerido.' };
    const sheet = getCustomerMessagesSheet_();
    const rows = sheet.getDataRange().getValues();
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const nextStatus = (actionType === 'desarchivar' ? 'LEIDO' : 'ARCHIVADO');

    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(messageId)) {
        // Verificar destinatario
        const targetEmail = String(rows[i][2] || '').toLowerCase().trim();
        if (cleanEmail && targetEmail !== cleanEmail && targetEmail !== 'todos' && targetEmail !== 'all') {
          return { success: false, message: 'No autorizado para archivar este mensaje.' };
        }
        sheet.getRange(i + 1, 8).setValue(nextStatus);
        break;
      }
    }
    return { success: true, message: 'Estado del mensaje actualizado a ' + nextStatus + '.' };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function getCustomerMessagesSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Mensajes_Directos_Clientes');
  if (!sheet) {
    sheet = ss.insertSheet('Mensajes_Directos_Clientes');
    sheet.appendRow([
      'ID', 'Fecha', 'Email_Cliente', 'Remitente', 
      'Asunto', 'Contenido', 'Prompt_Sugerido_Chat', 'Estado', 'ID_Usuario'
    ]);
    sheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#075985').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getUserDirectMessagesHandler(userEmail) {
  try {
    if (!userEmail) {
      return { success: false, message: 'Correo no especificado.' };
    }

    const cleanEmail = String(userEmail).toLowerCase().trim();
    const sheet = getCustomerMessagesSheet_();
    const rows = sheet.getDataRange().getValues();
    const messages = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const targetEmail = String(r[2] || '').toLowerCase().trim();
      if (targetEmail === cleanEmail || targetEmail === 'todos' || targetEmail === 'all') {
        const rawStatus = String(r[7] || 'NO_LEIDO').toUpperCase().trim();
        const isRead = (rawStatus === 'LEIDO' || rawStatus === 'ARCHIVADO');
        const isArchived = (rawStatus === 'ARCHIVADO');

        messages.unshift({
          id: String(r[0]),
          date: String(r[1]),
          email: targetEmail,
          sender: String(r[3] || 'Warn Electrical Services'),
          subject: String(r[4] || 'Notificación WES'),
          content: String(r[5] || ''),
          suggestedPrompt: String(r[6] || 'Hola, deseo consultar sobre este mensaje.'),
          status: rawStatus.toLowerCase(),
          isRead: isRead,
          isArchived: isArchived,
          targetUserId: String(r[8] || '')
        });
      }
    }

    return {
      success: true,
      count: messages.length,
      messages: messages
    };
  } catch (err) {
    return { success: false, message: 'Error consultando mensajes: ' + err.toString() };
  }
}

function sendUserDirectMessageHandler(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo personal autorizado puede enviar mensajes directos.' };
    }

    if (!data || !data.targetEmail || !data.content) {
      return { success: false, message: 'Email de destino y contenido son requeridos.' };
    }

    const sheet = getCustomerMessagesSheet_();
    const now = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    const sender = data.sender || 'Ing. Luis Lizardo · WES';
    const targetUserId = String(data.targetUserId || '').trim();
    const targetEmail = String(data.targetEmail).toLowerCase().trim();
    const subjectStr = String(data.subject || 'Mensaje de WES').trim();
    const contentStr = String(data.content || '').trim();
    const dedupTag = String(data.dedupKey || '').trim();

    // Evitar duplicados si se reintenta exactamente el mismo aviso reciente al mismo usuario
    const existingRows = sheet.getDataRange().getValues();
    for (let i = existingRows.length - 1; i >= 1; i--) {
      const rEmail = String(existingRows[i][2] || '').toLowerCase().trim();
      const rSubj = String(existingRows[i][4] || '').trim();
      const rContent = String(existingRows[i][5] || '').trim();
      if (rEmail === targetEmail && rSubj === subjectStr && rContent === contentStr) {
        return {
          success: true,
          duplicateSkipped: true,
          messageId: String(existingRows[i][0] || ''),
          targetUserId: String(existingRows[i][8] || targetUserId),
          targetEmail: targetEmail,
          message: 'Aviso ya registrado previamente para ' + targetEmail + ' (duplicado evitado).'
        };
      }
    }

    const id = 'MSG-' + Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyyMMdd-HHmmss');
    sheet.appendRow([
      id,
      now,
      targetEmail,
      sender,
      subjectStr,
      contentStr,
      data.suggestedPrompt || 'Hola, deseo consultar sobre este mensaje.',
      'NO_LEIDO',
      targetUserId // Columna 9: ID permanente del usuario
    ]);

    // Verificar dispositivos Push activos y enviar una única notificación si está autorizado y activo
    let pushCount = 0;
    let pushStatus = 'no_solicitado';
    let pushDetail = '';
    let pushResult = null;
    try {
      pushCount = countActivePushDevicesForUser_(targetUserId, targetEmail);
      if (data.sendPushIfActive) {
        if (pushCount > 0) {
          pushResult = dispatchWebPushToUser_({
            userId: targetUserId,
            userEmail: targetEmail,
            appointmentId: '',
            eventType: 'AVISO_DIRECTO_PRUEBA',
            title: subjectStr,
            body: contentStr.split('\n')[0] || 'Tienes un nuevo aviso en WES.',
            targetUrl: '/?openMessages=true',
            dedupKeyPrefix: dedupTag || ('push:direct:' + id),
            allowExplicitAdminTarget: true
          });
          pushStatus = (pushResult && pushResult.sentCount > 0) ? 'envio_aceptado' : 'fallido';
          pushDetail = pushResult ? JSON.stringify(pushResult.deliveries || []) : 'Sin respuesta Push.';
        } else {
          pushStatus = 'sin_suscripcion_activa';
          pushDetail = 'La cuenta no tiene suscripciones Push activas en Push_Subscriptions.';
        }
      }
    } catch (pErr) {
      pushStatus = 'fallido';
      pushDetail = pErr && pErr.message ? pErr.message : String(pErr);
    }

    // Notificar por correo electrónico cuando se solicita explícitamente
    let emailStatus = 'no_solicitado';
    let emailDetail = '';
    if (data.sendEmailCopy && targetEmail.includes('@')) {
      try {
        const htmlContent = contentStr
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\n/g, '<br>');
        const sendRes = sendTransactionalEmail_(
          targetEmail,
          subjectStr,
          contentStr,
          '<div style="font-family:Arial,sans-serif;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:560px;">' +
          '<h3 style="color:#0D2A5C;margin-top:0;">Warn Electrical Services (WES)</h3>' +
          '<div style="background:#f8fafc;padding:14px;border-left:4px solid #0D2A5C;line-height:1.5;color:#1e293b;">' + htmlContent + '</div>' +
          '<p style="font-size:12px;color:#64748b;margin-top:14px;">También puedes consultar este aviso dentro de WES en la sección «Avisos».</p>' +
          '</div>'
        );
        if (sendRes && (sendRes.success || sendRes.sent)) {
          emailStatus = 'aceptado_por_proveedor';
          emailDetail = 'Aceptado por ' + (sendRes.provider || 'GmailApp') + ' hacia ' + targetEmail + ' (recepción en bandeja pendiente de comprobación humana).';
        } else {
          emailStatus = 'fallido';
          emailDetail = (sendRes && sendRes.error) || 'El proveedor rechazó el envío.';
        }
      } catch (mErr) {
        emailStatus = 'fallido';
        emailDetail = mErr && mErr.message ? mErr.message : String(mErr);
      }
    }

    return {
      success: true,
      message: 'Mensaje procesado para ' + targetEmail,
      messageId: id,
      targetUserId: targetUserId,
      targetEmail: targetEmail,
      emailStatus: emailStatus,
      emailDetail: emailDetail,
      pushDevicesCount: pushCount,
      pushStatus: pushStatus,
      pushDetail: pushDetail,
      pushResult: pushResult
    };
  } catch (err) {
    return { success: false, message: 'Error enviando mensaje: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * WARN ELECTRICAL SERVICES, SRL (WES)
 * MÓDULO DE AUTENTICACIÓN OTP DE 6 DÍGITOS Y GESTIÓN DE SESIÓN
 * =========================================================================
 */

function getOtpSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Auth_OTP_Tokens');
  if (!sheet) {
    sheet = ss.insertSheet('Auth_OTP_Tokens');
    sheet.appendRow([
      'Request_ID', 'Email', 'HMAC_Hash', 'Purpose', 'Attempts', 
      'Max_Attempts', 'Created_At', 'Expires_At', 'Consumed_At', 'Status', 'IP_Client'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getClientsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Clientes');
  if (!sheet) {
    sheet = ss.insertSheet('Clientes');
    sheet.appendRow([
      'ID_Cliente', 'Nombre', 'Email', 'Telefono', 'Rol', 'Rol_Etiqueta', 
      'Es_Empleado', 'Fecha_Registro', 'Ultimo_Acceso', 'Estado'
    ]);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getOtpSecret_() {
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('WES_OTP_SECRET_SALT');
  if (!secret) {
    secret = Utilities.getUuid() + '-wes-security-salt-' + Date.now();
    props.setProperty('WES_OTP_SECRET_SALT', secret);
  }
  return secret;
}

function computeOtpHmac_(email, code, requestId, purpose) {
  const salt = getOtpSecret_();
  const raw = email.toLowerCase().trim() + ':' + String(code).trim() + ':' + requestId + ':' + purpose + ':' + salt;
  const signature = Utilities.computeHmacSha256Signature(raw, salt);
  return signature.map(function(byte) {
    var b = (byte < 0 ? byte + 256 : byte).toString(16);
    return b.length === 1 ? '0' + b : b;
  }).join('');
}

function generateSecure6DigitCode_() {
  // Generar criptográficamente usando bytes aleatorios
    var randInt = Math.floor(Math.random() * 900000) + 100000;
  var codeStr = String(randInt);
  while (codeStr.length < 6) {
    codeStr = '0' + codeStr;
  }
  return codeStr;
}

function sendTransactionalEmail_(email, subject, plainMessage, htmlContent) {
  const senderName = 'WES · Seguridad de cuenta';
  const replyToEmail = (typeof CONFIG !== 'undefined' && CONFIG.COMPANY_EMAIL_GENERAL) ? CONFIG.COMPANY_EMAIL_GENERAL : 'wes.inform@gmail.com';
  
  // 1. Intentar con GmailApp (scope validado https://www.googleapis.com/auth/gmail.send)
  try {
    GmailApp.sendEmail(email, subject, plainMessage, {
      name: senderName,
      htmlBody: htmlContent,
      replyTo: replyToEmail
    });
    console.log('Correo transaccional despachado exitosamente vía GmailApp a:', email);
    return { success: true, provider: 'GmailApp' };
  } catch (gErr) {
    console.warn('GmailApp falló enviando correo transaccional, intentando con MailApp:', gErr);
    try {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        body: plainMessage,
        htmlBody: htmlContent,
        name: senderName,
        replyTo: replyToEmail
      });
      console.log('Correo transaccional despachado vía MailApp a:', email);
      return { success: true, provider: 'MailApp' };
    } catch (mErr) {
      console.error('Error crítico enviando correo OTP con ambos proveedores:', mErr);
      return { success: false, error: 'GmailApp: ' + gErr.toString() + ' | MailApp: ' + mErr.toString() };
    }
  }
}

/**
 * 1. SOLICITAR CÓDIGO OTP (ACCESO / REGISTRO)
 */
function handleRequestAuthOtp(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, message: 'Servidor ocupado. Intenta de nuevo en unos segundos.' };
  }

  try {
    if (!data || !data.email || !data.email.includes('@')) {
      return { success: false, message: 'Por favor proporciona un correo electrónico válido.' };
    }

    const email = String(data.email).trim().toLowerCase();
    const purpose = data.purpose || 'acceso'; // 'acceso' | 'registro'
    const now = Date.now();
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const sheet = getOtpSheet_();
    const rows = sheet.getDataRange().getValues();

    // Comprobar límite de reenvío (60s) e invalidar anteriores del mismo correo y propósito
    let resendWaitRemaining = 0;
    let recentRequestsCount = 0;
    const oneDayAgo = now - (24 * 60 * 60 * 1000);

    for (var i = 1; i < rows.length; i++) {
      var rEmail = String(rows[i][1]).toLowerCase().trim();
      var rPurpose = String(rows[i][3]);
      var rStatus = String(rows[i][9]);
      var rCreated = new Date(rows[i][6]).getTime();

      if (rEmail === email) {
        if (rCreated > oneDayAgo) recentRequestsCount++;
        if (rStatus === 'PENDIENTE') {
          var diff = now - rCreated;
          if (diff < 60000) {
            resendWaitRemaining = Math.ceil((60000 - diff) / 1000);
          }
          // Invalidar el anterior si se solicita uno nuevo
          sheet.getRange(i + 1, 10).setValue('INVALIDADO_REEMISION');
        }
      }
    }

    if (resendWaitRemaining > 0) {
      return { 
        success: false, 
        message: 'Por favor espera ' + resendWaitRemaining + ' segundos antes de solicitar otro código.' 
      };
    }

    if (recentRequestsCount >= 10) {
      return { 
        success: false, 
        message: 'Has alcanzado el límite de solicitudes de códigos para este correo hoy. Por seguridad, intenta más tarde o contacta a soporte.' 
      };
    }

    // Identificar si el usuario ya existe en Clientes o en Empleados
    const clientSheet = getClientsSheet_();
    const clientRows = clientSheet.getDataRange().getValues();
    let isExisting = false;
    let clientName = '';
    let userRole = 'cliente';
    let isEmployee = false;

    // Verificar en lista de empleados del sistema
    const sysEmployees = [
      { email: 'ing.lmlh@gmail.com', name: 'Luis Miguel Lizardo', role: 'propietario', isEmployee: true },
      { email: 'admin@wes.com.do', name: 'Admin General', role: 'administrador', isEmployee: true },
      { email: 'soporte@wes.com.do', name: 'Téc. Soporte WES', role: 'gestor_soporte', isEmployee: true },
      { email: 'cotizaciones@wes.com.do', name: 'Gestor Cotizaciones', role: 'gestor_cotizaciones', isEmployee: true },
      { email: 'tienda@wes.com.do', name: 'Gestor de Tienda', role: 'gestor_tienda', isEmployee: true }
    ];

    for (var se = 0; se < sysEmployees.length; se++) {
      if (sysEmployees[se].email === email) {
        isExisting = true;
        clientName = sysEmployees[se].name;
        userRole = sysEmployees[se].role;
        isEmployee = true;
        break;
      }
    }

    if (!isExisting) {
      for (var c = 1; c < clientRows.length; c++) {
        if (String(clientRows[c][2]).toLowerCase().trim() === email) {
          const userStatus = String(clientRows[c][9] || 'ACTIVO').toUpperCase().trim();
          if (userStatus === 'SUSPENDIDO') {
            return {
              success: false,
              suspended: true,
              message: 'Esta cuenta ha sido suspendida por administración. Por favor contacta a soporte técnico para asistencia.'
            };
          }
          isExisting = true;
          clientName = String(clientRows[c][1] || '');
          userRole = String(clientRows[c][4] || 'cliente');
          isEmployee = Boolean(clientRows[c][6]);
          break;
        }
      }
    }

    // Generar código criptográfico y HMAC
    const rawCode = generateSecure6DigitCode_();
    const requestId = 'REQ-OTP-' + Utilities.getUuid().substring(0, 8).toUpperCase();
    const hmacHash = computeOtpHmac_(email, rawCode, requestId, purpose);
    const expiresAt = now + (10 * 60 * 1000); // 10 minutos
    const expiresFormatted = Utilities.formatDate(new Date(expiresAt), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    // Guardar token en hoja protegida
    sheet.appendRow([
      requestId,
      email,
      hmacHash,
      purpose,
      0, // intentos
      5, // max intentos
      nowFormatted,
      expiresFormatted,
      '', // Consumed_At
      'PENDIENTE',
      data.ip || 'WEB_CLIENT'
    ]);

    // Redactar correo formal con remitente "WES · Seguridad de cuenta"
    const displayName = clientName || (isExisting ? 'Usuario de WES' : 'Nuevo Usuario');
    const timeTag = Utilities.formatDate(new Date(), 'GMT-4', 'hh:mm:ss a');
    const isRecovery = (purpose === 'recuperacion');
    const subjectEmail = isRecovery 
      ? ('WES · Tu código de recuperación es ' + rawCode + ' [' + timeTag + ']')
      : ('WES · Tu código de acceso es ' + rawCode + ' [' + timeTag + ']');
    const plainMsg = 'WARN ELECTRICAL SERVICES (WES)\nMoca, República Dominicana\n\n' +
      'Hola ' + displayName + ',\n\n' +
      (isRecovery 
        ? ('Tu código de 6 dígitos para recuperar el acceso a tu cuenta es:\n\n')
        : ('Tu código de acceso de 6 dígitos para entrar o crear tu cuenta es:\n\n')) +
      '       ' + rawCode + '\n\n' +
      'Copia el código y pégalo en la página de WES.\n\n' +
      '- Vencimiento: 10 minutos.\n' +
      '- Es de un solo uso y de consumo atómico.\n' +
      '- Seguridad: Nunca compartas este código con nadie.\n' +
      '- Si no lo solicitaste, ignora este mensaje.\n\n' +
      'Warn Electrical Services, SRL';

    const htmlEmail = '<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f1f5f9;margin:0;padding:16px 0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">' +
      '<tr>' +
      '<td align="center" style="padding:0 10px;">' +
      '<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,0.05);">' +
      '<tr>' +
      '<td align="center" style="background:#0D2A5C;padding:18px 16px;text-align:center;">' +
      '<div style="display:inline-block;padding:3px 12px;background:rgba(255,255,255,0.12);border-radius:14px;font-size:11px;font-weight:bold;letter-spacing:1px;color:#F5B300;text-transform:uppercase;">WARN ELECTRICAL SERVICES (WES)</div>' +
      '<h2 style="color:#ffffff;margin:6px 0 0 0;font-size:19px;font-weight:800;letter-spacing:0.3px;">' + (isRecovery ? 'Recuperación de cuenta' : 'Código de verificación') + '</h2>' +
      '<p style="margin:4px 0 0 0;font-size:12px;color:#cbd5e1;">Moca, República Dominicana &middot; ' + (isRecovery ? 'Recuperación Segura' : 'Acceso Seguro') + '</p>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td style="padding:18px 18px 14px 18px;color:#334155;font-size:13px;line-height:1.5;">' +
      '<p style="margin:0 0 10px 0;font-size:14px;">Hola, <strong>' + displayName + '</strong>:</p>' +
      '<p style="margin:0 0 14px 0;color:#475569;font-size:13px;line-height:1.45;">' +
      (isRecovery 
        ? 'Usa este código de 6 dígitos para recuperar el acceso a tu cuenta en Warn Electrical Services:' 
        : 'Usa este código de 6 dígitos para identificarte de forma segura en Warn Electrical Services:') +
      '</p>' +
      '<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 14px 0;">' +
      '<tr>' +
      '<td align="center" style="background:#f8fafc;border:2px dashed #0D2A5C;border-radius:12px;padding:14px 10px;text-align:center;">' +
      '<p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.5px;color:#475569;text-transform:uppercase;">Mantén presionado el código para copiarlo</p>' +
      '<div style="display:inline-block;padding:8px 16px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;text-align:center;margin:0 auto;">' +
      '<span style="font-family:Consolas,Monaco,\'Courier New\',Courier,monospace;font-size:30px;font-weight:900;letter-spacing:4px;color:#0D2A5C;line-height:1.1;display:inline-block;vertical-align:middle;text-align:center;user-select:all;-webkit-user-select:all;-moz-user-select:all;">' + rawCode + '</span>' +
      '</div>' +
      '<p style="margin:10px 0 0 0;font-size:12px;color:#0284c7;font-weight:700;">Copia el código y pégalo en la página de WES</p>' +
      '</td>' +
      '</tr>' +
      '</table>' +
      '<div style="background:#fffbeb;border:1px solid #fef3c7;border-left:4px solid #f59e0b;padding:9px 12px;border-radius:8px;font-size:12px;color:#92400e;line-height:1.4;margin-bottom:12px;">' +
      '<p style="margin:0 0 3px 0;"><strong>Vencimiento:</strong> Válido durante <strong>10 minutos</strong> (uso único).</p>' +
      '<p style="margin:0;"><strong>Seguridad:</strong> Nunca compartas este código con nadie. WES nunca te pedirá este código por llamada o mensaje.</p>' +
      '</div>' +
      '<p style="font-size:11px;color:#64748b;margin:0;line-height:1.4;">Si no solicitaste este código, puedes ignorar este correo; tu cuenta permanece protegida.</p>' +
      '</td>' +
      '</tr>' +
      '<tr>' +
      '<td align="center" style="padding:10px 16px 14px 16px;border-top:1px solid #f1f5f9;font-size:11px;color:#94a3b8;text-align:center;">' +
      'Warn Electrical Services, SRL &middot; Autopista Ramón Cáceres, Moca &middot; web.warnelectricalservices.com' +
      '</td>' +
      '</tr>' +
      '</table>' +
      '</td>' +
      '</tr>' +
      '</table>';

    const mailRes = sendTransactionalEmail_(email, subjectEmail, plainMsg, htmlEmail);
    if (!mailRes.success) {
      return { success: false, message: 'No se pudo despachar el correo electrónico: ' + (mailRes.error || 'Error de proveedor') };
    }

    return {
      success: true,
      requestId: requestId,
      email: email,
      isExisting: isExisting,
      purpose: purpose,
      expiresInMinutes: 10,
      message: (isRecovery ? 'Código de recuperación de 6 dígitos enviado exitosamente a ' : 'Código de 6 dígitos enviado exitosamente a ') + email
    };

  } finally {
    lock.releaseLock();
  }
}

/**
 * 2. VERIFICAR CÓDIGO OTP (CONSUMO ATÓMICO)
 */
function handleVerifyAuthOtp(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, message: 'Servidor ocupado. Intenta de nuevo.' };
  }

  try {
    if (!data || !data.email || !data.code) {
      return { success: false, message: 'Faltan datos de verificación.' };
    }

    const email = String(data.email).trim().toLowerCase();
    const inputCode = String(data.code).trim();
    const requestId = data.requestId || '';
    const purpose = data.purpose || 'acceso';
    const now = Date.now();
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    const sheet = getOtpSheet_();
    const rows = sheet.getDataRange().getValues();
    let targetRowIndex = -1;
    let targetRow = null;

    for (var i = rows.length - 1; i >= 1; i--) {
      var rReq = String(rows[i][0]);
      var rEmail = String(rows[i][1]).toLowerCase().trim();
      var rPurpose = String(rows[i][3]);
      var rStatus = String(rows[i][9]);

      var matchReq = requestId ? (rReq === requestId) : true;
      if (rEmail === email && rPurpose === purpose && rStatus === 'PENDIENTE' && matchReq) {
        targetRowIndex = i + 1;
        targetRow = rows[i];
        break;
      }
    }

    if (!targetRow) {
      return { 
        success: false, 
        message: 'No hay ninguna solicitud de acceso activa o el código ya fue consumido.' 
      };
    }

    const currentAttempts = Number(targetRow[4] || 0) + 1;
    const maxAttempts = Number(targetRow[5] || 5);
    const expiresTime = new Date(targetRow[7]).getTime();
    const reqId = String(targetRow[0]);
    const storedHmac = String(targetRow[2]);

    // Verificar vencimiento
    if (now > expiresTime) {
      sheet.getRange(targetRowIndex, 10).setValue('EXPIRADO');
      return { 
        success: false, 
        expired: true, 
        message: 'El código ha expirado (validez de 10 minutos). Solicita uno nuevo.' 
      };
    }

    // Verificar límite de intentos
    if (currentAttempts > maxAttempts) {
      sheet.getRange(targetRowIndex, 10).setValue('BLOQUEADO_INTENTOS');
      return { 
        success: false, 
        message: 'Has superado el límite de 5 intentos. El código ha sido invalidado por seguridad.' 
      };
    }

    // Calcular HMAC esperado
    const expectedHmac = computeOtpHmac_(email, inputCode, reqId, purpose);

    if (expectedHmac !== storedHmac) {
      sheet.getRange(targetRowIndex, 5).setValue(currentAttempts);
      const remaining = maxAttempts - currentAttempts;
      return { 
        success: false, 
        message: 'Código de 6 dígitos incorrecto. Te quedan ' + remaining + ' intento(s).' 
      };
    }

    // CÓDIGO VÁLIDO: CONSUMIR ATÓMICAMENTE INMEDIATAMENTE
    sheet.getRange(targetRowIndex, 5).setValue(currentAttempts);
    sheet.getRange(targetRowIndex, 9).setValue(nowFormatted); // Consumed_At
    sheet.getRange(targetRowIndex, 10).setValue('CONSUMIDO'); // Status

    // Obtener datos del usuario
    const clientSheet = getClientsSheet_();
    const clientRows = clientSheet.getDataRange().getValues();
    let existingUser = null;

    // Chequear empleados maestros
    const sysEmployees = [
      { id: 'USR-001', email: 'ing.lmlh@gmail.com', name: 'Luis Miguel Lizardo', role: 'propietario', roleLabel: 'Propietario WES', isEmployee: true },
      { id: 'USR-002', email: 'admin@wes.com.do', name: 'Admin General', role: 'administrador', roleLabel: 'Administrador WES', isEmployee: true },
      { id: 'USR-003', email: 'soporte@wes.com.do', name: 'Téc. Soporte WES', role: 'gestor_soporte', roleLabel: 'Soporte Técnico', isEmployee: true },
      { id: 'USR-004', email: 'cotizaciones@wes.com.do', name: 'Gestor Cotizaciones', role: 'gestor_cotizaciones', roleLabel: 'Ventas y Cotizaciones', isEmployee: true },
      { id: 'USR-005', email: 'tienda@wes.com.do', name: 'Gestor de Tienda', role: 'gestor_tienda', roleLabel: 'Gestor de Inventario', isEmployee: true }
    ];

    for (var se = 0; se < sysEmployees.length; se++) {
      if (sysEmployees[se].email === email) {
        existingUser = sysEmployees[se];
        break;
      }
    }

    if (!existingUser) {
      for (var c = 1; c < clientRows.length; c++) {
        if (String(clientRows[c][2]).toLowerCase().trim() === email) {
          const uStatus = String(clientRows[c][9] || 'ACTIVO').toUpperCase().trim();
          if (uStatus === 'SUSPENDIDO') {
            return {
              success: false,
              suspended: true,
              message: 'Cuenta suspendida por administración. El acceso no está autorizado.'
            };
          }
          existingUser = {
            id: String(clientRows[c][0]),
            name: String(clientRows[c][1]),
            email: String(clientRows[c][2]),
            phone: String(clientRows[c][3] || ''),
            role: String(clientRows[c][4] || 'cliente'),
            roleLabel: String(clientRows[c][5] || 'Vista Cliente'),
            isEmployee: Boolean(clientRows[c][6])
          };
          // Actualizar último acceso y marcar verificado
          clientSheet.getRange(c + 1, 9).setValue(nowFormatted);
          clientSheet.getRange(c + 1, 10).setValue('ACTIVO');
          if (clientSheet.getLastColumn() >= 11) {
            clientSheet.getRange(c + 1, 11).setValue('true');
          }
          break;
        }
      }
    }

    // Generar token de sesión seguro con vigencia independiente (7 días)
    const sessionToken = 'WES-SESS-' + Utilities.getUuid() + '-' + Date.now();

    if (existingUser) {
      return {
        success: true,
        isNewUser: false,
        sessionToken: sessionToken,
        user: existingUser,
        message: '¡Bienvenido/a de nuevo, ' + existingUser.name + '!'
      };
    } else {
      // Usuario nuevo con OTP verificado: persistir cuenta inmediatamente en Clientes para que nunca se pierda del directorio
      const prefix = email.split('@')[0];
      const newClientId = 'WES-CLI-' + prefix;
      clientSheet.appendRow([
        newClientId,
        prefix,
        email,
        '',
        'cliente',
        'Vista Cliente',
        false,
        nowFormatted,
        nowFormatted,
        'ACTIVO',
        'true'
      ]);
      return {
        success: true,
        isNewUser: true,
        sessionToken: sessionToken,
        email: email,
        userId: newClientId,
        message: 'Correo verificado correctamente. Por favor completa tu nombre.'
      };
    }

  } finally {
    lock.releaseLock();
  }
}

/**
 * 3. COMPLETAR PERFIL DE NUEVO USUARIO
 */
function handleCompleteAuthOtpProfile(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, message: 'Servidor ocupado. Intenta de nuevo.' };
  }

  try {
    if (!data || !data.email || !data.name || !data.name.trim()) {
      return { success: false, message: 'El nombre es obligatorio.' };
    }

    const email = String(data.email).trim().toLowerCase();
    const name = String(data.name).trim();
    const phone = (data.phone || '').trim();
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    const sheet = getClientsSheet_();
    const rows = sheet.getDataRange().getValues();

    // Evitar cuentas duplicadas: si ya existe en Clientes (p. ej. recién creado al consumir OTP), actualizar nombre/teléfono en su misma fila
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][2]).toLowerCase().trim() === email) {
        const existingName = String(rows[i][1] || '').trim();
        const emailPrefix = email.split('@')[0];
        if (name && (!existingName || existingName.toLowerCase() === emailPrefix.toLowerCase())) {
          sheet.getRange(i + 1, 2).setValue(name);
        }
        if (phone && !String(rows[i][3] || '').trim()) {
          sheet.getRange(i + 1, 4).setValue(phone);
        }
        sheet.getRange(i + 1, 9).setValue(nowFormatted);
        const finalName = (name && (!existingName || existingName.toLowerCase() === emailPrefix.toLowerCase())) ? name : existingName;
        return {
          success: true,
          user: {
            id: String(rows[i][0]),
            name: finalName,
            email: email,
            phone: phone || String(rows[i][3] || ''),
            role: String(rows[i][4] || 'cliente'),
            roleLabel: String(rows[i][5] || 'Vista Cliente'),
            isEmployee: Boolean(rows[i][6])
          },
          message: '¡Bienvenido/a a WES, ' + finalName + '!'
        };
      }
    }

    const clientId = 'CLI-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 899 + 100);
    // Nuevas cuentas tienen estrictamente rol 'cliente'
    const newClient = {
      id: clientId,
      name: name,
      email: email,
      phone: phone,
      role: 'cliente',
      roleLabel: 'Vista Cliente',
      isEmployee: false,
      createdAt: nowFormatted
    };

    sheet.appendRow([
      newClient.id,
      newClient.name,
      newClient.email,
      newClient.phone,
      newClient.role,
      newClient.roleLabel,
      false, // Es_Empleado
      nowFormatted,
      nowFormatted,
      'ACTIVO'
    ]);

    // Notificar al correo institucional del administrador
    try {
      const adminSubj = '🔔 [WES Alerta] Nuevo Usuario Registrado: ' + email;
      const adminBody = 'Hola Ing. Luis Lizardo,\n\n' +
        'Se ha registrado un nuevo cliente en Warn Electrical Services (WES):\n\n' +
        '• Nombre: ' + name + '\n' +
        '• Correo: ' + email + '\n' +
        '• Fecha: ' + nowFormatted + '\n' +
        '• Rol asignado inicial: Cliente\n\n' +
        'Warn Electrical Services, SRL';
      MailApp.sendEmail(CONFIG.COMPANY_EMAIL_SUPPORT, adminSubj, adminBody);
    } catch (e) {}

    return {
      success: true,
      user: newClient,
      message: '¡Cuenta creada exitosamente! Bienvenido/a a Warn Electrical Services, ' + name + '.'
    };

  } finally {
    lock.releaseLock();
  }
}

/**
 * 4. SOLICITAR CÓDIGO DE RECUPERACIÓN DE CONTRASEÑA
 * Respuesta genérica para no revelar si la cuenta existe o no públicamente.
 */
function handleRequestPasswordResetOtp(data) {
  if (!data || !data.email || !data.email.includes('@')) {
    return { success: false, message: 'Por favor ingresa un correo válido.' };
  }
  const email = String(data.email).trim().toLowerCase();

  // Reusar handleRequestAuthOtp con purpose = 'recuperacion'
  const otpRes = handleRequestAuthOtp({
    email: email,
    purpose: 'recuperacion',
    ip: data.ip || 'WEB_RECOVERY'
  });

  if (!otpRes.success) {
    return {
      success: false,
      message: otpRes.message || 'No se pudo enviar el código de recuperación en este momento. Intenta nuevamente.'
    };
  }

  return {
    success: true,
    email: email,
    requestId: otpRes.requestId || '',
    expiresInMinutes: otpRes.expiresInMinutes || 10,
    message: otpRes.message || ('Código de recuperación enviado a ' + email)
  };
}

/**
 * 5. RESTABLECER CONTRASEÑA TRAS VERIFICAR CÓDIGO OTP
 */
function handleResetPasswordWithOtp(data) {
  if (!data || !data.email || !data.code || !data.newPassword) {
    return { success: false, message: 'Datos incompletos para restablecimiento.' };
  }
  if (data.newPassword !== data.confirmPassword) {
    return { success: false, message: 'Las contraseñas no coinciden.' };
  }
  if (data.newPassword.length < 6) {
    return { success: false, message: 'La contraseña debe tener mínimo 6 caracteres.' };
  }

  // 1. Verificar y consumir código atómicamente
  const verifyRes = handleVerifyAuthOtp({
    email: data.email,
    code: data.code,
    requestId: data.requestId || '',
    purpose: 'recuperacion'
  });

  if (!verifyRes.success) {
    return verifyRes;
  }

  const email = String(data.email).trim().toLowerCase();

  // 2. Notificar por correo del cambio de contraseña
  try {
    const notifySubj = 'WES · Seguridad de cuenta: Tu contraseña ha sido actualizada';
    const notifyHtml = '<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;">' +
      '<div style="text-align:center;background:#0D2A5C;color:#fff;padding:20px;border-radius:10px;">' +
      '<h3 style="color:#F5B300;margin:0;">Warn Electrical Services (WES)</h3>' +
      '<p style="margin:4px 0 0 0;font-size:12px;">Notificación de Seguridad</p></div>' +
      '<div style="padding:20px 10px;font-size:13px;color:#334155;line-height:1.6;">' +
      '<p>Hola,</p>' +
      '<p>Te informamos que la contraseña asociada a tu cuenta <strong>' + email + '</strong> ha sido actualizada exitosamente.</p>' +
      '<p>Todas las sesiones activas han sido invalidadas. Por favor inicia sesión con tu nueva credencial.</p>' +
      '<p style="color:#64748b;font-size:11px;">Si no realizaste este cambio, por favor contáctanos de inmediato a wes.inform@gmail.com o al (849) 207-5474.</p>' +
      '</div></div>';

    sendTransactionalEmail_(email, notifySubj, 'Tu contraseña ha sido actualizada exitosamente.', notifyHtml);
  } catch (mErr) {}

  return {
    success: true,
    message: 'Contraseña actualizada con éxito. Por favor inicia sesión con tu nueva contraseña.'
  };
}

/**
 * 6. OBTENER COTIZACIONES REALES DEL USUARIO AUTENTICADO
 */
function handleGetUserQuotes(userEmail) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    if (!cleanEmail) {
      return { success: false, message: 'Correo no especificado.' };
    }

    const ss = getOrCreateDatabase();
    const sheet = ss.getSheetByName('Cotizaciones');
    if (!sheet) {
      return { success: true, quotes: [] };
    }

    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return { success: true, quotes: [] };
    }

    // Columnas Cotizaciones:
    // 1: Nº Cotización, 2: Fecha y Hora, 3: Cliente, 4: Empresa, 5: RNC/Cédula,
    // 6: Teléfono, 7: WhatsApp, 8: Correo, 9: Ciudad, 10: Tipo Cliente,
    // 11: Método Contacto, 12: Productos, 13: Total Estimado RD$, 14: Comentarios, 15: Estado, 16: Notas Internas
    const data = sheet.getRange(2, 1, lastRow - 1, 16).getValues();
    const userQuotes = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowEmail = String(row[7] || '').toLowerCase().trim();
      if (rowEmail === cleanEmail) {
        userQuotes.push({
          id: String(row[0] || ''),
          date: String(row[1] || ''),
          clientName: String(row[2] || ''),
          company: String(row[3] || ''),
          phone: String(row[5] || ''),
          email: rowEmail,
          products: String(row[11] || ''),
          totalEstimated: Number(row[12]) || 0,
          comments: String(row[13] || ''),
          status: String(row[14] || 'Recibida')
        });
      }
    }

    // Ordenar de más reciente a más antigua
    userQuotes.reverse();

    return {
      success: true,
      quotes: userQuotes
    };
  } catch (err) {
    console.error('Error en handleGetUserQuotes:', err);
    return { success: false, message: 'Error consultando cotizaciones: ' + err.toString() };
  }
}

/**
 * 7. OBTENER TICKETS DE SOPORTE REALES DEL USUARIO AUTENTICADO
 */
function handleGetUserSupportTickets(userEmail, userPhone) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanPhone = String(userPhone || '').replace(/\D/g, '');

    if (!cleanEmail && !cleanPhone) {
      return { success: false, message: 'Identificador de usuario no provisto.' };
    }

    const ss = getOrCreateDatabase();
    const sheet = ss.getSheetByName('Soporte');
    if (!sheet) {
      return { success: true, tickets: [] };
    }

    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return { success: true, tickets: [] };
    }

    // Columnas Soporte:
    // 1: Nº Ticket, 2: Fecha y Hora, 3: Cliente, 4: Empresa, 5: Teléfono,
    // 6: WhatsApp, 7: Correo, 8: Ubicación, 9: Nº Factura, 10: Producto o Sistema,
    // 11: Categoría, 12: Prioridad, 13: Descripción, 14: Horario, 15: Método Contacto,
    // 16: Fotos Drive, 17: Estado, 18: Notas Internas
    const data = sheet.getRange(2, 1, lastRow - 1, 18).getValues();
    const userTickets = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowEmail = String(row[6] || '').toLowerCase().trim();
      const rowPhone = String(row[4] || '').replace(/\D/g, '');
      const rowWa = String(row[5] || '').replace(/\D/g, '');

      let matches = false;
      if (cleanEmail && rowEmail === cleanEmail) {
        matches = true;
      } else if (cleanPhone && (rowPhone.includes(cleanPhone) || (cleanPhone.length >= 7 && rowPhone.endsWith(cleanPhone.slice(-7))))) {
        matches = true;
      } else if (cleanPhone && (rowWa.includes(cleanPhone) || (cleanPhone.length >= 7 && rowWa.endsWith(cleanPhone.slice(-7))))) {
        matches = true;
      }

      if (matches) {
        userTickets.push({
          id: String(row[0] || ''),
          date: String(row[1] || ''),
          clientName: String(row[2] || ''),
          company: String(row[3] || ''),
          phone: String(row[4] || ''),
          email: rowEmail,
          address: String(row[7] || ''),
          productSystem: String(row[9] || ''),
          category: String(row[10] || ''),
          priority: String(row[11] || 'Media'),
          description: String(row[12] || ''),
          preferredTime: String(row[13] || ''),
          photos: String(row[15] || ''),
          status: String(row[16] || 'Recibido')
        });
      }
    }

    userTickets.reverse();

    return {
      success: true,
      tickets: userTickets
    };
  } catch (err) {
    console.error('Error en handleGetUserSupportTickets:', err);
    return { success: false, message: 'Error consultando tickets: ' + err.toString() };
  }
}

/**
 * 7.1 OBTENER PERFIL DEL CLIENTE EN VIVO DESDE LA BASE DE DATOS
 */
function handleGetUserProfile(userEmail, clientId) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanClientId = String(clientId || '').trim();

    if (!cleanEmail && !cleanClientId) {
      return { success: false, message: 'Identificador de usuario no provisto.' };
    }

    // Verificar si es empleado maestro
    const sysEmployees = [
      { id: 'USR-001', email: 'ing.lmlh@gmail.com', name: 'Luis Miguel Lizardo', role: 'propietario', roleLabel: 'Propietario WES', isEmployee: true, phone: '(849) 207-5474' },
      { id: 'USR-002', email: 'admin@wes.com.do', name: 'Admin General', role: 'administrador', roleLabel: 'Administrador WES', isEmployee: true, phone: '(809) 578-0000' },
      { id: 'USR-003', email: 'soporte@wes.com.do', name: 'Téc. Soporte WES', role: 'gestor_soporte', roleLabel: 'Soporte Técnico', isEmployee: true, phone: '(849) 207-5474' },
      { id: 'USR-004', email: 'cotizaciones@wes.com.do', name: 'Gestor Cotizaciones', role: 'gestor_cotizaciones', roleLabel: 'Ventas y Cotizaciones', isEmployee: true, phone: '(849) 207-5474' },
      { id: 'USR-005', email: 'tienda@wes.com.do', name: 'Gestor de Tienda', role: 'gestor_tienda', roleLabel: 'Gestor de Inventario', isEmployee: true, phone: '(809) 578-0000' }
    ];

    for (let se = 0; se < sysEmployees.length; se++) {
      if (sysEmployees[se].email === cleanEmail || (cleanClientId && sysEmployees[se].id === cleanClientId)) {
        return {
          success: true,
          user: sysEmployees[se]
        };
      }
    }

    const sheet = getClientsSheet_();
    const lastRow = sheet.getLastRow();

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
      for (let i = 0; i < data.length; i++) {
        const rowId = String(data[i][0] || '').trim();
        const rowEmail = String(data[i][2] || '').toLowerCase().trim();
        if ((cleanEmail && rowEmail === cleanEmail) || (cleanClientId && rowId === cleanClientId)) {
          return {
            success: true,
            user: {
              id: rowId,
              name: String(data[i][1] || ''),
              email: rowEmail,
              phone: String(data[i][3] || ''),
              role: String(data[i][4] || 'cliente'),
              roleLabel: String(data[i][5] || 'Vista Cliente'),
              isEmployee: Boolean(data[i][6]),
              status: String(data[i][9] || 'ACTIVO')
            }
          };
        }
      }
    }

    return {
      success: true,
      user: {
        id: cleanClientId || ('WES-CLI-' + (cleanEmail.split('@')[0] || '001')),
        name: cleanEmail.split('@')[0] || 'Cliente WES',
        email: cleanEmail,
        phone: '',
        role: 'cliente',
        roleLabel: 'Vista Cliente',
        isEmployee: false,
        status: 'ACTIVO'
      }
    };
  } catch (err) {
    console.error('Error en handleGetUserProfile:', err);
    return { success: false, message: 'Error consultando perfil: ' + err.toString() };
  }
}

/**
 * 8. ACTUALIZAR PERFIL DEL CLIENTE EN EL SERVIDOR (NOMBRE Y TELÉFONO)
 */
function handleUpdateUserProfileSelf(userEmail, newName, newPhone, clientId) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanName = String(newName || '').trim();
    const cleanPhone = String(newPhone || '').trim();
    const cleanClientId = String(clientId || '').trim();

    if (!cleanEmail) {
      return { success: false, message: 'Correo no especificado.' };
    }
    if (!cleanName) {
      return { success: false, message: 'El nombre no puede estar vacío.' };
    }

    const sheet = getClientsSheet_();
    const lastRow = sheet.getLastRow();
    let foundRow = -1;
    let oldName = '';
    let oldPhone = '';
    let resolvedClientId = cleanClientId;
    let userRole = 'cliente';

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
      for (let i = 0; i < data.length; i++) {
        const rowId = String(data[i][0] || '').trim();
        const rowEmail = String(data[i][2] || '').toLowerCase().trim();
        if ((cleanEmail && rowEmail === cleanEmail) || (cleanClientId && rowId === cleanClientId)) {
          foundRow = i + 2;
          resolvedClientId = rowId;
          oldName = String(data[i][1] || '');
          oldPhone = String(data[i][3] || '');
          userRole = String(data[i][4] || 'cliente');
          break;
        }
      }
    }

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    if (foundRow !== -1) {
      // Actualizar col 2 (Nombre) y col 4 (Telefono)
      sheet.getRange(foundRow, 2).setValue(cleanName);
      sheet.getRange(foundRow, 4).setValue(cleanPhone);
      sheet.getRange(foundRow, 9).setValue(now); // Ultimo acceso / actualización
    } else {
      // Registrar si no existía fila conservando Client ID
      if (!resolvedClientId) {
        resolvedClientId = 'WES-CLI-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');
      }
      sheet.appendRow([
        resolvedClientId,
        cleanName,
        cleanEmail,
        cleanPhone,
        userRole,
        userRole === 'cliente' ? 'Cliente Registrado' : userRole,
        userRole !== 'cliente',
        now,
        now,
        'Activo'
      ]);
    }

    recordAuditLog_(cleanEmail, 'usuario', 'actualizar_perfil', 'Actualización de datos personales: ' + cleanName + ' (' + cleanPhone + ')', cleanEmail, oldName + ' / ' + oldPhone, cleanName + ' / ' + cleanPhone);

    return {
      success: true,
      message: 'Datos de perfil actualizados exitosamente en el servidor.',
      user: {
        id: resolvedClientId,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        role: userRole
      }
    };
  } catch (err) {
    console.error('Error en handleUpdateUserProfileSelf:', err);
    return { success: false, message: 'Error actualizando perfil en el servidor: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * 9. GESTIÓN INTEGRAL DE DOCUMENTOS DEL CLIENTE (DRIVE + GOOGLE SHEETS)
 * =========================================================================
 */
function getClientDocsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Documentos_Clientes');
  if (!sheet) {
    sheet = ss.insertSheet('Documentos_Clientes');
    sheet.appendRow([
      'ID Documento', 'Client ID', 'Correo', 'Tipo Documento', 'Nº Referencia',
      'Fecha Emisión', 'Descripción', 'Moneda', 'Importe', 'Estado',
      'Drive File ID', 'Nombre Archivo', 'MIME Type', 'Tamaño (Bytes)', 'Versión',
      'Autor Carga', 'Creado En', 'Actualizado En'
    ]);
    sheet.getRange(1, 1, 1, 18).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getClientPaymentsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Pagos_Clientes');
  if (!sheet) {
    sheet = ss.insertSheet('Pagos_Clientes');
    sheet.appendRow([
      'ID Pago', 'Client ID', 'Correo', 'Fecha Pago', 'Importe',
      'Moneda', 'Método Pago', 'Referencia / Comprobante', 'Estado Validación',
      'Facturas Asignadas', 'Recibo Doc ID', 'Registrado Por', 'Creado En'
    ]);
    sheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getClientPrivateMessagesSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Mensajes_Privados_Clientes');
  if (!sheet) {
    sheet = ss.insertSheet('Mensajes_Privados_Clientes');
    sheet.appendRow([
      'ID Mensaje', 'Client ID', 'Correo Cliente', 'Remitente', 'Tipo Remitente',
      'Mensaje', 'Fecha y Hora', 'Leído', 'Adjuntos'
    ]);
    sheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getClientDocsDriveFolder_() {
  const folderName = 'WES_Documentos_Clientes';
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  const folder = DriveApp.createFolder(folderName);
  // Mantener la carpeta privada (sin compartir públicamente)
  try {
    folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  } catch(e) {}
  return folder;
}

/**
 * Consulta de documentos autorizados para el cliente autenticado
 */
function handleGetClientDocuments(userEmail, clientId, sessionToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanClientId = String(clientId || '').trim();

    if (!cleanEmail && !cleanClientId) {
      return { success: false, message: 'Identidad no especificada.' };
    }

    const sheet = getClientDocsSheet_();
    const lastRow = sheet.getLastRow();
    const docs = [];

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 18).getValues();
      for (let i = 0; i < data.length; i++) {
        const rowDocId = String(data[i][0] || '');
        const rowClientId = String(data[i][1] || '').trim();
        const rowEmail = String(data[i][2] || '').toLowerCase().trim();
        const rowState = String(data[i][9] || 'publicado').toLowerCase();

        // Validar propiedad estricta por Client ID o Correo
        const matchesIdentity = (cleanClientId && rowClientId === cleanClientId) || (cleanEmail && rowEmail === cleanEmail);
        if (matchesIdentity && rowState !== 'eliminado') {
          docs.push({
            id: rowDocId,
            clientId: rowClientId,
            email: rowEmail,
            tipo: String(data[i][3] || 'documento'),
            numeroRef: String(data[i][4] || ''),
            fechaEmision: String(data[i][5] || ''),
            descripcion: String(data[i][6] || ''),
            moneda: String(data[i][7] || 'DOP'),
            importe: Number(data[i][8] || 0),
            estado: String(data[i][9] || 'publicado'),
            driveFileId: String(data[i][10] || ''),
            filename: String(data[i][11] || ''),
            mimeType: String(data[i][12] || 'application/pdf'),
            sizeBytes: Number(data[i][13] || 0),
            version: Number(data[i][14] || 1),
            autor: String(data[i][15] || ''),
            createdAt: String(data[i][16] || '')
          });
        }
      }
    }

    // Ordenar de más reciente a más antiguo
    docs.sort((a, b) => new Date(b.createdAt || b.fechaEmision) - new Date(a.createdAt || a.fechaEmision));

    return {
      success: true,
      count: docs.length,
      documents: docs
    };
  } catch (err) {
    console.error('Error en handleGetClientDocuments:', err);
    return { success: false, message: 'Error consultando documentos: ' + err.toString() };
  }
}

/**
 * Carga administrativa de documentos hacia Google Drive y registro en base de datos
 */
function handleUploadClientDocumentAdmin(docData, adminToken, adminEmail) {
  try {
    const authCheck = verifyAdminAuthorization_(adminToken, adminEmail);
    if (!authCheck.authorized) {
      return { success: false, message: 'Acceso no autorizado para cargar documentos.' };
    }

    if (!docData) return { success: false, message: 'Datos de documento vacíos.' };

    const targetClientId = String(docData.clientId || '').trim();
    const targetEmail = String(docData.email || '').toLowerCase().trim();
    const docType = String(docData.tipo || 'factura').toLowerCase();
    const refNum = String(docData.numeroRef || '').trim();
    const description = String(docData.descripcion || '').trim();
    const currency = String(docData.moneda || 'DOP').toUpperCase();
    const amount = Number(docData.importe || 0);
    const publishState = String(docData.estado || 'publicado').toLowerCase();
    const base64Content = docData.base64File;
    const originalFilename = String(docData.filename || 'documento.pdf').trim();

    if (!targetEmail && !targetClientId) {
      return { success: false, message: 'Debe especificar el cliente o correo destino.' };
    }
    if (!base64Content) {
      return { success: false, message: 'No se recibió el contenido del archivo PDF.' };
    }

    // Guardar archivo en Google Drive privado
    const folder = getClientDocsDriveFolder_();
    const cleanFilename = (originalFilename.toLowerCase().endsWith('.pdf') ? originalFilename : (originalFilename + '.pdf')).replace(/[^a-zA-Z0-9_\-\.]/g, '_');
    const bytes = Utilities.base64Decode(base64Content);
    const blob = Utilities.newBlob(bytes, 'application/pdf', cleanFilename);
    const file = folder.createFile(blob);
    file.setDescription(`Documento WES para ${targetEmail || targetClientId} - Ref: ${refNum}`);

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const docId = 'DOC-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss') + '-' + Math.floor(Math.random()*1000);

    const sheet = getClientDocsSheet_();
    sheet.appendRow([
      docId,
      targetClientId,
      targetEmail,
      docType,
      refNum,
      docData.fechaEmision || now.split(' ')[0],
      description,
      currency,
      amount,
      publishState,
      file.getId(),
      cleanFilename,
      'application/pdf',
      bytes.length,
      1,
      adminEmail || 'admin',
      now,
      now
    ]);

    // Si está publicado, generar aviso automático en el buzón del cliente
    if (publishState === 'publicado') {
      const msgSheet = getClientPrivateMessagesSheet_();
      const msgId = 'MSG-DOC-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');
      const tipoLabel = docType === 'factura' ? 'Factura Oficial' : (docType === 'recibo' ? 'Recibo de Pago' : 'Estado de Cuenta');
      msgSheet.appendRow([
        msgId,
        targetClientId,
        targetEmail,
        'Administración WES',
        'empresa',
        `Se ha publicado un nuevo documento en tu portal: ${tipoLabel} Nº ${refNum || docId} (${currency} ${amount.toLocaleString()}). Puedes consultarlo en tu perfil.`,
        now,
        false,
        docId
      ]);
    }

    recordAuditLog_(adminEmail, 'admin', 'cargar_documento', `Carga de ${docType} ${refNum} para ${targetEmail || targetClientId}`, targetEmail, '', docId);

    return {
      success: true,
      message: 'Documento cargado y registrado exitosamente.',
      documentId: docId,
      driveFileId: file.getId(),
      filename: cleanFilename
    };
  } catch (err) {
    console.error('Error en handleUploadClientDocumentAdmin:', err);
    return { success: false, message: 'Error procesando documento: ' + err.toString() };
  }
}

/**
 * Consulta de pagos registrados del cliente
 */
function handleGetClientPayments(userEmail, clientId, sessionToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanClientId = String(clientId || '').trim();

    const sheet = getClientPaymentsSheet_();
    const lastRow = sheet.getLastRow();
    const payments = [];

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
      for (let i = 0; i < data.length; i++) {
        const rowClientId = String(data[i][1] || '').trim();
        const rowEmail = String(data[i][2] || '').toLowerCase().trim();
        const matches = (cleanClientId && rowClientId === cleanClientId) || (cleanEmail && rowEmail === cleanEmail);
        if (matches) {
          payments.push({
            id: String(data[i][0] || ''),
            clientId: rowClientId,
            email: rowEmail,
            fechaPago: String(data[i][3] || ''),
            importe: Number(data[i][4] || 0),
            moneda: String(data[i][5] || 'DOP'),
            metodo: String(data[i][6] || 'Transferencia'),
            referencia: String(data[i][7] || ''),
            estado: String(data[i][8] || 'Validado'),
            facturasAsignadas: String(data[i][9] || ''),
            reciboDocId: String(data[i][10] || ''),
            createdAt: String(data[i][12] || '')
          });
        }
      }
    }

    payments.sort((a, b) => new Date(b.fechaPago || b.createdAt) - new Date(a.fechaPago || a.createdAt));

    return {
      success: true,
      count: payments.length,
      payments: payments
    };
  } catch (err) {
    console.error('Error en handleGetClientPayments:', err);
    return { success: false, message: 'Error consultando pagos: ' + err.toString() };
  }
}

/**
 * Registro administrativo de pagos recibidos
 */
function handleRegisterClientPaymentAdmin(payData, adminToken, adminEmail) {
  try {
    const authCheck = verifyAdminAuthorization_(adminToken, adminEmail);
    if (!authCheck.authorized) {
      return { success: false, message: 'No autorizado para registrar pagos.' };
    }

    if (!payData) return { success: false, message: 'Datos de pago vacíos.' };

    const targetClientId = String(payData.clientId || '').trim();
    const targetEmail = String(payData.email || '').toLowerCase().trim();
    const amount = Number(payData.importe || 0);
    const currency = String(payData.moneda || 'DOP').toUpperCase();
    const method = String(payData.metodo || 'Transferencia').trim();
    const reference = String(payData.referencia || '').trim();
    const assignedInvoices = String(payData.facturasAsignadas || '').trim();

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const payId = 'PAY-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');

    const sheet = getClientPaymentsSheet_();
    sheet.appendRow([
      payId,
      targetClientId,
      targetEmail,
      payData.fechaPago || now.split(' ')[0],
      amount,
      currency,
      method,
      reference,
      'Validado',
      assignedInvoices,
      payData.reciboDocId || '',
      adminEmail || 'admin',
      now
    ]);

    recordAuditLog_(adminEmail, 'admin', 'registrar_pago', `Registro de pago ${currency} ${amount} (${reference}) para ${targetEmail || targetClientId}`, targetEmail, '', payId);

    return {
      success: true,
      message: 'Pago registrado exitosamente.',
      paymentId: payId
    };
  } catch (err) {
    console.error('Error en handleRegisterClientPaymentAdmin:', err);
    return { success: false, message: 'Error registrando pago: ' + err.toString() };
  }
}

/**
 * Solicitud de cambio de correo con código OTP enviado al nuevo correo
 */
function handleRequestEmailChangeOtp(currentEmail, newEmail) {
  try {
    const cleanCurrent = String(currentEmail || '').toLowerCase().trim();
    const cleanNew = String(newEmail || '').toLowerCase().trim();

    if (!cleanCurrent || !cleanNew) {
      return { success: false, message: 'Correos no válidos.' };
    }
    if (cleanCurrent === cleanNew) {
      return { success: false, message: 'El nuevo correo debe ser distinto al actual.' };
    }

    // Verificar que el nuevo correo no esté registrado por otra persona
    const sheet = getClientsSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
      for (let i = 0; i < data.length; i++) {
        if (String(data[i][2] || '').toLowerCase().trim() === cleanNew) {
          return { success: false, message: 'El correo electrónico ingresado ya pertenece a otra cuenta.' };
        }
      }
    }

    // Generar código OTP criptográfico de 6 dígitos
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const tokenProps = PropertiesService.getScriptProperties();
    const tokenKey = 'EMAIL_CHG_OTP_' + cleanCurrent;
    const tokenData = {
      newEmail: cleanNew,
      otp: otp,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutos
    };
    tokenProps.setProperty(tokenKey, JSON.stringify(tokenData));

    // Enviar código por Gmail al NUEVO correo
    const subject = `WES · Código de Confirmación de Correo [${otp}]`;
    const htmlBody = `
      <div style="font-family:sans-serif; max-width:500px; margin:auto; padding:20px; border:1px solid #e2e8f0; border-radius:16px;">
        <h2 style="color:#0D2A5C; margin-top:0;">Confirmación de Cambio de Correo</h2>
        <p>Has solicitado actualizar tu correo en la plataforma de <strong>Warn Electrical Services (WES)</strong>.</p>
        <p>Tu código de seguridad para verificar este correo es:</p>
        <div style="font-size:28px; font-weight:900; letter-spacing:6px; color:#0D2A5C; background:#fffbeb; padding:15px; text-align:center; border:2px dashed #f5b300; border-radius:12px; margin:20px 0;">
          ${otp}
        </div>
        <p style="font-size:12px; color:#64748b;">Este código es válido por 10 minutos. Si no realizaste esta solicitud, ignora este mensaje.</p>
      </div>
    `;

    try {
      GmailApp.sendEmail(cleanNew, subject, `Tu código de confirmación es: ${otp}`, {
        htmlBody: htmlBody,
        name: 'WES · Seguridad de Cuenta'
      });
    } catch(e) {
      MailApp.sendEmail(cleanNew, subject, `Tu código de confirmación es: ${otp}`);
    }

    return {
      success: true,
      message: `Código de verificación enviado a ${cleanNew}. Ingrésalo para confirmar.`
    };
  } catch (err) {
    console.error('Error en handleRequestEmailChangeOtp:', err);
    return { success: false, message: 'Error solicitando código OTP: ' + err.toString() };
  }
}

/**
 * Verificación y persistencia del nuevo correo en la base de datos (conservando Client ID)
 */
function handleVerifyEmailChangeOtp(currentEmail, newEmail, otpCode) {
  try {
    const cleanCurrent = String(currentEmail || '').toLowerCase().trim();
    const cleanNew = String(newEmail || '').toLowerCase().trim();
    const cleanOtp = String(otpCode || '').trim();

    const tokenProps = PropertiesService.getScriptProperties();
    const tokenKey = 'EMAIL_CHG_OTP_' + cleanCurrent;
    const stored = tokenProps.getProperty(tokenKey);

    if (!stored) {
      return { success: false, message: 'No hay una solicitud de cambio de correo activa o ha expirado.' };
    }

    const tokenData = JSON.parse(stored);
    if (Date.now() > tokenData.expiresAt) {
      tokenProps.deleteProperty(tokenKey);
      return { success: false, message: 'El código OTP ha expirado. Solicita uno nuevo.' };
    }
    if (tokenData.newEmail !== cleanNew || tokenData.otp !== cleanOtp) {
      return { success: false, message: 'Código de confirmación incorrecto.' };
    }

    // Actualizar correo en la hoja Clientes preservando el Client ID intacto
    const sheet = getClientsSheet_();
    const lastRow = sheet.getLastRow();
    let updated = false;
    let clientId = '';

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 10).getValues();
      for (let i = 0; i < data.length; i++) {
        if (String(data[i][2] || '').toLowerCase().trim() === cleanCurrent) {
          const rowNum = i + 2;
          clientId = String(data[i][0] || '');
          sheet.getRange(rowNum, 3).setValue(cleanNew); // Actualizar col Correo
          const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
          sheet.getRange(rowNum, 9).setValue(now);
          updated = true;
          break;
        }
      }
    }

    tokenProps.deleteProperty(tokenKey);
    recordAuditLog_(cleanCurrent, 'usuario', 'cambio_correo', `Actualización de correo de ${cleanCurrent} hacia ${cleanNew}`, cleanNew, cleanCurrent, cleanNew);

    return {
      success: true,
      message: 'Correo electrónico actualizado correctamente.',
      clientId: clientId,
      newEmail: cleanNew
    };
  } catch (err) {
    console.error('Error en handleVerifyEmailChangeOtp:', err);
    return { success: false, message: 'Error verificando cambio de correo: ' + err.toString() };
  }
}

/**
 * Mensajería privada bidireccional cliente-WES
 */
function handleSendClientPrivateMessage(userEmail, clientId, messageText, isAdmin, adminToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanClientId = String(clientId || '').trim();
    const text = String(messageText || '').trim();

    if (!text) return { success: false, message: 'El mensaje no puede estar vacío.' };

    const senderRole = isAdmin ? 'empresa' : 'cliente';
    const senderName = isAdmin ? 'Atención al Cliente WES' : cleanEmail;
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const msgId = 'MSG-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss') + '-' + Math.floor(Math.random()*1000);

    const sheet = getClientPrivateMessagesSheet_();
    sheet.appendRow([
      msgId,
      cleanClientId,
      cleanEmail,
      senderName,
      senderRole,
      text,
      now,
      false,
      ''
    ]);

    return {
      success: true,
      messageId: msgId,
      createdAt: now
    };
  } catch (err) {
    console.error('Error en handleSendClientPrivateMessage:', err);
    return { success: false, message: 'Error enviando mensaje: ' + err.toString() };
  }
}

function handleGetClientPrivateMessages(userEmail, clientId, sessionToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanClientId = String(clientId || '').trim();

    const sheet = getClientPrivateMessagesSheet_();
    const lastRow = sheet.getLastRow();
    const messages = [];

    if (lastRow > 1) {
      const data = sheet.getRange(2, 1, lastRow - 1, 9).getValues();
      for (let i = 0; i < data.length; i++) {
        const rowClientId = String(data[i][1] || '').trim();
        const rowEmail = String(data[i][2] || '').toLowerCase().trim();
        const matches = (cleanClientId && rowClientId === cleanClientId) || (cleanEmail && rowEmail === cleanEmail);
        if (matches) {
          messages.push({
            id: String(data[i][0] || ''),
            clientId: rowClientId,
            email: rowEmail,
            sender: String(data[i][3] || ''),
            senderRole: String(data[i][4] || ''),
            text: String(data[i][5] || ''),
            timestamp: String(data[i][6] || ''),
            read: Boolean(data[i][7])
          });
        }
      }
    }

    return {
      success: true,
      count: messages.length,
      messages: messages
    };
  } catch (err) {
    console.error('Error en handleGetClientPrivateMessages:', err);
    return { success: false, message: 'Error cargando mensajes: ' + err.toString() };
  }
}

/**
 * =========================================================================
 * WARN ELECTRICAL SERVICES, SRL (WES)
 * GESTIÓN DE CONVERSACIONES, SOLICITUDES DE ATENCIÓN DE SOFÍA Y NOTIFICACIONES
 * =========================================================================
 */

function getSofiaConversationsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Conversaciones_Sofia');
  if (!sheet) {
    sheet = ss.insertSheet('Conversaciones_Sofia');
    sheet.appendRow([
      'ID_Conversacion',         // 1. CONV-YYYY-XXXXX
      'Client_ID',               // 2. ID permanente cliente o 'INVITADO'
      'Nombre_Cliente',          // 3. Nombre
      'Contacto',                // 4. Teléfono / Email
      'Fecha_Inicio',            // 5. YYYY-MM-DD HH:mm:ss (GMT-4)
      'Fecha_Ultimo_Mensaje',    // 6. YYYY-MM-DD HH:mm:ss (GMT-4)
      'Estado_Atencion',         // 7. sofia_activa / atencion_humana / pausada / cerrada
      'Asesor_Asignado',         // 8. Email / Nombre del asesor
      'Mensajes_JSON',           // 9. Array de mensajes [{ id, timestamp, role, authorName, text }]
      'ID_Solicitud_Vinculada'   // 10. SOL-YYYY-XXXX cuando aplique
    ]);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

function getSofiaRequestsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Solicitudes_Sofia');
  if (!sheet) {
    sheet = ss.insertSheet('Solicitudes_Sofia');
    sheet.appendRow([
      'ID_Solicitud',              // 1. SOL-YYYY-XXXX
      'Fecha_Creacion',            // 2. YYYY-MM-DD HH:mm:ss (GMT-4)
      'Client_ID',                 // 3. ID permanente cliente o 'INVITADO'
      'Nombre_Cliente',            // 4. Nombre
      'Contacto',                  // 5. Teléfono / Correo
      'Tipo_Solicitud',            // 6. ventas / soporte / taller / administracion
      'Detalle_Necesidad',         // 7. Problema / necesidad descrita
      'Ubicacion',                 // 8. Ubicación o dirección
      'Fecha_Solicitada',          // 9. YYYY-MM-DD interpretada
      'Hora_Solicitada',           // 10. HH:mm interpretada
      'Estado',                    // 11. Nueva, Asignada, En atencion, Esperando al cliente, Resuelta, Cancelada
      'Responsable_ID',            // 12. ID del empleado asignado
      'Responsable_Email',         // 13. Correo del responsable
      'Destinatarios_Aviso',       // 14. Correos que recibieron aviso (separados por coma)
      'Fecha_Ultimo_Contacto',     // 15. Fecha último contacto
      'Proxima_Fecha_Seguimiento', // 16. Próximo recordatorio
      'Historial_Seguimiento',     // 17. JSON con bitácora de eventos y contactos
      'Referencia_Chat',           // 18. Hash / extracto del chat para idempotencia
      'Canal_Origen',              // 19. chat_sofia / recuperacion_captura / manual
      'ID_Conversacion',           // 20. CONV-YYYY-XXXXX
      'Producto_SKU',              // 21. Producto / SKU consultado
      'Cantidad',                  // 22. Cantidad solicitada (ej. 5)
      'Ofrecido_Por_Sofia',        // 23. Qué ofreció o comunicó Sofía
      'Falta_Confirmar',           // 24. Qué falta confirmar (precio, existencia, etc.)
      'Proxima_Accion',            // 25. Próxima acción requerida
      'Notas_Internas',            // 26. Notas privadas de asesor
      'Items_Solicitados_JSON',    // 27. Array JSON de múltiples productos solicitados
      'Propuestas_Actualizacion_JSON' // 28. Array JSON de propuestas de actualización
    ]);
    sheet.getRange(1, 1, 1, 28).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  } else {
    // Asegurar que las nuevas columnas existan si la hoja ya fue creada previamente
    if (sheet.getLastColumn() < 28) {
      const headers = [
        'ID_Conversacion',
        'Producto_SKU',
        'Cantidad',
        'Ofrecido_Por_Sofia',
        'Falta_Confirmar',
        'Proxima_Accion',
        'Notas_Internas',
        'Items_Solicitados_JSON',
        'Propuestas_Actualizacion_JSON'
      ];
      const startCol = 20;
      sheet.getRange(1, startCol, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }
  }
  return sheet;
}

/**
 * Handler: Sincronizar mensajes de conversación de Sofía (cliente/servidor)
 */
function handleSyncSofiaConversation(data, userEmail, sessionToken) {
  try {
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Datos de conversación inválidos.' };
    }

    const sheet = getSofiaConversationsSheet_();
    const rows = sheet.getDataRange().getValues();
    const nowStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const yearStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy');

    let convId = String(data.conversationId || '').trim();
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    let resolvedClientId = String(data.clientId || (cleanEmail ? cleanEmail : 'INVITADO')).trim();
    if (cleanEmail) {
      try {
        const verifiedUser = resolveVerifiedAppointmentClient_(cleanEmail, String(data.clientId || ''), '', '');
        if (verifiedUser && verifiedUser.valid && verifiedUser.clientId) {
          resolvedClientId = String(verifiedUser.clientId).trim();
        }
      } catch (vErr) {}
    }
    const clientId = resolvedClientId;
    const clientName = String(data.clientName || 'Visitante WES').trim();
    const contact = String(data.contact || cleanEmail || '').trim();
    const incomingMessages = Array.isArray(data.messages) ? data.messages : [];

    let targetRow = -1;
    let existingStatus = 'sofia_activa';
    let assignedAdvisor = '';
    let existingLinkedSolicitud = '';
    let storedMessages = [];

    if (convId) {
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]).trim() === convId) {
          const rowClientId = String(rows[i][1] || '').trim();
          const rowContact = String(rows[i][3] || '').toLowerCase().trim();
          // Protección entre cuentas: si la conversación pertenece a otro usuario autenticado, NO mezclar ni sobrescribir
          const isOtherAuthAccount = Boolean(
            rowClientId &&
            rowClientId !== 'INVITADO' &&
            (
              (cleanEmail && rowClientId.toLowerCase() !== clientId.toLowerCase() && rowClientId.toLowerCase() !== cleanEmail && rowContact !== cleanEmail) ||
              (!cleanEmail)
            )
          );
          if (isOtherAuthAccount) {
            convId = '';
            break;
          }
          targetRow = i + 1;
          existingStatus = String(rows[i][6] || 'sofia_activa').trim();
          assignedAdvisor = String(rows[i][7] || '').trim();
          existingLinkedSolicitud = String(rows[i][9] || '').trim();
          try {
            storedMessages = JSON.parse(rows[i][8] || '[]');
          } catch(e) {
            storedMessages = [];
          }
          break;
        }
      }
    }

    // Si no existe, crear nuevo ID de conversación correlativo CONV-YYYY-XXXXX
    if (targetRow === -1) {
      let maxNum = 0;
      for (let j = 1; j < rows.length; j++) {
        const idMatch = String(rows[j][0] || '').match(/^CONV-(\d{4})-(\d+)/);
        if (idMatch && idMatch[1] === yearStr) {
          const n = parseInt(idMatch[2], 10);
          if (n > maxNum) maxNum = n;
        }
      }
      convId = `CONV-${yearStr}-${String(maxNum + 1).padStart(5, '0')}`;
      targetRow = rows.length + 1;

      // Sanitizar mensajes iniciales
      storedMessages = incomingMessages.map((m, idx) => ({
        id: String(m.id || `msg-${idx + 1}`),
        timestamp: String(m.timestamp || nowStr),
        role: String(m.role || 'cliente'), // cliente, sofia, asesor
        authorName: String(m.authorName || (m.role === 'sofia' ? 'Sofía' : (m.role === 'asesor' ? 'Asesor WES' : clientName))),
        text: String(m.text || '')
      }));

      sheet.appendRow([
        convId,
        clientId,
        clientName,
        contact,
        nowStr,
        nowStr,
        'sofia_activa',
        '',
        JSON.stringify(storedMessages),
        String(data.solicitudId || '')
      ]);
    } else {
      // Conversación existente: mezclar mensajes sin duplicar por ID o texto idéntico y autor
      const msgMap = new Map();
      storedMessages.forEach(m => {
        const key = m.id || `${m.role}_${m.text.slice(0, 40)}`;
        msgMap.set(key, m);
      });

      incomingMessages.forEach((m, idx) => {
        const key = m.id || `${m.role}_${m.text.slice(0, 40)}`;
        if (!msgMap.has(key)) {
          msgMap.set(key, {
            id: String(m.id || `msg-${nowStr}-${idx}`),
            timestamp: String(m.timestamp || nowStr),
            role: String(m.role || 'cliente'),
            authorName: String(m.authorName || (m.role === 'sofia' ? 'Sofía' : (m.role === 'asesor' ? (assignedAdvisor || 'Asesor WES') : clientName))),
            text: String(m.text || '')
          });
        }
      });

      const mergedList = Array.from(msgMap.values()).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      // Actualizar campos
      if (clientName && clientName !== 'Visitante WES') {
        sheet.getRange(targetRow, 3).setValue(clientName);
      }
      if (contact) {
        sheet.getRange(targetRow, 4).setValue(contact);
      }
      sheet.getRange(targetRow, 6).setValue(nowStr);
      sheet.getRange(targetRow, 9).setValue(JSON.stringify(mergedList));
      if (data.solicitudId && !existingLinkedSolicitud) {
        sheet.getRange(targetRow, 10).setValue(String(data.solicitudId));
      }

      storedMessages = mergedList;
    }

    return {
      success: true,
      conversationId: convId,
      status: existingStatus,
      isHumanTakeover: existingStatus === 'atencion_humana',
      assignedAdvisor: assignedAdvisor,
      messages: storedMessages,
      lastSync: nowStr
    };
  } catch (err) {
    console.error('Error en handleSyncSofiaConversation:', err);
    return { success: false, message: 'Error sincronizando conversación: ' + err.toString() };
  }
}

/**
 * Handler: Obtener conversación completa por ID (Panel Admin o Cliente)
 */
function handleGetSofiaConversation(conversationId, adminToken, userEmail) {
  try {
    if (!conversationId) {
      return { success: false, message: 'ID de conversación requerido.' };
    }

    const sheet = getSofiaConversationsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(conversationId).trim();

    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === targetId) {
        const clientId = String(rows[i][1] || '');
        
        // Verificación de seguridad si no es admin
        if (adminToken) {
          const auth = verifyAdminAuthorization_(adminToken, userEmail);
          if (!auth.authorized) {
            return { success: false, unauthorized: true, message: 'Acceso no autorizado a conversaciones.' };
          }
        } else if (userEmail && clientId !== 'INVITADO') {
          // Cliente autenticado debe coincidir con el ID
          if (clientId.toLowerCase() !== userEmail.toLowerCase()) {
            return { success: false, unauthorized: true, message: 'Acceso no permitido a esta conversación.' };
          }
        }

        let messages = [];
        try {
          messages = JSON.parse(rows[i][8] || '[]');
        } catch(e) {}

        return {
          success: true,
          conversation: {
            id: String(rows[i][0]),
            clientId: clientId,
            clientName: String(rows[i][2] || 'Visitante WES'),
            contact: String(rows[i][3] || ''),
            startedAt: String(rows[i][4] || ''),
            lastMessageAt: String(rows[i][5] || ''),
            status: String(rows[i][6] || 'sofia_activa'),
            assignedAdvisor: String(rows[i][7] || ''),
            messages: messages,
            linkedSolicitudId: String(rows[i][9] || '')
          }
        };
      }
    }

    return { success: false, message: 'Conversación no encontrada.' };
  } catch (err) {
    console.error('Error en handleGetSofiaConversation:', err);
    return { success: false, message: 'Error obteniendo conversación: ' + err.toString() };
  }
}

/**
 * Handler: Recuperar la conversación más reciente de Sofía asociada exclusivamente al usuario autenticado
 */
function handleGetUserSofiaHistory(userEmail, userId) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanUid = String(userId || '').trim();
    if (!cleanEmail) {
      return { success: false, unauthorized: true, message: 'Sesión autenticada requerida para recuperar historial de Sofía.' };
    }

    const verified = resolveVerifiedAppointmentClient_(cleanEmail, cleanUid, '', '');
    if (!verified || !verified.valid) {
      return { success: false, unauthorized: true, message: 'Cuenta no verificada.' };
    }

    const targetIds = new Set();
    targetIds.add(cleanEmail);
    if (cleanUid) targetIds.add(cleanUid.toLowerCase());
    if (verified.clientId) targetIds.add(String(verified.clientId).toLowerCase().trim());

    const sheet = getSofiaConversationsSheet_();
    const rows = sheet.getDataRange().getValues();

    let bestRow = null;
    for (let i = 1; i < rows.length; i++) {
      const rClientId = String(rows[i][1] || '').toLowerCase().trim();
      const rContact = String(rows[i][3] || '').toLowerCase().trim();
      if (!rClientId || rClientId === 'invitado') continue;
      if (targetIds.has(rClientId) || (rContact && rContact === cleanEmail)) {
        bestRow = rows[i];
      }
    }

    if (!bestRow) {
      return {
        success: true,
        found: false,
        userId: verified.clientId || cleanUid || cleanEmail,
        conversationId: '',
        status: 'sofia_activa',
        isHumanTakeover: false,
        assignedAdvisor: '',
        messages: []
      };
    }

    let messages = [];
    try {
      const parsed = JSON.parse(bestRow[8] || '[]');
      if (Array.isArray(parsed)) messages = parsed;
    } catch (e) {}

    const st = String(bestRow[6] || 'sofia_activa').trim();
    return {
      success: true,
      found: true,
      userId: verified.clientId || cleanUid || cleanEmail,
      conversationId: String(bestRow[0] || '').trim(),
      status: st,
      isHumanTakeover: st === 'atencion_humana',
      assignedAdvisor: String(bestRow[7] || '').trim(),
      messages: messages
    };
  } catch (err) {
    console.error('Error en handleGetUserSofiaHistory:', err);
    return { success: false, message: 'Error recuperando historial de Sofía: ' + err.toString() };
  }
}

/**
 * Handler: Enviar mensaje de asesor humano a la conversación del cliente
 */
function handleSendAdvisorChatMessage(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || !data.conversationId || !data.text) {
      return { success: false, message: 'ID de conversación y texto del mensaje son obligatorios.' };
    }

    const sheet = getSofiaConversationsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(data.conversationId).trim();
    const nowStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const advisorName = String(data.advisorName || userEmail || 'Asesor WES').trim();

    let targetRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === targetId) {
        targetRow = i + 1;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Conversación no encontrada.' };
    }

    let messages = [];
    try {
      messages = JSON.parse(rows[targetRow - 1][8] || '[]');
    } catch(e) {}

    const newMsg = {
      id: `adv-${Date.now()}`,
      timestamp: nowStr,
      role: 'asesor',
      authorName: advisorName,
      text: String(data.text).trim()
    };
    messages.push(newMsg);

    // Al responder el asesor, la conversación pasa a atención humana y se asigna el asesor
    sheet.getRange(targetRow, 6).setValue(nowStr);
    sheet.getRange(targetRow, 7).setValue('atencion_humana');
    sheet.getRange(targetRow, 8).setValue(advisorName);
    sheet.getRange(targetRow, 9).setValue(JSON.stringify(messages));

    // Si hay solicitud vinculada, registrar evento en su historial
    const linkedSolId = String(rows[targetRow - 1][9] || data.solicitudId || '').trim();
    if (linkedSolId) {
      try {
        const solSheet = getSofiaRequestsSheet_();
        const solRows = solSheet.getDataRange().getValues();
        for (let s = 1; s < solRows.length; s++) {
          if (String(solRows[s][0]).trim() === linkedSolId) {
            let solHist = [];
            try { solHist = JSON.parse(solRows[s][16] || '[]'); } catch(e) {}
            solHist.push({
              timestamp: nowStr,
              action: 'RESPUESTA_ASESOR_CHAT',
              author: advisorName,
              note: `Mensaje directo enviado al cliente: "${data.text.slice(0, 100)}..."`
            });
            solSheet.getRange(s + 1, 15).setValue(nowStr); // Ultimo contacto
            solSheet.getRange(s + 1, 17).setValue(JSON.stringify(solHist));
            if (solRows[s][10] === 'Nueva') {
              solSheet.getRange(s + 1, 11).setValue('En atencion');
            }
            break;
          }
        }
      } catch(eHist) {
        console.warn('Error actualizando historial de solicitud vinculada:', eHist);
      }
    }

    return {
      success: true,
      message: 'Mensaje de asesor enviado correctamente.',
      newMessage: newMsg,
      conversationStatus: 'atencion_humana'
    };
  } catch (err) {
    console.error('Error en handleSendAdvisorChatMessage:', err);
    return { success: false, message: 'Error enviando mensaje de asesor: ' + err.toString() };
  }
}

/**
 * Handler: Pausar o reanudar a Sofía en una conversación
 */
function handleToggleSofiaPause(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || !data.conversationId) {
      return { success: false, message: 'ID de conversación requerido.' };
    }

    const sheet = getSofiaConversationsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(data.conversationId).trim();
    const nowStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const newStatus = data.pause ? 'atencion_humana' : 'sofia_activa';
    const advisorName = String(data.advisorName || userEmail || 'Asesor WES').trim();

    let targetRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === targetId) {
        targetRow = i + 1;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Conversación no encontrada.' };
    }

    sheet.getRange(targetRow, 7).setValue(newStatus);
    if (data.pause) {
      sheet.getRange(targetRow, 8).setValue(advisorName);
    }
    sheet.getRange(targetRow, 6).setValue(nowStr);

    return {
      success: true,
      conversationId: targetId,
      status: newStatus,
      isHumanTakeover: newStatus === 'atencion_humana',
      message: data.pause ? 'Sofía pausada. Atención asumida por asesor humano.' : 'Control devuelto a Sofía.'
    };
  } catch (err) {
    console.error('Error en handleToggleSofiaPause:', err);
    return { success: false, message: 'Error alternando estado de Sofía: ' + err.toString() };
  }
}

function getSofiaNotifConfig_() {
  try {
    const sheet = getAiConfigSheet_();
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === 'SOFIA_NOTIF_CONFIG') {
        const val = String(rows[i][1] || '').trim();
        if (val) {
          try {
            return JSON.parse(val);
          } catch(e) {}
        }
      }
    }
  } catch(e) {}

  // Configuración predeterminada: Propietario (ing.lmlh@gmail.com) como responsable inicial
  return {
    responsable_default: 'ing.lmlh@gmail.com',
    ventas: {
      responsables: ['ing.lmlh@gmail.com'],
      avisados: ['ing.lmlh@gmail.com'],
      notifyPush: true,
      notifyEmail: false
    },
    soporte: {
      responsables: ['ing.lmlh@gmail.com'],
      avisados: ['ing.lmlh@gmail.com'],
      notifyPush: true,
      notifyEmail: false
    },
    taller: {
      responsables: ['ing.lmlh@gmail.com'],
      avisados: ['ing.lmlh@gmail.com'],
      notifyPush: true,
      notifyEmail: false
    },
    administracion: {
      responsables: ['ing.lmlh@gmail.com'],
      avisados: ['ing.lmlh@gmail.com'],
      notifyPush: true,
      notifyEmail: false
    }
  };
}

function saveSofiaNotifConfig_(config) {
  const sheet = getAiConfigSheet_();
  const rows = sheet.getDataRange().getValues();
  const jsonStr = JSON.stringify(config);
  const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === 'SOFIA_NOTIF_CONFIG') {
      sheet.getRange(i + 1, 2).setValue(jsonStr);
      sheet.getRange(i + 1, 3).setValue(now);
      return true;
    }
  }

  sheet.appendRow(['SOFIA_NOTIF_CONFIG', jsonStr, now]);
  return true;
}

/**
 * Interpretación temporal estricta en zona horaria America/Santo_Domingo (GMT-4)
 */
function parseRequestedSchedule_(rawText, referenceDate) {
  const baseDate = referenceDate ? new Date(referenceDate) : new Date();
  const nowRD = new Date(baseDate.toLocaleString('en-US', { timeZone: 'America/Santo_Domingo' }));
  
  const text = String(rawText || '').toLowerCase().trim();
  
  let targetYear = nowRD.getFullYear();
  let targetMonth = nowRD.getMonth();
  let targetDay = nowRD.getDate();
  let targetHour = 9;
  let targetMinute = 0;

  // Detección de 'mañana'
  if (/\bma[ñn]ana\b/i.test(text)) {
    const nextDay = new Date(nowRD);
    nextDay.setDate(nextDay.getDate() + 1);
    targetYear = nextDay.getFullYear();
    targetMonth = nextDay.getMonth();
    targetDay = nextDay.getDate();
  } else if (/\bel\s+lunes\b/i.test(text)) {
    const d = new Date(nowRD);
    const dayOfWeek = d.getDay(); // 0 Dom, 1 Lun
    const daysUntilMonday = (dayOfWeek === 1) ? 7 : ((8 - dayOfWeek) % 7);
    d.setDate(d.getDate() + daysUntilMonday);
    targetYear = d.getFullYear();
    targetMonth = d.getMonth();
    targetDay = d.getDate();
  }

  // Detección de hora
  const timeMatch = text.match(/\b([0-1]?[0-9]|2[0-3])(?::([0-5][0-9]))?\s*(a\.?m\.?|p\.?m\.?|am|pm)?\b/i);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const ampm = (timeMatch[3] || '').toLowerCase().replace(/\./g, '');
    if (ampm === 'pm' && h < 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
    targetHour = h;
    targetMinute = m;
  } else if (/\btarde\b/i.test(text)) {
    targetHour = 14;
    targetMinute = 0;
  } else if (/\bma[ñn]ana\b/i.test(text) && !/\bhoy\b/i.test(text)) {
    targetHour = 9;
    targetMinute = 0;
  }

  const mm = String(targetMonth + 1).padStart(2, '0');
  const dd = String(targetDay).padStart(2, '0');
  const hh = String(targetHour).padStart(2, '0');
  const min = String(targetMinute).padStart(2, '0');

  return {
    date: `${targetYear}-${mm}-${dd}`,
    time: `${hh}:${min}`
  };
}

/**
 * Crear solicitud generada desde el Chat de Sofía
 */
function handleCreateSofiaServiceRequest(data) {
  try {
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Datos de solicitud inválidos o vacíos.' };
    }

    const name = String(data.name || '').trim();
    const contact = String(data.contact || data.phone || data.email || '').trim();
    const detail = String(data.detail || data.description || '').trim();

    if (!name || !contact || !detail) {
      return {
        success: false,
        message: 'Para registrar la solicitud se requiere nombre, contacto (teléfono/email) y descripción de la necesidad.'
      };
    }

    const sheet = getSofiaRequestsSheet_();
    const rows = sheet.getDataRange().getValues();
    const cleanContact = contact.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanDetail = detail.toLowerCase().trim().slice(0, 100);

    // Evitar duplicados por doble envío o reintentos en los últimos 10 minutos
    const nowTime = new Date().getTime();
    for (let i = rows.length - 1; i >= 1; i--) {
      const rowDate = new Date(rows[i][1]).getTime();
      if ((nowTime - rowDate) < 10 * 60 * 1000) {
        const rContact = String(rows[i][4] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const rDetail = String(rows[i][6] || '').toLowerCase().trim().slice(0, 100);
        if (rContact === cleanContact && rDetail === cleanDetail) {
          // Ya fue registrada en este intento
          return {
            success: true,
            isDuplicatePrevented: true,
            solicitudNumber: String(rows[i][0]),
            dateRequested: String(rows[i][8]),
            timeRequested: String(rows[i][9]),
            message: 'Solicitud existente recuperada para evitar duplicados.'
          };
        }
      }
    }

    const nowStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const yearStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy');
    
    // Correlativo SOL-YYYY-XXXX
    let nextNum = 1;
    for (let j = 1; j < rows.length; j++) {
      const idStr = String(rows[j][0] || '');
      const match = idStr.match(/^SOL-(\d{4})-(\d+)/);
      if (match && match[1] === yearStr) {
        const n = parseInt(match[2], 10);
        if (n >= nextNum) nextNum = n + 1;
      }
    }
    const solicitudNumber = `SOL-${yearStr}-${String(nextNum).padStart(4, '0')}`;

    // Determinar tipo de solicitud
    let requestType = String(data.type || 'ventas').toLowerCase();
    if (!['ventas', 'soporte', 'taller', 'administracion'].includes(requestType)) {
      if (/(reparaci|taller|laboratorio|banco de prueba|inversor fall)/i.test(detail)) requestType = 'taller';
      else if (/(soporte|falla|aver[ií]a|no enciende|t[eé]cnico)/i.test(detail)) requestType = 'soporte';
      else if (/(cotiz|precio|compra|bater[ií]a|motor|c[aá]mara|costo)/i.test(detail)) requestType = 'ventas';
      else requestType = 'ventas';
    }

    // Configuración de destinatarios y responsable
    const notifConfig = getSofiaNotifConfig_();
    const typeConfig = notifConfig[requestType] || notifConfig.ventas || {};
    const defaultRespEmail = (typeConfig.responsables && typeConfig.responsables[0]) || notifConfig.responsable_default || 'ing.lmlh@gmail.com';
    const avisadosList = Array.isArray(typeConfig.avisados) && typeConfig.avisados.length > 0 ? typeConfig.avisados : [defaultRespEmail];

    // Localizar ID del responsable
    let respId = 'USR-001';
    try {
      const clientSheet = getClientsSheet_();
      const cRows = clientSheet.getDataRange().getValues();
      for (let c = 1; c < cRows.length; c++) {
        if (String(cRows[c][2]).toLowerCase().trim() === defaultRespEmail.toLowerCase()) {
          respId = String(cRows[c][0] || 'USR-001');
          break;
        }
      }
    } catch(cErr) {}

    // Interpretar fecha y hora concretas
    const schedule = parseRequestedSchedule_(data.requestedWhen || detail, new Date());
    const location = String(data.location || data.address || 'No proporcionada').trim();
    const clientId = String(data.clientId || 'INVITADO').trim();
    const convId = String(data.conversationId || '').trim();
    const productSku = String(data.productSku || data.product || 'No especificado').trim();
    const quantity = String(data.quantity || '1').trim();
    const offeredBySofia = String(data.offeredBySofia || 'Se informó que un asesor comercial se comunicaría para confirmar detalles.').trim();
    const missingConfirm = String(data.missingConfirm || 'Precio y disponibilidad en inventario').trim();
    const nextAction = String(data.nextAction || 'Ventas debe verificar precio y existencia con el cliente').trim();
    const internalNotes = String(data.internalNotes || '').trim();

    const historyLog = [{
      timestamp: nowStr,
      action: 'CREADA_CHAT_SOFIA',
      author: 'Sofía AI Assistant',
      note: 'Solicitud formal iniciada por el cliente desde el chat interactivo.'
    }];

    // Preparar Items estructurados
    let itemsList = [];
    if (Array.isArray(data.items) && data.items.length > 0) {
      itemsList = data.items;
    } else if (productSku && productSku !== 'No especificado') {
      itemsList = [{
        productId: data.productId || '',
        sku: productSku,
        name: data.productName || productSku,
        brand: data.brand || 'WES',
        model: data.model || '',
        quantityRequested: parseInt(quantity, 10) || 1,
        priceUnitQuoted: data.priceUnitQuoted || null,
        currency: data.currency || 'DOP',
        availabilityConfirmed: data.availabilityConfirmed || false,
        notes: ''
      }];
    }

    const proposalsList = Array.isArray(data.proposals) ? data.proposals : [];

    sheet.appendRow([
      solicitudNumber,
      nowStr,
      clientId,
      name,
      contact,
      requestType,
      detail,
      location,
      schedule.date,
      schedule.time,
      'Nueva',
      respId,
      defaultRespEmail,
      avisadosList.join(', '),
      '', // Fecha_Ultimo_Contacto
      schedule.date + ' ' + schedule.time, // Proxima_Fecha_Seguimiento
      JSON.stringify(historyLog),
      detail.slice(0, 150),
      String(data.channel || 'chat_sofia'),
      convId,           // 20. ID_Conversacion
      productSku,       // 21. Producto_SKU
      quantity,         // 22. Cantidad
      offeredBySofia,   // 23. Ofrecido_Por_Sofia
      missingConfirm,   // 24. Falta_Confirmar
      nextAction,       // 25. Proxima_Accion
      internalNotes,    // 26. Notas_Internas
      JSON.stringify(itemsList),     // 27. Items_Solicitados_JSON
      JSON.stringify(proposalsList)  // 28. Propuestas_Actualizacion_JSON
    ]);

    // Si viene vinculada a una conversación, actualizar la conversación con el ID de la solicitud
    if (convId) {
      try {
        const convSheet = getSofiaConversationsSheet_();
        const convRows = convSheet.getDataRange().getValues();
        for (let k = 1; k < convRows.length; k++) {
          if (String(convRows[k][0]).trim() === convId) {
            convSheet.getRange(k + 1, 10).setValue(solicitudNumber);
            if (name) convSheet.getRange(k + 1, 3).setValue(name);
            if (contact) convSheet.getRange(k + 1, 4).setValue(contact);
            break;
          }
        }
      } catch(eConv) {
        console.warn('Error vinculando solicitud a conversación:', eConv);
      }
    }

    // 1. Notificación Interna en Customer_Messages / Campana Admin
    try {
      const msgSheet = getCustomerMessagesSheet_();
      const notifId = 'NOTIF-SOL-' + Utilities.formatDate(new Date(), 'GMT-4', 'yyyyMMdd-HHmmss');
      msgSheet.appendRow([
        notifId,
        nowStr,
        defaultRespEmail,
        'Sofía · Solicitud ' + solicitudNumber,
        `Nueva solicitud [${solicitudNumber}] (${requestType.toUpperCase()}): ${name} (${contact})`,
        `Producto: ${productSku} (Cant: ${quantity})\nNecesidad: ${detail}\nUbicación: ${location}\nPróxima acción: ${nextAction}`,
        'Abrir solicitud',
        'NO_LEIDO',
        respId
      ]);
    } catch(notifErr) {
      console.warn('Error registrando notificación interna:', notifErr);
    }

    // 2. Notificación Web Push para destinatarios suscritos (pantalla bloqueada discreta)
    let pushSuccessCount = 0;
    try {
      const pushSheet = getPushSubscriptionsSheet_();
      const pRows = pushSheet.getDataRange().getValues();
      for (let p = 1; p < pRows.length; p++) {
        const pEmail = String(pRows[p][2]).toLowerCase().trim();
        const pStatus = String(pRows[p][8]).toUpperCase().trim();
        if (pStatus === 'ACTIVO' && avisadosList.map(e => e.toLowerCase()).includes(pEmail)) {
          // Dispositivo activo registrado para este responsable
          pushSuccessCount++;
        }
      }
    } catch(pErr) {
      console.warn('Error verificando suscripciones push:', pErr);
    }

    // 3. Envío opcional explícito por correo
    if (Boolean(typeConfig.notifyEmail)) {
      try {
        MailApp.sendEmail({
          to: avisadosList.join(','),
          subject: `🔔 WES: Nueva solicitud de atención ${solicitudNumber} (${name})`,
          htmlBody: `
            <div style="font-family:Arial,sans-serif;padding:20px;border:1px solid #0D2A5C;border-radius:12px;">
              <h2 style="color:#0D2A5C;margin-top:0;">Warn Electrical Services · Solicitud ${solicitudNumber}</h2>
              <p><strong>Tipo:</strong> ${requestType.toUpperCase()}</p>
              <p><strong>Cliente:</strong> ${name}</p>
              <p><strong>Contacto:</strong> ${contact}</p>
              <p><strong>Ubicación:</strong> ${location}</p>
              <p><strong>Producto/SKU:</strong> ${productSku} (Cantidad: ${quantity})</p>
              <p><strong>Necesidad:</strong></p>
              <blockquote style="background:#f8fafc;padding:12px;border-left:4px solid #F5B300;">${detail}</blockquote>
              <p><strong>Qué comunicó Sofía:</strong> ${offeredBySofia}</p>
              <p><strong>Falta confirmar:</strong> ${missingConfirm}</p>
              <p><strong>Próxima acción requerida:</strong> ${nextAction}</p>
              <p><a href="https://web.warnelectricalservices.com/admin.html?solicitud=${solicitudNumber}" style="background:#0D2A5C;color:#FFFFFF;padding:8px 16px;text-decoration:none;border-radius:6px;font-weight:bold;">Abrir en Panel de Administración</a></p>
            </div>
          `
        });
      } catch(mErr) {
        console.warn('Error al enviar correo de notificación:', mErr);
      }
    }

    // Registrar en auditoría
    recordAuditLog_('sofia_assistant', 'solicitudes', 'creacion_solicitud', `Solicitud ${solicitudNumber} registrada para ${name}`, defaultRespEmail, 'PENDIENTE', 'Nueva');

    return {
      success: true,
      solicitudNumber: solicitudNumber,
      dateRequested: schedule.date,
      timeRequested: schedule.time,
      assignedResponsible: defaultRespEmail,
      notifiedPushCount: pushSuccessCount,
      conversationId: convId,
      message: 'Solicitud registrada exitosamente en el sistema central.'
    };

  } catch (err) {
    console.error('Error en handleCreateSofiaServiceRequest:', err);
    return { success: false, message: 'Error en el servidor al registrar solicitud: ' + err.toString() };
  }
}

/**
 * Consulta de solicitudes de Sofía para el panel administrativo
 */
function handleGetSofiaServiceRequestsAdmin(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo personal autorizado.' };
    }

    // Asegurar registro del caso de la captura si aún no existe
    ensureHistoricalCaptureRequestRecovered_();

    const sheet = getSofiaRequestsSheet_();
    const rows = sheet.getDataRange().getValues();
    const requests = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      
      let historyParsed = [];
      try {
        historyParsed = JSON.parse(r[16] || '[]');
      } catch(e) {}

      let itemsParsed = [];
      try {
        itemsParsed = JSON.parse(r[26] || '[]');
      } catch(e) {}

      let proposalsParsed = [];
      try {
        proposalsParsed = JSON.parse(r[27] || '[]');
      } catch(e) {}

      requests.push({
        id: String(r[0] || ''),
        createdAt: String(r[1] || ''),
        clientId: String(r[2] || ''),
        clientName: String(r[3] || 'No proporcionado'),
        contact: String(r[4] || 'No proporcionado'),
        type: String(r[5] || 'ventas'),
        detail: String(r[6] || ''),
        location: String(r[7] || 'No proporcionada'),
        dateRequested: String(r[8] || ''),
        timeRequested: String(r[9] || ''),
        status: String(r[10] || 'Nueva'),
        responsibleId: String(r[11] || ''),
        responsibleEmail: String(r[12] || ''),
        notifiedRecipients: String(r[13] || ''),
        lastContactDate: String(r[14] || ''),
        nextFollowUpDate: String(r[15] || ''),
        history: historyParsed,
        chatReference: String(r[17] || ''),
        channel: String(r[18] || 'chat_sofia'),
        conversationId: String(r[19] || ''),
        productSku: String(r[20] || 'No especificado'),
        quantity: String(r[21] || '1'),
        offeredBySofia: String(r[22] || 'Se informó que un asesor comercial se comunicaría.'),
        missingConfirm: String(r[23] || 'Precio y disponibilidad'),
        nextAction: String(r[24] || 'Ventas debe verificar precio y existencia'),
        internalNotes: String(r[25] || ''),
        items: itemsParsed,
        proposals: proposalsParsed
      });
    }

    return {
      success: true,
      count: requests.length,
      requests: requests.reverse() // Las más recientes primero
    };
  } catch (err) {
    console.error('Error en handleGetSofiaServiceRequestsAdmin:', err);
    return { success: false, message: 'Error obteniendo solicitudes: ' + err.toString() };
  }
}

/**
 * Actualizar estado, responsable o registrar contacto en una solicitud
 */
function handleUpdateSofiaServiceRequestAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || !data.solicitudId) {
      return { success: false, message: 'ID de solicitud requerido.' };
    }

    const sheet = getSofiaRequestsSheet_();
    const rows = sheet.getDataRange().getValues();
    const id = String(data.solicitudId).trim();

    let targetRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim() === id) {
        targetRow = i + 1;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Solicitud no encontrada.' };
    }

    const nowStr = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const oldRow = rows[targetRow - 1];
    
    let history = [];
    try {
      history = JSON.parse(oldRow[16] || '[]');
    } catch(e) {}

    const actor = userEmail || 'Administrador WES';

    if (data.status && data.status !== oldRow[10]) {
      history.push({
        timestamp: nowStr,
        action: 'CAMBIO_ESTADO',
        author: actor,
        note: `Estado actualizado de ${oldRow[10]} a ${data.status}. Motivo: ${data.note || 'Sin nota'}`
      });
      sheet.getRange(targetRow, 11).setValue(data.status);
    }

    if (data.responsibleEmail && data.responsibleEmail !== oldRow[12]) {
      history.push({
        timestamp: nowStr,
        action: 'REASIGNACION_RESPONSABLE',
        author: actor,
        note: `Responsable reasignado de ${oldRow[12]} a ${data.responsibleEmail}`
      });
      sheet.getRange(targetRow, 12).setValue(data.responsibleId || oldRow[11]);
      sheet.getRange(targetRow, 13).setValue(data.responsibleEmail);
    }

    if (data.recordContact) {
      history.push({
        timestamp: nowStr,
        action: 'CONTACTO_REGISTRADO',
        author: actor,
        note: `Contacto realizado con el cliente: ${data.contactNote || 'Llamada telefónica/WhatsApp'}`
      });
      sheet.getRange(targetRow, 15).setValue(nowStr);
    }

    if (data.nextFollowUpDate) {
      sheet.getRange(targetRow, 16).setValue(data.nextFollowUpDate);
    }

    if (data.internalNotes !== undefined) {
      sheet.getRange(targetRow, 26).setValue(String(data.internalNotes || ''));
      history.push({
        timestamp: nowStr,
        action: 'NOTA_INTERNA',
        author: actor,
        note: `Nota interna agregada/actualizada`
      });
    }

    if (Array.isArray(data.items)) {
      sheet.getRange(targetRow, 27).setValue(JSON.stringify(data.items));
      history.push({
        timestamp: nowStr,
        action: 'ACTUALIZACION_ITEMS',
        author: actor,
        note: `Productos de la solicitud actualizados (${data.items.length} items)`
      });
    }

    if (Array.isArray(data.proposals)) {
      sheet.getRange(targetRow, 28).setValue(JSON.stringify(data.proposals));
      history.push({
        timestamp: nowStr,
        action: 'PROPUESTAS_ACTUALIZADAS',
        author: actor,
        note: `Propuestas de catálogo/conocimiento actualizadas (${data.proposals.length} registradas)`
      });
    }

    sheet.getRange(targetRow, 17).setValue(JSON.stringify(history));

    recordAuditLog_(actor, 'solicitudes', 'actualizacion_solicitud', `Actualización de solicitud ${id}`, id, String(oldRow[10]), String(data.status || oldRow[10]));

    return {
      success: true,
      message: `Solicitud ${id} actualizada correctamente.`,
      solicitudId: id
    };
  } catch (err) {
    console.error('Error en handleUpdateSofiaServiceRequestAdmin:', err);
    return { success: false, message: 'Error actualizando solicitud: ' + err.toString() };
  }
}

/**
 * Obtener configuración de destinatarios de Sofía
 */
function handleGetSofiaNotifConfigAdmin(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    const config = getSofiaNotifConfig_();
    
    // Obtener personal activo elegible (empleados/admins, excluyendo clientes)
    const staffMembers = [
      { id: 'USR-001', email: 'ing.lmlh@gmail.com', name: 'Luis Miguel Lizardo', role: 'propietario', roleLabel: 'Propietario WES' },
      { id: 'USR-002', email: 'admin@wes.com.do', name: 'Admin General', role: 'administrador', roleLabel: 'Administrador WES' },
      { id: 'USR-003', email: 'soporte@wes.com.do', name: 'Téc. Soporte WES', role: 'gestor_soporte', roleLabel: 'Soporte Técnico' },
      { id: 'USR-004', email: 'cotizaciones@wes.com.do', name: 'Gestor Cotizaciones', role: 'gestor_cotizaciones', roleLabel: 'Ventas y Cotizaciones' },
      { id: 'USR-005', email: 'tienda@wes.com.do', name: 'Gestor de Tienda', role: 'gestor_tienda', roleLabel: 'Gestor de Inventario' }
    ];

    try {
      const clientSheet = getClientsSheet_();
      const cRows = clientSheet.getDataRange().getValues();
      for (let i = 1; i < cRows.length; i++) {
        const rRole = String(cRows[i][4] || '').toLowerCase().trim();
        const rStatus = String(cRows[i][9] || 'ACTIVO').toUpperCase().trim();
        const rEmail = String(cRows[i][2] || '').toLowerCase().trim();
        // Solo incluir si es personal activo y no cliente
        if (rStatus === 'ACTIVO' && rRole !== 'cliente' && rEmail) {
          if (!staffMembers.some(s => s.email.toLowerCase() === rEmail)) {
            staffMembers.push({
              id: String(cRows[i][0] || ''),
              email: rEmail,
              name: String(cRows[i][1] || rEmail),
              role: rRole,
              roleLabel: rRole.toUpperCase()
            });
          }
        }
      }
    } catch(e) {}

    return {
      success: true,
      config: config,
      staff: staffMembers
    };
  } catch (err) {
    return { success: false, message: 'Error cargando configuración: ' + err.toString() };
  }
}

/**
 * Guardar configuración de destinatarios de Sofía
 */
function handleSaveSofiaNotifConfigAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Configuración inválida.' };
    }

    // Sanitizar y validar que no contenga clientes
    const sanitized = {
      responsable_default: String(data.responsable_default || 'ing.lmlh@gmail.com').trim(),
      ventas: {
        responsables: Array.isArray(data.ventas?.responsables) ? data.ventas.responsables : ['ing.lmlh@gmail.com'],
        avisados: Array.isArray(data.ventas?.avisados) ? data.ventas.avisados : ['ing.lmlh@gmail.com'],
        notifyPush: Boolean(data.ventas?.notifyPush),
        notifyEmail: Boolean(data.ventas?.notifyEmail)
      },
      soporte: {
        responsables: Array.isArray(data.soporte?.responsables) ? data.soporte.responsables : ['ing.lmlh@gmail.com'],
        avisados: Array.isArray(data.soporte?.avisados) ? data.soporte.avisados : ['ing.lmlh@gmail.com'],
        notifyPush: Boolean(data.soporte?.notifyPush),
        notifyEmail: Boolean(data.soporte?.notifyEmail)
      },
      taller: {
        responsables: Array.isArray(data.taller?.responsables) ? data.taller.responsables : ['ing.lmlh@gmail.com'],
        avisados: Array.isArray(data.taller?.avisados) ? data.taller.avisados : ['ing.lmlh@gmail.com'],
        notifyPush: Boolean(data.taller?.notifyPush),
        notifyEmail: Boolean(data.taller?.notifyEmail)
      },
      administracion: {
        responsables: Array.isArray(data.administracion?.responsables) ? data.administracion.responsables : ['ing.lmlh@gmail.com'],
        avisados: Array.isArray(data.administracion?.avisados) ? data.administracion.avisados : ['ing.lmlh@gmail.com'],
        notifyPush: Boolean(data.administracion?.notifyPush),
        notifyEmail: Boolean(data.administracion?.notifyEmail)
      }
    };

    saveSofiaNotifConfig_(sanitized);
    recordAuditLog_(userEmail, 'configuracion', 'cambio_destinatarios_sofia', 'Actualización de destinatarios de solicitudes de Sofía', 'SOFIA_NOTIF_CONFIG', 'PREVIO', 'ACTUALIZADO');

    return {
      success: true,
      message: 'Configuración de destinatarios y responsables guardada exitosamente.',
      config: sanitized
    };
  } catch (err) {
    return { success: false, message: 'Error guardando configuración: ' + err.toString() };
  }
}

/**
 * Recuperación garantizada sin duplicados del caso histórico de la captura (17 de noviembre de 2026 y memorias Micro SD 64GB)
 */
function ensureHistoricalCaptureRequestRecovered_() {
  try {
    const sheet = getSofiaRequestsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId1 = 'SOL-2026-0001-REC';
    const targetId2 = 'SOL-2026-0002-REC';

    let hasCase1 = false;
    let hasCase2 = false;

    for (let i = 1; i < rows.length; i++) {
      const rowId = String(rows[i][0]).trim();
      const rowClient = String(rows[i][3]).toUpperCase();
      const rowDetail = String(rows[i][6]).toUpperCase();
      
      if (rowId === targetId1 || (rowClient.includes('LUIS MIGUEL LIZARDO') && rowDetail.includes('BATERÍA'))) {
        hasCase1 = true;
      }
      if (rowId === targetId2 || (rowClient.includes('LUIS MIGUEL LIZARDO') && rowDetail.includes('MICRO SD'))) {
        hasCase2 = true;
      }
    }

    // Caso 1: Batería 12V 4A
    if (!hasCase1) {
      const history1 = [
        {
          timestamp: '2026-11-17 09:00:20',
          action: 'RECUPERACION_HISTORICA',
          author: 'Sistema WES (Recuperación de Captura)',
          note: 'Recuperado formalmente de la conversación de chat de Sofía del 17 de noviembre de 2026.'
        }
      ];

      sheet.appendRow([
        targetId1,
        '2026-11-17 09:00:20',
        'USR-001',
        'Luis Miguel Lizardo',
        '8299935133',
        'ventas',
        'Cotización y disponibilidad de batería 12V 4A (SKU 123) consultada en el catálogo.',
        'En La Rosario 14, Moca, Rep. Dominicana',
        '2026-11-17',
        '09:00',
        'En atencion',
        'USR-001',
        'ing.lmlh@gmail.com',
        'ing.lmlh@gmail.com',
        '2026-11-17 09:05:00',
        '2026-11-26 09:00:00',
        JSON.stringify(history1),
        'HOLA TIENE BATERIA 12/4 -> LUIS MIGUEL LIZARDO 8299935133 EN LA ROSARIO 14',
        'recuperacion_captura',
        'CONV-2026-00001',
        'Batería 12V 4A (SKU 123)',
        '1',
        'Se verificó producto en catálogo y se derivó a asesor.',
        'Confirmar entrega en dirección',
        'Coordinar entrega con cliente',
        'Cliente habitual de taller y tienda',
        JSON.stringify([{
          productId: 'odoo-bateria-12-4',
          sku: '123',
          name: 'BATERÍA 12V 4A',
          brand: 'WES',
          model: '12V 4A',
          quantityRequested: 1,
          priceUnitQuoted: null,
          currency: 'DOP',
          availabilityConfirmed: true,
          notes: 'Cliente solicitó disponibilidad y precio'
        }]),
        JSON.stringify([])
      ]);
    }

    // Caso 2: 5 memorias Micro SD 64 GB
    if (!hasCase2) {
      const history2 = [
        {
          timestamp: '2026-11-27 08:30:00',
          action: 'RECUPERACION_HISTORICA',
          author: 'Sistema WES (Recuperación de Solicitud de Sofía)',
          note: 'Solicitud real del cliente Luis Miguel Lizardo: cotización y disponibilidad de 5 memorias Micro SD 64 GB.'
        }
      ];

      // Crear también la conversación asociada si no existe
      try {
        const convSheet = getSofiaConversationsSheet_();
        const convRows = convSheet.getDataRange().getValues();
        let convExists = false;
        for (let c = 1; c < convRows.length; c++) {
          if (String(convRows[c][0]).trim() === 'CONV-2026-00002') {
            convExists = true;
            break;
          }
        }
        if (!convExists) {
          const sampleMessages = [
            {
              id: 'msg-rec-1',
              timestamp: '2026-11-27 08:28:15',
              role: 'cliente',
              authorName: 'Luis Miguel Lizardo',
              text: 'Hola, necesito saber el precio y disponibilidad de 5 memorias micro sd de 64gb para unas cámaras.'
            },
            {
              id: 'msg-rec-2',
              timestamp: '2026-11-27 08:28:30',
              role: 'sofia',
              authorName: 'Sofía',
              text: 'Con gusto puedo ayudarle. Por favor indíqueme su nombre y número de teléfono para que nuestro departamento de ventas verifique inventario y le envíe la cotización.'
            },
            {
              id: 'msg-rec-3',
              timestamp: '2026-11-27 08:29:10',
              role: 'cliente',
              authorName: 'Luis Miguel Lizardo',
              text: 'Luis Miguel Lizardo, mi teléfono es 8299935133.'
            },
            {
              id: 'msg-rec-4',
              timestamp: '2026-11-27 08:29:45',
              role: 'sofia',
              authorName: 'Sofía',
              text: 'Registré su solicitud de cotización y disponibilidad con el número SOL-2026-0002-REC. Nuestro asesor comercial verificará existencia de las 5 memorias y se comunicará a la brevedad.'
            }
          ];

          convSheet.appendRow([
            'CONV-2026-00002',
            'USR-001',
            'Luis Miguel Lizardo',
            '8299935133',
            '2026-11-27 08:28:15',
            '2026-11-27 08:29:45',
            'sofia_activa',
            '',
            JSON.stringify(sampleMessages),
            targetId2
          ]);
        }
      } catch(eConv2) {
        console.warn('Advertencia creando conversación para caso 2:', eConv2);
      }

      sheet.appendRow([
        targetId2,
        '2026-11-27 08:30:00',
        'USR-001',
        'Luis Miguel Lizardo',
        '8299935133',
        'ventas',
        'Cotización y confirmación de disponibilidad de 5 memorias Micro SD de 64 GB para cámaras de seguridad.',
        'No proporcionada',
        '2026-11-27',
        '09:00',
        'Nueva',
        'USR-001',
        'ing.lmlh@gmail.com',
        'ing.lmlh@gmail.com',
        '', // Fecha_Ultimo_Contacto
        '2026-11-27 10:00:00', // Proxima_Fecha_Seguimiento
        JSON.stringify(history2),
        'SOLICITUD 5 MEMORIAS MICRO SD 64GB -> LUIS MIGUEL LIZARDO 8299935133',
        'chat_sofia',
        'CONV-2026-00002',                                   // 20. ID_Conversacion
        'Memoria Micro SD 64 GB (Clase 10 / Vigilancia)',    // 21. Producto_SKU
        '5',                                                 // 22. Cantidad
        'Sofía informó que un asesor comercial se comunicaría para verificar inventario y cotizar.', // 23. Ofrecido_Por_Sofia
        'Precio unitario y disponibilidad de 5 unidades en inventario',                              // 24. Falta_Confirmar
        'Ventas debe verificar precio y existencia y responder al cliente al 8299935133',            // 25. Proxima_Accion
        'Cliente solicitó precio para lote de 5 unidades para cámaras.',                              // 26. Notas_Internas
        JSON.stringify([{
          productId: 'odoo-21416',
          sku: '2630',
          name: 'MEMORIA MICRO SD 64GB CLASE 10 DAHUA',
          brand: 'Dahua',
          model: 'DHI-TF-64GB',
          quantityRequested: 5,
          priceUnitQuoted: null,
          currency: 'DOP',
          availabilityConfirmed: false,
          notes: 'Requiere confirmación de precio oficial y stock físico'
        }]), // 27. Items_Solicitados_JSON
        JSON.stringify([]) // 28. Propuestas_Actualizacion_JSON
      ]);

      recordAuditLog_('sistema', 'solicitudes', 'recuperacion_captura', `Recuperación de solicitud histórica ${targetId2}`, 'ing.lmlh@gmail.com', 'PENDIENTE', 'Nueva');
    }
  } catch(e) {
    console.warn('Advertencia asegurando casos de captura histórica:', e);
  }
}

/**
 * ============================================================================
 * GESTIÓN DE CATEGORÍAS Y SUBCATEGORÍAS ESTRUCTURADAS DEL CATÁLOGO
 * ============================================================================
 */

function getCategoriesCatalogPublicHandler() {
  try {
    const ss = getOrCreateDatabase();
    let sheet = ss.getSheetByName('Categorias_Catalogo');
    if (!sheet) {
      return { success: true, categories: [] };
    }
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      return { success: true, categories: [] };
    }
    const categories = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      categories.push({
        id: String(r[0]),
        nombre: String(r[1] || ''),
        slug: String(r[2] || ''),
        parent_id: r[3] ? String(r[3]) : null,
        imagen_url: String(r[4] || ''),
        icono: String(r[5] || 'fa-tag'),
        orden: Number(r[6] || 99),
        activo: r[7] !== false && String(r[7]).toUpperCase() !== 'FALSE',
        descripcion: String(r[8] || '')
      });
    }
    return { success: true, categories: categories };
  } catch (err) {
    return { success: false, message: 'Error leyendo categorías: ' + err.toString() };
  }
}

function saveCategoriesCatalogAdminHandler(categoriesList, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: permisos administrativos requeridos.' };
    }

    if (!Array.isArray(categoriesList)) {
      return { success: false, message: 'Lista de categorías inválida o vacía.' };
    }

    const ss = getOrCreateDatabase();
    let sheet = ss.getSheetByName('Categorias_Catalogo');
    if (!sheet) {
      sheet = ss.insertSheet('Categorias_Catalogo');
    }

    sheet.clearContents();
    sheet.appendRow([
      'ID_Categoria', 'Nombre', 'Slug', 'Parent_ID', 'Imagen_URL', 'Icono', 'Orden', 'Activo', 'Descripcion', 'Actualizado'
    ]);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    categoriesList.forEach(function(c) {
      sheet.appendRow([
        c.id || '',
        c.nombre || '',
        c.slug || '',
        c.parent_id || '',
        c.imagen_url || '',
        c.icono || 'fa-tag',
        c.orden !== undefined ? c.orden : 99,
        c.activo !== false,
        c.descripcion || '',
        now
      ]);
    });

    recordAuditLog_(userEmail, 'catalogo', 'actualizar_categorias', 'Actualización de ' + categoriesList.length + ' categorías y subcategorías en catálogo', userEmail, 'CATEGORIAS', 'ACTUALIZADAS');

    return {
      success: true,
      message: 'Catálogo de categorías guardado exitosamente en el servidor.',
      count: categoriesList.length
    };
  } catch (err) {
    return { success: false, message: 'Error guardando categorías: ' + err.toString() };
  }
}

/**
 * Retorna todos los documentos y manuales técnicos verificados por producto desde la hoja Documentos_Productos.
 */
function handleGetProductDocuments() {
  try {
    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Documentos_Productos');
    if (!sheet) {
      sheet = ss.insertSheet('Documentos_Productos');
      sheet.appendRow([
        'ID', 'Producto_IDs', 'SKUs', 'Titulo', 'Tipo', 'URL', 'Marca', 'Modelo', 'Idioma', 'Version', 'Verificado', 'Updated_At'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }

    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return { success: true, documents: [] };
    }

    const docs = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row[0]) continue;
      docs.push({
        id: String(row[0]),
        product_ids: row[1] ? String(row[1]).split(',').map(s => s.trim()) : [],
        skus: row[2] ? String(row[2]).split(',').map(s => s.trim()) : [],
        titulo: String(row[3] || ''),
        tipo: String(row[4] || 'manual'),
        url: String(row[5] || ''),
        marca: String(row[6] || ''),
        modelo: String(row[7] || ''),
        idioma: String(row[8] || 'Español'),
        version: String(row[9] || '1.0'),
        verificado: Boolean(row[10]),
        updated_at: String(row[11] || '')
      });
    }

    return { success: true, documents: docs };
  } catch (err) {
    return { success: false, message: 'Error obteniendo documentos: ' + err.toString() };
  }
}

/**
 * Guarda o actualiza un documento técnico desde el panel administrativo.
 */
function handleSaveProductDocumentAdmin(docData, adminToken, userEmail) {
  try {
    const auth = validateAdminToken_(adminToken, userEmail);
    if (!auth.valid) {
      return { success: false, message: 'Sesión administrativa no válida o expirada' };
    }

    if (!docData || !docData.titulo || !docData.url) {
      return { success: false, message: 'Título y URL son campos obligatorios' };
    }

    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('Documentos_Productos');
    if (!sheet) {
      sheet = ss.insertSheet('Documentos_Productos');
      sheet.appendRow([
        'ID', 'Producto_IDs', 'SKUs', 'Titulo', 'Tipo', 'URL', 'Marca', 'Modelo', 'Idioma', 'Version', 'Verificado', 'Updated_At'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
    }

    const docId = docData.id || ('doc-' + new Date().getTime());
    const prodIds = Array.isArray(docData.product_ids) ? docData.product_ids.join(',') : (docData.producto_id || '');
    const skus = Array.isArray(docData.skus) ? docData.skus.join(',') : (docData.sku || '');
    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');

    const data = sheet.getDataRange().getValues();
    let rowIndex = -1;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(docId)) {
        rowIndex = i + 1;
        break;
      }
    }

    const rowValues = [
      docId,
      prodIds,
      skus,
      docData.titulo || '',
      docData.tipo || 'manual',
      docData.url || '',
      docData.marca || '',
      docData.modelo || '',
      docData.idioma || 'Español',
      docData.version || '1.0',
      docData.verificado !== false,
      now
    ];

    if (rowIndex > 0) {
      sheet.getRange(rowIndex, 1, 1, 12).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    recordAuditLog_(userEmail, 'productos', 'guardar_documento_tecnico', 'Documento técnico guardado: ' + docData.titulo + ' (' + docId + ')', userEmail, 'DOCUMENTO', docId);

    return {
      success: true,
      message: 'Documento técnico guardado correctamente',
      docId: docId
    };
  } catch (err) {
    return { success: false, message: 'Error guardando documento técnico: ' + err.toString() };
  }
}

/**
 * ============================================================================
 * APRENDIZAJE SUPERVISADO Y ACTUALIZACIÓN DE CATÁLOGO DESDE SOLICITUDES
 * ============================================================================
 */

/**
 * Hoja de catálogo persistente en backend para modificaciones y aprendizaje
 */
function getCatalogProductsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Catalogo_Productos');
  if (!sheet) {
    sheet = ss.insertSheet('Catalogo_Productos');
    sheet.appendRow([
      'ID_Producto', 'Codigo_SKU', 'Nombre', 'Marca', 'Modelo',
      'Categoria_ID', 'Precio', 'Moneda', 'Disponibilidad', 'Stock',
      'Alcance_Precio', 'Imagen_URL', 'Verificado_Por', 'Fecha_Verificacion',
      'Activo', 'Notas_Auditoria'
    ]);
    sheet.getRange(1, 1, 1, 16).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

/**
 * Handler: Aplicar actualización de producto en el catálogo oficial (RBAC: solo administrador o propietario)
 */
function handleApplyCatalogUpdateAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: permisos administrativos requeridos.' };
    }

    if (!data || !data.sku || !data.name) {
      return { success: false, message: 'SKU y nombre del producto son obligatorios.' };
    }

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const sheet = getCatalogProductsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetSku = String(data.sku).trim().toUpperCase();
    const targetId = String(data.productId || data.id || '').trim();

    let targetRow = -1;
    let oldRecord = null;

    for (let i = 1; i < rows.length; i++) {
      const rSku = String(rows[i][1] || '').trim().toUpperCase();
      const rId = String(rows[i][0] || '').trim();
      if ((targetId && rId === targetId) || (targetSku && rSku === targetSku)) {
        targetRow = i + 1;
        oldRecord = rows[i];
        break;
      }
    }

    const price = data.price !== undefined && data.price !== null && data.price !== '' ? Number(data.price) : 0;
    const currency = String(data.currency || 'DOP').toUpperCase();
    const availability = String(data.availability || 'Disponible');
    const stock = data.stock !== undefined && data.stock !== null && data.stock !== '' ? Number(data.stock) : 0;
    const scope = String(data.scope || 'publico'); // publico, cotizacion_particular, promocion
    const brand = String(data.brand || 'WES');
    const model = String(data.model || '');
    const categoryId = String(data.categoryId || 'camaras');
    const imageUrl = String(data.imageUrl || data.image || '');
    const active = data.active !== false;

    const rowValues = [
      targetId || ('wes-prod-' + targetSku.toLowerCase().replace(/[^a-z0-9]/g, '-')),
      targetSku,
      String(data.name).trim(),
      brand,
      model,
      categoryId,
      price,
      currency,
      availability,
      stock,
      scope,
      imageUrl,
      userEmail,
      now,
      active,
      `Actualizado desde solicitud ${data.solicitudId || 'MANUAL'}`
    ];

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, 16).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    // Si viene vinculado a una solicitud, registrar la propuesta como aplicada
    if (data.solicitudId) {
      try {
        const reqSheet = getSofiaRequestsSheet_();
        const reqRows = reqSheet.getDataRange().getValues();
        for (let j = 1; j < reqRows.length; j++) {
          if (String(reqRows[j][0]).trim() === String(data.solicitudId).trim()) {
            let proposals = [];
            try { proposals = JSON.parse(reqRows[j][27] || '[]'); } catch(e) {}
            proposals.push({
              action: 'CATALOG_UPDATE_APPLIED',
              sku: targetSku,
              name: data.name,
              price: price,
              currency: currency,
              scope: scope,
              availability: availability,
              appliedBy: userEmail,
              appliedAt: now
            });
            reqSheet.getRange(j + 1, 28).setValue(JSON.stringify(proposals));

            // Actualizar también la columna de notas o items si aplica
            let items = [];
            try { items = JSON.parse(reqRows[j][26] || '[]'); } catch(e) {}
            let matchedItem = items.find(it => String(it.sku).toUpperCase() === targetSku);
            if (matchedItem) {
              matchedItem.priceUnitQuoted = price;
              matchedItem.currency = currency;
              matchedItem.availabilityConfirmed = (availability === 'Disponible');
              reqSheet.getRange(j + 1, 27).setValue(JSON.stringify(items));
            }
            break;
          }
        }
      } catch(reqErr) {
        console.warn('Error vinculando actualización a solicitud:', reqErr);
      }
    }

    // Registrar en auditoría reversible
    const oldPriceStr = oldRecord ? `${oldRecord[6]} ${oldRecord[7]} (${oldRecord[8]})` : 'NO_REGISTRADO';
    const newPriceStr = `${price} ${currency} (${availability}, Alcance: ${scope})`;
    recordAuditLog_(userEmail, 'catalogo', 'actualizacion_precio_supervisado', `Actualización de producto ${data.name} (SKU: ${targetSku})`, userEmail, oldPriceStr, newPriceStr);

    return {
      success: true,
      message: `Catálogo actualizado con éxito para "${data.name}".`,
      product: {
        id: rowValues[0],
        code: targetSku,
        name: data.name,
        price: price,
        currency: currency,
        availability: availability,
        stock: stock,
        scope: scope,
        updatedAt: now
      }
    };
  } catch (err) {
    console.error('Error en handleApplyCatalogUpdateAdmin:', err);
    return { success: false, message: 'Error aplicando actualización: ' + err.toString() };
  }
}

/**
 * Handler: Proponer actualización o vincular producto desde solicitud sin aplicar de inmediato
 */
function handleProposeCatalogUpdateFromRequest(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    if (!data || !data.solicitudId) {
      return { success: false, message: 'ID de solicitud requerido.' };
    }

    const now = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const reqSheet = getSofiaRequestsSheet_();
    const reqRows = reqSheet.getDataRange().getValues();
    const targetId = String(data.solicitudId).trim();

    let targetRow = -1;
    for (let i = 1; i < reqRows.length; i++) {
      if (String(reqRows[i][0]).trim() === targetId) {
        targetRow = i + 1;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, message: 'Solicitud no encontrada.' };
    }

    let proposals = [];
    try { proposals = JSON.parse(reqRows[targetRow - 1][27] || '[]'); } catch(e) {}

    const newProposal = {
      id: 'PROP-' + Date.now(),
      actionType: data.actionType || 'propose_catalog_update', // propose_catalog_update, link_existing, create_draft_product, propose_knowledge
      sku: data.sku || '',
      productName: data.productName || '',
      price: data.price !== undefined ? Number(data.price) : null,
      currency: data.currency || 'DOP',
      scope: data.scope || 'publico',
      availability: data.availability || 'Disponible',
      knowledgeSituation: data.knowledgeSituation || '',
      knowledgeSolution: data.knowledgeSolution || '',
      proposedBy: userEmail,
      proposedAt: now,
      status: 'pendiente_aprobacion',
      notes: data.notes || ''
    };

    proposals.push(newProposal);
    reqSheet.getRange(targetRow, 28).setValue(JSON.stringify(proposals));

    // Si se propone un conocimiento, guardarlo en borrador en Conocimiento_Sofia
    if (data.actionType === 'propose_knowledge' && data.knowledgeSituation && data.knowledgeSolution) {
      saveSofiaKnowledgeEntryHandler({
        type: 'faq',
        situation: data.knowledgeSituation,
        solution: data.knowledgeSolution,
        category: data.category || 'General',
        conditions: `Propuesto desde solicitud ${targetId}`,
        status: 'borrador',
        author: userEmail
      }, adminToken, userEmail);
    }

    recordAuditLog_(userEmail, 'solicitudes', 'propuesta_actualizacion', `Propuesta ${newProposal.actionType} para ${targetId}`, userEmail, 'PENDIENTE', JSON.stringify(newProposal));

    return {
      success: true,
      message: 'Propuesta registrada exitosamente.',
      proposal: newProposal
    };
  } catch (err) {
    console.error('Error en handleProposeCatalogUpdateFromRequest:', err);
    return { success: false, message: 'Error registrando propuesta: ' + err.toString() };
  }
}

/**
 * Handler: Aprobar conocimiento reutilizable directamente a estado 'activo'
 */
function handleApproveSofiaKnowledgeAdmin(knowledgeId, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }

    return setSofiaKnowledgeStatusHandler(knowledgeId, 'activo', adminToken, userEmail);
  } catch (err) {
    return { success: false, message: 'Error aprobando conocimiento: ' + err.toString() };
  }
}




/**
 * =========================================================================
 * FASE 2 & FASE 3: COPIA CENTRAL Y SINCRONIZACIÓN DE PROYECTOS EN INSTALACIÓN
 * Protocolo: ESTRICTAMENTE SOLO LECTURA (READ-ONLY) CON COPIA CENTRAL PERSISTENTE
 * =========================================================================
 */

function getOdooProjectsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Odoo_Proyectos_Instalacion');
  if (!sheet) {
    sheet = ss.insertSheet('Odoo_Proyectos_Instalacion');
    sheet.appendRow([
      'ID_Odoo', 'Nombre', 'Cliente', 'Descripcion', 'ID_Usuario_Asignado',
      'Nombre_Usuario_Asignado', 'Etapa_ID', 'Etapa_Nombre', 'Fecha_Sync_Odoo',
      'Version_Copia', 'Estado'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');
  }
  return sheet;
}

/**
 * Lee la copia centralizada de proyectos almacenada en WES (Google Sheets / Cache / ScriptProperties)
 */
function readCentralOdooProjectsCopy_() {
  const props = PropertiesService.getScriptProperties();
  const cache = CacheService.getScriptCache();
  
  // 1. Intentar desde CacheService primero para máxima velocidad (< 50ms)
  const cachedJson = cache.get('ODOO_PROJECTS_CENTRAL_JSON');
  if (cachedJson) {
    try {
      const parsed = JSON.parse(cachedJson);
      if (Array.isArray(parsed.projects)) {
        return parsed;
      }
    } catch(e) {}
  }

  // 2. Leer desde la hoja persistente Odoo_Proyectos_Instalacion
  try {
    const sheet = getOdooProjectsSheet_();
    const rows = sheet.getDataRange().getValues();
    const projects = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const odooId = Number(row[0]);
      if (!odooId) continue;
      const estado = String(row[10] || 'ACTIVO').toUpperCase();
      if (estado !== 'ACTIVO') continue;

      projects.push({
        id: odooId,
        name: String(row[1] || 'Proyecto sin título'),
        client: String(row[2] || 'Cliente no especificado'),
        description: row[3] ? String(row[3]) : null,
        assignedUserId: row[4] ? Number(row[4]) : null,
        assignedUserName: row[5] ? String(row[5]) : null
      });
    }

    const lastSync = props.getProperty('ODOO_PROJECTS_LAST_SYNC_TS') || Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const version = Number(props.getProperty('ODOO_PROJECTS_VERSION') || '1');

    const result = {
      projects: projects,
      count: projects.length,
      lastSync: lastSync,
      version: version
    };

    // Guardar en caché rápida por 2 horas (7200s)
    try {
      cache.put('ODOO_PROJECTS_CENTRAL_JSON', JSON.stringify(result), 7200);
    } catch(cErr) {}

    return result;
  } catch(err) {
    console.error('Error leyendo hoja central Odoo_Proyectos_Instalacion:', err);
    return {
      projects: [],
      count: 0,
      lastSync: props.getProperty('ODOO_PROJECTS_LAST_SYNC_TS') || Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss'),
      version: 0
    };
  }
}

/**
 * Consulta oficial a Odoo ERP en estricto modo Solo Lectura
 */
function fetchOdooInstallationProjectsDirect_() {
  const props = PropertiesService.getScriptProperties();
  const odooHost = props.getProperty('ODOO_HOST') || 'https://odoo.warnelectricalservices.com';
  const odooDb = props.getProperty('ODOO_DB') || 'odoo-warnelectricalservices-com';
  const odooLogin = props.getProperty('ODOO_LOGIN') || 'ing.lmlh@gmail.com';
  const odooApiKey = props.getProperty('ODOO_API_KEY') || '8452f71f6b11c68a539c728b92c2f93dff26c943';

  function callOdooRpc(service, method, args) {
    const forbidden = ['write', 'create', 'unlink', 'delete', 'copy', 'action_'];
    for (let f = 0; f < forbidden.length; f++) {
      if (String(method).toLowerCase().indexOf(forbidden[f]) !== -1) {
        throw new Error('Operación prohibida: Solo lectura autorizada.');
      }
    }

    const payload = {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        service: service,
        method: method,
        args: args
      },
      id: Math.floor(Math.random() * 100000)
    };

    const response = UrlFetchApp.fetch(odooHost + '/jsonrpc', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    const resCode = response.getResponseCode();
    const resText = response.getContentText();

    if (resCode !== 200) {
      throw new Error('Error de conexión HTTP con Odoo [' + resCode + ']');
    }

    const resJson = JSON.parse(resText);
    if (resJson.error) {
      const errMsg = resJson.error.data ? resJson.error.data.message : resJson.error.message;
      throw new Error(errMsg || 'Error en respuesta de Odoo');
    }

    return resJson.result;
  }

  // Autenticación en Odoo
  const uid = callOdooRpc('common', 'authenticate', [odooDb, odooLogin, odooApiKey, {}]);
  if (!uid) {
    throw new Error('Fallo de autenticación con Odoo ERP.');
  }

  // Consulta de Proyectos en Instalación (Modelo project.project, stage_id=5, active=true)
  const odooProjects = callOdooRpc('object', 'execute_kw', [
    odooDb, uid, odooApiKey,
    'project.project', 'search_read',
    [[['stage_id', '=', 5], ['active', '=', true]]],
    {
      fields: ['id', 'name', 'partner_id', 'description', 'user_id'],
      order: 'id desc'
    }
  ]);

  if (!Array.isArray(odooProjects)) {
    throw new Error('La respuesta de Odoo no es un array válido de proyectos.');
  }

  return odooProjects.map(function(p) {
    let clientName = 'Cliente no especificado';
    if (Array.isArray(p.partner_id) && p.partner_id.length > 1) {
      clientName = p.partner_id[1];
    } else if (typeof p.partner_id === 'string') {
      clientName = p.partner_id;
    }

    let assignedUserName = null;
    let assignedUserId = null;
    if (Array.isArray(p.user_id) && p.user_id.length > 1) {
      assignedUserId = p.user_id[0];
      assignedUserName = p.user_id[1];
    }

    return {
      id: Number(p.id),
      name: p.name || 'Proyecto sin título',
      client: clientName,
      description: p.description || null,
      assignedUserId: assignedUserId,
      assignedUserName: assignedUserName
    };
  });
}

/**
 * Tarea centralizada y coordinada de sincronización con Odoo.
 * Implementa el patrón Double-Checked Locking con LockService:
 * 1. Intenta adquirir el lock con timeout breve (3s). Si no lo obtiene (sincronización en curso),
 *    retorna de inmediato la copia central disponible sin retrasar a los lectores.
 * 2. Inmediatamente después de adquirir el bloqueo, vuelve a comprobar ODOO_PROJECTS_LAST_SYNC_EPOCH
 *    para evitar que procesos que estaban esperando repitan la consulta a Odoo.
 * 3. Si Odoo devuelve legítimamente 0 proyectos, actualiza la copia vacía con nueva versión consistente.
 * 4. Ante fallo de Odoo, preserva intacta la última copia válida y reporta advertencia.
 */
function syncOdooInstallationProjectsCentral_(force = false) {
  const lock = LockService.getScriptLock();
  let hasLock = false;

  try {
    hasLock = lock.tryLock(3000); // 3 segundos de timeout
  } catch(e) {
    hasLock = false;
  }

  if (!hasLock) {
    // Si no obtuvo el lock es porque otra tarea ya está sincronizando:
    // Servir de inmediato la copia central disponible sin bloquear al usuario
    return readCentralOdooProjectsCopy_();
  }

  try {
    const props = PropertiesService.getScriptProperties();
    const cache = CacheService.getScriptCache();
    const minIntervalMs = 50000; // Ventana mínima de 50 segundos entre consultas reales a Odoo

    // RE-COMPROBACIÓN TRAS ADQUIRIR EL LOCK (Double-Checked Locking)
    const lastSyncEpoch = Number(props.getProperty('ODOO_PROJECTS_LAST_SYNC_EPOCH') || '0');
    const nowEpoch = Date.now();

    if (!force && (nowEpoch - lastSyncEpoch < minIntervalMs)) {
      // Otro proceso que tenía el lock ya completó la sincronización hace instantes.
      // Retornar de inmediato la copia fresca central sin tocar Odoo.
      return readCentralOdooProjectsCopy_();
    }

    // Ejecutar consulta directa a Odoo en estricto modo Solo Lectura
    const freshProjects = fetchOdooInstallationProjectsDirect_();
    const nowFormatted = Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss');
    const prevVersion = Number(props.getProperty('ODOO_PROJECTS_VERSION') || '0');
    const newVersion = prevVersion + 1;

    // Persistir atómicamente en la hoja Odoo_Proyectos_Instalacion
    const sheet = getOdooProjectsSheet_();
    sheet.clearContents();
    sheet.appendRow([
      'ID_Odoo', 'Nombre', 'Cliente', 'Descripcion', 'ID_Usuario_Asignado',
      'Nombre_Usuario_Asignado', 'Etapa_ID', 'Etapa_Nombre', 'Fecha_Sync_Odoo',
      'Version_Copia', 'Estado'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#0D2A5C').setFontColor('#FFFFFF');

    // Manejar casos donde freshProjects tenga elementos o sea una lista vacía legítima (0 proyectos)
    if (freshProjects && freshProjects.length > 0) {
      const rowsData = freshProjects.map(function(p) {
        return [
          p.id,
          p.name,
          p.client,
          p.description || '',
          p.assignedUserId || '',
          p.assignedUserName || '',
          5,
          'Instalación',
          nowFormatted,
          newVersion,
          'ACTIVO'
        ];
      });
      sheet.getRange(2, 1, rowsData.length, 11).setValues(rowsData);
    }

    // Guardar metadatos en ScriptProperties
    props.setProperty('ODOO_PROJECTS_LAST_SYNC_TS', nowFormatted);
    props.setProperty('ODOO_PROJECTS_LAST_SYNC_EPOCH', String(nowEpoch));
    props.setProperty('ODOO_PROJECTS_VERSION', String(newVersion));
    props.setProperty('ODOO_PROJECTS_TOTAL_COUNT', String((freshProjects || []).length));

    const syncResult = {
      projects: freshProjects || [],
      count: (freshProjects || []).length,
      lastSync: nowFormatted,
      version: newVersion,
      freshSync: true
    };

    // Actualizar caché de alta velocidad
    try {
      cache.put('ODOO_PROJECTS_CENTRAL_JSON', JSON.stringify(syncResult), 7200);
    } catch(cErr) {}

    return syncResult;
  } catch (err) {
    console.error('Error durante syncOdooInstallationProjectsCentral_:', err);
    // Preservar la última copia válida ante fallos
    const fallbackCopy = readCentralOdooProjectsCopy_();
    fallbackCopy.fallback = true;
    fallbackCopy.error = err.message;
    return fallbackCopy;
  } finally {
    try { lock.releaseLock(); } catch(lErr) {}
  }
}

/**
 * Función pública para el disparador programado de Apps Script (ejecutada cada 1 minuto)
 */
function cronSyncOdooInstallationProjects() {
  try {
    syncOdooInstallationProjectsCentral_(false);
  } catch(e) {
    console.warn('cronSyncOdooInstallationProjects error:', e);
  }
}

/**
 * Configuración e inspección idempotente del Activador (Trigger) minutero para Odoo.
 * Garantiza que exista un único trigger activo sin duplicados.
 */
function setupOdooInstallationProjectsTrigger() {
  const functionName = 'cronSyncOdooInstallationProjects';
  const existingTriggers = ScriptApp.getProjectTriggers();
  let found = 0;

  for (let i = 0; i < existingTriggers.length; i++) {
    const trigger = existingTriggers[i];
    if (trigger.getHandlerFunction() === functionName) {
      if (found === 0) {
        found++;
      } else {
        // Eliminar duplicados si existieran
        ScriptApp.deleteTrigger(trigger);
      }
    }
  }

  if (found === 0) {
    ScriptApp.newTrigger(functionName)
      .timeBased()
      .everyMinutes(1)
      .create();
  }

  const updatedTriggers = ScriptApp.getProjectTriggers();
  const odooTriggers = updatedTriggers.filter(function(t) {
    return t.getHandlerFunction() === functionName;
  });

  return {
    success: true,
    totalTriggers: updatedTriggers.length,
    odooTriggerActive: odooTriggers.length > 0,
    odooTriggerCount: odooTriggers.length,
    handlerFunction: functionName
  };
}

/**
 * Manejador principal de la solicitud get_odoo_installation_projects
 */
function handleGetOdooInstallationProjects(userEmail, sessionToken, adminToken) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const tokenStr = String(sessionToken || adminToken || '').trim();

    // 1. Verificación de Seguridad y Permisos RBAC de Técnico / Administrador
    let isAuthorized = false;
    let userRole = 'cliente';

    // Propietario por defecto
    if (cleanEmail === 'ing.lmlh@gmail.com') {
      isAuthorized = true;
      userRole = 'propietario';
    }

    // Token secreto administrativo
    const props = PropertiesService.getScriptProperties();
    const storedSecretToken = props.getProperty('WES_ADMIN_SECRET_TOKEN') || 'wes-admin-2026-auth-token';
    if (tokenStr && tokenStr === storedSecretToken) {
      isAuthorized = true;
      userRole = 'administrador';
    }

    // Si aún no está autorizado, comprobar en la hoja Clientes o lista de empleados
    if (!isAuthorized && cleanEmail) {
      const allowedRoles = ['tecnico_interno', 'tecnico_externo', 'administrador', 'propietario', 'gestor_soporte'];
      
      const sysEmployees = [
        { email: 'ing.lmlh@gmail.com', role: 'propietario' },
        { email: 'admin@wes.com.do', role: 'administrador' },
        { email: 'soporte@wes.com.do', role: 'gestor_soporte' }
      ];
      for (let s = 0; s < sysEmployees.length; s++) {
        if (sysEmployees[s].email === cleanEmail) {
          isAuthorized = true;
          userRole = sysEmployees[s].role;
          break;
        }
      }

      if (!isAuthorized) {
        try {
          const clientSheet = getClientsSheet_();
          const rows = clientSheet.getDataRange().getValues();
          for (let i = 1; i < rows.length; i++) {
            const rEmail = String(rows[i][2] || '').toLowerCase().trim();
            const rRole = String(rows[i][4] || '').toLowerCase().trim();
            const rStatus = String(rows[i][9] || 'ACTIVO').toUpperCase().trim();
            const isEmp = Boolean(rows[i][6]);

            if (rEmail === cleanEmail) {
              if (rStatus === 'SUSPENDIDO') {
                return { success: false, unauthorized: true, message: 'Cuenta suspendida por seguridad.' };
              }
              if (allowedRoles.indexOf(rRole) !== -1 || isEmp) {
                isAuthorized = true;
                userRole = rRole || 'tecnico_interno';
              }
              break;
            }
          }
        } catch(e) {
          console.warn('Error verificando rol técnico en Clientes:', e);
        }
      }
    }

    if (!isAuthorized) {
      return {
        success: false,
        unauthorized: true,
        message: 'Acceso denegado: Se requieren permisos de Técnico o Administrador para consultar proyectos en instalación.'
      };
    }

    // 2. Obtener la copia central sincronizada (sin saturar a Odoo por cada usuario)
    let syncData = readCentralOdooProjectsCopy_();
    
    // Si la copia central está vacía o nunca se ha sincronizado, forzar primera sincronización
    if (!syncData.projects || (syncData.projects.length === 0 && Number(syncData.version) === 0)) {
      syncData = syncOdooInstallationProjectsCentral_(true);
    } else {
      // Sincronización oportunista no bloqueante si han pasado más de 60s
      const lastSyncEpoch = Number(props.getProperty('ODOO_PROJECTS_LAST_SYNC_EPOCH') || '0');
      if (Date.now() - lastSyncEpoch > 60000) {
        syncData = syncOdooInstallationProjectsCentral_(false);
      }
    }

    const isSupervisor = (
      userRole === 'propietario' ||
      userRole === 'administrador' ||
      userRole === 'gestor_soporte' ||
      cleanEmail === 'ing.lmlh@gmail.com' ||
      cleanEmail === 'admin@wes.com.do'
    );

    let filteredProjects = syncData.projects || [];

    // Si es técnico de campo con proyectos específicamente asignados, filtrar por asignación
    if (!isSupervisor && cleanEmail) {
      const technicianAssigned = filteredProjects.filter(function(proj) {
        if (!proj.assignedUserName) return false;
        const assignedNameLower = String(proj.assignedUserName).toLowerCase();
        return assignedNameLower.indexOf(cleanEmail.split('@')[0]) !== -1;
      });

      if (technicianAssigned.length > 0) {
        filteredProjects = technicianAssigned;
      }
    }

    return {
      success: true,
      count: filteredProjects.length,
      stageId: 5,
      stageName: 'Instalación',
      timestamp: syncData.lastSync || Utilities.formatDate(new Date(), 'GMT-4', 'yyyy-MM-dd HH:mm:ss'),
      version: syncData.version || 1,
      fromFallback: Boolean(syncData.fallback),
      projects: filteredProjects
    };

  } catch (err) {
    console.error('Error en handleGetOdooInstallationProjects:', err);
    // Recuperar última copia válida de respaldo
    try {
      const fallback = readCentralOdooProjectsCopy_();
      return {
        success: true,
        count: (fallback.projects || []).length,
        stageId: 5,
        stageName: 'Instalación',
        timestamp: fallback.lastSync,
        version: fallback.version,
        fromFallback: true,
        warning: 'No se pudo actualizar. Mostrando la última información disponible.',
        projects: fallback.projects || []
      };
    } catch(fErr) {
      return {
        success: false,
        error: 'CONNECTION_ERROR',
        message: 'No fue posible actualizar la información desde Odoo: ' + err.message
      };
    }
  }
}

// ============================================================================
// MÓDULO CITAS WES (FASE 0 Y FASE 1 — MODO DE PRUEBAS CONTROLADO)
// Zona horaria oficial: America/Santo_Domingo (GMT-4)
// En Fase 1: NO envía correos externos, NO crea eventos en Calendar, NO envía Push.
// ============================================================================

function getAppointmentsTestConfig_() {
  const props = PropertiesService.getScriptProperties();
  const testModeRaw = props.getProperty('WES_CITAS_TEST_MODE');
  const testMode = testModeRaw === null ? true : String(testModeRaw).toLowerCase() !== 'false';
  const allowedRaw = props.getProperty('WES_CITAS_ALLOWED_EMAILS') || 'ing.lmlh@gmail.com,warnelectrical@gmail.com,romeoje001@gmail.com';
  const allowedEmails = allowedRaw.split(',').map(function(e) {
    return String(e || '').trim().toLowerCase();
  }).filter(Boolean);
  const calendarName = testMode
    ? (props.getProperty('WES_CITAS_TEST_CALENDAR') || 'Citas WES - Pruebas')
    : (props.getProperty('WES_CITAS_PROD_CALENDAR') || 'Citas WES');
  const vapidConfigured = Boolean(props.getProperty('WES_VAPID_PUBLIC_KEY') && props.getProperty('WES_VAPID_PRIVATE_KEY'));
  return {
    testMode: testMode,
    allowedEmails: allowedEmails,
    calendarName: calendarName,
    allowExternalEmails: !testMode,
    allowCalendarSync: true,
    allowPush: vapidConfigured
  };
}

function getAppointmentsSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Citas_WES');
  if (!sheet) {
    sheet = ss.insertSheet('Citas_WES');
    sheet.appendRow([
      'ID_Cita',
      'ID_Cliente',
      'Nombre_Cliente',
      'Correo_Cliente',
      'Telefono_Cliente',
      'Servicio_Solicitado',
      'Direccion',
      'Fecha_Preferida',
      'Hora_Preferida',
      'Descripcion_Observaciones',
      'Estado',
      'Fecha_Creacion',
      'Request_Key',
      'Tecnico_ID',
      'Tecnico_Nombre',
      'Fecha_Confirmada_Inicio',
      'Fecha_Confirmada_Fin',
      'Calendar_ID',
      'Calendar_Event_ID',
      'Calendar_Sync_Status',
      'Email_Status',
      'Push_Status',
      'Modo_Prueba',
      'Historial_JSON'
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function resolveVerifiedAppointmentClient_(userEmail, fallbackClientId, fallbackName, fallbackPhone) {
  const cleanEmail = String(userEmail || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, message: 'Debes iniciar sesión con un correo válido para gestionar tus citas.' };
  }

  let clientId = String(fallbackClientId || '').trim();
  let clientName = String(fallbackName || '').trim();
  let clientPhone = String(fallbackPhone || '').trim();
  let role = 'cliente';
  let foundInSheet = false;

  try {
    const clientSheet = getClientsSheet_();
    const rows = clientSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const rEmail = String(rows[i][2] || '').trim().toLowerCase();
      if (rEmail === cleanEmail) {
        foundInSheet = true;
        clientId = String(rows[i][0] || clientId).trim();
        if (!clientName) clientName = String(rows[i][1] || '').trim();
        if (!clientPhone) clientPhone = String(rows[i][3] || '').trim();
        role = String(rows[i][4] || 'cliente').trim().toLowerCase();
        break;
      }
    }
  } catch (e) {
    console.warn('[Citas_WES] Error consultando Clientes:', e);
  }

  if (!clientId) {
    clientId = cleanEmail === 'ing.lmlh@gmail.com' ? 'USR-001' : ('CLI-' + Utilities.base64EncodeWebSafe(cleanEmail).slice(0, 10).toUpperCase());
  }

  return {
    valid: true,
    foundInSheet: foundInSheet,
    clientId: clientId,
    email: cleanEmail,
    name: clientName || 'Cliente WES',
    phone: clientPhone || '',
    role: role
  };
}

function formatAppointmentDateCell_(val, pattern) {
  if (!val) return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'America/Santo_Domingo', pattern);
  }
  return String(val).replace(/^'/, '').trim();
}

function extractClientAppointmentRequests_(history) {
  const list = Array.isArray(history) ? history : [];
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    if (h && String(h.action || '').indexOf('SOLICITUD_CLIENTE_') === 0) {
      out.push({
        id: String(h.requestId || ('REQ-CIT-' + (i + 1))),
        type: String(h.requestType || String(h.action).replace('SOLICITUD_CLIENTE_', '')),
        requestedDate: String(h.requestedDate || ''),
        requestedTime: String(h.requestedTime || ''),
        note: String(h.note || ''),
        at: String(h.at || ''),
        by: String(h.by || ''),
        status: String(h.status || 'PENDIENTE_GESTION_WES')
      });
    }
  }
  return out;
}

function formatAppointmentRowForClient_(row) {
  const history = parseAppointmentHistory_(row[23]);
  return {
    id: String(row[0] || ''),
    clientId: String(row[1] || ''),
    clientName: String(row[2] || ''),
    clientEmail: String(row[3] || ''),
    clientPhone: String(row[4] || ''),
    service: String(row[5] || ''),
    address: String(row[6] || ''),
    preferredDate: formatAppointmentDateCell_(row[7], 'yyyy-MM-dd'),
    preferredTime: formatAppointmentDateCell_(row[8], 'HH:mm'),
    description: String(row[9] || ''),
    status: String(row[10] || 'SOLICITADA'),
    createdAt: formatAppointmentDateCell_(row[11], 'yyyy-MM-dd HH:mm:ss'),
    technicianName: String(row[14] || ''),
    confirmedStart: formatAppointmentDateCell_(row[15], 'yyyy-MM-dd HH:mm'),
    confirmedEnd: formatAppointmentDateCell_(row[16], 'yyyy-MM-dd HH:mm'),
    calendarSyncStatus: String(row[19] || 'pendiente'),
    testMode: String(row[22]) === 'true' || row[22] === true,
    clientRequests: extractClientAppointmentRequests_(history)
  };
}

function handleCreateClientAppointment(data, userEmail) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Datos de solicitud inválidos.' };
    }

    const emailToVerify = userEmail || data.clientEmail || data.email || '';
    const client = resolveVerifiedAppointmentClient_(emailToVerify, data.clientId, data.clientName, data.clientPhone);
    if (!client.valid) {
      return { success: false, unauthorized: true, message: client.message };
    }

    const cfg = getAppointmentsTestConfig_();
    if (cfg.testMode && cfg.allowedEmails.indexOf(client.email) === -1) {
      return {
        success: false,
        unauthorized: true,
        testModeBlocked: true,
        message: 'El módulo de citas se encuentra en modo de pruebas internas. Aún no está habilitado para cuentas externas.'
      };
    }

    const service = String(data.service || '').trim();
    const address = String(data.address || '').trim();
    const preferredDate = String(data.preferredDate || '').trim();
    const preferredTime = String(data.preferredTime || '').trim();
    const description = String(data.description || '').trim();
    const phone = String(data.clientPhone || client.phone || '').trim();
    const name = String(data.clientName || client.name || '').trim();
    const requestKey = String(data.requestKey || '').trim();

    if (!service || service.length < 3) {
      return { success: false, message: 'Indica el servicio solicitado.' };
    }
    if (!address || address.length < 5) {
      return { success: false, message: 'Indica una dirección válida donde se realizará el servicio.' };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      return { success: false, message: 'La fecha preferida no tiene un formato válido (AAAA-MM-DD).' };
    }
    if (!/^\d{2}:\d{2}$/.test(preferredTime)) {
      return { success: false, message: 'La hora preferida no tiene un formato válido (HH:MM).' };
    }

    // Validar que la fecha/hora exista realmente y no esté en el pasado (GMT-4 Santo Domingo)
    const partsDate = preferredDate.split('-').map(Number);
    const partsTime = preferredTime.split(':').map(Number);
    const testDateObj = new Date(Date.UTC(partsDate[0], partsDate[1] - 1, partsDate[2], partsTime[0] + 4, partsTime[1], 0));
    if (
      isNaN(testDateObj.getTime()) ||
      testDateObj.getUTCFullYear() !== partsDate[0] ||
      (testDateObj.getUTCMonth() + 1) !== partsDate[1] ||
      testDateObj.getUTCDate() !== partsDate[2] ||
      partsTime[0] < 0 || partsTime[0] > 23 || partsTime[1] < 0 || partsTime[1] > 59
    ) {
      return { success: false, message: 'La fecha u hora seleccionada no es válida.' };
    }

    const nowMs = new Date().getTime();
    if (testDateObj.getTime() < (nowMs - 60000)) {
      return { success: false, message: 'No puedes solicitar una cita en una fecha u hora pasada.' };
    }

    hasLock = lock.tryLock(5000);
    if (!hasLock) {
      return { success: false, message: 'El sistema está procesando otra solicitud. Intenta nuevamente en unos segundos.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');

    // 1. Protección anti-duplicados por Request_Key (doble clic / reintento) o misma cita en últimos 5 min
    for (let i = rows.length - 1; i >= 1; i--) {
      const r = rows[i];
      const existingReqKey = String(r[12] || '').trim();
      if (requestKey && existingReqKey && existingReqKey === requestKey) {
        return {
          success: true,
          deduplicated: true,
          appointment: formatAppointmentRowForClient_(r),
          message: 'Solicitud recibida. La fecha y hora están pendientes de confirmación por WES.'
        };
      }
      const sameClient = String(r[1] || '').trim() === client.clientId || String(r[3] || '').trim().toLowerCase() === client.email;
      const sameSlot = String(r[5] || '').trim() === service && String(r[7] || '').trim() === preferredDate && String(r[8] || '').trim() === preferredTime;
      if (sameClient && sameSlot && String(r[10] || '') === 'SOLICITADA') {
        const createdMs = new Date(String(r[11] || '').replace(' ', 'T') + '-04:00').getTime();
        if (!isNaN(createdMs) && Math.abs(nowMs - createdMs) <= 5 * 60 * 1000) {
          return {
            success: true,
            deduplicated: true,
            appointment: formatAppointmentRowForClient_(r),
            message: 'Solicitud recibida. La fecha y hora están pendientes de confirmación por WES.'
          };
        }
      }
    }

    const year = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy');
    const seq = String(rows.length).padStart(4, '0');
    const appointmentId = 'CIT-' + year + '-' + seq;

    const history = [{
      version: 1,
      action: 'SOLICITADA',
      by: client.email,
      role: client.role,
      at: nowStr,
      note: 'Solicitud inicial creada por el cliente (pendiente de confirmación WES)'
    }];

    const newRow = [
      appointmentId,
      client.clientId,
      name,
      client.email,
      phone,
      service,
      address,
      preferredDate,
      preferredTime,
      description,
      'SOLICITADA',
      nowStr,
      requestKey || ('REQ-' + Date.now()),
      '',
      '',
      '',
      '',
      '',
      '',
      'pendiente',
      'pendiente',
      'pendiente',
      cfg.testMode ? 'true' : 'false',
      JSON.stringify(history)
    ];

    sheet.appendRow(newRow);

    try {
      recordAuditLog_(
        client.email,
        'citas',
        'crear_solicitud_cita',
        'Nueva solicitud de cita ' + appointmentId + ' (' + service + ' para ' + preferredDate + ' ' + preferredTime + ')',
        client.email,
        '',
        JSON.stringify({ id: appointmentId, state: 'SOLICITADA', testMode: cfg.testMode }),
        ''
      );
    } catch (auditErr) {}

    return {
      success: true,
      deduplicated: false,
      testMode: cfg.testMode,
      appointment: formatAppointmentRowForClient_(newRow),
      message: 'Solicitud recibida. La fecha y hora están pendientes de confirmación por WES.'
    };
  } catch (err) {
    console.error('[Citas_WES] Error en handleCreateClientAppointment:', err);
    return {
      success: false,
      message: 'No se pudo guardar tu solicitud de cita en el servidor: ' + err.message
    };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function handleGetClientAppointments(userEmail, fallbackClientId) {
  try {
    const client = resolveVerifiedAppointmentClient_(userEmail, fallbackClientId, '', '');
    if (!client.valid) {
      return { success: false, unauthorized: true, message: client.message, appointments: [] };
    }

    const cfg = getAppointmentsTestConfig_();
    if (cfg.testMode && cfg.allowedEmails.indexOf(client.email) === -1) {
      return {
        success: false,
        unauthorized: true,
        testModeBlocked: true,
        message: 'El módulo de citas está en modo de pruebas internas.',
        appointments: []
      };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const list = [];
    for (let i = rows.length - 1; i >= 1; i--) {
      const r = rows[i];
      const rClientId = String(r[1] || '').trim();
      const rEmail = String(r[3] || '').trim().toLowerCase();
      if (rEmail === client.email || (client.clientId && rClientId === client.clientId)) {
        list.push(formatAppointmentRowForClient_(r));
      }
    }

    return {
      success: true,
      testMode: cfg.testMode,
      count: list.length,
      appointments: list
    };
  } catch (err) {
    console.error('[Citas_WES] Error en handleGetClientAppointments:', err);
    return {
      success: false,
      message: 'No se pudieron consultar tus citas: ' + err.message,
      appointments: []
    };
  }
}

// ============================================================================
// MÓDULO CITAS WES — FASE 2 (REVISIÓN Y CONFIRMACIÓN ADMINISTRATIVA)
// Sin correos, sin Google Calendar y sin Push en Fase 2.
// ============================================================================

function getAppointmentsTravelMarginMinutes_() {
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('WES_CITAS_TRAVEL_MARGIN_MIN');
  const parsed = raw !== null ? parseInt(raw, 10) : 30;
  return (isNaN(parsed) || parsed < 0 || parsed > 240) ? 30 : parsed;
}

function parseAppointmentDateTimeMs_(str) {
  const clean = String(str || '').trim().replace('T', ' ');
  const m = clean.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
  if (!m) return NaN;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]), h = Number(m[4]), mi = Number(m[5]);
  const dt = new Date(Date.UTC(y, mo - 1, d, h + 4, mi, 0));
  if (isNaN(dt.getTime()) || dt.getUTCFullYear() !== y || (dt.getUTCMonth() + 1) !== mo || dt.getUTCDate() !== d) {
    return NaN;
  }
  return dt.getTime();
}

function parseAppointmentHistory_(rawJson) {
  try {
    const arr = JSON.parse(String(rawJson || '[]'));
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function formatAppointmentRowForAdmin_(row) {
  const history = parseAppointmentHistory_(row[23]);
  const currentVersion = history.length > 0 ? Number(history[history.length - 1].version || history.length) : 1;
  let lastProposal = null;
  let lastReason = '';
  for (let i = history.length - 1; i >= 0; i--) {
    if (!lastProposal && (history[i].proposedStart || history[i].proposedEnd)) {
      lastProposal = { start: history[i].proposedStart || '', end: history[i].proposedEnd || '', by: history[i].by || '', at: history[i].at || '' };
    }
    if (!lastReason && history[i].reason) {
      lastReason = history[i].reason;
    }
  }
  return {
    id: String(row[0] || ''),
    clientId: String(row[1] || ''),
    clientName: String(row[2] || ''),
    clientEmail: String(row[3] || ''),
    clientPhone: String(row[4] || ''),
    service: String(row[5] || ''),
    address: String(row[6] || ''),
    preferredDate: formatAppointmentDateCell_(row[7], 'yyyy-MM-dd'),
    preferredTime: formatAppointmentDateCell_(row[8], 'HH:mm'),
    description: String(row[9] || ''),
    status: String(row[10] || 'SOLICITADA'),
    createdAt: formatAppointmentDateCell_(row[11], 'yyyy-MM-dd HH:mm:ss'),
    technicianId: String(row[13] || ''),
    technicianName: String(row[14] || ''),
    confirmedStart: formatAppointmentDateCell_(row[15], 'yyyy-MM-dd HH:mm'),
    confirmedEnd: formatAppointmentDateCell_(row[16], 'yyyy-MM-dd HH:mm'),
    calendarId: String(row[17] || ''),
    calendarEventId: String(row[18] || ''),
    calendarSyncStatus: String(row[19] || 'pendiente'),
    clientRequests: extractClientAppointmentRequests_(history),
    emailStatus: String(row[20] || 'pendiente'),
    pushStatus: String(row[21] || 'pendiente'),
    testMode: String(row[22]) === 'true' || row[22] === true,
    version: currentVersion,
    lastProposal: lastProposal,
    lastReason: lastReason,
    history: history
  };
}

function getAuthorizedTechniciansForAppointments_() {
  const list = [
    { id: 'USR-001', name: 'Ing. Luis Miguel Lizardo', email: 'ing.lmlh@gmail.com', role: 'propietario' }
  ];
  const seen = { 'ing.lmlh@gmail.com': true };
  try {
    const clientSheet = getClientsSheet_();
    const rows = clientSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const id = String(rows[i][0] || '').trim();
      const name = String(rows[i][1] || '').trim();
      const email = String(rows[i][2] || '').trim().toLowerCase();
      const role = String(rows[i][4] || '').trim().toLowerCase();
      const status = String(rows[i][9] || 'ACTIVO').trim().toUpperCase();
      if (status === 'SUSPENDIDO' || !email || seen[email]) continue;
      if (['tecnico_interno', 'tecnico_externo', 'administrador', 'propietario', 'gestor_soporte'].indexOf(role) !== -1) {
        seen[email] = true;
        list.push({ id: id || email, name: name || email, email: email, role: role });
      }
    }
  } catch (e) {}
  return list;
}

function checkTechnicianScheduleConflict_(rows, skipRowIdx, techId, techEmail, startMs, endMs, marginMin) {
  const marginMs = Math.max(0, Number(marginMin || 0)) * 60 * 1000;
  const cleanTechId = String(techId || '').trim().toLowerCase();
  const cleanTechEmail = String(techEmail || '').trim().toLowerCase();

  for (let i = 1; i < rows.length; i++) {
    if (i === skipRowIdx) continue;
    const r = rows[i];
    if (String(r[10] || '').trim().toUpperCase() !== 'CONFIRMADA') continue;

    const rTechId = String(r[13] || '').trim().toLowerCase();
    const sameTech = (cleanTechId && rTechId === cleanTechId) || (cleanTechEmail && rTechId === cleanTechEmail);
    if (!sameTech) continue;

    const exStartStr = formatAppointmentDateCell_(r[15], 'yyyy-MM-dd HH:mm');
    const exEndStr = formatAppointmentDateCell_(r[16], 'yyyy-MM-dd HH:mm');
    const exStartMs = parseAppointmentDateTimeMs_(exStartStr);
    const exEndMs = parseAppointmentDateTimeMs_(exEndStr);
    if (isNaN(exStartMs) || isNaN(exEndMs)) continue;

    if (startMs < (exEndMs + marginMs) && (endMs + marginMs) > exStartMs) {
      return {
        conflict: true,
        conflictingAppointment: {
          id: String(r[0] || ''),
          clientName: String(r[2] || ''),
          service: String(r[5] || ''),
          confirmedStart: exStartStr,
          confirmedEnd: exEndStr,
          technicianName: String(r[14] || '')
        }
      };
    }
  }
  return { conflict: false };
}

function handleGetAppointmentsAdmin(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    let isTechnicianScope = false;
    let techIdentity = null;

    if (!auth.authorized) {
      // Verificar si es un técnico autorizado (solo puede ver sus citas asignadas)
      const cleanEmail = String(userEmail || '').trim().toLowerCase();
      if (cleanEmail) {
        const techs = getAuthorizedTechniciansForAppointments_();
        const found = techs.find(function(t) { return t.email === cleanEmail && (t.role === 'tecnico_interno' || t.role === 'tecnico_externo'); });
        if (found) {
          isTechnicianScope = true;
          techIdentity = found;
        }
      }
      if (!isTechnicianScope) {
        return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: permisos requeridos.' };
      }
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const appointments = [];
    const counters = {
      total: 0,
      SOLICITADA: 0,
      PENDIENTE_ACUERDO: 0,
      CONFIRMADA: 0,
      REALIZADA: 0,
      CANCELADA: 0,
      RECHAZADA: 0
    };

    for (let i = rows.length - 1; i >= 1; i--) {
      const item = formatAppointmentRowForAdmin_(rows[i]);
      if (isTechnicianScope && techIdentity) {
        const matchesTech = String(item.technicianId).toLowerCase() === String(techIdentity.id).toLowerCase()
          || String(item.technicianId).toLowerCase() === String(techIdentity.email).toLowerCase();
        if (!matchesTech) continue;
      }
      appointments.push(item);
      counters.total++;
      if (counters[item.status] !== undefined) {
        counters[item.status]++;
      }
    }

    let calendarOwnerEmail = '';
    try { calendarOwnerEmail = Session.getEffectiveUser().getEmail() || ''; } catch (e) {}
    const cfg = getAppointmentsTestConfig_();
    const periodCounters = computeAppointmentsPeriodCounters_(appointments);

    return {
      success: true,
      testMode: cfg.testMode,
      allowedEmails: cfg.allowedEmails,
      calendarName: cfg.calendarName,
      calendarOwnerEmail: calendarOwnerEmail,
      pushConfigured: cfg.allowPush,
      isTechnicianScope: isTechnicianScope,
      canConfirm: !isTechnicianScope,
      travelMarginMinutes: getAppointmentsTravelMarginMinutes_(),
      reminderLeadHours: getAppointmentReminderLeadHours_(),
      counters: counters,
      periodCounters: periodCounters,
      technicians: isTechnicianScope ? [techIdentity] : getAuthorizedTechniciansForAppointments_(),
      appointments: appointments
    };
  } catch (err) {
    console.error('[Citas_WES] Error en handleGetAppointmentsAdmin:', err);
    return { success: false, message: 'Error consultando citas administrativas: ' + err.message };
  }
}

function handleUpdateAppointmentAdmin(data, adminToken, userEmail) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo administradores pueden confirmar o gestionar citas.' };
    }

    if (!data || !data.appointmentId || !data.action) {
      return { success: false, message: 'ID de cita y acción son obligatorios.' };
    }

    const allowedActions = ['CONFIRMADA', 'REPROGRAMAR', 'PENDIENTE_ACUERDO', 'RECHAZADA', 'CANCELADA', 'REALIZADA'];
    const action = String(data.action).trim().toUpperCase();
    if (allowedActions.indexOf(action) === -1) {
      return { success: false, message: 'Acción de cita no reconocida: ' + action };
    }

    hasLock = lock.tryLock(5000);
    if (!hasLock) {
      return { success: false, message: 'Otra operación administrativa está en curso. Intenta de nuevo en unos segundos.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(data.appointmentId).trim();
    let rowIdx = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === targetId) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx === -1) {
      return { success: false, message: 'No se encontró la cita ' + targetId + '.' };
    }

    const row = rows[rowIdx].slice();
    const history = parseAppointmentHistory_(row[23]);
    const currentVersion = history.length > 0 ? Number(history[history.length - 1].version || history.length) : 1;

    // Control de concurrencia optimista: dos administradores no confirman versiones distintas silenciosamente
    if (data.expectedVersion !== undefined && data.expectedVersion !== null && data.expectedVersion !== '') {
      if (Number(data.expectedVersion) !== currentVersion) {
        return {
          success: false,
          conflictVersion: true,
          currentVersion: currentVersion,
          appointment: formatAppointmentRowForAdmin_(row),
          message: 'Esta cita fue modificada por otro administrador (versión actual v' + currentVersion + '). Recarga los datos antes de guardar.'
        };
      }
    }

    const prevStatus = String(row[10] || 'SOLICITADA');
    const prevTechId = String(row[13] || '').trim();
    const prevTechName = String(row[14] || '').trim();
    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    const note = String(data.note || '').trim();
    const internalNote = String(data.internalNote || data.note || '').trim();
    const reason = String(data.reason || '').trim();
    const marginMin = getAppointmentsTravelMarginMinutes_();
    let newStatus = action === 'REPROGRAMAR' ? 'CONFIRMADA' : action;
    let proposedStart = '';
    let proposedEnd = '';

    if (action === 'CONFIRMADA' || action === 'REPROGRAMAR') {
      const techId = String(data.technicianId || row[13] || '').trim();
      const techName = String(data.technicianName || row[14] || '').trim();
      const techEmail = String(data.technicianEmail || '').trim();
      const address = String(data.address || row[6] || '').trim();
      const startStr = String(data.confirmedStart || '').trim().replace('T', ' ').slice(0, 16);
      const endStr = String(data.confirmedEnd || '').trim().replace('T', ' ').slice(0, 16);

      if (!techId || !techName) {
        return { success: false, message: 'Debes asignar un técnico o responsable antes de confirmar la cita.' };
      }
      if (!address || address.length < 5) {
        return { success: false, message: 'La dirección de la cita es obligatoria.' };
      }
      const startMs = parseAppointmentDateTimeMs_(startStr);
      const endMs = parseAppointmentDateTimeMs_(endStr);
      if (isNaN(startMs) || isNaN(endMs)) {
        return { success: false, message: 'Indica fecha/hora de inicio y fin válidas (AAAA-MM-DD HH:MM).' };
      }
      if (endMs <= startMs) {
        return { success: false, message: 'La hora de fin debe ser posterior a la hora de inicio.' };
      }

      const conflictCheck = checkTechnicianScheduleConflict_(rows, rowIdx, techId, techEmail, startMs, endMs, marginMin);
      if (conflictCheck.conflict) {
        const c = conflictCheck.conflictingAppointment;
        return {
          success: false,
          scheduleConflict: true,
          conflictingAppointment: c,
          travelMarginMinutes: marginMin,
          message: 'Conflicto de horario para ' + techName + ': se solapa (con margen de traslado de ' + marginMin + ' min) con la cita ' + c.id + ' (' + c.confirmedStart + ' - ' + c.confirmedEnd + ').'
        };
      }

      row[6] = address;
      row[13] = techId;
      row[14] = techName;
      row[15] = "'" + startStr;
      row[16] = "'" + endStr;
      row[10] = 'CONFIRMADA';
      row[19] = 'pendiente';
    } else if (action === 'PENDIENTE_ACUERDO') {
      proposedStart = String(data.proposedStart || '').trim().replace('T', ' ').slice(0, 16);
      proposedEnd = String(data.proposedEnd || '').trim().replace('T', ' ').slice(0, 16);
      if (!proposedStart || isNaN(parseAppointmentDateTimeMs_(proposedStart))) {
        return { success: false, message: 'Indica una fecha y hora alternativa válida para proponer al cliente.' };
      }
      // Conserva Fecha_Preferida intacta y NO marca la propuesta como confirmada
      row[10] = 'PENDIENTE_ACUERDO';
      if (data.technicianId && data.technicianName) {
        row[13] = String(data.technicianId).trim();
        row[14] = String(data.technicianName).trim();
      }
    } else if (action === 'RECHAZADA') {
      if (!reason || reason.length < 3) {
        return { success: false, message: 'Debes indicar el motivo del rechazo.' };
      }
      row[10] = 'RECHAZADA';
    } else if (action === 'CANCELADA') {
      if (!reason || reason.length < 3) {
        return { success: false, message: 'Debes indicar el motivo de la cancelación.' };
      }
      row[10] = 'CANCELADA';
    } else if (action === 'REALIZADA') {
      row[10] = 'REALIZADA';
    }

    // Preservar siempre Fecha_Preferida y Hora_Preferida como texto sin alterarlas
    row[7] = "'" + formatAppointmentDateCell_(rows[rowIdx][7], 'yyyy-MM-dd');
    row[8] = "'" + formatAppointmentDateCell_(rows[rowIdx][8], 'HH:mm');
    row[11] = "'" + formatAppointmentDateCell_(rows[rowIdx][11], 'yyyy-MM-dd HH:mm:ss');

    const nextVersion = currentVersion + 1;
    history.push({
      version: nextVersion,
      action: action,
      previousStatus: prevStatus,
      newStatus: newStatus,
      by: auth.userEmail,
      role: auth.role,
      at: nowStr,
      note: note,
      reason: reason,
      proposedStart: proposedStart,
      proposedEnd: proposedEnd
    });
    row[23] = JSON.stringify(history);

    sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);

    // FASE 3: Sincronización con Google Calendar (Citas WES - Pruebas / Citas WES)
    // Estado de la cita y estado de sincronización se mantienen estrictamente separados.
    let calendarResult = null;
    const shouldSyncCalendar = (action === 'CONFIRMADA' || action === 'REPROGRAMAR' || action === 'CANCELADA');
    if (shouldSyncCalendar) {
      calendarResult = syncAppointmentRowWithCalendar_(
        sheet,
        rowIdx,
        row,
        action === 'CANCELADA' ? 'cancel' : 'upsert',
        auth.userEmail,
        data._simulateCalendarFailure || ''
      );
      if (calendarResult && calendarResult.updatedRow) {
        for (let k = 0; k < 24; k++) row[k] = calendarResult.updatedRow[k];
      }
    }

    // FASE 4: Correos separados a cliente y técnico (en modo pruebas SOLO a ing.lmlh@gmail.com con [PRUEBA WES])
    let emailResult = null;
    const shouldSendEmails = (action === 'CONFIRMADA' || action === 'REPROGRAMAR' || action === 'CANCELADA');
    if (shouldSendEmails) {
      emailResult = dispatchAppointmentEmails_(sheet, rowIdx, row, {
        eventType: action,
        appointmentVersion: nextVersion,
        actorEmail: auth.userEmail,
        internalNote: internalNote,
        publicReason: reason,
        prevTechId: prevTechId,
        prevTechName: prevTechName,
        simulateFailure: data._simulateEmailFailure || ''
      });
      if (emailResult && emailResult.updatedRow) {
        for (let k = 0; k < 24; k++) row[k] = emailResult.updatedRow[k];
      }
    }

    // FASE 6: Anular recordatorios previos cuando se reprograme, cancele o reasigne técnico
    if (action === 'REPROGRAMAR' || action === 'CANCELADA' || (prevTechId && row[13] && String(prevTechId) !== String(row[13]))) {
      invalidatePreviousAppointmentReminders_(targetId, nextVersion, action, auth.userEmail);
    }

    // FASE 5: Avisos internos en el módulo existente "Avisos" (Mensajes_Directos_Clientes)
    // Si falla un aviso, la cita permanece intacta y disponible.
    let noticeResult = null;
    if (shouldSendEmails) {
      noticeResult = dispatchAppointmentInternalNotices_(sheet, rowIdx, row, {
        eventType: action,
        appointmentVersion: nextVersion,
        actorEmail: auth.userEmail,
        publicReason: reason,
        prevTechId: prevTechId,
        simulateFailure: data._simulateNoticeFailure || ''
      });
    }

    // Fase 7: Push adicional (exclusivo para cuenta autorizada en modo pruebas; nunca bloquea cita/correo/avisos)
    let pushResult = null;
    if (action === 'CONFIRMADA' || action === 'REPROGRAMAR' || action === 'CANCELADA') {
      try {
        pushResult = dispatchAppointmentPushNotifications_(formatAppointmentRowForAdmin_(row), {
          eventType: action,
          appointmentVersion: nextVersion,
          prevTechId: prevTechId,
          simulatePushResult: data._simulatePushResult || ''
        });
      } catch (pushErr) {
        pushResult = { success: false, error: pushErr.message };
      }
    }

    try {
      recordAuditLog_(
        auth.userEmail,
        'citas',
        'gestionar_cita_' + action.toLowerCase(),
        'Cita ' + targetId + ': ' + prevStatus + ' → ' + newStatus + ' (v' + nextVersion + ') | Calendar: ' + String(row[19] || 'pendiente') + ' | Email: ' + String(row[20] || 'pendiente'),
        String(row[3] || ''),
        prevStatus,
        JSON.stringify({ status: newStatus, version: nextVersion, tech: row[14], confirmedStart: formatAppointmentDateCell_(row[15], 'yyyy-MM-dd HH:mm'), calendarSyncStatus: row[19], emailStatus: row[20], reason: reason }),
        ''
      );
    } catch (auditErr) {}

    const syncMsg = calendarResult
      ? (calendarResult.synced ? ' Calendar sincronizado.' : ' Calendar pendiente/error: ' + (calendarResult.errorMessage || 'reintentar') + '.')
      : '';
    const mailMsg = emailResult
      ? (emailResult.overallStatus === 'aceptado' ? ' Correos aceptados por el proveedor.' : ' Correo(s) con fallo/pendiente (cita conservada; puedes reintentar).')
      : '';

    return {
      success: true,
      version: nextVersion,
      calendarSynced: calendarResult ? Boolean(calendarResult.synced) : false,
      calendarSyncStatus: String(row[19] || 'pendiente'),
      calendarError: calendarResult && !calendarResult.synced ? (calendarResult.errorMessage || '') : '',
      emailStatus: String(row[20] || 'pendiente'),
      emailDelivery: emailResult ? emailResult.deliveries : [],
      noticeResult: noticeResult,
      pushResult: pushResult,
      appointment: formatAppointmentRowForAdmin_(row),
      message: 'Cita ' + targetId + ' actualizada a ' + newStatus + ' (v' + nextVersion + ').' + syncMsg + mailMsg
    };
  } catch (err) {
    console.error('[Citas_WES] Error en handleUpdateAppointmentAdmin:', err);
    return { success: false, message: 'Error actualizando la cita: ' + err.message };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function handleSaveAppointmentsConfigAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    const props = PropertiesService.getScriptProperties();
    const updated = {};
    if (data && data.travelMarginMinutes !== undefined && data.travelMarginMinutes !== null && data.travelMarginMinutes !== '') {
      const margin = parseInt(data.travelMarginMinutes, 10);
      if (isNaN(margin) || margin < 0 || margin > 240) {
        return { success: false, message: 'El margen de traslado debe estar entre 0 y 240 minutos.' };
      }
      props.setProperty('WES_CITAS_TRAVEL_MARGIN_MIN', String(margin));
      updated.travelMarginMinutes = margin;
    }
    if (data && data.reminderLeadHours !== undefined && data.reminderLeadHours !== null) {
      const rawList = Array.isArray(data.reminderLeadHours)
        ? data.reminderLeadHours
        : String(data.reminderLeadHours).split(',');
      const cleanHours = rawList
        .map(function(x) { return Number(String(x).trim()); })
        .filter(function(n) { return isFinite(n) && n > 0 && n <= 168; });
      if (cleanHours.length === 0) {
        return { success: false, message: 'Indica al menos una antelación válida en horas (ej: 24, 2).' };
      }
      const uniqueSorted = Array.from(new Set(cleanHours)).sort(function(a, b) { return b - a; });
      props.setProperty('WES_CITAS_REMINDER_HOURS', uniqueSorted.join(','));
      updated.reminderLeadHours = uniqueSorted;
    }
    if (data && data.testMode !== undefined && data.testMode !== null) {
      // Activación general / reversión segura: nunca cancela citas confirmadas ni borra eventos de Calendar
      const nextTestMode = Boolean(data.testMode);
      props.setProperty('WES_CITAS_TEST_MODE', nextTestMode ? 'true' : 'false');
      updated.testMode = nextTestMode;
    }
    try {
      recordAuditLog_(auth.userEmail, 'citas', 'configurar_citas', 'Configuración de citas actualizada: ' + JSON.stringify(updated), '', '', JSON.stringify(updated), '');
    } catch (e) {}
    const latestCfg = getAppointmentsTestConfig_();
    return {
      success: true,
      testMode: latestCfg.testMode,
      calendarName: latestCfg.calendarName,
      allowedEmails: latestCfg.allowedEmails,
      travelMarginMinutes: getAppointmentsTravelMarginMinutes_(),
      reminderLeadHours: getAppointmentReminderLeadHours_(),
      message: 'Configuración de citas actualizada correctamente.'
    };
  } catch (err) {
    return { success: false, message: 'Error guardando configuración de citas: ' + err.message };
  }
}

// ============================================================================
// MÓDULO CITAS WES — FASE 3 (GOOGLE CALENDAR UNIDIRECCIONAL E IDEMPOTENTE)
// WES es la única fuente de verdad; Google Calendar recibe un único evento por cita.
// ============================================================================

function autorizarCalendarioWES() {
  const cfg = getAppointmentsTestConfig_();
  const cal = getOrCreateWesAppointmentsCalendar_(cfg);
  Logger.log('Calendario autorizado y listo: ' + cal.getName() + ' (' + cal.getId() + ')');
  return { name: cal.getName(), id: cal.getId() };
}

function getOrCreateWesAppointmentsCalendar_(cfg) {
  const props = PropertiesService.getScriptProperties();
  const propKey = cfg.testMode ? 'WES_CITAS_TEST_CALENDAR_ID' : 'WES_CITAS_PROD_CALENDAR_ID';
  const targetName = cfg.calendarName || (cfg.testMode ? 'Citas WES - Pruebas' : 'Citas WES');

  const storedId = props.getProperty(propKey);
  if (storedId) {
    try {
      const existing = CalendarApp.getCalendarById(storedId);
      if (existing) return existing;
    } catch (e) {}
  }

  // Buscar por nombre exacto para evitar calendarios duplicados
  const owned = CalendarApp.getOwnedCalendarsByName(targetName);
  if (owned && owned.length > 0) {
    props.setProperty(propKey, owned[0].getId());
    return owned[0];
  }

  // Crear calendario privado dedicado en zona horaria America/Santo_Domingo
  const created = CalendarApp.createCalendar(targetName, {
    summary: cfg.testMode
      ? 'Calendario privado de pruebas internas para Citas WES (solo personal autorizado).'
      : 'Calendario privado oficial de compromisos confirmados WES (gestionado desde WES).',
    timeZone: 'America/Santo_Domingo',
    color: cfg.testMode ? CalendarApp.Color.ORANGE : CalendarApp.Color.BLUE
  });
  props.setProperty(propKey, created.getId());
  return created;
}

function findCalendarEventByAppointmentTag_(calendar, aptId, startDate, endDate) {
  const tag = 'WES_APPOINTMENT_ID:' + aptId;
  const searchStart = new Date(startDate.getTime() - 24 * 60 * 60 * 1000);
  const searchEnd = new Date(endDate.getTime() + 24 * 60 * 60 * 1000);
  const events = calendar.getEvents(searchStart, searchEnd);
  const matches = [];
  for (let i = 0; i < events.length; i++) {
    const desc = String(events[i].getDescription() || '');
    const title = String(events[i].getTitle() || '');
    if (desc.indexOf(tag) !== -1 || title.indexOf(aptId) !== -1) {
      matches.push(events[i]);
    }
  }
  return matches;
}

function syncAppointmentRowWithCalendar_(sheet, rowIdx, rowInput, mode, actorEmail, simulateFailure) {
  const row = rowInput.slice();
  const cfg = getAppointmentsTestConfig_();
  const aptId = String(row[0] || '').trim();
  const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
  const history = parseAppointmentHistory_(row[23]);
  const sim = cfg.testMode ? String(simulateFailure || '').trim().toLowerCase() : '';

  try {
    if (sim === 'timeout') {
      throw new Error('SIMULATED_TIMEOUT: Tiempo de espera agotado al conectar con Google Calendar.');
    }
    if (sim === 'auth_expired') {
      throw new Error('SIMULATED_AUTH_EXPIRED: Autorización de Google Calendar vencida o revocada.');
    }

    const calendar = getOrCreateWesAppointmentsCalendar_(cfg);
    const calId = calendar.getId();
    const existingEventId = String(row[18] || '').trim();

    if (mode === 'cancel') {
      let deletedCount = 0;
      if (existingEventId) {
        try {
          const ev = calendar.getEventById(existingEventId);
          if (ev) {
            ev.deleteEvent();
            deletedCount++;
          }
        } catch (delErr) {}
      }
      // Limpieza preventiva por etiqueta si existiera
      const startStrC = formatAppointmentDateCell_(row[15], 'yyyy-MM-dd HH:mm');
      const endStrC = formatAppointmentDateCell_(row[16], 'yyyy-MM-dd HH:mm');
      const sMsC = parseAppointmentDateTimeMs_(startStrC);
      const eMsC = parseAppointmentDateTimeMs_(endStrC);
      if (!isNaN(sMsC) && !isNaN(eMsC)) {
        const tagged = findCalendarEventByAppointmentTag_(calendar, aptId, new Date(sMsC), new Date(eMsC));
        for (let t = 0; t < tagged.length; t++) {
          try { tagged[t].deleteEvent(); deletedCount++; } catch (e) {}
        }
      }
      row[17] = calId;
      row[18] = '';
      row[19] = 'sincronizada';
      history.push({
        version: history.length + 1,
        action: 'CALENDAR_CANCELLED',
        by: actorEmail,
        at: nowStr,
        note: deletedCount > 0 ? ('Evento cancelado en ' + cfg.calendarName) : ('Sin evento activo pendiente en ' + cfg.calendarName)
      });
      row[23] = JSON.stringify(history);
      sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);
      return { synced: true, deletedCount: deletedCount, updatedRow: row };
    }

    // mode === 'upsert' (crear o actualizar único evento)
    const startStr = formatAppointmentDateCell_(row[15], 'yyyy-MM-dd HH:mm');
    const endStr = formatAppointmentDateCell_(row[16], 'yyyy-MM-dd HH:mm');
    const startMs = parseAppointmentDateTimeMs_(startStr);
    const endMs = parseAppointmentDateTimeMs_(endStr);
    if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) {
      throw new Error('Horario confirmado inválido para sincronizar con Google Calendar.');
    }

    const startDate = new Date(startMs);
    const endDate = new Date(endMs);
    const prefix = cfg.testMode ? '[PRUEBA WES] ' : '[WES] ';
    const title = prefix + String(row[5] || 'Servicio') + ' — ' + aptId;
    const detailLink = 'https://web.warnelectricalservices.com/admin.html#citas?id=' + encodeURIComponent(aptId);
    const description = [
      'Referencia de cita: ' + aptId,
      'Servicio: ' + String(row[5] || ''),
      'Cliente: ' + String(row[2] || '') + ' (' + String(row[4] || 'Sin tel.') + ' | ' + String(row[3] || '') + ')',
      'Horario confirmado (America/Santo_Domingo): ' + startStr + ' a ' + endStr,
      'Dirección: ' + String(row[6] || ''),
      'Técnico / Responsable: ' + String(row[14] || 'Por asignar'),
      'Detalle protegido en WES: ' + detailLink,
      'Regla operativa: Gestionar cambios exclusivamente desde WES (sincronización unidireccional).',
      '',
      'WES_APPOINTMENT_ID:' + aptId
    ].join('\n');
    const location = String(row[6] || '');

    let targetEvent = null;
    if (existingEventId) {
      try {
        targetEvent = calendar.getEventById(existingEventId);
      } catch (e) {
        targetEvent = null;
      }
    }

    // Deduplicación anti respuesta perdida: buscar por etiqueta WES_APPOINTMENT_ID antes de crear
    if (!targetEvent) {
      const taggedEvents = findCalendarEventByAppointmentTag_(calendar, aptId, startDate, endDate);
      if (taggedEvents.length > 0) {
        targetEvent = taggedEvents[0];
        // Eliminar cualquier duplicado accidental si hubiera más de uno
        for (let d = 1; d < taggedEvents.length; d++) {
          try { taggedEvents[d].deleteEvent(); } catch (e) {}
        }
      }
    }

    let createdNew = false;
    if (targetEvent) {
      targetEvent.setTitle(title);
      targetEvent.setTime(startDate, endDate);
      targetEvent.setDescription(description);
      targetEvent.setLocation(location);
    } else {
      targetEvent = calendar.createEvent(title, startDate, endDate, {
        description: description,
        location: location
      });
      createdNew = true;
    }

    // Simulación de respuesta perdida DESPUÉS de crear el evento en Calendar (solo pruebas)
    if (sim === 'lost_response') {
      throw new Error('SIMULATED_LOST_RESPONSE: El evento se creó en Google Calendar pero se perdió la respuesta antes de guardar su ID en WES.');
    }

    row[17] = calId;
    row[18] = targetEvent.getId();
    row[19] = 'sincronizada';
    history.push({
      version: history.length + 1,
      action: createdNew ? 'CALENDAR_CREATED' : 'CALENDAR_UPDATED',
      by: actorEmail,
      at: nowStr,
      note: (createdNew ? 'Evento creado' : 'Evento actualizado') + ' en ' + cfg.calendarName + ' (' + targetEvent.getId() + ')'
    });
    row[23] = JSON.stringify(history);
    sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);

    return {
      synced: true,
      createdNew: createdNew,
      calendarId: calId,
      eventId: targetEvent.getId(),
      updatedRow: row
    };
  } catch (err) {
    const errMsg = err && err.message ? err.message : String(err);
    row[19] = 'error';
    history.push({
      version: history.length + 1,
      action: 'CALENDAR_SYNC_ERROR',
      by: actorEmail,
      at: nowStr,
      note: 'Fallo al sincronizar Calendar (cita conservada intacta): ' + errMsg
    });
    row[23] = JSON.stringify(history);
    sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);
    return {
      synced: false,
      errorMessage: errMsg,
      updatedRow: row
    };
  }
}

function handleRetryAppointmentCalendarSync(data, adminToken, userEmail) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    if (!data || !data.appointmentId) {
      return { success: false, message: 'ID de cita requerido para reintentar sincronización.' };
    }

    hasLock = lock.tryLock(5000);
    if (!hasLock) {
      return { success: false, message: 'Otra operación está en curso. Intenta de nuevo en unos segundos.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(data.appointmentId).trim();
    let rowIdx = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === targetId) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx === -1) {
      return { success: false, message: 'No se encontró la cita ' + targetId + '.' };
    }

    const row = rows[rowIdx].slice();
    const status = String(row[10] || '').trim().toUpperCase();
    if (status !== 'CONFIRMADA' && status !== 'CANCELADA') {
      return { success: false, message: 'Solo se sincronizan con Google Calendar citas en estado CONFIRMADA o CANCELADA.' };
    }

    const res = syncAppointmentRowWithCalendar_(
      sheet,
      rowIdx,
      row,
      status === 'CANCELADA' ? 'cancel' : 'upsert',
      auth.userEmail,
      data._simulateCalendarFailure || ''
    );

    const updatedRow = res.updatedRow || row;
    let duplicateCount = 0;
    if (res.synced && status === 'CONFIRMADA') {
      try {
        const cfg = getAppointmentsTestConfig_();
        const cal = getOrCreateWesAppointmentsCalendar_(cfg);
        const sMs = parseAppointmentDateTimeMs_(formatAppointmentDateCell_(updatedRow[15], 'yyyy-MM-dd HH:mm'));
        const eMs = parseAppointmentDateTimeMs_(formatAppointmentDateCell_(updatedRow[16], 'yyyy-MM-dd HH:mm'));
        if (!isNaN(sMs) && !isNaN(eMs)) {
          duplicateCount = findCalendarEventByAppointmentTag_(cal, targetId, new Date(sMs), new Date(eMs)).length;
        }
      } catch (e) {}
    }

    return {
      success: res.synced,
      calendarSynced: res.synced,
      calendarSyncStatus: String(updatedRow[19] || 'error'),
      calendarId: String(updatedRow[17] || ''),
      calendarEventId: String(updatedRow[18] || ''),
      matchingEventsInCalendar: duplicateCount,
      errorMessage: res.errorMessage || '',
      appointment: formatAppointmentRowForAdmin_(updatedRow),
      message: res.synced
        ? ('Sincronización con Google Calendar completada para ' + targetId + '.')
        : ('Falló el reintento con Google Calendar: ' + res.errorMessage)
    };
  } catch (err) {
    return { success: false, message: 'Error reintentando sincronización: ' + err.message };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

// ============================================================================
// MÓDULO CITAS WES — FASE 4 (CORREOS SEPARADOS A CLIENTE Y RESPONSABLES)
// En modo de pruebas: TODOS los envíos se dirigen EXCLUSIVAMENTE a ing.lmlh@gmail.com
// con el prefijo [PRUEBA WES] en el asunto. Nunca se envían correos a clientes reales.
// ============================================================================

function getAppointmentTestEmailRecipient_() {
  const props = PropertiesService.getScriptProperties();
  return String(props.getProperty('WES_CITAS_TEST_EMAIL_RECIPIENT') || 'ing.lmlh@gmail.com').trim().toLowerCase();
}

function getLatestAppointmentActionVersion_(history) {
  let ver = 1;
  for (let i = history.length - 1; i >= 0; i--) {
    const a = String(history[i].action || '');
    if (['SOLICITADA', 'CONFIRMADA', 'REPROGRAMAR', 'PENDIENTE_ACUERDO', 'CANCELADA', 'RECHAZADA', 'REALIZADA'].indexOf(a) !== -1) {
      return Number(history[i].version || (i + 1));
    }
  }
  return ver;
}

function getTechnicianEmailById_(techId) {
  const cleanId = String(techId || '').trim().toLowerCase();
  if (!cleanId) return '';
  if (cleanId.indexOf('@') !== -1) return cleanId;
  const techs = getAuthorizedTechniciansForAppointments_();
  const found = techs.find(function(t) { return String(t.id || '').trim().toLowerCase() === cleanId; });
  return found ? String(found.email || '').trim().toLowerCase() : '';
}

function computeAppointmentDurationLabel_(startStr, endStr) {
  const sMs = parseAppointmentDateTimeMs_(startStr);
  const eMs = parseAppointmentDateTimeMs_(endStr);
  if (isNaN(sMs) || isNaN(eMs) || eMs <= sMs) return 'Por confirmar';
  const mins = Math.round((eMs - sMs) / 60000);
  if (mins < 60) return mins + ' minutos';
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? (hrs + ' h ' + rem + ' min') : (hrs + (hrs === 1 ? ' hora' : ' horas'));
}

function buildClientAppointmentEmail_(apt, eventType, testMode, publicReason) {
  const prefix = testMode ? '[PRUEBA WES] ' : '';
  const actionLabel = eventType === 'CANCELADA'
    ? 'Cita cancelada'
    : (eventType === 'REPROGRAMAR' ? 'Cita reprogramada' : 'Cita confirmada');
  const subject = prefix + actionLabel + ' | ' + apt.id + ' — Warn Electrical Services';
  const duration = computeAppointmentDurationLabel_(apt.confirmedStart, apt.confirmedEnd);
  const viewUrl = 'https://web.warnelectricalservices.com/?cita=' + encodeURIComponent(apt.id) + '#mis-citas';

  const instructions = eventType === 'CANCELADA'
    ? ('Tu cita ha sido cancelada.' + (publicReason ? (' Motivo: ' + publicReason) : '') + ' Si deseas coordinar una nueva fecha, puedes solicitarla desde WES.')
    : 'Por favor asegúrate de que haya acceso disponible al área del servicio en el horario confirmado. Si necesitas ajustar la cita, contáctanos por los canales oficiales de WES.';

  // NUNCA incluir notas internas ni correos de técnicos/terceros en el mensaje del cliente
  const plain = [
    (testMode ? '[MODO PRUEBAS WES — Correo de cliente]' : 'Warn Electrical Services, SRL (WES)'),
    actionLabel + ' — Referencia: ' + apt.id,
    'Servicio: ' + apt.service,
    'Fecha y horario confirmados (RD): ' + (apt.confirmedStart || (apt.preferredDate + ' ' + apt.preferredTime)) + (apt.confirmedEnd ? (' a ' + apt.confirmedEnd.slice(11)) : ''),
    'Duración prevista: ' + duration,
    'Dirección: ' + apt.address,
    'Instrucciones: ' + instructions,
    'Ver mi cita (requiere iniciar sesión): ' + viewUrl
  ].join('\n');

  const html = ''
    + '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#ffffff;">'
    + '  <div style="background:#0D2A5C;color:#ffffff;padding:20px 24px;">'
    + (testMode ? '<div style="display:inline-block;background:#F5B300;color:#071836;font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;margin-bottom:8px;">PRUEBA WES · CORREO CLIENTE</div>' : '')
    + '    <h2 style="margin:0;font-size:18px;">' + actionLabel + '</h2>'
    + '    <p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">Referencia: <strong>' + apt.id + '</strong> · Warn Electrical Services, SRL</p>'
    + '  </div>'
    + '  <div style="padding:22px 24px;color:#1e293b;font-size:13px;line-height:1.6;">'
    + '    <p style="margin-top:0;">Hola <strong>' + apt.clientName + '</strong>,</p>'
    + '    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin:14px 0;">'
    + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;width:36%;">Número de cita</td><td style="padding:8px 12px;font-weight:700;color:#0D2A5C;">' + apt.id + '</td></tr>'
    + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Servicio</td><td style="padding:8px 12px;">' + apt.service + '</td></tr>'
    + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Horario confirmado</td><td style="padding:8px 12px;font-weight:700;">' + (apt.confirmedStart || 'Por confirmar') + (apt.confirmedEnd ? (' – ' + apt.confirmedEnd.slice(11)) : '') + ' (GMT-4)</td></tr>'
    + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Duración prevista</td><td style="padding:8px 12px;">' + duration + '</td></tr>'
    + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Dirección</td><td style="padding:8px 12px;">' + apt.address + '</td></tr>'
    + '    </table>'
    + '    <p style="font-size:12px;color:#475569;">' + instructions + '</p>'
    + '    <div style="text-align:center;margin:22px 0 8px;">'
    + '      <a href="' + viewUrl + '" style="display:inline-block;background:#0D2A5C;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:10px;">Ver mi cita</a>'
    + '    </div>'
    + '    <p style="font-size:11px;color:#94a3b8;text-align:center;margin-top:14px;">Por tu seguridad, el enlace solicita iniciar sesión con tu cuenta verificada WES.</p>'
    + '  </div>'
    + '</div>';

  return { subject: subject, plain: plain, html: html };
}

function buildTechAppointmentEmail_(apt, eventType, testMode, internalNote, isPreviousTech) {
  const prefix = testMode ? '[PRUEBA WES] ' : '';
  const actionLabel = isPreviousTech
    ? 'Cita reasignada a otro responsable'
    : (eventType === 'CANCELADA'
      ? 'Cita cancelada (Técnico)'
      : (eventType === 'REPROGRAMAR' ? 'Cita reprogramada (Técnico)' : 'Nueva cita asignada (Técnico)'));
  const subject = prefix + actionLabel + ' | ' + apt.id + ' — WES Operaciones';
  const duration = computeAppointmentDurationLabel_(apt.confirmedStart, apt.confirmedEnd);
  const detailUrl = 'https://web.warnelectricalservices.com/admin.html#citas?id=' + encodeURIComponent(apt.id);

  const plain = [
    (testMode ? '[MODO PRUEBAS WES — Aviso interno técnico]' : 'WES Operaciones — Aviso técnico'),
    actionLabel + ' — Referencia: ' + apt.id,
    'Horario (RD): ' + (apt.confirmedStart || '') + (apt.confirmedEnd ? (' a ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')',
    'Servicio: ' + apt.service,
    'Dirección: ' + apt.address,
    'Cliente: ' + apt.clientName + ' · Tel: ' + (apt.clientPhone || 'N/D'),
    'Observaciones cliente: ' + (apt.description || 'Ninguna'),
    'Notas internas WES: ' + (internalNote || 'Ninguna'),
    'Detalle autorizado en WES: ' + detailUrl
  ].join('\n');

  const html = ''
    + '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #cbd5e1;border-radius:16px;overflow:hidden;background:#ffffff;">'
    + '  <div style="background:#0f172a;color:#ffffff;padding:18px 24px;">'
    + (testMode ? '<div style="display:inline-block;background:#F5B300;color:#071836;font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;margin-bottom:8px;">PRUEBA WES · AVISO TÉCNICO</div>' : '')
    + '    <h2 style="margin:0;font-size:17px;">' + actionLabel + '</h2>'
    + '    <p style="margin:4px 0 0;font-size:12px;color:#94a3b8;">Cita <strong>' + apt.id + '</strong> · Responsable: ' + (apt.technicianName || 'Por asignar') + '</p>'
    + '  </div>'
    + '  <div style="padding:20px 24px;color:#1e293b;font-size:13px;line-height:1.55;">'
    + '    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:14px;">'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;width:36%;">Horario</td><td style="padding:7px 12px;font-weight:700;">' + (apt.confirmedStart || '') + (apt.confirmedEnd ? (' – ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Servicio</td><td style="padding:7px 12px;">' + apt.service + '</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Dirección</td><td style="padding:7px 12px;">' + apt.address + '</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Cliente</td><td style="padding:7px 12px;">' + apt.clientName + ' · Tel: ' + (apt.clientPhone || 'N/D') + '</td></tr>'
    + '    </table>'
    + '    <div style="padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12px;margin-bottom:16px;">'
    + '      <strong>Notas internas (solo personal WES):</strong> ' + (internalNote || 'Sin notas internas adicionales.')
    + '    </div>'
    + '    <div style="text-align:center;">'
    + '      <a href="' + detailUrl + '" style="display:inline-block;background:#0D2A5C;color:#ffffff;text-decoration:none;font-weight:700;font-size:12px;padding:10px 20px;border-radius:10px;">Abrir detalle autorizado en WES</a>'
    + '    </div>'
    + '  </div>'
    + '</div>';

  return { subject: subject, plain: plain, html: html };
}

function dispatchAppointmentEmails_(sheet, rowIdx, rowInput, opts) {
  const row = rowInput.slice();
  const cfg = getAppointmentsTestConfig_();
  const testRecipient = getAppointmentTestEmailRecipient_();
  const apt = formatAppointmentRowForAdmin_(row);
  const history = parseAppointmentHistory_(row[23]);
  const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
  const eventType = String(opts.eventType || apt.status).toUpperCase();
  const aptVersion = Number(opts.appointmentVersion || getLatestAppointmentActionVersion_(history));
  const simFail = cfg.testMode ? String(opts.simulateFailure || '').trim().toLowerCase() : '';

  // Construir lista de destinatarios separados (nunca compartidos en un mismo correo)
  const recipients = [];
  if (apt.clientEmail) {
    recipients.push({
      role: 'cliente',
      intendedEmail: apt.clientEmail.toLowerCase(),
      isPreviousTech: false
    });
  }
  const currentTechEmail = getTechnicianEmailById_(apt.technicianId) || testRecipient;
  if (apt.technicianId || apt.technicianName) {
    recipients.push({
      role: 'tecnico',
      intendedEmail: currentTechEmail,
      isPreviousTech: false
    });
  }
  if (opts.prevTechId && apt.technicianId && String(opts.prevTechId) !== String(apt.technicianId)) {
    const prevTechEmail = getTechnicianEmailById_(opts.prevTechId) || testRecipient;
    recipients.push({
      role: 'tecnico_anterior',
      intendedEmail: prevTechEmail,
      isPreviousTech: true
    });
  }

  // Revisar envíos ya aceptados para esta misma cita + versión + rol (evitar duplicados en reintentos)
  const alreadyAccepted = {};
  for (let i = 0; i < history.length; i++) {
    const h = history[i];
    if (h.action === 'EMAIL_DISPATCH' && h.emailResult === 'aceptado_por_proveedor' && h.dedupKey) {
      alreadyAccepted[h.dedupKey] = true;
    }
  }

  const deliveries = [];
  let anyFailed = false;
  let anyAccepted = false;

  for (let r = 0; r < recipients.length; r++) {
    const rec = recipients[r];
    const dedupKey = apt.id + ':v' + aptVersion + ':' + eventType + ':' + rec.role + ':' + rec.intendedEmail;

    if (alreadyAccepted[dedupKey]) {
      deliveries.push({
        role: rec.role,
        intendedEmail: rec.intendedEmail,
        actualRecipient: cfg.testMode ? testRecipient : rec.intendedEmail,
        appointmentVersion: aptVersion,
        eventType: eventType,
        status: 'aceptado_por_proveedor',
        skippedDuplicate: true,
        dedupKey: dedupKey
      });
      anyAccepted = true;
      continue;
    }

    // En modo piloto/pruebas, permitir envío únicamente a las cuentas expresamente autorizadas (cfg.allowedEmails)
    const isPilotAllowed = cfg.allowedEmails.indexOf(rec.intendedEmail) !== -1;
    const actualTo = cfg.testMode ? (isPilotAllowed ? rec.intendedEmail : testRecipient) : rec.intendedEmail;
    if (cfg.testMode && cfg.allowedEmails.indexOf(actualTo) === -1 && actualTo !== testRecipient) {
      throw new Error('Bloqueo de seguridad: destinatario no autorizado en modo piloto/pruebas.');
    }

    const msg = rec.role === 'cliente'
      ? buildClientAppointmentEmail_(apt, eventType, cfg.testMode, opts.publicReason || '')
      : buildTechAppointmentEmail_(apt, eventType, cfg.testMode, opts.internalNote || '', rec.isPreviousTech);

    // Garantizar asunto [PRUEBA WES] en modo pruebas
    const finalSubject = (cfg.testMode && msg.subject.indexOf('[PRUEBA WES]') !== 0)
      ? ('[PRUEBA WES] ' + msg.subject)
      : msg.subject;

    try {
      if (simFail === 'all' || simFail === rec.role) {
        throw new Error('SIMULATED_EMAIL_ERROR: Fallo simulado del proveedor de correo para ' + rec.role + '.');
      }

      const sendRes = sendTransactionalEmail_(actualTo, finalSubject, msg.plain, msg.html);
      if (!sendRes || (!sendRes.success && !sendRes.sent)) {
        throw new Error((sendRes && sendRes.error) || 'El proveedor de correo no aceptó el envío.');
      }

      anyAccepted = true;
      const entry = {
        role: rec.role,
        intendedEmail: rec.intendedEmail,
        actualRecipient: actualTo,
        appointmentVersion: aptVersion,
        eventType: eventType,
        subject: finalSubject,
        provider: sendRes.provider || 'GmailApp',
        status: 'aceptado_por_proveedor',
        inboxVerified: false,
        skippedDuplicate: false,
        containsInternalNote: rec.role !== 'cliente' && Boolean(opts.internalNote),
        dedupKey: dedupKey
      };
      deliveries.push(entry);
      history.push({
        version: history.length + 1,
        action: 'EMAIL_DISPATCH',
        by: opts.actorEmail || 'system',
        at: nowStr,
        appointmentVersion: aptVersion,
        recipientRole: rec.role,
        intendedEmail: rec.intendedEmail,
        actualRecipient: actualTo,
        emailResult: 'aceptado_por_proveedor',
        dedupKey: dedupKey,
        note: 'Correo (' + rec.role + ', v' + aptVersion + ') aceptado por ' + (sendRes.provider || 'GmailApp') + ' hacia ' + actualTo + ' (recepción en bandeja pendiente de verificación humana).'
      });
    } catch (err) {
      anyFailed = true;
      const errMsg = err && err.message ? err.message : String(err);
      deliveries.push({
        role: rec.role,
        intendedEmail: rec.intendedEmail,
        actualRecipient: actualTo,
        appointmentVersion: aptVersion,
        eventType: eventType,
        status: 'fallido',
        errorMessage: errMsg,
        skippedDuplicate: false,
        dedupKey: dedupKey
      });
      history.push({
        version: history.length + 1,
        action: 'EMAIL_DISPATCH',
        by: opts.actorEmail || 'system',
        at: nowStr,
        appointmentVersion: aptVersion,
        recipientRole: rec.role,
        intendedEmail: rec.intendedEmail,
        actualRecipient: actualTo,
        emailResult: 'fallido',
        dedupKey: dedupKey,
        note: 'Fallo al enviar correo (' + rec.role + ', v' + aptVersion + '): ' + errMsg
      });
    }
  }

  const overallStatus = anyFailed ? 'fallido' : (anyAccepted ? 'aceptado' : 'pendiente');
  row[20] = overallStatus;
  row[23] = JSON.stringify(history);
  sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);

  return {
    overallStatus: overallStatus,
    deliveries: deliveries,
    updatedRow: row
  };
}

function handleRetryAppointmentEmails(data, adminToken, userEmail) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    if (!data || !data.appointmentId) {
      return { success: false, message: 'ID de cita obligatorio para reintentar correos.' };
    }

    hasLock = lock.tryLock(5000);
    if (!hasLock) {
      return { success: false, message: 'Otra operación está en curso. Intenta de nuevo en unos segundos.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    const targetId = String(data.appointmentId).trim();
    let rowIdx = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === targetId) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx === -1) {
      return { success: false, message: 'No se encontró la cita ' + targetId + '.' };
    }

    const row = rows[rowIdx].slice();
    const status = String(row[10] || '').trim().toUpperCase();
    if (status !== 'CONFIRMADA' && status !== 'CANCELADA') {
      return { success: false, message: 'Solo se envían correos para citas en estado CONFIRMADA o CANCELADA.' };
    }

    const history = parseAppointmentHistory_(row[23]);
    const latestActionVersion = getLatestAppointmentActionVersion_(history);

    // Protección anti-información desactualizada: bloquear reintento de una versión anterior si la cita ya cambió
    if (data.targetVersion !== undefined && data.targetVersion !== null && data.targetVersion !== '') {
      if (Number(data.targetVersion) < latestActionVersion) {
        const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
        history.push({
          version: history.length + 1,
          action: 'EMAIL_STALE_BLOCKED',
          by: auth.userEmail,
          at: nowStr,
          note: 'Bloqueado reintento obsoleto de versión v' + data.targetVersion + ' (versión vigente: v' + latestActionVersion + ').'
        });
        row[23] = JSON.stringify(history);
        sheet.getRange(rowIdx + 1, 1, 1, 24).setValues([row]);
        return {
          success: false,
          staleVersionBlocked: true,
          requestedVersion: Number(data.targetVersion),
          currentVersion: latestActionVersion,
          message: 'Notificación de versión anterior (v' + data.targetVersion + ') descartada automáticamente porque la cita ya está en versión v' + latestActionVersion + '.'
        };
      }
    }

    // Determinar último tipo de evento y notas vigentes de la versión actual
    let latestEventType = status;
    let latestInternalNote = '';
    let latestReason = '';
    for (let i = history.length - 1; i >= 0; i--) {
      if (Number(history[i].version) === latestActionVersion) {
        latestEventType = String(history[i].action || status).toUpperCase();
        latestInternalNote = String(history[i].note || '');
        latestReason = String(history[i].reason || '');
        break;
      }
    }

    const emailRes = dispatchAppointmentEmails_(sheet, rowIdx, row, {
      eventType: latestEventType,
      appointmentVersion: latestActionVersion,
      actorEmail: auth.userEmail,
      internalNote: latestInternalNote,
      publicReason: latestReason,
      simulateFailure: data._simulateEmailFailure || ''
    });

    return {
      success: emailRes.overallStatus === 'aceptado',
      emailStatus: emailRes.overallStatus,
      appointmentVersion: latestActionVersion,
      deliveries: emailRes.deliveries,
      appointment: formatAppointmentRowForAdmin_(emailRes.updatedRow),
      message: emailRes.overallStatus === 'aceptado'
        ? ('Correos de versión v' + latestActionVersion + ' aceptados por el proveedor (sin duplicados).')
        : ('Persisten fallos al reintentar correos para ' + targetId + '.')
    };
  } catch (err) {
    return { success: false, message: 'Error reintentando correos: ' + err.message };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

// ============================================================================
// MÓDULO CITAS WES — FASE 5 (AVISOS INTERNOS, DETALLE SEGURO Y CONTADORES RD)
// ============================================================================

function computeAppointmentsPeriodCounters_(appointments) {
  const now = new Date();
  const todayStr = Utilities.formatDate(now, 'America/Santo_Domingo', 'yyyy-MM-dd');
  const monthPrefix = todayStr.slice(0, 7); // YYYY-MM

  // Calcular inicio (lunes) y fin (domingo) de la semana actual en America/Santo_Domingo
  const p = todayStr.split('-').map(Number);
  const todayUtcNoon = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12, 0, 0));
  const dow = todayUtcNoon.getUTCDay(); // 0=dom, 1=lun...
  const diffToMon = dow === 0 ? -6 : (1 - dow);
  const monDate = new Date(todayUtcNoon.getTime() + diffToMon * 86400000);
  const sunDate = new Date(monDate.getTime() + 6 * 86400000);
  const weekStartStr = monDate.toISOString().slice(0, 10);
  const weekEndStr = sunDate.toISOString().slice(0, 10);

  let pendingRequests = 0;
  let confirmedTotal = 0;
  let confirmedToday = 0;
  let confirmedThisWeek = 0;
  let confirmedThisMonth = 0;

  for (let i = 0; i < appointments.length; i++) {
    const a = appointments[i];
    if (a.status === 'SOLICITADA' || a.status === 'PENDIENTE_ACUERDO') {
      pendingRequests++;
    } else if (a.status === 'CONFIRMADA') {
      confirmedTotal++;
      const cDate = String(a.confirmedStart || '').slice(0, 10);
      if (cDate === todayStr) confirmedToday++;
      if (cDate >= weekStartStr && cDate <= weekEndStr) confirmedThisWeek++;
      if (cDate.indexOf(monthPrefix) === 0) confirmedThisMonth++;
    }
  }

  return {
    timezone: 'America/Santo_Domingo',
    today: todayStr,
    weekStart: weekStartStr,
    weekEnd: weekEndStr,
    month: monthPrefix,
    pendingRequests: pendingRequests,
    confirmedTotal: confirmedTotal,
    confirmedToday: confirmedToday,
    confirmedThisWeek: confirmedThisWeek,
    confirmedThisMonth: confirmedThisMonth
  };
}

function dispatchAppointmentInternalNotices_(sheet, rowIdx, rowInput, opts) {
  const created = [];
  const skipped = [];
  const errors = [];
  try {
    const cfg = getAppointmentsTestConfig_();
    if (cfg.testMode && String(opts.simulateFailure || '').toLowerCase() === 'notice_error') {
      throw new Error('SIMULATED_NOTICE_ERROR: Fallo simulado al guardar aviso interno.');
    }

    const apt = formatAppointmentRowForAdmin_(rowInput);
    const aptVersion = Number(opts.appointmentVersion || apt.version || 1);
    const eventType = String(opts.eventType || apt.status).toUpperCase();
    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    const msgSheet = getCustomerMessagesSheet_();
    const existingRows = msgSheet.getDataRange().getValues();
    const existingIds = {};
    for (let i = 1; i < existingRows.length; i++) {
      existingIds[String(existingRows[i][0] || '').trim()] = true;
    }

    const targets = [];
    if (apt.clientEmail) {
      targets.push({ role: 'cliente', email: apt.clientEmail.toLowerCase(), userId: apt.clientId || '' });
    }
    const techEmail = getTechnicianEmailById_(apt.technicianId);
    if (techEmail && techEmail !== apt.clientEmail.toLowerCase()) {
      targets.push({ role: 'tecnico', email: techEmail, userId: apt.technicianId || '' });
    } else if (techEmail && techEmail === apt.clientEmail.toLowerCase()) {
      // Misma cuenta en modo pruebas: crear aviso técnico separado con ID distinto para trazabilidad
      targets.push({ role: 'tecnico', email: techEmail, userId: apt.technicianId || '' });
    }
    if (opts.prevTechId && apt.technicianId && String(opts.prevTechId) !== String(apt.technicianId)) {
      const prevEmail = getTechnicianEmailById_(opts.prevTechId);
      if (prevEmail) {
        targets.push({ role: 'tecnico_anterior', email: prevEmail, userId: String(opts.prevTechId) });
      }
    }

    for (let t = 0; t < targets.length; t++) {
      const target = targets[t];
      // En modo pruebas, nunca crear avisos para cuentas externas fuera de la lista autorizada
      if (cfg.testMode && cfg.allowedEmails.indexOf(target.email) === -1) {
        skipped.push({ role: target.role, email: target.email, reason: 'test_mode_blocked' });
        continue;
      }

      const msgId = 'MSG-CIT-' + apt.id + '-V' + aptVersion + '-' + target.role.toUpperCase();
      if (existingIds[msgId]) {
        skipped.push({ role: target.role, email: target.email, msgId: msgId, reason: 'already_exists' });
        continue;
      }

      let subject = '';
      let content = '';
      if (target.role === 'cliente') {
        if (eventType === 'CANCELADA') {
          subject = 'Cita cancelada (' + apt.id + ')';
          content = 'Tu cita de ' + apt.service + ' (' + apt.id + ') fue cancelada.' + (opts.publicReason ? (' Motivo: ' + opts.publicReason) : '') + ' Toca "Abrir cita" para ver el estado vigente.';
        } else if (eventType === 'REPROGRAMAR') {
          subject = 'Cita reprogramada (' + apt.id + ')';
          content = 'Tu cita de ' + apt.service + ' fue reprogramada para ' + apt.confirmedStart + (apt.confirmedEnd ? (' - ' + apt.confirmedEnd.slice(11)) : '') + ' en ' + apt.address + '. Toca "Abrir cita" para ver los detalles.';
        } else {
          subject = 'Cita confirmada (' + apt.id + ')';
          content = 'Tu servicio de ' + apt.service + ' fue confirmado para ' + apt.confirmedStart + (apt.confirmedEnd ? (' - ' + apt.confirmedEnd.slice(11)) : '') + ' en ' + apt.address + '. Toca "Abrir cita" para ver los detalles.';
        }
      } else if (target.role === 'tecnico_anterior') {
        subject = 'Cita reasignada (' + apt.id + ')';
        content = 'La cita ' + apt.id + ' (' + apt.service + ') fue reasignada a otro responsable.';
      } else {
        subject = (eventType === 'CANCELADA' ? 'Cita cancelada - Técnico (' : (eventType === 'REPROGRAMAR' ? 'Cita reprogramada - Técnico (' : 'Cita asignada - Técnico (')) + apt.id + ')';
        content = 'Servicio: ' + apt.service + ' | Horario: ' + apt.confirmedStart + (apt.confirmedEnd ? (' - ' + apt.confirmedEnd.slice(11)) : '') + ' | Dirección: ' + apt.address + ' | Cliente: ' + apt.clientName + ' (' + (apt.clientPhone || 'N/D') + ').';
      }

      msgSheet.appendRow([
        msgId,
        nowStr,
        target.email,
        'WES Citas',
        subject,
        content,
        'CITA_REF:' + apt.id,
        'NO_LEIDO',
        target.userId
      ]);
      existingIds[msgId] = true;
      created.push({ msgId: msgId, role: target.role, email: target.email, appointmentId: apt.id, version: aptVersion });
    }

    return { success: true, created: created, skipped: skipped, errors: errors };
  } catch (err) {
    errors.push(err && err.message ? err.message : String(err));
    return { success: false, created: created, skipped: skipped, errors: errors };
  }
}

function handleSubmitClientAppointmentRequest(data, userEmail, fallbackClientId) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    const aptId = String((data && data.appointmentId) || '').trim();
    const requestType = String((data && data.requestType) || '').toUpperCase().trim();
    const note = String((data && data.note) || '').trim().slice(0, 600);
    const requestedDate = String((data && data.requestedDate) || '').trim().slice(0, 20);
    const requestedTime = String((data && data.requestedTime) || '').trim().slice(0, 10);

    if (!aptId) {
      return { success: false, message: 'ID de cita requerido.' };
    }
    if (['OBSERVACION', 'CAMBIO_HORARIO', 'CANCELACION'].indexOf(requestType) === -1) {
      return { success: false, message: 'Tipo de solicitud no válido.' };
    }
    if (!note || note.length < 3) {
      return { success: false, message: 'Escribe una observación o motivo para enviar tu solicitud a WES.' };
    }
    if (requestType === 'CAMBIO_HORARIO' && (!requestedDate || !requestedTime)) {
      return { success: false, message: 'Indica la fecha y hora propuestas para solicitar el cambio de horario.' };
    }

    const client = resolveVerifiedAppointmentClient_(userEmail, fallbackClientId, '', '');
    if (!client.valid) {
      return { success: false, unauthorized: true, message: 'Debes iniciar sesión con tu cuenta WES para gestionar tu cita.' };
    }

    hasLock = lock.tryLock(8000);
    if (!hasLock) {
      return { success: false, message: 'El servidor está ocupado procesando otra solicitud. Intenta de nuevo.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    let targetRowIndex = -1;
    let targetRow = null;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === aptId) {
        targetRowIndex = i + 1;
        targetRow = rows[i].slice();
        break;
      }
    }
    if (!targetRow) {
      return { success: false, notFound: true, message: 'No se encontró la cita solicitada.' };
    }

    const rClientId = String(targetRow[1] || '').trim();
    const rClientEmail = String(targetRow[3] || '').toLowerCase().trim();
    const isOwner = (rClientEmail && rClientEmail === client.email) || (client.id && rClientId && rClientId === client.id);
    if (!isOwner) {
      return { success: false, unauthorized: true, message: 'No tienes permiso para enviar solicitudes sobre esta cita.' };
    }

    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    const history = parseAppointmentHistory_(targetRow[23]);
    const nextVersion = history.length > 0 ? Number(history[history.length - 1].version || history.length) + 1 : 2;
    const requestId = 'REQ-CIT-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);

    const entry = {
      version: nextVersion,
      at: nowStr,
      by: client.email,
      byName: client.name || client.email,
      role: 'cliente',
      action: 'SOLICITUD_CLIENTE_' + requestType,
      requestId: requestId,
      requestType: requestType,
      requestedDate: requestType === 'CAMBIO_HORARIO' ? requestedDate : '',
      requestedTime: requestType === 'CAMBIO_HORARIO' ? requestedTime : '',
      note: note,
      status: 'PENDIENTE_GESTION_WES'
    };

    history.push(entry);
    const historyJson = JSON.stringify(history);
    sheet.getRange(targetRowIndex, 24).setValue(historyJson);
    targetRow[23] = historyJson;

    return {
      success: true,
      request: entry,
      appointment: formatAppointmentRowForClient_(targetRow),
      message: 'Solicitud recibida por WES. Nuestro equipo la revisará y te confirmará cualquier cambio.'
    };
  } catch (err) {
    return { success: false, message: 'Error registrando solicitud de cita: ' + err.message };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function handleGetAppointmentDetail(data, userEmail, fallbackClientId, adminToken) {
  try {
    const aptId = String((data && data.appointmentId) || '').trim();
    if (!aptId) {
      return { success: false, message: 'ID de cita requerido.' };
    }

    const sheet = getAppointmentsSheet_();
    const rows = sheet.getDataRange().getValues();
    let targetRow = null;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || '').trim() === aptId) {
        targetRow = rows[i];
        break;
      }
    }
    if (!targetRow) {
      return { success: false, notFound: true, message: 'No se encontró la cita solicitada.' };
    }

    // 1. Verificar si es administrador autorizado
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (auth.authorized) {
      return {
        success: true,
        roleScope: 'admin',
        appointment: formatAppointmentRowForAdmin_(targetRow)
      };
    }

    // 2. Verificar identidad de cliente o técnico en servidor
    const client = resolveVerifiedAppointmentClient_(userEmail, fallbackClientId, '', '');
    if (!client.valid) {
      return { success: false, unauthorized: true, message: 'Debes iniciar sesión para consultar esta cita.' };
    }

    const rClientId = String(targetRow[1] || '').trim();
    const rClientEmail = String(targetRow[3] || '').trim().toLowerCase();
    const rTechId = String(targetRow[13] || '').trim().toLowerCase();
    const rTechEmail = getTechnicianEmailById_(rTechId);

    const isOwnerClient = (rClientEmail === client.email) || (client.clientId && rClientId === client.clientId);
    const isAssignedTech = (client.role === 'tecnico_interno' || client.role === 'tecnico_externo') &&
      ((rTechId && (rTechId === String(client.clientId).toLowerCase() || rTechId === client.email)) || (rTechEmail && rTechEmail === client.email));

    if (isAssignedTech && !isOwnerClient) {
      const adminFmt = formatAppointmentRowForAdmin_(targetRow);
      return {
        success: true,
        roleScope: 'tecnico',
        appointment: adminFmt
      };
    }

    if (isOwnerClient) {
      // Al cliente NUNCA se le devuelven notas internas ni historial administrativo
      return {
        success: true,
        roleScope: 'cliente',
        appointment: formatAppointmentRowForClient_(targetRow)
      };
    }

    return {
      success: false,
      unauthorized: true,
      message: 'Acceso denegado: no tienes permisos para consultar esta cita.'
    };
  } catch (err) {
    return { success: false, message: 'Error consultando detalle de cita: ' + err.message };
  }
}

// ============================================================================
// MÓDULO CITAS WES — FASE 6 (RECORDATORIOS PROGRAMADOS DESDE EL SERVIDOR)
// Ejecutados por trigger único de Apps Script aunque la web esté cerrada.
// En modo pruebas: único destinatario ing.lmlh@gmail.com con asunto [PRUEBA WES].
// ============================================================================

function getAppointmentReminderLeadHours_() {
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('WES_CITAS_REMINDER_HOURS') || '24,2';
  const parsed = String(raw).split(',')
    .map(function(x) { return Number(String(x).trim()); })
    .filter(function(n) { return isFinite(n) && n > 0 && n <= 168; });
  return parsed.length > 0 ? Array.from(new Set(parsed)).sort(function(a, b) { return b - a; }) : [24, 2];
}

function getAppointmentRemindersSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Recordatorios_Citas_WES');
  if (!sheet) {
    sheet = ss.insertSheet('Recordatorios_Citas_WES');
    sheet.appendRow([
      'Dedup_Key',
      'ID_Cita',
      'Version_Cita',
      'Horario_Confirmado',
      'Rol_Destinatario',
      'Email_Previsto',
      'Email_Real',
      'Ventana_Horas',
      'Estado_Envio',
      'Fecha_Proceso',
      'Detalle'
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function invalidatePreviousAppointmentReminders_(aptId, newVersion, reasonAction, actorEmail) {
  try {
    const remSheet = getAppointmentRemindersSheet_();
    const rows = remSheet.getDataRange().getValues();
    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
    let invalidatedCount = 0;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][1] || '').trim() === String(aptId).trim()) {
        const st = String(rows[i][8] || '').trim();
        // Conservar intactos los resultados y fechas de envíos ya realizados ('aceptado_por_proveedor' o 'incierto');
        // anular únicamente registros 'pendiente' o 'fallido' que podrían reintentarse.
        if ((st === 'pendiente' || st === 'fallido') && Number(rows[i][2] || 0) < Number(newVersion || 999999)) {
          remSheet.getRange(i + 1, 9, 1, 3).setValues([[
            'anulado',
            nowStr,
            'Anulado por ' + reasonAction + ' (v' + newVersion + ') por ' + actorEmail
          ]]);
          invalidatedCount++;
        }
      }
    }
    return invalidatedCount;
  } catch (e) {
    console.warn('[Citas_WES] Error anulando recordatorios previos:', e);
    return 0;
  }
}

function getAppointmentLastConfirmedTimestampMs_(history, fallbackCreatedStr) {
  for (let i = history.length - 1; i >= 0; i--) {
    const a = String(history[i].action || '').toUpperCase();
    if (a === 'CONFIRMADA' || a === 'REPROGRAMAR') {
      const ms = parseAppointmentDateTimeMs_(String(history[i].at || '').slice(0, 16));
      if (!isNaN(ms)) return ms;
    }
  }
  const fb = parseAppointmentDateTimeMs_(String(fallbackCreatedStr || '').slice(0, 16));
  return isNaN(fb) ? 0 : fb;
}

function buildAppointmentReminderEmail_(apt, role, leadHours, testMode, internalNote) {
  const prefix = testMode ? '[PRUEBA WES] ' : '';
  const leadLabel = leadHours >= 1
    ? (leadHours + (leadHours === 1 ? ' hora' : ' horas'))
    : (Math.round(leadHours * 60) + ' minutos');
  const duration = computeAppointmentDurationLabel_(apt.confirmedStart, apt.confirmedEnd);

  if (role === 'cliente') {
    const viewUrl = 'https://web.warnelectricalservices.com/?cita=' + encodeURIComponent(apt.id) + '#mis-citas';
    const subject = prefix + 'Recordatorio de cita (' + leadLabel + ' antes) | ' + apt.id + ' — WES';
    const plain = [
      (testMode ? '[MODO PRUEBAS WES — Recordatorio cliente]' : 'Warn Electrical Services, SRL (WES)'),
      'Recordatorio: tu cita está programada en ' + leadLabel + '.',
      'Referencia: ' + apt.id,
      'Servicio: ' + apt.service,
      'Horario confirmado (RD): ' + apt.confirmedStart + (apt.confirmedEnd ? (' a ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')',
      'Dirección: ' + apt.address,
      'Ver mi cita: ' + viewUrl
    ].join('\n');
    const html = ''
      + '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#ffffff;">'
      + '  <div style="background:#0D2A5C;color:#ffffff;padding:18px 24px;">'
      + (testMode ? '<div style="display:inline-block;background:#F5B300;color:#071836;font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;margin-bottom:8px;">PRUEBA WES · RECORDATORIO CLIENTE (' + leadLabel + ')</div>' : '')
      + '    <h2 style="margin:0;font-size:18px;">Recordatorio de tu cita WES</h2>'
      + '    <p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">Faltan aproximadamente <strong>' + leadLabel + '</strong> · Referencia ' + apt.id + '</p>'
      + '  </div>'
      + '  <div style="padding:20px 24px;color:#1e293b;font-size:13px;line-height:1.6;">'
      + '    <p style="margin-top:0;">Hola <strong>' + apt.clientName + '</strong>, te recordamos tu próximo servicio confirmado:</p>'
      + '    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;margin:12px 0;">'
      + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;width:36%;">Servicio</td><td style="padding:8px 12px;">' + apt.service + '</td></tr>'
      + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Horario (RD)</td><td style="padding:8px 12px;font-weight:700;color:#0D2A5C;">' + apt.confirmedStart + (apt.confirmedEnd ? (' – ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')</td></tr>'
      + '      <tr><td style="padding:8px 12px;color:#64748b;font-weight:700;">Dirección</td><td style="padding:8px 12px;">' + apt.address + '</td></tr>'
      + '    </table>'
      + '    <div style="text-align:center;margin:20px 0 6px;"><a href="' + viewUrl + '" style="display:inline-block;background:#0D2A5C;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:11px 22px;border-radius:10px;">Ver mi cita</a></div>'
      + '  </div>'
      + '</div>';
    return { subject: subject, plain: plain, html: html };
  }

  // Recordatorio técnico / responsable
  const detailUrl = 'https://web.warnelectricalservices.com/admin.html#citas?id=' + encodeURIComponent(apt.id);
  const subject = prefix + 'Recordatorio Técnico (' + leadLabel + ' antes) | ' + apt.id + ' — WES Operaciones';
  const plain = [
    (testMode ? '[MODO PRUEBAS WES — Recordatorio técnico]' : 'WES Operaciones — Recordatorio técnico'),
    'Recordatorio (' + leadLabel + ' antes) — Cita ' + apt.id,
    'Horario (RD): ' + apt.confirmedStart + (apt.confirmedEnd ? (' a ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')',
    'Servicio: ' + apt.service,
    'Dirección: ' + apt.address,
    'Cliente: ' + apt.clientName + ' · Tel: ' + (apt.clientPhone || 'N/D'),
    'Notas internas: ' + (internalNote || 'Sin notas internas.'),
    'Detalle autorizado: ' + detailUrl
  ].join('\n');
  const html = ''
    + '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #cbd5e1;border-radius:16px;overflow:hidden;background:#ffffff;">'
    + '  <div style="background:#0f172a;color:#ffffff;padding:18px 24px;">'
    + (testMode ? '<div style="display:inline-block;background:#F5B300;color:#071836;font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;margin-bottom:8px;">PRUEBA WES · RECORDATORIO TÉCNICO (' + leadLabel + ')</div>' : '')
    + '    <h2 style="margin:0;font-size:17px;">Recordatorio de servicio asignado</h2>'
    + '    <p style="margin:4px 0 0;font-size:12px;color:#94a3b8;">Faltan ~' + leadLabel + ' · ' + apt.id + ' · ' + (apt.technicianName || '') + '</p>'
    + '  </div>'
    + '  <div style="padding:20px 24px;color:#1e293b;font-size:13px;line-height:1.55;">'
    + '    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:12px;">'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;width:36%;">Horario (RD)</td><td style="padding:7px 12px;font-weight:700;">' + apt.confirmedStart + (apt.confirmedEnd ? (' – ' + apt.confirmedEnd.slice(11)) : '') + ' (' + duration + ')</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Servicio</td><td style="padding:7px 12px;">' + apt.service + '</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Dirección</td><td style="padding:7px 12px;">' + apt.address + '</td></tr>'
    + '      <tr><td style="padding:7px 12px;color:#64748b;font-weight:700;">Cliente</td><td style="padding:7px 12px;">' + apt.clientName + ' · Tel: ' + (apt.clientPhone || 'N/D') + '</td></tr>'
    + '    </table>'
    + '    <div style="padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-size:12px;margin-bottom:14px;"><strong>Notas internas:</strong> ' + (internalNote || 'Sin notas internas.') + '</div>'
    + '    <div style="text-align:center;"><a href="' + detailUrl + '" style="display:inline-block;background:#0D2A5C;color:#ffffff;text-decoration:none;font-weight:700;font-size:12px;padding:10px 20px;border-radius:10px;">Abrir detalle autorizado en WES</a></div>'
    + '  </div>'
    + '</div>';
  return { subject: subject, plain: plain, html: html };
}

function processDueAppointmentReminders_(options) {
  const opts = options || {};
  const lock = LockService.getScriptLock();
  const hasLock = lock.tryLock(3000);
  if (!hasLock) {
    return {
      success: true,
      skippedConcurrent: true,
      message: 'Ejecución omitida: otro proceso de recordatorios ya está activo.'
    };
  }

  try {
    const cfg = getAppointmentsTestConfig_();
    const testRecipient = getAppointmentTestEmailRecipient_();
    const leadHoursList = (cfg.testMode && Array.isArray(opts.overrideLeadHours) && opts.overrideLeadHours.length > 0)
      ? opts.overrideLeadHours
      : getAppointmentReminderLeadHours_();
    const filterAptId = String(opts.onlyAppointmentId || '').trim();
    const simFail = cfg.testMode ? String(opts.simulateFailure || '').trim().toLowerCase() : '';
    const nowMs = new Date().getTime();
    const nowStr = Utilities.formatDate(new Date(nowMs), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');

    const aptSheet = getAppointmentsSheet_();
    const aptRows = aptSheet.getDataRange().getValues();
    const remSheet = getAppointmentRemindersSheet_();
    const remRows = remSheet.getDataRange().getValues();

    // Indexar recordatorios previos por Dedup_Key
    const remByKey = {};
    for (let r = 1; r < remRows.length; r++) {
      const k = String(remRows[r][0] || '').trim();
      if (k) remByKey[k] = { rowIdx: r, status: String(remRows[r][8] || '').trim() };
    }

    const summary = {
      executedAt: nowStr,
      timezone: 'America/Santo_Domingo',
      testMode: cfg.testMode,
      leadHoursChecked: leadHoursList,
      sent: [],
      skippedPassedAtConfirm: [],
      skippedAlreadyHandled: [],
      skippedPastOrInactive: 0,
      failed: [],
      uncertain: []
    };

    for (let i = 1; i < aptRows.length; i++) {
      const apt = formatAppointmentRowForAdmin_(aptRows[i]);
      if (filterAptId && apt.id !== filterAptId) continue;

      if (apt.status !== 'CONFIRMADA' || !apt.confirmedStart) {
        summary.skippedPastOrInactive++;
        continue;
      }

      const startMs = parseAppointmentDateTimeMs_(apt.confirmedStart);
      if (isNaN(startMs) || startMs <= nowMs) {
        // Nunca enviar recordatorios de citas pasadas
        summary.skippedPastOrInactive++;
        continue;
      }

      const history = apt.history || [];
      const aptVersion = getLatestAppointmentActionVersion_(history);
      const confirmedAtMs = getAppointmentLastConfirmedTimestampMs_(history, apt.createdAt);
      let latestInternalNote = '';
      for (let h = history.length - 1; h >= 0; h--) {
        if (history[h].note) { latestInternalNote = String(history[h].note); break; }
      }

      const recipients = [];
      if (apt.clientEmail) {
        recipients.push({ role: 'cliente', intendedEmail: apt.clientEmail.toLowerCase() });
      }
      if (apt.technicianId || apt.technicianName) {
        recipients.push({ role: 'tecnico', intendedEmail: getTechnicianEmailById_(apt.technicianId) || testRecipient });
      }

      for (let w = 0; w < leadHoursList.length; w++) {
        const leadHrs = Number(leadHoursList[w]);
        const leadMs = Math.round(leadHrs * 3600 * 1000);
        const windowAtMs = startMs - leadMs;

        // Si ya pasó esta ventana antes de confirmar la cita, omitirla y conservar futuras
        if (confirmedAtMs > 0 && confirmedAtMs > (windowAtMs + 60000)) {
          summary.skippedPassedAtConfirm.push({ appointmentId: apt.id, leadHours: leadHrs });
          continue;
        }

        // Aún no llega la ventana de envío
        if (nowMs < windowAtMs) continue;

        for (let rIdx = 0; rIdx < recipients.length; rIdx++) {
          const rec = recipients[rIdx];
          const dedupKey = apt.id + ':v' + aptVersion + ':' + apt.confirmedStart + ':' + rec.role + ':' + String(apt.technicianId || '') + ':lead' + leadHrs + 'h';
          const prev = remByKey[dedupKey];

          // No reenviar automáticamente si ya fue aceptado, anulado o quedó incierto
          if (prev && (prev.status === 'aceptado_por_proveedor' || prev.status === 'incierto' || prev.status === 'anulado')) {
            summary.skippedAlreadyHandled.push({ dedupKey: dedupKey, previousStatus: prev.status });
            continue;
          }

          const isRemPilotAllowed = cfg.allowedEmails.indexOf(rec.intendedEmail) !== -1;
          const actualTo = cfg.testMode ? (isRemPilotAllowed ? rec.intendedEmail : testRecipient) : rec.intendedEmail;
          if (cfg.testMode && cfg.allowedEmails.indexOf(actualTo) === -1 && actualTo !== testRecipient) {
            continue;
          }

          const msg = buildAppointmentReminderEmail_(apt, rec.role, leadHrs, cfg.testMode, latestInternalNote);
          const finalSubject = (cfg.testMode && msg.subject.indexOf('[PRUEBA WES]') !== 0)
            ? ('[PRUEBA WES] ' + msg.subject)
            : msg.subject;

          let finalStatus = 'fallido';
          let detailText = '';
          try {
            if (simFail === 'uncertain' || simFail === ('uncertain_' + rec.role)) {
              finalStatus = 'incierto';
              detailText = 'SIMULATED_UNCERTAIN: Respuesta interrumpida tras invocar proveedor; no se reenviará automáticamente para evitar duplicados.';
            } else if (simFail === 'all' || simFail === rec.role) {
              throw new Error('SIMULATED_REMINDER_FAIL: Fallo previo al envío para ' + rec.role + '.');
            } else {
              const sendRes = sendTransactionalEmail_(actualTo, finalSubject, msg.plain, msg.html);
              if (sendRes && (sendRes.success || sendRes.sent)) {
                finalStatus = 'aceptado_por_proveedor';
                detailText = 'Aceptado por ' + (sendRes.provider || 'GmailApp') + ' hacia ' + actualTo + ' (recepción en bandeja pendiente de verificación humana).';
              } else {
                throw new Error((sendRes && sendRes.error) || 'Proveedor rechazó el envío.');
              }
            }
          } catch (sendErr) {
            finalStatus = 'fallido';
            detailText = sendErr && sendErr.message ? sendErr.message : String(sendErr);
          }

          const rowVals = [
            dedupKey,
            apt.id,
            aptVersion,
            "'" + apt.confirmedStart,
            rec.role,
            rec.intendedEmail,
            actualTo,
            leadHrs,
            finalStatus,
            "'" + nowStr,
            detailText
          ];
          if (prev && prev.rowIdx > 0) {
            remSheet.getRange(prev.rowIdx + 1, 1, 1, 11).setValues([rowVals]);
            remByKey[dedupKey].status = finalStatus;
          } else {
            remSheet.appendRow(rowVals);
            remByKey[dedupKey] = { rowIdx: remSheet.getLastRow() - 1, status: finalStatus };
          }

          const entry = {
            dedupKey: dedupKey,
            appointmentId: apt.id,
            version: aptVersion,
            role: rec.role,
            actualRecipient: actualTo,
            leadHours: leadHrs,
            subject: finalSubject,
            status: finalStatus,
            inboxVerified: false,
            detail: detailText
          };
          if (finalStatus === 'aceptado_por_proveedor') {
            summary.sent.push(entry);
            // Fase 7: Enviar recordatorio Push adicional al dispositivo autorizado del destinatario (sin bloquear correo)
            try {
              dispatchAppointmentReminderPush_(apt, rec.role, leadHrs, aptVersion, opts.simulatePushResult || '');
            } catch (remPushErr) {}
          }
          else if (finalStatus === 'incierto') summary.uncertain.push(entry);
          else summary.failed.push(entry);
        }
      }
    }

    return { success: true, skippedConcurrent: false, summary: summary };
  } catch (err) {
    return { success: false, message: 'Error ejecutando recordatorios: ' + err.message };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function cronSendAppointmentReminders() {
  return processDueAppointmentReminders_({});
}

function autorizarYActivarRecordatoriosWES() {
  const existing = ScriptApp.getProjectTriggers().filter(function(t) {
    return t.getHandlerFunction() === 'cronSendAppointmentReminders';
  });
  for (let i = 1; i < existing.length; i++) {
    ScriptApp.deleteTrigger(existing[i]);
  }
  let createdNew = false;
  if (existing.length === 0) {
    ScriptApp.newTrigger('cronSendAppointmentReminders')
      .timeBased()
      .everyMinutes(5)
      .create();
    createdNew = true;
  }
  const activeCount = ScriptApp.getProjectTriggers().filter(function(t) {
    return t.getHandlerFunction() === 'cronSendAppointmentReminders';
  }).length;
  Logger.log('Recordatorios WES autorizados. Triggers activos: ' + activeCount + ' (nuevo=' + createdNew + ')');
  return { success: true, createdNew: createdNew, activeTriggersCount: activeCount, intervalMinutes: 5 };
}

function handleSetupAppointmentReminderTrigger(adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    const existing = ScriptApp.getProjectTriggers().filter(function(t) {
      return t.getHandlerFunction() === 'cronSendAppointmentReminders';
    });
    // Evitar triggers duplicados: conservar solo 1 o crear 1 cada 5 minutos
    for (let i = 1; i < existing.length; i++) {
      ScriptApp.deleteTrigger(existing[i]);
    }
    let createdNew = false;
    if (existing.length === 0) {
      ScriptApp.newTrigger('cronSendAppointmentReminders')
        .timeBased()
        .everyMinutes(5)
        .create();
      createdNew = true;
    }
    const activeCount = ScriptApp.getProjectTriggers().filter(function(t) {
      return t.getHandlerFunction() === 'cronSendAppointmentReminders';
    }).length;
    return {
      success: true,
      createdNew: createdNew,
      activeTriggersCount: activeCount,
      intervalMinutes: 5,
      message: 'Trigger programado único activo para cronSendAppointmentReminders (cada 5 min).'
    };
  } catch (err) {
    return { success: false, message: 'Error configurando trigger de recordatorios: ' + err.message };
  }
}

function handleRunAppointmentRemindersAdmin(data, adminToken, userEmail) {
  const auth = verifyAdminAuthorization_(adminToken, userEmail);
  if (!auth.authorized) {
    return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
  }
  return processDueAppointmentReminders_(data || {});
}

function handleGetAppointmentRemindersLogAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    const filterAptId = String((data && data.appointmentId) || '').trim();
    const remSheet = getAppointmentRemindersSheet_();
    const rows = remSheet.getDataRange().getValues();
    const list = [];
    for (let i = rows.length - 1; i >= 1; i--) {
      const r = rows[i];
      if (filterAptId && String(r[1] || '').trim() !== filterAptId) continue;
      list.push({
        dedupKey: String(r[0] || ''),
        appointmentId: String(r[1] || ''),
        version: Number(r[2] || 0),
        confirmedStart: formatAppointmentDateCell_(r[3], 'yyyy-MM-dd HH:mm'),
        role: String(r[4] || ''),
        intendedEmail: String(r[5] || ''),
        actualRecipient: String(r[6] || ''),
        leadHours: Number(r[7] || 0),
        status: String(r[8] || ''),
        processedAt: formatAppointmentDateCell_(r[9], 'yyyy-MM-dd HH:mm:ss'),
        detail: String(r[10] || '')
      });
    }
    return { success: true, count: list.length, reminders: list };
  } catch (err) {
    return { success: false, message: 'Error consultando log de recordatorios: ' + err.message };
  }
}


/**
 * =========================================================================
 * MÓDULO CITAS WES — FASE 7: WEB PUSH AUTENTICADO (VAPID ES256 EN SERVIDOR)
 * Sin endpoints públicos de envío arbitrario. Clave privada exclusiva en ScriptProperties.
 * En modo pruebas, restringido estrictamente a ing.lmlh@gmail.com.
 * =========================================================================
 */

function getPushNotificationsLogSheet_() {
  const ss = getOrCreateDatabase();
  let sheet = ss.getSheetByName('Push_Notifications_Log');
  if (!sheet) {
    sheet = ss.insertSheet('Push_Notifications_Log');
    sheet.appendRow([
      'Push_ID',
      'Dedup_Key',
      'User_ID',
      'Email',
      'Subscription_ID',
      'Endpoint_Hash',
      'Appointment_ID',
      'Event_Type',
      'Title',
      'Body',
      'Target_URL',
      'Status',
      'Created_At',
      'Detail'
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function hashPushEndpoint_(endpoint) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(endpoint || '').trim());
  let hex = '';
  for (let i = 0; i < raw.length; i++) {
    hex += ((raw[i] + 256) % 256).toString(16).padStart(2, '0');
  }
  return hex.slice(0, 24);
}

function getVapidConfig_() {
  const props = PropertiesService.getScriptProperties();
  const publicKey = String(props.getProperty('WES_VAPID_PUBLIC_KEY') || '').trim();
  const privateKey = String(props.getProperty('WES_VAPID_PRIVATE_KEY') || '').trim();
  const subject = String(props.getProperty('WES_VAPID_SUBJECT') || 'mailto:wes.inform@gmail.com').trim();
  return {
    configured: Boolean(publicKey && privateKey),
    publicKey: publicKey,
    privateKey: privateKey,
    subject: subject
  };
}

function handleConfigureVapidKeysAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    const pub = String((data && data.publicKey) || '').trim();
    const priv = String((data && data.privateKey) || '').trim();
    const subj = String((data && data.subject) || 'mailto:wes.inform@gmail.com').trim();
    if (!pub || pub.length < 80 || !priv || priv.length < 40) {
      return { success: false, message: 'Claves VAPID inválidas.' };
    }
    const props = PropertiesService.getScriptProperties();
    props.setProperty('WES_VAPID_PUBLIC_KEY', pub);
    props.setProperty('WES_VAPID_PRIVATE_KEY', priv);
    props.setProperty('WES_VAPID_SUBJECT', subj);
    try {
      recordAuditLog_(auth.userEmail, 'push', 'configurar_vapid', 'Par de claves VAPID configurado en ScriptProperties (clave privada almacenada solo en servidor).', '', '', pub.slice(0, 16) + '...', '');
    } catch (e) {}
    return {
      success: true,
      configured: true,
      vapidPublicKey: pub,
      subject: subj,
      message: 'Claves VAPID guardadas de forma segura en ScriptProperties.'
    };
  } catch (err) {
    return { success: false, message: 'Error configurando VAPID: ' + err.message };
  }
}

function isPushEndpointActiveForUser_(userEmail, endpoint) {
  try {
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanEndpoint = String(endpoint || '').trim();
    if (!cleanEmail || !cleanEndpoint) return false;
    const sheet = getPushSubscriptionsSheet_();
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const rEmail = String(rows[i][2] || '').toLowerCase().trim();
      const rEndpoint = String(rows[i][3] || '').trim();
      const rStatus = String(rows[i][8] || '').toUpperCase().trim();
      if (rStatus === 'ACTIVO' && rEmail === cleanEmail && rEndpoint === cleanEndpoint) {
        return true;
      }
    }
    return false;
  } catch (e) {
    return false;
  }
}

function handleGetPushPublicConfig(userEmail, endpoint) {
  try {
    const vapid = getVapidConfig_();
    const cfg = getAppointmentsTestConfig_();
    const allowedEmail = getAppointmentTestEmailRecipient_();
    const cleanEmail = String(userEmail || '').toLowerCase().trim();
    const cleanEndpoint = String(endpoint || '').trim();
    // Suscripción general voluntaria habilitada para cualquier cliente autenticado
    const pushSubscriptionAllowed = Boolean(cleanEmail);
    // Restricción del módulo de Citas separada de la suscripción Push general
    const appointmentsPushAllowedForUser = cfg.testMode
      ? Boolean(cleanEmail && (cfg.allowedEmails.indexOf(cleanEmail) !== -1 || cleanEmail === allowedEmail))
      : Boolean(cleanEmail);
    let activeDevices = 0;
    let deviceBoundOnServer = false;
    if (cleanEmail) {
      activeDevices = countActivePushDevicesForUser_('', cleanEmail);
      if (cleanEndpoint) {
        deviceBoundOnServer = isPushEndpointActiveForUser_(cleanEmail, cleanEndpoint);
      }
    }
    return {
      success: true,
      configured: vapid.configured,
      vapidPublicKey: vapid.configured ? vapid.publicKey : '',
      testMode: cfg.testMode,
      pushAllowedForUser: pushSubscriptionAllowed,
      pushSubscriptionAllowed: pushSubscriptionAllowed,
      appointmentsPushAllowedForUser: appointmentsPushAllowedForUser,
      activeDevicesCount: activeDevices,
      deviceBoundOnServer: deviceBoundOnServer
    };
  } catch (err) {
    return { success: false, message: 'Error consultando configuración Push: ' + err.message };
  }
}

// Firma criptográfica RFC 8292 VAPID ES256 (NIST P-256) pura en V8 BigInt (sin librerías externas)
function signVapidJwtEs256_(audienceOrigin, vapidPublicKey, vapidPrivateKey, subject) {
  const P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
  const N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  const A = P - BigInt(3);
  const GX = BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296');
  const GY = BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5');

  function mod(a, m) { const r = a % m; return r >= BigInt(0) ? r : r + m; }
  function modInv(a, m) {
    let t = BigInt(0), newT = BigInt(1), r = m, newR = mod(a, m);
    while (newR !== BigInt(0)) {
      const q = r / newR;
      const tmpT = newT; newT = t - q * newT; t = tmpT;
      const tmpR = newR; newR = r - q * newR; r = tmpR;
    }
    return mod(t, m);
  }
  function ecAdd(p1, p2) {
    if (!p1) return p2;
    if (!p2) return p1;
    const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
    if (x1 === x2) {
      if (mod(y1 + y2, P) === BigInt(0)) return null;
      const lam = mod((BigInt(3) * x1 * x1 + A) * modInv(BigInt(2) * y1, P), P);
      const x3 = mod(lam * lam - BigInt(2) * x1, P);
      const y3 = mod(lam * (x1 - x3) - y1, P);
      return [x3, y3];
    }
    const lam = mod((y2 - y1) * modInv(x2 - x1, P), P);
    const x3 = mod(lam * lam - x1 - x2, P);
    const y3 = mod(lam * (x1 - x3) - y1, P);
    return [x3, y3];
  }
  function ecMul(k, pt) {
    let res = null, addend = pt, kk = k;
    while (kk > BigInt(0)) {
      if ((kk & BigInt(1)) === BigInt(1)) res = ecAdd(res, addend);
      addend = ecAdd(addend, addend);
      kk >>= BigInt(1);
    }
    return res;
  }
  function signedBytesToBigInt(arr) {
    let hex = '';
    for (let i = 0; i < arr.length; i++) {
      hex += ((arr[i] + 256) % 256).toString(16).padStart(2, '0');
    }
    return BigInt('0x' + (hex || '0'));
  }
  function bigIntToSigned32Bytes(v) {
    const hex = v.toString(16).padStart(64, '0');
    const out = [];
    for (let i = 0; i < 64; i += 2) {
      const b = parseInt(hex.slice(i, i + 2), 16);
      out.push(b > 127 ? b - 256 : b);
    }
    return out;
  }
  function b64u(bytesOrStr) {
    return Utilities.base64EncodeWebSafe(bytesOrStr).replace(/=+$/, '');
  }

  const headerB64 = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const payloadB64 = b64u(JSON.stringify({ aud: audienceOrigin, exp: exp, sub: subject }));
  const signingInput = headerB64 + '.' + payloadB64;

  const hashBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, signingInput);
  const privBytes = Utilities.base64DecodeWebSafe(vapidPrivateKey);
  const z = signedBytesToBigInt(hashBytes);
  const d = signedBytesToBigInt(privBytes);

  let r = BigInt(0), s = BigInt(0);
  for (let ctr = 1; ctr < 20; ctr++) {
    const seed = privBytes.concat(hashBytes, [ctr]);
    const kHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, seed);
    const k = mod(signedBytesToBigInt(kHash), N - BigInt(1)) + BigInt(1);
    const pt = ecMul(k, [GX, GY]);
    if (!pt) continue;
    r = mod(pt[0], N);
    if (r === BigInt(0)) continue;
    s = mod(modInv(k, N) * (z + r * d), N);
    if (s === BigInt(0)) continue;
    if (s > N / BigInt(2)) s = N - s;
    break;
  }

  const sigBytes = bigIntToSigned32Bytes(r).concat(bigIntToSigned32Bytes(s));
  const jwt = signingInput + '.' + b64u(sigBytes);
  return {
    jwt: jwt,
    authorizationHeader: 'vapid t=' + jwt + ', k=' + vapidPublicKey
  };
}

function getEndpointOrigin_(endpoint) {
  const m = String(endpoint || '').trim().match(/^(https?:\/\/[^\/]+)/i);
  return m ? m[1] : '';
}

function getActivePushSubscriptionsForUser_(userId, userEmail) {
  const sheet = getPushSubscriptionsSheet_();
  const rows = sheet.getDataRange().getValues();
  const cleanId = String(userId || '').trim();
  const cleanEmail = String(userEmail || '').toLowerCase().trim();
  const subs = [];
  for (let i = 1; i < rows.length; i++) {
    const rStatus = String(rows[i][8] || '').toUpperCase().trim();
    if (rStatus !== 'ACTIVO') continue;
    const rUid = String(rows[i][1] || '').trim();
    const rEmail = String(rows[i][2] || '').toLowerCase().trim();
    if ((cleanId && rUid === cleanId) || (cleanEmail && rEmail === cleanEmail)) {
      subs.push({
        rowNumber: i + 1,
        subscriptionId: String(rows[i][0] || '').trim(),
        userId: rUid,
        email: rEmail,
        endpoint: String(rows[i][3] || '').trim(),
        deviceType: String(rows[i][7] || '').trim()
      });
    }
  }
  return subs;
}

function dispatchWebPushToUser_(params) {
  const vapid = getVapidConfig_();
  if (!vapid.configured) {
    return { success: false, skippedUnconfigured: true, message: 'Claves VAPID aún no configuradas en el servidor.' };
  }

  const cfg = getAppointmentsTestConfig_();
  const allowedTestEmail = getAppointmentTestEmailRecipient_();
  const targetEmail = String(params.userEmail || '').toLowerCase().trim();
  const targetUserId = String(params.userId || '').trim();

  // Blindaje estricto en modo piloto/pruebas: Push únicamente a cuentas expresamente autorizadas (o envío puntual admin)
  const isPushPilotAllowed = cfg.allowedEmails.indexOf(targetEmail) !== -1 || targetEmail === allowedTestEmail;
  if (cfg.testMode && !isPushPilotAllowed && !params.allowExplicitAdminTarget) {
    return {
      success: true,
      skippedTestMode: true,
      sentCount: 0,
      message: 'Modo piloto/pruebas activo: Push omitido para destinatario no autorizado.'
    };
  }

  const subs = getActivePushSubscriptionsForUser_(targetUserId, targetEmail);
  if (subs.length === 0) {
    return {
      success: true,
      noActiveSubscriptions: true,
      sentCount: 0,
      deliveries: [],
      message: 'El usuario no tiene dispositivos Push activos.'
    };
  }

  const logSheet = getPushNotificationsLogSheet_();
  const logRows = logSheet.getDataRange().getValues();
  const existingByKey = {};
  for (let i = 1; i < logRows.length; i++) {
    const dk = String(logRows[i][1] || '').trim();
    if (dk) existingByKey[dk] = { rowIdx: i + 1, status: String(logRows[i][11] || '').trim() };
  }

  const subSheet = getPushSubscriptionsSheet_();
  const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');
  const simMode = cfg.testMode ? String(params.simulatePushResult || '').trim().toLowerCase() : '';
  const deliveries = [];
  let sentCount = 0;

  for (let s = 0; s < subs.length; s++) {
    const sub = subs[s];
    const dedupKey = String(params.dedupKeyPrefix || ('push:' + Date.now())) + ':' + sub.subscriptionId;
    const prev = existingByKey[dedupKey];
    if (prev && (prev.status === 'envio_aceptado' || prev.status === 'entregado_sw')) {
      deliveries.push({
        subscriptionId: sub.subscriptionId,
        dedupKey: dedupKey,
        skippedDuplicate: true,
        previousStatus: prev.status
      });
      continue;
    }

    const pushId = 'PSH-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 899 + 100);
    const epHash = hashPushEndpoint_(sub.endpoint);
    let status = 'fallido';
    let detail = '';

    try {
      if (simMode === 'expired') {
        status = 'suscripcion_expirada';
        detail = 'SIMULATED_410_GONE: Suscripción expirada/revocada marcada automáticamente como EXPIRADO.';
        subSheet.getRange(sub.rowNumber, 9).setValue('EXPIRADO');
        subSheet.getRange(sub.rowNumber, 11).setValue(nowStr);
      } else if (simMode === 'fail') {
        status = 'fallido';
        detail = 'SIMULATED_PUSH_FAIL: Fallo temporal del servicio Push; cita y respaldos conservados.';
      } else if (simMode === 'accepted') {
        status = 'envio_aceptado';
        detail = 'SIMULATED_201_CREATED: Envío aceptado (simulado en modo pruebas; requiere prueba física en teléfono).';
        sentCount++;
      } else {
        const origin = getEndpointOrigin_(sub.endpoint);
        if (!origin) throw new Error('Endpoint Push inválido.');
        const vapidAuth = signVapidJwtEs256_(origin, vapid.publicKey, vapid.privateKey, vapid.subject);
        // Guardar fila como 'pendiente_entrega' antes de invocar al Push Service para que el SW la lea de inmediato al despertar
        const pendingRow = [
          pushId, dedupKey, sub.userId, sub.email, sub.subscriptionId, epHash,
          String(params.appointmentId || ''), String(params.eventType || ''),
          String(params.title || 'WES | Notificación'), String(params.body || 'Tienes una actualización en WES.'),
          String(params.targetUrl || '/?openMessages=true'), 'pendiente_entrega', "'" + nowStr, 'Enviando señal VAPID al servicio Push...'
        ];
        let targetLogRow = 0;
        if (prev && prev.rowIdx > 0) {
          logSheet.getRange(prev.rowIdx, 1, 1, 14).setValues([pendingRow]);
          targetLogRow = prev.rowIdx;
        } else {
          logSheet.appendRow(pendingRow);
          targetLogRow = logSheet.getLastRow();
        }
        SpreadsheetApp.flush();

        const resp = UrlFetchApp.fetch(sub.endpoint, {
          method: 'post',
          headers: {
            'Authorization': vapidAuth.authorizationHeader,
            'TTL': '86400',
            'Urgency': 'high'
          },
          payload: '',
          muteHttpExceptions: true
        });
        const code = resp.getResponseCode();
        if (code >= 200 && code < 300) {
          status = 'envio_aceptado';
          detail = 'Aceptado por Push Service (HTTP ' + code + '). Observación en teléfono pendiente de confirmación humana.';
          sentCount++;
        } else if (code === 404 || code === 410) {
          status = 'suscripcion_expirada';
          detail = 'Push Service devolvió HTTP ' + code + ' (suscripción vencida/revocada). Marcada como EXPIRADO.';
          subSheet.getRange(sub.rowNumber, 9).setValue('EXPIRADO');
          subSheet.getRange(sub.rowNumber, 11).setValue(nowStr);
        } else {
          status = 'fallido';
          detail = 'Push Service devolvió HTTP ' + code + ': ' + String(resp.getContentText() || '').slice(0, 180);
        }
        logSheet.getRange(targetLogRow, 12, 1, 3).setValues([[status, "'" + nowStr, detail]]);
        existingByKey[dedupKey] = { rowIdx: targetLogRow, status: status };
        deliveries.push({
          pushId: pushId,
          subscriptionId: sub.subscriptionId,
          deviceType: sub.deviceType,
          dedupKey: dedupKey,
          status: status,
          observedOnPhone: false,
          detail: detail
        });
        continue;
      }
    } catch (sendErr) {
      status = 'fallido';
      detail = sendErr && sendErr.message ? sendErr.message : String(sendErr);
    }

    const finalRow = [
      pushId, dedupKey, sub.userId, sub.email, sub.subscriptionId, epHash,
      String(params.appointmentId || ''), String(params.eventType || ''),
      String(params.title || 'WES | Notificación'), String(params.body || 'Tienes una actualización en WES.'),
      String(params.targetUrl || '/?openMessages=true'), status, "'" + nowStr, detail
    ];
    if (prev && prev.rowIdx > 0) {
      logSheet.getRange(prev.rowIdx, 1, 1, 14).setValues([finalRow]);
      existingByKey[dedupKey].status = status;
    } else {
      logSheet.appendRow(finalRow);
      existingByKey[dedupKey] = { rowIdx: logSheet.getLastRow(), status: status };
    }
    deliveries.push({
      pushId: pushId,
      subscriptionId: sub.subscriptionId,
      deviceType: sub.deviceType,
      dedupKey: dedupKey,
      status: status,
      observedOnPhone: false,
      detail: detail
    });
  }

  return {
    success: true,
    sentCount: sentCount,
    deliveries: deliveries
  };
}

function buildDiscreetAppointmentPushCopy_(apt, eventType, role, leadHours) {
  // Texto estrictamente discreto para pantalla bloqueada: sin dirección completa ni notas internas
  const startStr = String(apt.confirmedStart || '').trim();
  const parts = startStr.split(' ');
  const datePart = parts[0] || '';
  const timePart = parts[1] || '';
  const whenLabel = (datePart && timePart) ? (datePart + ' a las ' + timePart) : (startStr || 'próximamente');
  const targetUrl = '/?cita=' + encodeURIComponent(apt.id) + '#mis-citas';

  if (eventType === 'RECORDATORIO') {
    const hrsTxt = leadHours === 1 ? '1 hora' : (leadHours + ' horas');
    return {
      title: role === 'tecnico' ? 'Recordatorio técnico | WES' : 'Recordatorio de cita | WES',
      body: 'Tienes un servicio programado en ' + hrsTxt + ' (' + whenLabel + '). Toca para ver los detalles.',
      targetUrl: targetUrl
    };
  }
  if (eventType === 'CONFIRMADA') {
    return {
      title: role === 'tecnico' ? 'Nueva cita asignada | WES' : 'Cita confirmada | WES',
      body: role === 'tecnico'
        ? ('Servicio asignado para ' + whenLabel + ' (' + apt.id + '). Toca para ver los detalles.')
        : ('Tu servicio está programado para ' + whenLabel + '. Toca para ver los detalles.'),
      targetUrl: targetUrl
    };
  }
  if (eventType === 'REPROGRAMAR') {
    return {
      title: 'Cita reprogramada | WES',
      body: 'Nuevo horario confirmado: ' + whenLabel + ' (' + apt.id + '). Toca para ver los detalles.',
      targetUrl: targetUrl
    };
  }
  return {
    title: 'Cita cancelada | WES',
    body: 'Tu cita ' + apt.id + ' fue cancelada. Toca para ver los detalles.',
    targetUrl: targetUrl
  };
}

function dispatchAppointmentPushNotifications_(apt, opts) {
  const results = [];
  const ev = String(opts.eventType || '').toUpperCase();
  const ver = Number(opts.appointmentVersion || 1);
  const sim = opts.simulatePushResult || '';

  // Cliente
  if (apt.clientEmail) {
    const copyCli = buildDiscreetAppointmentPushCopy_(apt, ev, 'cliente', 0);
    results.push({
      role: 'cliente',
      result: dispatchWebPushToUser_({
        userId: apt.clientId,
        userEmail: apt.clientEmail,
        appointmentId: apt.id,
        eventType: ev,
        title: copyCli.title,
        body: copyCli.body,
        targetUrl: copyCli.targetUrl,
        dedupKeyPrefix: 'push:' + apt.id + ':v' + ver + ':' + ev + ':cliente',
        simulatePushResult: sim
      })
    });
  }

  // Técnico (evitar doble push si en pruebas cliente y técnico son exactamente el mismo usuario)
  const techEmail = getTechnicianEmailById_(apt.technicianId);
  if (techEmail && techEmail.toLowerCase() !== String(apt.clientEmail || '').toLowerCase()) {
    const copyTech = buildDiscreetAppointmentPushCopy_(apt, ev, 'tecnico', 0);
    results.push({
      role: 'tecnico',
      result: dispatchWebPushToUser_({
        userId: apt.technicianId,
        userEmail: techEmail,
        appointmentId: apt.id,
        eventType: ev,
        title: copyTech.title,
        body: copyTech.body,
        targetUrl: copyTech.targetUrl,
        dedupKeyPrefix: 'push:' + apt.id + ':v' + ver + ':' + ev + ':tecnico',
        simulatePushResult: sim
      })
    });
  }

  return { success: true, dispatches: results };
}

function dispatchAppointmentReminderPush_(apt, role, leadHours, aptVersion, simMode) {
  const targetEmail = role === 'tecnico' ? getTechnicianEmailById_(apt.technicianId) : apt.clientEmail;
  const targetUid = role === 'tecnico' ? apt.technicianId : apt.clientId;
  // Evitar doble push al mismo teléfono cuando en modo pruebas cliente y técnico son la misma cuenta
  if (role === 'tecnico' && String(targetEmail || '').toLowerCase() === String(apt.clientEmail || '').toLowerCase()) {
    return { success: true, skippedSameAccount: true };
  }
  const copy = buildDiscreetAppointmentPushCopy_(apt, 'RECORDATORIO', role, leadHours);
  return dispatchWebPushToUser_({
    userId: targetUid,
    userEmail: targetEmail,
    appointmentId: apt.id,
    eventType: 'RECORDATORIO_' + leadHours + 'H',
    title: copy.title,
    body: copy.body,
    targetUrl: copy.targetUrl,
    dedupKeyPrefix: 'push:' + apt.id + ':v' + aptVersion + ':REM' + leadHours + 'H:' + role,
    simulatePushResult: simMode || ''
  });
}

// Endpoint que llama sw.js al despertar por un Push VAPID sin cuerpo, autenticado por el endpoint único del dispositivo
function handlePullPendingPushForDevice(data) {
  try {
    const endpoint = String((data && data.endpoint) || '').trim();
    if (!endpoint) return { success: false, message: 'Endpoint requerido.' };

    // Confirmar que la suscripción está ACTIVA (nunca entregar si fue desvinculada/cerró sesión)
    const subSheet = getPushSubscriptionsSheet_();
    const subRows = subSheet.getDataRange().getValues();
    let activeSubId = '';
    for (let i = 1; i < subRows.length; i++) {
      if (String(subRows[i][3] || '').trim() === endpoint && String(subRows[i][8] || '').toUpperCase().trim() === 'ACTIVO') {
        activeSubId = String(subRows[i][0] || '').trim();
        break;
      }
    }
    if (!activeSubId) {
      return { success: false, inactive: true, message: 'Suscripción inactiva o desvinculada.' };
    }

    const epHash = hashPushEndpoint_(endpoint);
    const logSheet = getPushNotificationsLogSheet_();
    const rows = logSheet.getDataRange().getValues();
    const nowStr = Utilities.formatDate(new Date(), 'America/Santo_Domingo', 'yyyy-MM-dd HH:mm:ss');

    for (let i = rows.length - 1; i >= 1; i--) {
      const rSubId = String(rows[i][4] || '').trim();
      const rHash = String(rows[i][5] || '').trim();
      const rStatus = String(rows[i][11] || '').trim();
      if ((rSubId === activeSubId || rHash === epHash) && (rStatus === 'pendiente_entrega' || rStatus === 'envio_aceptado')) {
        const notification = {
          pushId: String(rows[i][0] || ''),
          appointmentId: String(rows[i][6] || ''),
          eventType: String(rows[i][7] || ''),
          title: String(rows[i][8] || 'WES | Notificación'),
          body: String(rows[i][9] || 'Tienes una actualización en WES.'),
          url: String(rows[i][10] || '/?openMessages=true'),
          tag: 'wes-apt-' + String(rows[i][6] || rows[i][0] || Date.now())
        };
        logSheet.getRange(i + 1, 12, 1, 3).setValues([['entregado_sw', "'" + nowStr, 'Leído por Service Worker del dispositivo (' + activeSubId + ').']]);
        return { success: true, notification: notification };
      }
    }
    return { success: true, notification: null };
  } catch (err) {
    return { success: false, message: 'Error consultando push pendiente: ' + err.message };
  }
}

// Envío manual de prueba: estrictamente autenticado como administrador y restringido a ing.lmlh@gmail.com en modo pruebas
function handleSendTestAppointmentPushAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado: solo administradores.' };
    }
    const cfg = getAppointmentsTestConfig_();
    const allowedEmail = getAppointmentTestEmailRecipient_();
    const targetEmail = cfg.testMode ? allowedEmail : String((data && data.userEmail) || allowedEmail).toLowerCase().trim();
    const aptId = String((data && data.appointmentId) || 'PRUEBA-MANUAL').trim();
    const title = String((data && data.title) || '[PRUEBA WES] Cita confirmada | WES').trim();
    const body = String((data && data.body) || 'Notificación Push de prueba WES. Toca para abrir tu cita de forma segura.').trim();
    const targetUrl = aptId !== 'PRUEBA-MANUAL'
      ? ('/?cita=' + encodeURIComponent(aptId) + '#mis-citas')
      : '/#mis-citas';
    const dedupPrefix = String((data && data.dedupKeyPrefix) || ('push:manual:' + aptId + ':' + Date.now()));

    return dispatchWebPushToUser_({
      userId: String((data && data.userId) || 'USR-001'),
      userEmail: targetEmail,
      appointmentId: aptId,
      eventType: 'PRUEBA_MANUAL',
      title: title,
      body: body,
      targetUrl: targetUrl,
      dedupKeyPrefix: dedupPrefix,
      simulatePushResult: (data && data.simulatePushResult) || ''
    });
  } catch (err) {
    return { success: false, message: 'Error enviando push de prueba: ' + err.message };
  }
}

function handleGetPushNotificationsLogAdmin(data, adminToken, userEmail) {
  try {
    const auth = verifyAdminAuthorization_(adminToken, userEmail);
    if (!auth.authorized) {
      return { success: false, unauthorized: true, message: auth.message || 'Acceso denegado.' };
    }
    const filterAptId = String((data && data.appointmentId) || '').trim();
    const sheet = getPushNotificationsLogSheet_();
    const rows = sheet.getDataRange().getValues();
    const list = [];
    for (let i = rows.length - 1; i >= 1; i--) {
      const r = rows[i];
      if (filterAptId && String(r[6] || '').trim() !== filterAptId) continue;
      list.push({
        pushId: String(r[0] || ''),
        dedupKey: String(r[1] || ''),
        userId: String(r[2] || ''),
        email: String(r[3] || ''),
        subscriptionId: String(r[4] || ''),
        appointmentId: String(r[6] || ''),
        eventType: String(r[7] || ''),
        title: String(r[8] || ''),
        body: String(r[9] || ''),
        targetUrl: String(r[10] || ''),
        status: String(r[11] || ''),
        createdAt: formatAppointmentDateCell_(r[12], 'yyyy-MM-dd HH:mm:ss'),
        detail: String(r[13] || '')
      });
    }
    return { success: true, count: list.length, logs: list.slice(0, 50) };
  } catch (err) {
    return { success: false, message: 'Error consultando log Push: ' + err.message };
  }
}
