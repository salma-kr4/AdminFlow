/**
 * ADMINFLOW — Interactions et démonstrations simulées (JavaScript Vanilla)
 * Projet BTS SIO — Aucune dépendance externe, aucune API réelle appelée.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     UTILITAIRES
     ======================================================================== */
  const toastEl = document.getElementById('appToast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  function animateNumber(el, from, to, duration = 320) {
    if (!el) return;
    if (prefersReducedMotion) {
      el.textContent = String(to);
      return;
    }
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(from + (to - from) * progress);
      el.textContent = String(value);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function addAuditEntry(type, badgeText, badgeClass, htmlDesc) {
    const auditList = document.getElementById('auditList');
    if (!auditList) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const row = document.createElement('div');
    row.className = 'audit-entry';
    row.setAttribute('data-audit-type', type);
    row.innerHTML = `
      <div class="audit-meta">
        <span class="tag ${badgeClass}">${badgeText}</span>
        <span class="mono audit-time">${hh}:${mm}</span>
      </div>
      <p>${htmlDesc}</p>
    `;

    auditList.prepend(row);
    applyAuditFilter(currentAuditFilter);
  }

  /* ========================================================================
     1. NAVIGATION STICKY, BARRE DE PROGRESSION & MENU MOBILE
     ======================================================================== */
  const header = document.querySelector('.site-header');
  const scrollProgressEl = document.getElementById('scrollProgress');
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 10);
    }

    if (scrollProgressEl) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
      scrollProgressEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function setMobileMenu(open) {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute('aria-label', open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
    mobileDrawer.hidden = !open;
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileDrawer.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (event) => {
      if (!mobileDrawer.hidden && header && !header.contains(event.target)) {
        setMobileMenu(false);
      }
    });
  }

  // Seuls les liens d'ancre (#section) sont suivis ; le lien « Application » (pages/dashboard.html) est ignoré
  const trackedSections = Array.from(navLinks)
    .filter((link) => link.getAttribute('href').startsWith('#'))
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateActiveNav() {
    const offset = 135;
    let activeId = '';
    for (const section of trackedSections) {
      if (section.getBoundingClientRect().top <= offset) {
        activeId = '#' + section.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === activeId);
    });
  }

  window.addEventListener('scroll', () => {
    updateScrollUI();
    updateActiveNav();
  }, { passive: true });

  updateScrollUI();
  updateActiveNav();

  /* ========================================================================
     2. WORKSPACE HERO INTERACTIF
     ======================================================================== */
  const heroTabs = document.querySelectorAll('[data-hero-tab]');
  const heroPanels = document.querySelectorAll('[data-hero-panel]');
  const heroApproveBtn = document.getElementById('heroApproveBtn');

  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-hero-tab');
      heroTabs.forEach((btn) => btn.classList.toggle('is-active', btn === tab));
      heroPanels.forEach((panel) => {
        const match = panel.getAttribute('data-hero-panel') === target;
        panel.hidden = !match;
        panel.classList.toggle('is-active', match);
      });
    });
  });

  if (heroApproveBtn) {
    heroApproveBtn.addEventListener('click', () => {
      const row = document.getElementById('heroActionRow');
      const note = document.getElementById('heroActionNote');
      const actions = document.getElementById('heroActionButtons');
      const statusTag = document.getElementById('heroActionStatusTag');
      const taskCount = document.getElementById('heroTaskCount');
      const pendingCount = document.getElementById('heroPendingCount');
      const pendingBadge = document.getElementById('heroPendingBadge');
      const railBadge = document.getElementById('railPendingBadge');
      const railDot = document.getElementById('railRelanceDot');

      row?.classList.add('is-resolved');
      if (statusTag) {
        statusTag.textContent = 'Validée · Envoyée';
        statusTag.className = 'tag tag-olive';
      }
      if (note) {
        note.innerHTML = 'Validée manuellement par le dirigeant. Email expédié et consigné dans le registre d\'audit.';
      }
      if (actions) {
        actions.innerHTML = '<span class="tag tag-olive">Action exécutée et tracée</span>';
      }

      animateNumber(taskCount, 38, 39);
      animateNumber(pendingCount, 1, 0);
      if (pendingBadge) {
        pendingBadge.textContent = 'Aucune attente';
        pendingBadge.className = 'ws-delta delta-olive';
      }
      if (railBadge) railBadge.textContent = '0';
      if (railDot) railDot.className = 'dot-olive-sm';

      addAuditEntry(
        'human',
        'Validé par humain',
        'tag-olive',
        'Relance <strong>REL-2026-019</strong> (Atelier Moreau) approuvée depuis le poste de supervision.'
      );
      showToast('Relance Atelier Moreau approuvée et journalisée.');
    });
  }

  /* ========================================================================
     3. MATRICE AVANT / APRÈS (GLISSEUR SEGMENTÉ FLUIDE)
     ======================================================================== */
  const segmentedControl = document.querySelector('.segmented-control');
  const segmentedBtns = document.querySelectorAll('[data-matrix-mode]');
  const contrastMatrix = document.getElementById('contrastMatrix');
  const segmentedGlider = document.querySelector('.segmented-glider');

  function positionGlider(activeBtn) {
    if (!segmentedGlider || !activeBtn) return;
    segmentedGlider.style.width = `${activeBtn.offsetWidth}px`;
    segmentedGlider.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
  }

  if (segmentedControl && segmentedBtns.length) {
    const initialActive = segmentedControl.querySelector('.segmented-btn.is-active');
    positionGlider(initialActive);

    window.addEventListener('resize', () => {
      const current = segmentedControl.querySelector('.segmented-btn.is-active');
      positionGlider(current);
    });

    segmentedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-matrix-mode');
        segmentedBtns.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-selected', String(isCurrent));
        });
        positionGlider(btn);
        if (contrastMatrix) {
          contrastMatrix.setAttribute('data-mode', mode);
        }
      });
    });
  }

  /* ========================================================================
     4. SECTION "POUR QUI ?" — SÉLECTEUR DE PROFILS
     ======================================================================== */
  const audienceData = {
    independant: {
      badge: 'Profil 01 · Structure légère',
      metric: '~6 h / semaine récupérées (estimation)',
      title: 'Alléger la charge mentale du dirigeant seul',
      desc: 'Collecte automatique des factures reçues par email, relance courtoise des clients en retard et préparation d\'un dossier complet pour votre expert-comptable ou vos déclarations URSSAF.',
      tags: [
        'Tri des factures fournisseurs',
        'Relance client à J+7',
        'Détection de pièce manquante',
        'Suivi des cotisations'
      ],
      approval: 'Validation directe en un clic sur mobile ou ordinateur avant tout envoi de relance ou export comptable.',
      example: '« 4 factures d\'outillage classées automatiquement cette semaine. Une attestation décennale arrive à expiration dans 18 jours : demande de renouvellement prête. »'
    },
    pme: {
      badge: 'Profil 02 · TPE & PME',
      metric: 'Zéro facture oubliée (simulation)',
      title: 'Fiabiliser les flux entre direction, achats et comptabilité',
      desc: 'Centralisez les justificatifs de plusieurs collaborateurs, suivez la balance âgée fournisseurs/clients et préparez les déclarations de TVA sans ressaisie manuelle.',
      tags: [
        'Rapprochement devis / factures',
        'Suivi trésorerie & échéances',
        'Tri des boîtes génériques',
        'Préparation export comptable'
      ],
      approval: 'Délégation contrôlée : le comptable prépare les règlements et déclarations, le dirigeant approuve au-dessus de 2 500 €.',
      example: '« 28 factures traitées ce mois-ci. Écart de TVA détecté sur la facture Fournisseur Alpha : validation du responsable financier demandée avant mise en paiement. »'
    },
    'grand-compte': {
      badge: 'Profil 03 · Grande entreprise',
      metric: 'Traçabilité & RBAC multi-niveaux',
      title: 'Orchestrer des processus complexes avec contrôle hiérarchique',
      desc: 'Déployez des circuits de validation multi-niveaux selon les seuils financiers, cloisonnez les accès par filiale et conservez une piste d\'audit complète de chaque décision.',
      tags: [
        'Circuits d\'approbation par seuil',
        'Contrôle conformité fournisseurs',
        'Journal d\'audit horodaté',
        'Connecteurs ERP / SI envisagés'
      ],
      approval: 'Double validation hiérarchique automatique et export d\'audit horodaté pour les contrôleurs de gestion.',
      example: '« Dossier fournisseur vérifié automatiquement (KBIS, URSSAF, RIB). Montant supérieur à 10 000 € : validation du directeur administratif requise. »'
    }
  };

  const audienceTabs = document.querySelectorAll('[data-audience]');
  audienceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-audience');
      const data = audienceData[key];
      if (!data) return;

      audienceTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      document.getElementById('audienceBadge').textContent = data.badge;
      document.getElementById('audienceMetric').textContent = data.metric;
      document.getElementById('audienceTitle').textContent = data.title;
      document.getElementById('audienceDesc').textContent = data.desc;
      document.getElementById('audienceApproval').textContent = data.approval;
      document.getElementById('audienceExample').textContent = data.example;
      document.getElementById('audienceTags').innerHTML = data.tags.map((item) => `<li>${item}</li>`).join('');
    });
  });

  /* ========================================================================
     5. MODULE 01 — SPÉCIMEN DOCUMENTAIRE INTERACTIF
     ======================================================================== */
  const docSamples = {
    facture: {
      path: '/2026/Fournisseurs/FAC-2026-0418.pdf',
      status: 'Classée · Complète',
      statusClass: 'tag-olive',
      fields: [
        ['Type', 'Facture fournisseur'],
        ['Tiers', 'Leroy Pro SAS'],
        ['Montant TTC', '1 480,00 €'],
        ['Vérification', 'RIB & TVA validés']
      ]
    },
    devis: {
      path: '/2026/Clients/DEV-2026-112_Signe.pdf',
      status: 'Accepté · Facturation prête',
      statusClass: 'tag-slate',
      fields: [
        ['Type', 'Devis client signé'],
        ['Client', 'Atelier Moreau'],
        ['Montant HT', '2 375,00 €'],
        ['Suite', 'Acompte 30 % planifié']
      ]
    },
    contrat: {
      path: '/2026/Contrats/CTR-Maintenance-IT.pdf',
      status: 'Avenant manquant',
      statusClass: 'tag-bordeaux',
      fields: [
        ['Type', 'Contrat prestataire'],
        ['Échéance', 'Renouvellement 01/03/2027'],
        ['Anomalie', 'Annexe tarifaire non jointe'],
        ['Action', 'Demande prête (AG-03)']
      ]
    },
    attestation: {
      path: '/2026/Social/URSSAF-Vigilance-T4.pdf',
      status: 'Conforme · Valide 6 mois',
      statusClass: 'tag-olive',
      fields: [
        ['Type', 'Attestation de vigilance'],
        ['Organisme', 'URSSAF Île-de-France'],
        ['Code sécurité', 'V7A9-4412-90B'],
        ['Alerte', 'Rappel programmé à J-30']
      ]
    }
  };

  const docFilterBtns = document.querySelectorAll('[data-doc-sample]');
  docFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sample = docSamples[btn.getAttribute('data-doc-sample')];
      if (!sample) return;

      docFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('docSamplePath').textContent = sample.path;
      const statusEl = document.getElementById('docSampleStatus');
      statusEl.textContent = sample.status;
      statusEl.className = `tag ${sample.statusClass}`;

      document.getElementById('docSampleFields').innerHTML = sample.fields
        .map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`)
        .join('');
    });
  });

  /* ========================================================================
     6. SIMULATEUR DE PIPELINE FACTURE (6 ÉTAPES + SCAN OCR)
     ======================================================================== */
  let currentStep = 0;
  let simTimer = null;
  let reminderApproved = false;
  let draftVariant = 0;

  const draftMessages = [
    'Bonjour M. Dupont, sauf erreur de notre part, la facture FAC-2026-089 d\'un montant de 3 420,00 € TTC arrivée à échéance le 30/11/2026 reste en attente de règlement. Pouvez-vous nous confirmer sa date de paiement ?',
    'Bonjour M. Dupont, nous revenons vers vous au sujet de la facture FAC-2026-089 (3 420,00 € TTC). Vous trouverez le duplicata en pièce jointe afin d\'en faciliter le règlement.'
  ];

  const workflowData = [
    {
      tag: 'ÉTAPE 01 / 06',
      title: 'Acquisition du document entrant',
      agent: 'Superviseur + AG-01 Documentaire',
      log: '[17:42:01] Pièce FAC-2026-089_Dupont.pdf (248 Ko) reçue sur facturation@entreprise-demo.fr',
      render: () => `
        <div class="stage-doc-card">
          <div class="ws-panel-head" style="margin-bottom:8px;">
            <strong class="mono" style="font-size:0.84rem;">FAC-2026-089_Dupont-Industrie.pdf</strong>
            <span class="tag tag-slate">PDF · 248 Ko</span>
          </div>
          <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:10px;">
            Email détecté sur <strong>facturation@entreprise-demo.fr</strong> — Objet : « Facture prestation novembre ».
          </p>
          <span class="tag tag-olive">Empreinte SHA-256 vérifiée · Mise en file d'extraction</span>
        </div>
      `
    },
    {
      tag: 'ÉTAPE 02 / 06',
      title: 'Lecture OCR et extraction structurée',
      agent: 'AG-01 Documentaire',
      log: '[17:42:03] 6 champs extraits automatiquement (indice de confiance 99,3 %)',
      render: () => `
        <div class="ocr-layout">
          <div class="ocr-sheet" aria-hidden="true">
            <div class="ocr-scan-beam"></div>
            <div class="ocr-line is-short"></div>
            <div class="ocr-line is-hl"></div>
            <div class="ocr-line"></div>
            <div class="ocr-line is-hl"></div>
            <div class="ocr-line is-short"></div>
            <div class="ocr-line is-hl"></div>
          </div>
          <div class="stage-kv-grid">
            <div class="stage-kv"><span>Tiers détecté</span><strong>Dupont Industrie SAS</strong></div>
            <div class="stage-kv"><span>Référence</span><strong class="mono">FAC-2026-089</strong></div>
            <div class="stage-kv"><span>Montant TTC</span><strong class="mono">3 420,00 €</strong></div>
            <div class="stage-kv"><span>Date d'échéance</span><strong class="mono">30/11/2026</strong></div>
          </div>
        </div>
      `
    },
    {
      tag: 'ÉTAPE 03 / 06',
      title: 'Classement intelligent dans les dossiers',
      agent: 'AG-01 Documentaire',
      log: '[17:42:04] Document archivé dans /2026/Clients/Dupont-Industrie/Factures/',
      render: () => `
        <div class="stage-doc-card">
          <span class="mono subbox-label">ARBORESCENCE ATTRIBUÉE</span>
          <p class="mono" style="font-size:0.84rem;font-weight:600;color:var(--bordeaux-deep);margin-bottom:10px;">
            /2026/Clients/Dupont-Industrie/Factures/FAC-2026-089.pdf
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="tag tag-slate">Catégorie : Facture client</span>
            <span class="tag tag-olive">Dossier client complet</span>
          </div>
        </div>
      `
    },
    {
      tag: 'ÉTAPE 04 / 06',
      title: 'Enregistrement de l\'échéance financière',
      agent: 'AG-02 Comptable',
      log: '[17:42:05] Échéance au 30/11/2026 inscrite dans l\'échéancier',
      render: () => `
        <div class="stage-doc-card">
          <div class="ws-panel-head" style="margin-bottom:10px;">
            <strong style="font-size:0.88rem;">Écriture prévisionnelle créée</strong>
            <span class="mono" style="font-size:0.76rem;color:var(--slate-blue);">Compte 411 · Clients</span>
          </div>
          <div class="stage-kv-grid">
            <div class="stage-kv"><span>Montant attendu</span><strong class="mono">3 420,00 €</strong></div>
            <div class="stage-kv"><span>Délai contractuel</span><strong>30 jours nets</strong></div>
          </div>
        </div>
      `
    },
    {
      tag: 'ÉTAPE 05 / 06',
      title: 'Détection d\'un retard de paiement',
      agent: 'AG-02 Comptable + AG-05 Relances',
      log: '[17:42:06] Échéance dépassée de 11 jours sans règlement rapproché',
      render: () => `
        <div class="stage-doc-card" style="border-color:rgba(191,6,70,0.35);">
          <div class="ws-panel-head" style="margin-bottom:8px;">
            <strong style="font-size:0.88rem;">Anomalie d'encaissement signalée</strong>
            <span class="tag tag-bordeaux">Retard +11 jours</span>
          </div>
          <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:0;">
            Aucun virement de <strong>3 420,00 €</strong> détecté depuis le 30/11/2026. Déclenchement du protocole de relance niveau 1.
          </p>
        </div>
      `
    },
    {
      tag: 'ÉTAPE 06 / 06',
      title: 'Relance préparée & soumise à validation humaine',
      agent: 'AG-05 Suivi & Relance',
      log: '[17:42:07] Brouillon prêt — Bloqué en attente d\'accord humain',
      render: () => {
        if (reminderApproved) {
          return `
            <div class="stage-draft-box" style="border-color:rgba(63,67,45,0.4);">
              <div class="ws-panel-head" style="margin-bottom:8px;">
                <strong style="font-size:0.88rem;">Relance approuvée et expédiée</strong>
                <span class="tag tag-olive">Exécutée · Tracée</span>
              </div>
              <p style="margin-bottom:10px;">
                Email envoyé à <em>compta@dupont-industrie.fr</em> pour la facture <strong>FAC-2026-089</strong> et inscrit au registre d'audit.
              </p>
              <button type="button" class="btn-mini btn-mini-outline" id="simReopenDraftBtn">Revoir la démonstration</button>
            </div>
          `;
        }

        return `
          <div class="stage-draft-box">
            <div class="ws-panel-head" style="margin-bottom:8px;">
              <strong style="font-size:0.88rem;">Brouillon prêt pour approbation</strong>
              <span class="tag tag-bordeaux">Validation humaine requise</span>
            </div>
            <div class="draft-email-meta mono">
              À : compta@dupont-industrie.fr · Objet : Suivi facture FAC-2026-089 (3 420,00 €)
            </div>
            <p>${draftMessages[draftVariant]}</p>
            <div class="stage-draft-actions">
              <button type="button" class="btn-mini btn-mini-bordeaux" id="simApproveBtn">Approuver et envoyer la relance</button>
              <button type="button" class="btn-mini btn-mini-outline" id="simVariantBtn">Autre formulation</button>
            </div>
          </div>
        `;
      }
    }
  ];

  const stepButtons = document.querySelectorAll('#workflowSteps .step-btn');
  const simPlayBtn = document.getElementById('simPlayBtn');
  const simPlayLabel = document.getElementById('simPlayLabel');
  const simResetBtn = document.getElementById('simResetBtn');
  const simPrevBtn = document.getElementById('simPrevBtn');
  const simNextBtn = document.getElementById('simNextBtn');
  const pipelineTrackFill = document.getElementById('pipelineTrackFill');

  function renderWorkflowStep(index) {
    currentStep = Math.max(0, Math.min(index, workflowData.length - 1));
    const stepInfo = workflowData[currentStep];

    stepButtons.forEach((btn, idx) => {
      const stateEl = btn.querySelector('[data-step-state]');
      btn.classList.remove('is-active', 'is-done');

      if (idx < currentStep || (idx === 5 && reminderApproved)) {
        btn.classList.add('is-done');
        if (stateEl) stateEl.textContent = 'Terminé';
      } else if (idx === currentStep) {
        btn.classList.add('is-active');
        if (stateEl) stateEl.textContent = idx === 5 ? 'Validation' : 'En cours';
      } else {
        if (stateEl) stateEl.textContent = 'En attente';
      }
    });

    const pct = ((currentStep + 1) / workflowData.length) * 100;
    document.getElementById('inspectorStepTag').textContent = stepInfo.tag;
    document.getElementById('inspectorTitle').textContent = stepInfo.title;
    document.getElementById('inspectorAgent').textContent = stepInfo.agent;
    document.getElementById('inspectorLog').textContent = stepInfo.log;
    document.getElementById('inspectorProgress').style.width = `${pct}%`;
    if (pipelineTrackFill) pipelineTrackFill.style.height = `${pct}%`;

    const stage = document.getElementById('inspectorStage');
    stage.innerHTML = stepInfo.render();

    if (simPrevBtn) simPrevBtn.disabled = currentStep === 0;
    if (simNextBtn) simNextBtn.disabled = currentStep === workflowData.length - 1;

    document.getElementById('simApproveBtn')?.addEventListener('click', () => {
      reminderApproved = true;
      stopAutoSim();
      renderWorkflowStep(5);
      addAuditEntry(
        'human',
        'Validé par humain',
        'tag-olive',
        'Relance <strong>FAC-2026-089</strong> (Dupont Industrie) approuvée depuis le simulateur.'
      );
      showToast('Relance approuvée manuellement et journalisée.');
    });

    document.getElementById('simVariantBtn')?.addEventListener('click', () => {
      draftVariant = (draftVariant + 1) % draftMessages.length;
      renderWorkflowStep(5);
    });

    document.getElementById('simReopenDraftBtn')?.addEventListener('click', () => {
      reminderApproved = false;
      renderWorkflowStep(0);
    });
  }

  function stopAutoSim() {
    clearInterval(simTimer);
    simTimer = null;
    if (simPlayLabel) simPlayLabel.textContent = 'Lancer la simulation';
  }

  function startAutoSim() {
    if (simTimer) {
      stopAutoSim();
      return;
    }
    if (currentStep === workflowData.length - 1) {
      reminderApproved = false;
      renderWorkflowStep(0);
    }
    if (simPlayLabel) simPlayLabel.textContent = 'Mettre en pause';

    const intervalMs = prefersReducedMotion ? 1900 : 1450;
    simTimer = setInterval(() => {
      if (currentStep < workflowData.length - 1) {
        renderWorkflowStep(currentStep + 1);
      } else {
        stopAutoSim();
      }
    }, intervalMs);
  }

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAutoSim();
      renderWorkflowStep(Number(btn.getAttribute('data-step')));
    });
  });

  simPlayBtn?.addEventListener('click', startAutoSim);
  simResetBtn?.addEventListener('click', () => {
    stopAutoSim();
    reminderApproved = false;
    draftVariant = 0;
    renderWorkflowStep(0);
  });
  simPrevBtn?.addEventListener('click', () => {
    stopAutoSim();
    renderWorkflowStep(currentStep - 1);
  });
  simNextBtn?.addEventListener('click', () => {
    stopAutoSim();
    renderWorkflowStep(currentStep + 1);
  });

  renderWorkflowStep(0);

  /* ========================================================================
     7. ARCHITECTURE MULTI-AGENTS INTERACTIVE
     ======================================================================== */
  const agentsData = {
    documentaire: {
      id: 'AG-01 · SPÉCIALISATION DOCUMENTAIRE',
      name: 'Agent documentaire',
      status: 'Autonomie contrôlée',
      role: 'Lit les PDF, scans et pièces jointes entrantes, extrait les métadonnées métier et s\'assure qu\'aucun justificatif obligatoire ne manque dans les dossiers.',
      tasks: [
        'OCR et structuration JSON des factures, devis et contrats',
        'Renommage normalisé et classement par exercice comptable',
        'Détection d\'expiration (KBIS, attestation URSSAF, décennale)'
      ],
      collab: 'Transmet les montants et dates extraits à l\'<strong>Agent comptable</strong> et signale les pièces manquantes à l\'<strong>Agent de communication</strong>.',
      guardrail: 'Ne supprime jamais un document original ; marque toute lecture inférieure à 95 % de confiance pour vérification humaine.',
      logs: [
        '[OK] FAC-2026-0418.pdf · 6 champs extraits (confiance 99,4 %)',
        '[ALERTE] Dossier Martin SAS : RIB fournisseur manquant signalé'
      ]
    },
    comptable: {
      id: 'AG-02 · SPÉCIALISATION FINANCIÈRE',
      name: 'Agent comptable',
      status: 'Surveillance continue',
      role: 'Contrôle la cohérence des montants HT/TTC et taux de TVA, alimente l\'échéancier et repère immédiatement les factures impayées ou doublons.',
      tasks: [
        'Contrôle automatique des lignes de facturation et de la TVA',
        'Suivi des échéances fournisseurs et règlements clients',
        'Préparation des écritures et pré-rapprochement bancaire'
      ],
      collab: 'Reçoit les données structurées de l\'<strong>Agent documentaire</strong> et déclenche l\'<strong>Agent suivi & relance</strong> dès qu\'un délai est dépassé.',
      guardrail: 'Ne déclenche jamais un virement bancaire ou un avoir sans signature explicite du dirigeant ou du comptable.',
      logs: [
        '[OK] Échéancier T4 actualisé : 14 factures fournisseurs planifiées',
        '[RETARD] FAC-2026-089 non rapprochée à J+11 -> transfert AG-05'
      ]
    },
    communication: {
      id: 'AG-03 · SPÉCIALISATION MESSAGERIE',
      name: 'Agent de communication',
      status: 'Brouillons supervisés',
      role: 'Trie les boîtes de réception administratives, classe les échanges par dossier client ou fournisseur et prépare des réponses adaptées.',
      tasks: [
        'Catégorisation des emails (justificatif, demande, litige, devis)',
        'Rédaction de réponses contextualisées avec pièces jointes',
        'Coordination des créneaux de rendez-vous administratifs'
      ],
      collab: 'Reçoit les demandes de relance documentaire de l\'<strong>Agent documentaire</strong> et alimente l\'<strong>Agent administratif</strong>.',
      guardrail: 'Tout email externe reste en statut « Brouillon » jusqu\'à validation humaine (hors règles explicitement pré-approuvées).',
      logs: [
        '[TRI] 19 emails entrants classés dans leurs dossiers respectifs',
        '[BROUILLON] Réponse demande de devis prête pour relecture'
      ]
    },
    administratif: {
      id: 'AG-04 · SPÉCIALISATION RÉGLEMENTAIRE',
      name: 'Agent de gestion administrative',
      status: 'Conformité active',
      role: 'Pilote le calendrier des obligations fiscales et sociales, assemble les justificatifs nécessaires et prépare les déclarations récurrentes.',
      tasks: [
        'Veille des échéances (TVA, DSN, CFE, liasses annuelles)',
        'Pré-remplissage des formulaires à partir des pièces validées',
        'Préparation des paquets d\'export (impots.gouv.fr / DGFiP en concept)'
      ],
      collab: 'S\'appuie sur les dossiers vérifiés par l\'<strong>Agent documentaire</strong> et les totaux calculés par l\'<strong>Agent comptable</strong>.',
      guardrail: 'Aucune déclaration fiscale ou sociale n\'est télétransmise automatiquement ; la soumission finale reste strictement humaine.',
      logs: [
        '[PRÊT] Dossier TVA CA3 consolidé (100 % des justificatifs présents)',
        '[INFO] Échéance CFE planifiée dans 14 jours'
      ]
    },
    relance: {
      id: 'AG-05 · SPÉCIALISATION SUIVI & RELANCE',
      name: 'Agent de suivi & relance',
      status: 'Validation requise',
      role: 'Surveille les retards de paiement ou pièces attendues, adapte le ton des relances selon l\'historique client et suit les promesses de règlement.',
      tasks: [
        'Détection des échéances dépassées et calcul des jours de retard',
        'Préparation de relances graduées (courtoise, ferme, mise en demeure)',
        'Suivi des accusés et mise à jour de l\'historique de recouvrement'
      ],
      collab: 'Alerte l\'<strong>Agent comptable</strong> lors de la réception d\'un justificatif et s\'appuie sur l\'<strong>Agent de communication</strong>.',
      guardrail: 'Chaque relance externe est soumise à validation humaine en un clic avant expédition.',
      logs: [
        '[ATTENTE] Relance REL-2026-019 (Atelier Moreau) soumise à validation',
        '[OK] Promesse de paiement notée au 18/12 pour Client B'
      ]
    }
  };

  const scenarioData = {
    impaye: {
      banner: 'Flux actif : <strong>Agent documentaire</strong> → <strong>Agent comptable</strong> → <strong>Agent suivi &amp; relance</strong> → Validation humaine',
      nodes: ['documentaire', 'comptable', 'relance'],
      path: 'M300,0 L300,20 M60,20 L540,20 M60,20 L60,44 M180,20 L180,44 M540,20 L540,44'
    },
    cloture: {
      banner: 'Flux actif : <strong>Agent documentaire</strong> → <strong>Agent comptable</strong> → <strong>Agent administratif</strong> → Validation comptable',
      nodes: ['documentaire', 'comptable', 'administratif'],
      path: 'M300,0 L300,20 M60,20 L420,20 M60,20 L60,44 M180,20 L180,44 M420,20 L420,44'
    },
    dossier: {
      banner: 'Flux actif : <strong>Agent documentaire</strong> → <strong>Agent communication</strong> → <strong>Agent administratif</strong> → Dossier conforme',
      nodes: ['documentaire', 'communication', 'administratif'],
      path: 'M300,0 L300,20 M60,20 L420,20 M60,20 L60,44 M300,20 L300,44 M420,20 L420,44'
    }
  };

  const agentNodeBtns = document.querySelectorAll('[data-agent]');
  const scenarioBtns = document.querySelectorAll('[data-scenario]');
  const busFlowPath = document.getElementById('busFlowPath');

  function selectAgent(agentKey) {
    const info = agentsData[agentKey];
    if (!info) return;

    agentNodeBtns.forEach((btn) => {
      const active = btn.getAttribute('data-agent') === agentKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    document.getElementById('agentId').textContent = info.id;
    document.getElementById('agentName').textContent = info.name;
    document.getElementById('agentStatus').textContent = info.status;
    document.getElementById('agentRole').textContent = info.role;
    document.getElementById('agentCollab').innerHTML = info.collab;
    document.getElementById('agentGuardrail').textContent = info.guardrail;
    document.getElementById('agentTasks').innerHTML = info.tasks.map((t) => `<li>${t}</li>`).join('');
    document.getElementById('agentLogs').innerHTML = info.logs.map((l) => `<li>${l}</li>`).join('');
  }

  agentNodeBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectAgent(btn.getAttribute('data-agent')));
  });

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-scenario');
      const scenario = scenarioData[key];
      if (!scenario) return;

      scenarioBtns.forEach((pill) => pill.classList.toggle('is-active', pill === btn));
      document.getElementById('scenarioFlowBanner').innerHTML = scenario.banner;
      if (busFlowPath) busFlowPath.setAttribute('d', scenario.path);

      agentNodeBtns.forEach((node) => {
        const agentKey = node.getAttribute('data-agent');
        node.classList.toggle('is-highlighted', scenario.nodes.includes(agentKey));
      });
    });
  });

  document.querySelector('[data-scenario="impaye"]')?.click();

  /* ========================================================================
     8. SÉCURITÉ : FILTRES AUDIT & MATRICE RBAC
     ======================================================================== */
  let currentAuditFilter = 'all';
  const auditFilterBtns = document.querySelectorAll('[data-audit-filter]');

  function applyAuditFilter(filter) {
    currentAuditFilter = filter;
    document.querySelectorAll('#auditList .audit-entry').forEach((row) => {
      const type = row.getAttribute('data-audit-type');
      row.hidden = filter !== 'all' && type !== filter;
    });
  }

  auditFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-audit-filter');
      auditFilterBtns.forEach((chip) => chip.classList.toggle('is-active', chip === btn));
      applyAuditFilter(filter);
    });
  });

  const rbacRoles = {
    dirigeant: '<strong>Dirigeant :</strong> approbation finale des paiements, relances clients, déclarations et gestion des utilisateurs.',
    comptable: '<strong>Comptable :</strong> contrôle des pièces extraites, validation des écritures TVA et préparation des exports FEC.',
    auditeur: '<strong>Auditeur :</strong> consultation en lecture seule des pièces archivées et du registre d\'audit complet.'
  };

  const rbacTabs = document.querySelectorAll('[data-role]');
  rbacTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const role = tab.getAttribute('data-role');
      rbacTabs.forEach((b) => {
        const active = b === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      const summary = document.getElementById('rbacSummary');
      if (summary && rbacRoles[role]) summary.innerHTML = rbacRoles[role];
    });
  });

  /* ========================================================================
     9. MODALES INTERACTIVES
     ======================================================================== */
  const modal = document.getElementById('appModal');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  let lastFocusedTrigger = null;

  const modalTemplates = {
    login: {
      kicker: 'ACCÈS ESPACE DÉMO',
      title: 'Se connecter à AdminFlow',
      body: `
        <div class="form-notice">
          Interface de connexion simulée (projet BTS SIO). Aucune authentification réelle ni collecte de données.
        </div>
        <form id="demoLoginForm">
          <div class="form-field">
            <label for="loginEmail">Email professionnel (exemple)</label>
            <input type="email" id="loginEmail" value="direction@atelier-demo.fr" required>
          </div>
          <div class="form-field">
            <label for="loginRole">Rôle simulé</label>
            <select id="loginRole">
              <option value="Dirigeant">Dirigeant (accès complet & validations)</option>
              <option value="Comptable">Comptable (factures & déclarations)</option>
              <option value="Auditeur">Auditeur (consultation du registre)</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Simuler l'ouverture de session</button>
        </form>
      `
    },
    demo: {
      kicker: 'DÉCOUVERTE PRODUIT',
      title: 'Configurer votre aperçu de plateforme',
      body: `
        <div class="form-notice">
          Sélectionnez votre profil d'entreprise pour adapter la section « Pour qui ? » et ouvrir le simulateur de facture.
        </div>
        <form id="demoDiscoveryForm">
          <div class="form-field">
            <label for="demoSegment">Type de structure</label>
            <select id="demoSegment">
              <option value="independant">Indépendant / Artisan</option>
              <option value="pme" selected>TPE / PME (5 à 100 salariés)</option>
              <option value="grand-compte">Grande entreprise / Multi-entités</option>
            </select>
          </div>
          <div class="form-field">
            <label for="demoNeed">Priorité administrative</label>
            <select id="demoNeed">
              <option value="factures">Factures, échéances & relances impayés</option>
              <option value="docs">Classement documentaire & pièces manquantes</option>
              <option value="fiscal">Suivi obligations fiscales & sociales</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Accéder au simulateur configuré</button>
        </form>
      `
    },
    legal: {
      kicker: 'MENTIONS LÉGALES FICTIVES',
      title: 'Informations de démonstration (BTS SIO)',
      body: `
        <p style="font-size:0.9rem;color:var(--text-main);margin-bottom:10px;">
          <strong>Éditeur fictif :</strong> AdminFlow SAS (nom provisoire de démonstration) — 14 rue de la Démonstration, 75000 Paris.<br>
          <strong>Nature du projet :</strong> Maquette pédagogique réalisée dans le cadre d'un BTS SIO.
        </p>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:16px;">
          Toutes les données affichées sont simulées localement. Aucune donnée personnelle n'est collectée et aucun service externe (impots.gouv.fr, DGFiP, logiciels comptables) n'est connecté.
        </p>
        <button type="button" class="btn btn-outline btn-block" id="legalCloseInner">Fermer</button>
      `
    }
  };

  function openModal(type, trigger) {
    const template = modalTemplates[type];
    if (!template || !modal) return;
    lastFocusedTrigger = trigger || document.activeElement;

    modalKicker.textContent = template.kicker;
    modalTitle.textContent = template.title;
    modalBody.innerHTML = template.body;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    document.getElementById('demoLoginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const role = document.getElementById('loginRole').value;
      closeModal();
      showToast(`Session simulée ouverte avec le profil « ${role} ».`);
      // Lien avec l'application : ouvre le tableau de bord après la connexion simulée
      setTimeout(() => { window.location.href = 'pages/dashboard.html'; }, 900);
    });

    document.getElementById('demoDiscoveryForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const seg = document.getElementById('demoSegment').value;
      document.querySelector(`[data-audience="${seg}"]`)?.click();
      closeModal();
      document.getElementById('fonctionnement')?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
      showToast('Profil appliqué : explorez le simulateur de facture.');
    });

    document.getElementById('legalCloseInner')?.addEventListener('click', closeModal);
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal'), btn));
  });

  modalCloseBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setMobileMenu(false);
    }
  });

  /* ========================================================================
     10. APPARITION MAÎTRISÉE AU DÉFILEMENT
     ======================================================================== */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  }
})();
