/**
 * ============================================================================
 * WARN ELECTRICAL SERVICES, SRL (WES)
 * GESTOR DE PROPUESTAS DE FOTOGRAFÍAS COMERCIALES (TRAZABILIDAD Y APROBACIÓN)
 * Archivo: js/product_image_proposals.js
 * ============================================================================
 */

const INITIAL_IMAGE_PROPOSALS = [
  {
    "id": "prop-001",
    "productId": "wes-net-sw-poe-16",
    "productSku": "DH-CS4018-16ET-190",
    "productName": "SWITCH 16 PUERTOS POE + 2 PUERTOS COMBO GIGABIT DAHUA (190W)",
    "brand": "Dahua",
    "identifiedModel": "Pendiente de confirmación de fabricante (Dahua lista CS4218-16ET-190)",
    "currentImage": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
    "proposedImage": "https://conteragroup.pt/2578-thickbox_default/cs4218-16et-190-sw-16p-100m-poe-190w2sfp21g-cloud-dahua.jpg",
    "sourcePageUrl": "https://conteragroup.pt/2578-cs4218-16et-190-sw-16p-100m-poe-190w2sfp21g-cloud-dahua.html",
    "sourceName": "Contera Group (Distribuidor Autorizado Dahua Europa)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Pendiente de confirmación de fabricante",
    "matchType": "Pendiente (discrepancia CS4018 vs CS4218)",
    "notes": "MANTENIDO PENDIENTE POR ORDEN EXPRESA: El SKU interno de WES indica DH-CS4018-16ET-190, pero en Dahua oficial figura como CS4218-16ET-190. Siguiendo la regla de oro de no asumir equivalencias sin evidencia documental del fabricante, se mantiene pendiente de confirmación física y NO se aplica al catálogo público.",
    "approvedBy": null,
    "approvalDate": null,
    "backupImage": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "prop-002",
    "productId": "wes-net-sw-poe-8",
    "productSku": "DH-CS4010-8ET-110",
    "productName": "SWITCH 8 PUERTOS POE FAST ETHERNET + 2 GIGABIT DAHUA (110W CLOUD)",
    "brand": "Dahua",
    "identifiedModel": "DH-CS4010-8ET-110",
    "currentImage": "assets/products/dahua-dh-cs4010-8et-110.png",
    "proposedImage": "assets/products/dahua-dh-cs4010-8et-110.png",
    "sourcePageUrl": "https://tvc.mx/products/1646544",
    "sourceName": "TVC en Línea / Dahua Oficial",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Fotografía oficial de switch Dahua Cloud Managed 8 puertos PoE + 2 Gigabit Uplink. Alojada de forma estable en assets/products/dahua-dh-cs4010-8et-110.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1646544/DAHUA-DHT3720030-SWITCH-10PUERTOS-POE-CARRUCEL1.png"
  },
  {
    "id": "prop-003",
    "productId": "odoo-18254",
    "productSku": "113 - DH-PFA130-E",
    "productName": "BASE DAHUA P/CAMARA DH-PFA130-E",
    "brand": "Dahua",
    "identifiedModel": "DH-PFA130-E",
    "currentImage": "assets/products/dahua-dh-pfa130-e.png",
    "proposedImage": "assets/products/dahua-dh-pfa130-e.png",
    "sourcePageUrl": "https://tvc.mx/products/1421298",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Caja de conexiones circular IP66 en aleación de aluminio. Alojada de forma estable en assets/products/dahua-dh-pfa130-e.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1421298/DAHUA-DAC124018-CAJA-DE-CONEXIONES-PRINCIPAL.png"
  },
  {
    "id": "prop-004",
    "productId": "odoo-18257",
    "productSku": "4356",
    "productName": "BASE DAHUA P/CAMARA C/TAPA PFA134",
    "brand": "Dahua",
    "identifiedModel": "DH-PFA134",
    "currentImage": "assets/products/dahua-dh-pfa134.png",
    "proposedImage": "assets/products/dahua-dh-pfa134.png",
    "sourcePageUrl": "https://tvc.mx/products/1428718",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Caja de conexiones de 90 mm de diámetro con tapa sellada. Alojada de forma estable en assets/products/dahua-dh-pfa134.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1428718/DAHUA-DAH124018-CAJA-DE-CONEXIONES-PRINCIPAL.png"
  },
  {
    "id": "prop-005",
    "productId": "odoo-18256",
    "productSku": "2110 - DH-PFA13A-E",
    "productName": "BASE DAHUA P/CAMARA DOMO DH-PFA13A-A",
    "brand": "Dahua",
    "identifiedModel": "DH-PFA13A-E",
    "currentImage": "assets/products/dahua-dh-pfa13a-e.png",
    "proposedImage": "assets/products/dahua-dh-pfa13a-e.png",
    "sourcePageUrl": "https://tvc.mx/products/2062703",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta con corrección de sufijo",
    "notes": "Base estanca de domo Dahua PFA13A-E de aluminio. Alojada de forma estable en assets/products/dahua-dh-pfa13a-e.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/2062703/caja-de-conexiones-para-camara-domo-HDW1000-1100-1200-1220-1400-2231-2401M-HDW1100RVF-1200-1220-1400-dahua-pfa13a-e.png"
  },
  {
    "id": "prop-006",
    "productId": "odoo-18273",
    "productSku": "995 - DH-HAC-B1A21N",
    "productName": "CAMARA BULLET 2MPX- DAHUA 1080P COOPER- B1A21N PLASTICA",
    "brand": "Dahua",
    "identifiedModel": "DH-HAC-B1A21N (Serie Cooper)",
    "currentImage": "assets/products/dahua-dh-hac-b1a21n.png",
    "proposedImage": "assets/products/dahua-dh-hac-b1a21n.png",
    "sourcePageUrl": "https://tvc.mx/products/2349309",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia de serie con variante (-U micrófono)",
    "notes": "Cámara bullet plástica serie Cooper 1080p B1A21N. Alojada de forma estable en assets/products/dahua-dh-hac-b1a21n.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/2349309/Dahua-DH-HAC-B1A21N-U-0280B-Camara-Bullet-2MP-Principal.png"
  },
  {
    "id": "prop-007",
    "productId": "odoo-18324",
    "productSku": "3920 - DH-HAC-T1A21N",
    "productName": "CAMARA DOMO 1080P COOPER 2MPX PLASTICA DAHUA",
    "brand": "Dahua",
    "identifiedModel": "DH-HAC-T1A21N (Serie Cooper)",
    "currentImage": "assets/products/dahua-dh-hac-t1a21n.png",
    "proposedImage": "assets/products/dahua-dh-hac-t1a21n.png",
    "sourcePageUrl": "https://tvc.mx/products/1982253",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia de serie con variante (-U micrófono)",
    "notes": "Cámara domo plástico Cooper 1080p 2MP Dahua. Alojada de forma estable en assets/products/dahua-dh-hac-t1a21n.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1982253/DAHUA-DH-HAC-T1A21N-U-28-Camara-Domo-Principal.png"
  },
  {
    "id": "prop-008",
    "productId": "odoo-18328",
    "productSku": "3721 - DH-HAC-T1A21N-U-IL-A",
    "productName": "CAMARA DOMO DAHUA 2MPX COOPER SDL 2.8MM",
    "brand": "Dahua",
    "identifiedModel": "DH-HAC-T1A21N-U-IL-A (Smart Dual Light)",
    "currentImage": "assets/products/dahua-dh-hac-t1a21n-u-il-a.png",
    "proposedImage": "assets/products/dahua-dh-hac-t1a21n-u-il-a.png",
    "sourcePageUrl": "https://tvc.mx/products/1982183",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Cámara domo 2MP Smart Dual Light (SDL). Alojada de forma estable en assets/products/dahua-dh-hac-t1a21n-u-il-a.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1982183/DAHUA-Camara-Domo-DH-HAC-T1A21N-U-IL-A-Principal.png"
  },
  {
    "id": "prop-009",
    "productId": "odoo-18358",
    "productSku": "3711 - DH-IPC-HDW1239V-A-IL",
    "productName": "CAMARA DOMO IP 2MP 2.8MM DAHUA SDL",
    "brand": "Dahua",
    "identifiedModel": "DH-IPC-HDW1239V-A-IL",
    "currentImage": "assets/products/dahua-dh-ipc-hdw1239v-a-il.png",
    "proposedImage": "assets/products/dahua-dh-ipc-hdw1239v-a-il.png",
    "sourcePageUrl": "https://tvc.mx/products/1789193",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Cámara Domo IP Entry Series 2MP con Smart Dual Illuminators. Alojada de forma estable en assets/products/dahua-dh-ipc-hdw1239v-a-il.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/1789193/DAHUA-DHT0060127-CAMARA-IP-DOMO-2MP-PRIN.png"
  },
  {
    "id": "prop-010",
    "productId": "odoo-18394",
    "productSku": "3061 - IPC-S2EN-3R1S",
    "productName": "CAMARA IMOU PT RANGER PRO 2 WIFI 3MPX MICRO SD",
    "brand": "IMOU / Dahua Consumer",
    "identifiedModel": "IPC-S2EN-3R1S (Ranger 2 3MP)",
    "currentImage": "assets/products/imou-ipc-s2en-3r1s-ranger2.png",
    "proposedImage": "assets/products/imou-ipc-s2en-3r1s-ranger2.png",
    "sourcePageUrl": "https://tvc.mx/products/2072048",
    "sourceName": "TVC en Línea (Distribuidor Oficial IMOU)",
    "searchDate": "2026-11-29T21:20:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta",
    "notes": "Cámara robótica Wi-Fi 3MP (2K) para interiores. Alojada de forma estable en assets/products/imou-ipc-s2en-3r1s-ranger2.png.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T12:47:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/2072048/PRINCIPAL-IMOU.png"
  },
  {
    "id": "prop-011",
    "productId": "odoo-18316",
    "productSku": "3223-270883",
    "productName": "CAMARA CRUISER 3MPX CON BOMBILLA WIFI UHD (IMOU BULB CAM)",
    "brand": "IMOU",
    "identifiedModel": "IPC-S6DP-3M0WEB-E27 (Imou Bulb Cam 3MP)",
    "currentImage": "assets/products/imou-bulb-cam-3mp.png",
    "proposedImage": "assets/products/imou-bulb-cam-3mp.png",
    "sourcePageUrl": "https://www.imoulife.com/product/detail/bulb-cam-3mp",
    "sourceName": "IMOU Oficial (Dahua Consumer Technology)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta de producto y factor de forma (Socket E27 / 3MP)",
    "notes": "Cámara PTZ en formato bombilla E27 de 3MP (2K) con iluminación nocturna inteligente a color y disuasión. Resuelve el SKU 3223-270883 de forma nítida.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://static-website.imou.com/30b3fc5c-cda9-44f8-b663-10b3d6e94576.png"
  },
  {
    "id": "prop-012",
    "productId": "odoo-18282",
    "productSku": "2491",
    "productName": "CAMARA BULLET DAHUA IP 2MPX (IPC-HFW1230S1)",
    "brand": "Dahua",
    "identifiedModel": "DH-IPC-HFW1230S1-A-S5",
    "currentImage": "assets/products/dahua-ipc-hfw1230s1.png",
    "proposedImage": "assets/products/dahua-ipc-hfw1230s1.png",
    "sourcePageUrl": "https://tvc.mx/products/469222",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta de catálogo Dahua Entry Series",
    "notes": "Cámara IP Bullet Dahua 2MP Entry Series con micrófono integrado y PoE. Resuelve el SKU 2491 de forma nítida.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/469222/camara-ip-bullet-2-megapixeles-microfono-integrado--IPC-HFW1230S1-A-S5-Dahua-1.png"
  },
  {
    "id": "prop-013",
    "productId": "odoo-18288",
    "productSku": "3044",
    "productName": "CAMARA BULLET DAHUA IP 5MPX 2.8 MM WIZSENSE SLD (IPC-HFW2549TL)",
    "brand": "Dahua",
    "identifiedModel": "DH-IPC-HFW2549TL-S-PV / HFW2541 SLD",
    "currentImage": "assets/products/dahua-ipc-hfw2549tl-5mp-sld.png",
    "proposedImage": "assets/products/dahua-ipc-hfw2549tl-5mp-sld.png",
    "sourcePageUrl": "https://tvc.mx/products/2039388",
    "sourceName": "TVC en Línea (Mayorista Oficial Dahua)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta Dahua WizSense Smart Dual Light 5MP",
    "notes": "Cámara IP Bullet Dahua 5MP WizSense Smart Dual Light con disuasión activa y SMD Plus. Resuelve el SKU 3044.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://cdn.tvc.mx/media/2039388/DAHUA-DHT0030187-CAMARA-BULLET-IP-5MP-PRINCIPAL.png"
  },
  {
    "id": "prop-014",
    "productId": "odoo-18291",
    "productSku": "2029",
    "productName": "CAMARA BULLET FERTEC IP 2MPX 3.6MM-ALARMA",
    "brand": "Fertec",
    "identifiedModel": "Pendiente de confirmación física / Ficha técnica de importación",
    "currentImage": "assets/products/placeholder-pending.svg",
    "proposedImage": "assets/products/placeholder-pending.svg",
    "sourcePageUrl": "https://warnelectricalservices.com",
    "sourceName": "Catálogo WES (Verificación física en taller requerida)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Pendiente de confirmación de fabricante",
    "matchType": "Pendiente de identificación física",
    "notes": "PENDIENTE: Fertec es una marca de integración OEM local dominicana sin portal público de fabricante verificado. Cumpliendo la regla de no sustituir por modelos parecidos ni generar imágenes con IA, se marca honestamente como 'Fotografía en proceso' con placeholder técnico SVG sin distorsión.",
    "approvedBy": null,
    "approvalDate": null,
    "backupImage": "assets/products/placeholder-pending.svg"
  },
  {
    "id": "prop-015",
    "productId": "odoo-18296",
    "productSku": "3946",
    "productName": "CAMARA BULLET HIKVISION 2MPX COLORVU HIBRID SDL IP67 C/MIC (DS-2CE10DF0T-LFS)",
    "brand": "Hikvision",
    "identifiedModel": "DS-2CE10DF0T-LFS (Smart Hybrid Light ColorVu)",
    "currentImage": "assets/products/hikvision-ds-2ce10df0t-lfs.png",
    "proposedImage": "assets/products/hikvision-ds-2ce10df0t-lfs.png",
    "sourcePageUrl": "https://www.hikvision.com/en/products/Turbo-HD-Products/ColorVu-Cameras/DS-2CE10DF0T-LFS/",
    "sourceName": "Hikvision Oficial",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta de serie ColorVu con Smart Hybrid Light y Micrófono",
    "notes": "Cámara bullet 2MP ColorVu Smart Hybrid Light con micrófono integrado y audio sobre coaxial. Resuelve el SKU 3946.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://assets.hikvision.com/prd/normal/all/image/m000068420/%E7%AD%92%E6%9C%BA73-DF0T-LS%E5%8F%8C%E5%85%89%E7%9C%9F%E5%85%A8%E5%BD%A9-%E6%A0%87%E9%85%8D-%E5%B7%A6%E4%BE%A7.png"
  },
  {
    "id": "prop-016",
    "productId": "odoo-18265",
    "productSku": "3098",
    "productName": "CAMARA 2MPX VERSA FULL-COLOR, WIFI SPEA (IMOU IPC-C22FP-C)",
    "brand": "IMOU",
    "identifiedModel": "IPC-C22FP-C (Imou Versa 2MP)",
    "currentImage": "assets/products/imou-versa-c22fp.png",
    "proposedImage": "assets/products/imou-versa-c22fp.png",
    "sourcePageUrl": "https://www.imoulife.com/product/detail/versa",
    "sourceName": "IMOU Oficial (Dahua Consumer Technology)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta de serie Versa Full-Color",
    "notes": "Cámara compacta de seguridad Wi-Fi 2MP Full-Color con audio bidireccional y base magnética. Resuelve el SKU 3098.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://static-website.imou.com/0813b2e0-ba79-4206-bfa0-0f18bc0c27c2.png"
  },
  {
    "id": "prop-017",
    "productId": "odoo-18274",
    "productSku": "4447",
    "productName": "CAMARA BULLET 3MPX IMOU WIFI (BULLET 3 / IPC-S3EP)",
    "brand": "IMOU",
    "identifiedModel": "IPC-S3EP-3M0WE (Imou Bullet 3 3MP Wi-Fi 6)",
    "currentImage": "assets/products/imou-bullet-3-3mp.png",
    "proposedImage": "assets/products/imou-bullet-3-3mp.png",
    "sourcePageUrl": "https://www.imoulife.com/product/detail/bullet-3-3mp",
    "sourceName": "IMOU Oficial (Dahua Consumer Technology)",
    "searchDate": "2026-11-30T13:40:00-04:00",
    "status": "Aprobada",
    "matchType": "Coincidencia exacta de modelo Bullet 3MP Wi-Fi",
    "notes": "Cámara exterior Bullet 3MP (2K) Wi-Fi 6 con visión nocturna inteligente a color y disuasión activa. Resuelve el SKU 4447.",
    "approvedBy": "Luis Miguel Lizardo (Propietario)",
    "approvalDate": "2026-11-30T13:50:00-04:00",
    "backupImage": "https://static-website.imou.com/c112a644-3ea6-406a-9a55-a692d3e7c099.png"
  }
];

const ImageProposalsManager = {
  STORAGE_KEY: 'wes_product_image_proposals_v1',

  getAll() {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      }
    } catch(e) {}
    this.saveAll(INITIAL_IMAGE_PROPOSALS);
    return INITIAL_IMAGE_PROPOSALS;
  },

  saveAll(proposals) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(proposals));
      }
    } catch(e) {}
  },

  getById(propId) {
    return this.getAll().find(p => p.id === propId) || null;
  },

  approveProposal(propId, approvedBy = 'Luis Miguel Lizardo (Propietario)') {
    const list = [...this.getAll()];
    const item = list.find(p => p.id === propId);
    if (!item) return false;

    item.status = 'Aprobada';
    item.approvedBy = approvedBy;
    item.approvalDate = new Date().toISOString();
    this.saveAll(list);

    if (typeof window !== 'undefined' && window.AuditLog) {
      window.AuditLog.log({
        module: 'productos',
        action: 'aprobar_propuesta_imagen',
        description: `Aprobación de fotografía para producto ${item.productSku} (${item.productName}): ${item.proposedImage}`,
        newValue: item
      });
    }
    return true;
  },

  rejectProposal(propId, rejectedBy = 'Luis Miguel Lizardo (Propietario)', reason = 'Rechazada por el usuario') {
    const list = [...this.getAll()];
    const item = list.find(p => p.id === propId);
    if (!item) return false;

    item.status = 'Rechazada';
    item.approvedBy = rejectedBy;
    item.approvalDate = new Date().toISOString();
    item.notes += ` [RECHAZADA: ${reason}]`;
    this.saveAll(list);

    if (typeof window !== 'undefined' && window.AuditLog) {
      window.AuditLog.log({
        module: 'productos',
        action: 'rechazar_propuesta_imagen',
        description: `Rechazo de propuesta de fotografía para producto ${item.productSku}: ${reason}`,
        oldValue: item
      });
    }
    return true;
  },

  requestOtherImage(propId) {
    const list = [...this.getAll()];
    const item = list.find(p => p.id === propId);
    if (!item) return false;

    item.status = 'Pendiente de nueva búsqueda';
    item.approvalDate = new Date().toISOString();
    this.saveAll(list);

    if (typeof window !== 'undefined' && window.AuditLog) {
      window.AuditLog.log({
        module: 'productos',
        action: 'solicitar_otra_imagen',
        description: `Se solicitó buscar otra imagen alternativa para producto ${item.productSku} (${item.productName})`,
        oldValue: item
      });
    }
    return true;
  },

  publishApprovedToCatalog(propId) {
    const item = this.getById(propId);
    if (!item || item.status !== 'Aprobada') {
      throw new Error('Solo se pueden publicar imágenes que hayan sido formalmente aprobadas.');
    }

    if (typeof StorageService !== 'undefined') {
      const products = StorageService.getProducts();
      const p = products.find(prod => String(prod.id) === String(item.productId) || (prod.code || prod.codigo) === item.productSku);
      if (p) {
        p.backup_image = p.image || p.imagen_url;
        p.image = item.proposedImage;
        p.imagen_url = item.proposedImage;
        StorageService.saveProducts(products);
        localStorage.setItem('wes_custom_products', JSON.stringify(products));

        if (typeof window !== 'undefined' && window.AuditLog) {
          window.AuditLog.log({
            module: 'productos',
            action: 'publicar_imagen_aprobada',
            description: `Publicación efectiva de fotografía aprobada en catálogo público para SKU ${item.productSku}: ${item.proposedImage}`,
            newValue: { sku: item.productSku, newImage: item.proposedImage, prevImage: p.backup_image }
          });
        }
        return true;
      }
    }
    return false;
  }
};

if (typeof window !== 'undefined') {
  window.INITIAL_IMAGE_PROPOSALS = INITIAL_IMAGE_PROPOSALS;
  window.ImageProposalsManager = ImageProposalsManager;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { INITIAL_IMAGE_PROPOSALS, ImageProposalsManager };
}
