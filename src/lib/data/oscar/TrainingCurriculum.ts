/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import { Locale } from "@/app/contexts/LanguageContext";
import {
    getLocalizedTrainingLab,
    hasSavedCustomDashboardLayout,
    TrainingCoachUiStrings,
    TrainingCopySnippet,
    TrainingInjectAction,
    TrainingKeyTerm,
    TrainingLabDefinition,
    TrainingLabLocalizedCopy,
    TrainingSampleFile,
    TrainingSpotlightTarget,
    TrainingTrackDefinition,
} from "@/lib/data/oscar/training/types";
import { OPERATOR_TRAINING_LABS } from "@/lib/data/oscar/training/operatorLabs";
import { SUPERVISOR_TRAINING_LABS } from "@/lib/data/oscar/training/supervisorLabs";
import { ADMINISTRATOR_TRAINING_LABS } from "@/lib/data/oscar/training/administratorLabs";

export type {
    TrainingCoachUiStrings,
    TrainingCopySnippet,
    TrainingInjectAction,
    TrainingKeyTerm,
    TrainingLabDefinition,
    TrainingLabLocalizedCopy,
    TrainingSampleFile,
    TrainingSpotlightTarget,
    TrainingTrackDefinition,
};

export { getLocalizedTrainingLab, hasSavedCustomDashboardLayout };

export const TRAINING_COACH_UI: Record<Locale, TrainingCoachUiStrings> = {
    en: {
        sandboxBadge: "TRAINING SANDBOX",
        sandboxBannerNote: "Practice Data Only · Zero Production DB / Parquet Impact · Auto-Wipes on Shutdown",
        coachButtonLabel: "Training Coach",
        walkthroughButtonLabel: "Guided Walkthrough",
        walkthroughButtonHint: "Open step-by-step interactive walkthroughs, 1080p videos, and 1-click :8444 Practice Sandbox launch (100% read-only on live console)",
        refresherBadge: "READ-ONLY REFRESHER",
        refresherOrientationSummary: "How This Walkthrough Works & Practice Sandbox Auto-Shutdown",
        refresherSafeNote: "You are on the live operational console (:443). Browsing steps, key terms, videos, screenshots, and highlighting controls here is 100% read-only and never injects fake alarms or modifies live records. (Clicking actual operational controls on the main page acts on the live site.)",
        practiceCardTitle: "Need Safe Hands-On Practice? Launch Isolated Sandbox (:8444)",
        practiceIsolationBullet: "Zero Live Impact: Runs disposable practice lanes (DemoLane01 / DemoLane02) with simulated RPM & camera streams (archive.enabled = false). Nothing on :8444 ever touches live PostgreSQL, Parquet archives, config.json, or physical RPM relays.",
        practiceShutdownBullet: (m) => `Automatic Shutdown & Wipe (${m} min / ${Math.round((m / 60) * 10) / 10}h): Automatically shuts down after ${m} minutes and permanently erases all practice alarms, uploads, and edits (< 2s) so server RAM is never tied up overnight.`,
        practiceSignInBullet: "Sign-In, HTTPS & Exports: Opens https://<host>:8444 on LAN/VPN (or https://<site>-sandbox.<hub> with Let's Encrypt HTTPS over remote Federation Hub tunnels) using your existing OSCAR username/password, SSO, or Passkey. All exports carry a TRAINING SANDBOX — NON-OPERATIONAL watermark; download your PDF Completion Record before shutdown.",
        practiceRunningStatus: (dur, at) => `Practice Sandbox RUNNING · Auto-shuts down & wipes in ${dur}${at ? ` (at ${at})` : ""}`,
        practiceStoppedStatus: (m) => `Practice Sandbox STOPPED · Auto-shuts down ${m} min after launch (requires ≥ 3.5 GiB free RAM)`,
        launchPracticeBtn: (b) => `Launch Practice Sandbox (${b})`,
        startingPracticeBtn: "Starting Practice Sandbox (~20–40s)...",
        openPracticeBtn: (b) => `Open Practice Sandbox (${b})`,
        extendSandboxBtn: "Extend +2h",
        extendingSandboxBtn: "Extending...",
        resetSandboxBtn: "Reset",
        stopSandboxBtn: "Stop",
        practiceBridgeHint: "1-click browser launch can be enabled once on Ubuntu with `sudo bash oscar.sh sandbox enable-ui-bridge`, or started via CLI (`sudo bash oscar.sh sandbox start` / `.\\oscar.bat sandbox start`).",
        refresherSimulationNote: "Simulated alarm injection & practice sample files activate automatically inside the :8444 Practice Sandbox.",
        refresherAdminTabLabel: "Open SensorHub Admin (New Tab — Live Console)",
        activeSandboxShutdownBanner: (dur, at) => `Auto-shutdown in ${dur}${at ? ` (at ${at})` : ""}: all practice alarms, uploads, and lane edits wipe automatically when the timer expires. Export your PDF Completion Record below before shutdown.`,
        hideCoachLabel: "Minimize Coach",
        quickInjectLabel: "Inject Event",
        resetTrackLabel: "Re-Stage Track",
        certificateButtonLabel: "Download Completion PDF",
        traineeNamePlaceholder: "Trainee name for PDF record (optional)",
        watchVideoSummary: "Watch Bite-Sized Video Guide (1080p + Captions)",
        referenceImageSummary: "Annotated Reference Screenshot & Why It Matters",
        stepsSummary: "Hands-On Guided Steps & Practice Controls",
        keyTermsSummary: "Key Terms Explained (Plain-Language Cheat Sheet)",
        commonPitfallsHeading: "Watch Out / Common Pitfalls:",
        trackProgressLabel: (done, total) => `Track progress: ${done} of ${total} labs`,
        overallProgressLabel: (done, total) => `All tracks: ${done}/${total}`,
        labBadgePrefix: "Lab",
        nextLabLabel: (badge) => `Next Lab (${badge}) →`,
        whyItMattersLabel: "Operational Why:",
        openPageLabel: "Go to Lab Page",
        openSplitAdminLabel: "Open Split-Pane SensorHub Admin",
        closeSplitAdminLabel: "Return to Viewer Page",
        showMeWhereLabel: "Highlight Control on Screen",
        markCompleteLabel: "Mark Step Completed",
        verifiedBadgeLabel: "Auto-Verified",
        completedBadgeLabel: "Completed",
        pendingBadgeLabel: "In Progress",
        objectivePrefix: "Outcome Check:",
        copiedNotice: "Copied to clipboard",
        certificateSuccessNotice: "Downloaded 1-page PDF Training Completion Record.",
        ttlRemainingLabel: (m) => `${m}m left`,
        presenceSoloTooltip: "Solo session (1 browser connected)",
        presenceBadgeBrowsersOnly: (b) => `${b} browsers connected`,
        presenceBadgeBrowsersAndUsers: (b, u) => `${b} browsers · ${u} users`,
        presenceMoreParticipants: (c) => `+${c} more`,
        presenceSharedTooltip: (p) =>
            p
                ? `Shared sandbox — active: ${p}. Simulated alarm injections, lane edits, and track switches affect all connected browsers.`
                : "Shared sandbox — simulated alarm injections, lane edits, and track switches affect all connected browsers.",
        sharedPresenceAlertTitle: (b) => `Shared sandbox: ${b} browsers connected`,
        sharedPresenceAlertTitleWithUsers: (b, u) => `Shared sandbox: ${b} browsers · ${u} users connected`,
        sharedPresenceParticipantsLine: (p) => `Active participants: ${p}`,
        sharedPresenceImpactNotice: "Simulated alarm injections, track switches, and track resets affect every connected browser on this shared sandbox.",
        academyPersonalBadge: "PERSONAL ACADEMY",
        academyTabsCount: (t) => `${t} tabs`,
        academyBadgeTooltip: (owner, idle) => {
            const parts = [
                owner
                    ? `Dedicated personal Academy container for ${owner}`
                    : "Dedicated personal Academy container",
            ];
            if (typeof idle === "number" && idle > 0) {
                parts.push(`Idle timeout: ${idle}m`);
            }
            parts.push("Isolated from other trainees and production");
            return parts.join(" · ");
        },
        academySessionNotice: (owner) =>
            owner
                ? `Personal Academy session (${owner}) — fully isolated container. Your simulated alarms, lane edits, and track resets never affect other trainees.`
                : "Personal Academy session — fully isolated container. Your simulated alarms, lane edits, and track resets never affect other trainees.",
        academySessionLimitsLine: (idle, dur, at) => {
            const hard = `Hard TTL: ${dur}${at ? ` (at ${at})` : ""}`;
            return typeof idle === "number" && idle > 0
                ? `Idle auto-stop: ${idle}m · ${hard}. Export your PDF Completion Record before ending.`
                : `${hard}. Export your PDF Completion Record before ending.`;
        },
        academyResetSessionBtn: "Reset Session",
        academyResettingSessionBtn: "Resetting...",
        academyEndSessionBtn: "End Session",
        academyEndingSessionBtn: "Ending...",
        academyResetConfirmPrompt: "Reset your personal Academy container to a fresh state? All unsaved practice edits will be cleared.",
        academyEndConfirmPrompt: "End and remove your personal Academy session now? Download your PDF Completion Record first if needed.",
        academyResetConfirmBtn: "Confirm Reset",
        academyEndConfirmBtn: "Confirm End",
        academyCancelActionBtn: "Cancel",
    },
    es: {
        sandboxBadge: "ENTORNO DE PRÁCTICA",
        sandboxBannerNote: "Solo datos de entrenamiento · Cero impacto en BD / Parquet real · Se borra al apagarse",
        coachButtonLabel: "Guía de Práctica",
        walkthroughButtonLabel: "Recorrido guiado",
        walkthroughButtonHint: "Abrir pasos guiados, videoguías 1080p y lanzamiento en 1 clic del entorno de práctica :8444 (solo lectura en consola real)",
        refresherBadge: "REPASO SOLO LECTURA",
        refresherOrientationSummary: "Cómo funciona este recorrido y apagado automático del entorno (:8444)",
        refresherSafeNote: "Está en la consola operativa real (:443). Consultar pasos, términos clave, vídeos, capturas y resaltar controles aquí es 100 % de solo lectura y nunca inyecta alarmas falsas ni altera datos reales. (Pulsar botones operativos reales en la página principal sí actúa sobre el sitio en vivo).",
        practiceCardTitle: "¿Desea práctica interactiva segura? Entorno aislado (:8444)",
        practiceIsolationBullet: "Cero impacto real: Ejecuta carriles desechables (DemoLane01 / DemoLane02) con flujos simulados (archive.enabled = false). Nada en :8444 toca PostgreSQL real, Parquet, config.json ni relés físicos.",
        practiceShutdownBullet: (m) => `Apagado y borrado automático (${m} min): Se apaga automáticamente tras ${m} minutos y purga todos los datos de práctica (< 2 s) para no consumir RAM durante la noche.`,
        practiceSignInBullet: "Acceso, HTTPS y exportaciones: Abre https://<host>:8444 en LAN/VPN (o https://<sitio>-sandbox.<hub> con Let's Encrypt en túneles remotos) con su usuario/contraseña, SSO o Passkey actual. Toda exportación lleva marca TRAINING SANDBOX — NON-OPERATIONAL; descargue su PDF de finalización antes del apagado.",
        practiceRunningStatus: (dur, at) => `Entorno ACTIVO · Se apaga y purga en ${dur}${at ? ` (a las ${at})` : ""}`,
        practiceStoppedStatus: (m) => `Entorno DETENIDO · Se apaga automáticamente ${m} min después de iniciar (requiere ≥ 3.5 GiB de RAM libre)`,
        launchPracticeBtn: (b) => `Iniciar entorno de práctica (${b})`,
        startingPracticeBtn: "Iniciando entorno de práctica (~20–40 s)...",
        openPracticeBtn: (b) => `Abrir entorno de práctica (${b})`,
        extendSandboxBtn: "Extender +2h",
        extendingSandboxBtn: "Extendiendo...",
        resetSandboxBtn: "Reiniciar",
        stopSandboxBtn: "Detener",
        practiceBridgeHint: "El inicio en 1 clic en Ubuntu se habilita una vez con `sudo bash oscar.sh sandbox enable-ui-bridge`, o por CLI (`sudo bash oscar.sh sandbox start` / `.\\oscar.bat sandbox start`).",
        refresherSimulationNote: "La inyección de alarmas simuladas y los archivos de muestra se activan automáticamente dentro del entorno :8444.",
        refresherAdminTabLabel: "Abrir SensorHub Admin (nueva pestaña — consola real)",
        activeSandboxShutdownBanner: (dur, at) => `Apagado automático en ${dur}${at ? ` (a las ${at})` : ""}: todos los datos y ajustes de práctica se borran al expirar el temporizador. Descargue abajo su PDF de finalización antes del apagado.`,
        hideCoachLabel: "Minimizar guía",
        quickInjectLabel: "Inyectar evento",
        resetTrackLabel: "Reiniciar bloque",
        certificateButtonLabel: "Descargar PDF de finalización",
        traineeNamePlaceholder: "Nombre del operador para el PDF (opcional)",
        watchVideoSummary: "Ver videoguía breve (1080p + subtítulos)",
        referenceImageSummary: "Captura de referencia y relevancia operativa",
        stepsSummary: "Pasos prácticos guiados y controles",
        keyTermsSummary: "Términos clave explicados (glosario rápido)",
        commonPitfallsHeading: "Atención / Errores frecuentes:",
        trackProgressLabel: (done, total) => `Progreso del bloque: ${done} de ${total} ejercicios`,
        overallProgressLabel: (done, total) => `Total: ${done}/${total}`,
        labBadgePrefix: "Ejercicio",
        nextLabLabel: (badge) => `Siguiente (${badge}) →`,
        whyItMattersLabel: "Por qué importa:",
        openPageLabel: "Ir a la página del ejercicio",
        openSplitAdminLabel: "Abrir SensorHub Admin en vista dividida",
        closeSplitAdminLabel: "Volver a OSCAR Viewer",
        showMeWhereLabel: "Resaltar control en pantalla",
        markCompleteLabel: "Marcar ejercicio completado",
        verifiedBadgeLabel: "Verificado automáticamente",
        completedBadgeLabel: "Completado",
        pendingBadgeLabel: "En curso",
        objectivePrefix: "Verificación:",
        copiedNotice: "Copiado al portapapeles",
        certificateSuccessNotice: "Se descargó el registro PDF de finalización de 1 página.",
        ttlRemainingLabel: (m) => `${m} min restantes`,
        presenceSoloTooltip: "Sesión individual (1 navegador conectado)",
        presenceBadgeBrowsersOnly: (b) => `${b} navegadores conectados`,
        presenceBadgeBrowsersAndUsers: (b, u) => `${b} navegadores · ${u} usuarios`,
        presenceMoreParticipants: (c) => `+${c} más`,
        presenceSharedTooltip: (p) =>
            p
                ? `Entorno compartido — activos: ${p}. Las inyecciones de alarmas simuladas, ediciones de carriles y cambios de bloque afectan a todos los navegadores conectados.`
                : "Entorno compartido — las inyecciones de alarmas simuladas, ediciones de carriles y cambios de bloque afectan a todos los navegadores conectados.",
        sharedPresenceAlertTitle: (b) => `Entorno compartido: ${b} navegadores conectados`,
        sharedPresenceAlertTitleWithUsers: (b, u) => `Entorno compartido: ${b} navegadores · ${u} usuarios conectados`,
        sharedPresenceParticipantsLine: (p) => `Participantes activos: ${p}`,
        sharedPresenceImpactNotice: "Las inyecciones de alarmas simuladas, los cambios de bloque y los reinicios afectan a todos los navegadores conectados a este entorno compartido.",
        academyPersonalBadge: "ACADEMIA PERSONAL",
        academyTabsCount: (t) => `${t} pestañas`,
        academyBadgeTooltip: (owner, idle) => {
            const parts = [
                owner
                    ? `Contenedor personal dedicado de Academia para ${owner}`
                    : "Contenedor personal dedicado de Academia",
            ];
            if (typeof idle === "number" && idle > 0) {
                parts.push(`Inactividad: ${idle} min`);
            }
            parts.push("Aislado de otros alumnos y de producción");
            return parts.join(" · ");
        },
        academySessionNotice: (owner) =>
            owner
                ? `Sesión de Academia personal (${owner}) — contenedor totalmente aislado. Sus alarmas simuladas, ediciones y reinicios nunca afectan a otros alumnos.`
                : "Sesión de Academia personal — contenedor totalmente aislado. Sus alarmas simuladas, ediciones y reinicios nunca afectan a otros alumnos.",
        academySessionLimitsLine: (idle, dur, at) => {
            const hard = `Límite máximo: ${dur}${at ? ` (a las ${at})` : ""}`;
            return typeof idle === "number" && idle > 0
                ? `Auto-parada por inactividad: ${idle} min · ${hard}. Exporte su PDF de finalización antes de terminar.`
                : `${hard}. Exporte su PDF de finalización antes de terminar.`;
        },
        academyResetSessionBtn: "Reiniciar sesión",
        academyResettingSessionBtn: "Reiniciando...",
        academyEndSessionBtn: "Finalizar sesión",
        academyEndingSessionBtn: "Finalizando...",
        academyResetConfirmPrompt: "¿Reiniciar su contenedor personal de Academia a un estado nuevo? Se borrarán los cambios de práctica no guardados.",
        academyEndConfirmPrompt: "¿Finalizar y eliminar ahora su sesión personal de Academia? Descargue antes su PDF de finalización si lo necesita.",
        academyResetConfirmBtn: "Confirmar reinicio",
        academyEndConfirmBtn: "Confirmar cierre",
        academyCancelActionBtn: "Cancelar",
    },
    fr: {
        sandboxBadge: "BAC À SABLE DE FORMATION",
        sandboxBannerNote: "Données d’exercice uniquement · Zéro impact BD / Parquet réel · Purgé à l’extinction",
        coachButtonLabel: "Coach Formation",
        walkthroughButtonLabel: "Parcours guidé",
        walkthroughButtonHint: "Ouvrir les ateliers guidés, vidéos 1080p et lancement en 1 clic du bac à sable :8444 (lecture seule sur la console réelle)",
        refresherBadge: "RÉVISION LECTURE SEULE",
        refresherOrientationSummary: "Fonctionnement du parcours et arrêt automatique du bac à sable (:8444)",
        refresherSafeNote: "Vous êtes sur la console opérationnelle (:443). Parcourir les étapes, termes clés, vidéos, captures et mettre en évidence les contrôles ici est 100 % en lecture seule et n’injecte jamais de fausses alarmes. (Cliquer sur les vrais boutons de la page principale agit sur le site réel.)",
        practiceCardTitle: "Pratique interactive sans risque : Bac à sable isolé (:8444)",
        practiceIsolationBullet: "Zéro impact réel : Exécute des voies jetables (DemoLane01 / DemoLane02) avec flux simulés (archive.enabled = false). Rien sur :8444 ne touche PostgreSQL réel, Parquet, config.json ni les relais physiques.",
        practiceShutdownBullet: (m) => `Extinction et purge automatiques (${m} min) : S’arrête automatiquement après ${m} minutes et efface toutes les données d’exercice (< 2 s) afin de préserver la RAM du serveur.`,
        practiceSignInBullet: "Connexion, HTTPS et exports : Ouvre https://<hôte>:8444 sur LAN/VPN (ou https://<site>-sandbox.<hub> avec Let's Encrypt via tunnel distant) avec vos identifiants, SSO ou Passkey habituels. Tous les exports portent le filigrane TRAINING SANDBOX — NON-OPERATIONAL ; téléchargez votre PDF de réussite avant l’extinction.",
        practiceRunningStatus: (dur, at) => `Bac à sable ACTIF · Arrêt et purge dans ${dur}${at ? ` (à ${at})` : ""}`,
        practiceStoppedStatus: (m) => `Bac à sable ARRÊTÉ · Extinction automatique ${m} min après lancement (≥ 3,5 Gio de RAM libre requis)`,
        launchPracticeBtn: (b) => `Lancer le bac à sable (${b})`,
        startingPracticeBtn: "Démarrage du bac à sable (~20–40 s)...",
        openPracticeBtn: (b) => `Ouvrir le bac à sable (${b})`,
        extendSandboxBtn: "Prolonger +2h",
        extendingSandboxBtn: "Prolongation...",
        resetSandboxBtn: "Réinitialiser",
        stopSandboxBtn: "Arrêter",
        practiceBridgeHint: "Le lancement en 1 clic sous Ubuntu s’active une fois via `sudo bash oscar.sh sandbox enable-ui-bridge`, ou par CLI (`sudo bash oscar.sh sandbox start` / `.\\oscar.bat sandbox start`).",
        refresherSimulationNote: "L’injection d’alarmes simulées et les fichiers d’exemple s’activent automatiquement dans le bac à sable :8444.",
        refresherAdminTabLabel: "Ouvrir SensorHub Admin (nouvel onglet — console réelle)",
        activeSandboxShutdownBanner: (dur, at) => `Extinction automatique dans ${dur}${at ? ` (à ${at})` : ""} : toutes les données d’exercice seront effacées à l’expiration. Téléchargez votre attestation PDF ci-dessous avant l’arrêt.`,
        hideCoachLabel: "Réduire le coach",
        quickInjectLabel: "Injecter un événement",
        resetTrackLabel: "Réinitialiser le parcours",
        certificateButtonLabel: "Télécharger le PDF de réussite",
        traineeNamePlaceholder: "Nom du stagiaire pour le PDF (facultatif)",
        watchVideoSummary: "Voir le guide vidéo court (1080p + sous-titres)",
        referenceImageSummary: "Capture de référence et intérêt opérationnel",
        stepsSummary: "Étapes pratiques guidées et commandes",
        keyTermsSummary: "Termes clés expliqués (aide-mémoire)",
        commonPitfallsHeading: "Points d’attention / Pièges courants :",
        trackProgressLabel: (done, total) => `Avancement du parcours : ${done} sur ${total} ateliers`,
        overallProgressLabel: (done, total) => `Global : ${done}/${total}`,
        labBadgePrefix: "Atelier",
        nextLabLabel: (badge) => `Suivant (${badge}) →`,
        whyItMattersLabel: "Pourquoi c’est essentiel :",
        openPageLabel: "Ouvrir la page de l’atelier",
        openSplitAdminLabel: "Ouvrir SensorHub Admin en vue partagée",
        closeSplitAdminLabel: "Revenir à OSCAR Viewer",
        showMeWhereLabel: "Mettre en évidence à l’écran",
        markCompleteLabel: "Marquer comme terminé",
        verifiedBadgeLabel: "Auto-vérifié",
        completedBadgeLabel: "Terminé",
        pendingBadgeLabel: "En cours",
        objectivePrefix: "Objectif vérifié :",
        copiedNotice: "Copié dans le presse-papiers",
        certificateSuccessNotice: "Attestation PDF de formation (1 page) téléchargée.",
        ttlRemainingLabel: (m) => `${m} min restantes`,
        presenceSoloTooltip: "Session individuelle (1 navigateur connecté)",
        presenceBadgeBrowsersOnly: (b) => `${b} navigateurs connectés`,
        presenceBadgeBrowsersAndUsers: (b, u) => `${b} navigateurs · ${u} utilisateurs`,
        presenceMoreParticipants: (c) => `+${c} autres`,
        presenceSharedTooltip: (p) =>
            p
                ? `Bac à sable partagé — actifs : ${p}. Les injections d’alarmes simulées, modifications de voies et changements de parcours affectent tous les navigateurs connectés.`
                : "Bac à sable partagé — les injections d’alarmes simulées, modifications de voies et changements de parcours affectent tous les navigateurs connectés.",
        sharedPresenceAlertTitle: (b) => `Bac à sable partagé : ${b} navigateurs connectés`,
        sharedPresenceAlertTitleWithUsers: (b, u) => `Bac à sable partagé : ${b} navigateurs · ${u} utilisateurs connectés`,
        sharedPresenceParticipantsLine: (p) => `Participants actifs : ${p}`,
        sharedPresenceImpactNotice: "Les injections d’alarmes simulées, les changements de parcours et les réinitialisations affectent tous les navigateurs connectés à ce bac à sable partagé.",
        academyPersonalBadge: "ACADÉMIE PERSONNELLE",
        academyTabsCount: (t) => `${t} onglets`,
        academyBadgeTooltip: (owner, idle) => {
            const parts = [
                owner
                    ? `Conteneur d’Académie personnel dédié pour ${owner}`
                    : "Conteneur d’Académie personnel dédié",
            ];
            if (typeof idle === "number" && idle > 0) {
                parts.push(`Inactivité : ${idle} min`);
            }
            parts.push("Isolé des autres stagiaires et de la production");
            return parts.join(" · ");
        },
        academySessionNotice: (owner) =>
            owner
                ? `Session d’Académie personnelle (${owner}) — conteneur entièrement isolé. Vos alarmes simulées, modifications et réinitialisations n’affectent jamais les autres stagiaires.`
                : "Session d’Académie personnelle — conteneur entièrement isolé. Vos alarmes simulées, modifications et réinitialisations n’affectent jamais les autres stagiaires.",
        academySessionLimitsLine: (idle, dur, at) => {
            const hard = `Limite maximale : ${dur}${at ? ` (à ${at})` : ""}`;
            return typeof idle === "number" && idle > 0
                ? `Arrêt après inactivité : ${idle} min · ${hard}. Exportez votre PDF de réussite avant de terminer.`
                : `${hard}. Exportez votre PDF de réussite avant de terminer.`;
        },
        academyResetSessionBtn: "Réinitialiser la session",
        academyResettingSessionBtn: "Réinitialisation...",
        academyEndSessionBtn: "Terminer la session",
        academyEndingSessionBtn: "Arrêt en cours...",
        academyResetConfirmPrompt: "Réinitialiser votre conteneur d’Académie personnel à neuf ? Toutes les modifications non exportées seront effacées.",
        academyEndConfirmPrompt: "Terminer et supprimer votre session d’Académie personnelle maintenant ? Téléchargez votre PDF de réussite avant si besoin.",
        academyResetConfirmBtn: "Confirmer la réinitialisation",
        academyEndConfirmBtn: "Confirmer l’arrêt",
        academyCancelActionBtn: "Annuler",
    },
    el: {
        sandboxBadge: "ΠΕΡΙΒΑΛΛΟΝ ΕΚΠΑΙΔΕΥΣΗΣ",
        sandboxBannerNote: "Μόνο δεδομένα εξάσκησης · Μηδενική επίδραση σε ΒΔ / Parquet · Διαγράφεται στον τερματισμό",
        coachButtonLabel: "Οδηγός Εκπαίδευσης",
        walkthroughButtonLabel: "Καθοδηγούμενη περιήγηση",
        walkthroughButtonHint: "Άνοιγμα καθοδηγούμενων βημάτων, βιντεοοδηγών 1080p και εκκίνησης με 1 κλικ του περιβάλλοντος εξάσκησης :8444 (μόνο ανάγνωση στη ζωντανή κονσόλα)",
        refresherBadge: "ΕΠΑΝΑΛΗΨΗ ΜΟΝΟ ΑΝΑΓΝΩΣΗΣ",
        refresherOrientationSummary: "Πώς λειτουργεί η περιήγηση & αυτόματος τερματισμός περιβάλλοντος (:8444)",
        refresherSafeNote: "Βρίσκεστε στη ζωντανή επιχειρησιακή κονσόλα (:443). Η προβολή βημάτων, όρων, βίντεο, εικόνων και η επισήμανση στοιχείων εδώ είναι 100% μόνο για ανάγνωση και δεν εγχέει ποτέ εικονικούς συναγερμούς. (Τα πραγματικά κουμπιά της κύριας σελίδας επιδρούν στο ζωντανό σύστημα.)",
        practiceCardTitle: "Θέλετε ασφαλή πρακτική εξάσκηση; Απομονωμένο περιβάλλον (:8444)",
        practiceIsolationBullet: "Μηδενική επίδραση στην παραγωγή: Εκτελεί αναλώσιμες λωρίδες (DemoLane01 / DemoLane02) με εικονικές ροές (archive.enabled = false). Τίποτα στο :8444 δεν αγγίζει την PostgreSQL παραγωγής, τα Parquet, το config.json ή τα φυσικά ρελέ RPM.",
        practiceShutdownBullet: (m) => `Αυτόματος τερματισμός & διαγραφή (${m} λεπτά): Τερματίζεται αυτόματα μετά από ${m} λεπτά και διαγράφει μόνιμα όλα τα δεδομένα εξάσκησης (< 2 δευτ.) ώστε να μην δεσμεύεται μνήμη RAM.`,
        practiceSignInBullet: "Σύνδεση, HTTPS & εξαγωγές: Ανοίγει το https://<host>:8444 σε LAN/VPN (ή https://<site>-sandbox.<hub> με Let's Encrypt σε απομακρυσμένη σήραγγα) με τα υπάρχοντα στοιχεία, SSO ή Passkey σας. Κάθε εξαγωγή φέρει υδατογράφημα TRAINING SANDBOX — NON-OPERATIONAL· κατεβάστε το PDF ολοκλήρωσης πριν από τον τερματισμό.",
        practiceRunningStatus: (dur, at) => `Περιβάλλον ΕΝΕΡΓΟ · Αυτόματος τερματισμός & εκκαθάριση σε ${dur}${at ? ` (στις ${at})` : ""}`,
        practiceStoppedStatus: (m) => `Περιβάλλον ΑΝΕΝΕΡΓΟ · Αυτόματος τερματισμός ${m} λεπτά μετά την εκκίνηση (απαιτεί ≥ 3,5 GiB ελεύθερη RAM)`,
        launchPracticeBtn: (b) => `Εκκίνηση περιβάλλοντος εξάσκησης (${b})`,
        startingPracticeBtn: "Εκκίνηση περιβάλλοντος εξάσκησης (~20–40 δευτ.)...",
        openPracticeBtn: (b) => `Άνοιγμα περιβάλλοντος εξάσκησης (${b})`,
        extendSandboxBtn: "Παράταση +2ώ",
        extendingSandboxBtn: "Παράταση...",
        resetSandboxBtn: "Επαναφορά",
        stopSandboxBtn: "Διακοπή",
        practiceBridgeHint: "Η εκκίνηση με 1 κλικ σε Ubuntu ενεργοποιείται μία φορά με `sudo bash oscar.sh sandbox enable-ui-bridge`, ή μέσω CLI (`sudo bash oscar.sh sandbox start` / `.\\oscar.bat sandbox start`).",
        refresherSimulationNote: "Η έγχυση εικονικών συναγερμών και τα δείγματα αρχείων ενεργοποιούνται αυτόματα μέσα στο περιβάλλον :8444.",
        refresherAdminTabLabel: "Άνοιγμα SensorHub Admin (νέα καρτέλα — ζωντανή κονσόλα)",
        activeSandboxShutdownBanner: (dur, at) => `Αυτόματος τερματισμός σε ${dur}${at ? ` (στις ${at})` : ""}: όλα τα δεδομένα εξάσκησης διαγράφονται αυτόματα στη λήξη. Εξαγάγετε το PDF ολοκλήρωσης παρακάτω πριν από τον τερματισμό.`,
        hideCoachLabel: "Ελαχιστοποίηση οδηγού",
        quickInjectLabel: "Έγχυση συμβάντος",
        resetTrackLabel: "Επαναφορά ενότητας",
        certificateButtonLabel: "Λήψη PDF ολοκλήρωσης",
        traineeNamePlaceholder: "Ονοματεπώνυμο εκπαιδευόμενου για PDF (προαιρετικό)",
        watchVideoSummary: "Προβολή σύντομου βιντεοοδηγού (1080p + υπότιτλοι)",
        referenceImageSummary: "Εικόνα αναφοράς & επιχειρησιακή σημασία",
        stepsSummary: "Καθοδηγούμενα πρακτικά βήματα & ενέργειες",
        keyTermsSummary: "Βασικοί όροι (γρήγορο γλωσσάριο)",
        commonPitfallsHeading: "Προσοχή / Συχνές παγίδες:",
        trackProgressLabel: (done, total) => `Πρόοδος ενότητας: ${done} από ${total} ασκήσεις`,
        overallProgressLabel: (done, total) => `Σύνολο: ${done}/${total}`,
        labBadgePrefix: "Άσκηση",
        nextLabLabel: (badge) => `Επόμενη (${badge}) →`,
        whyItMattersLabel: "Επιχειρησιακή σημασία:",
        openPageLabel: "Μετάβαση στη σελίδα άσκησης",
        openSplitAdminLabel: "Άνοιγμα SensorHub Admin σε διπλή προβολή",
        closeSplitAdminLabel: "Επιστροφή στο OSCAR Viewer",
        showMeWhereLabel: "Επισήμανση στοιχείου στην οθόνη",
        markCompleteLabel: "Σήμανση ως ολοκληρωμένο",
        verifiedBadgeLabel: "Αυτόματη επαλήθευση",
        completedBadgeLabel: "Ολοκληρώθηκε",
        pendingBadgeLabel: "Σε εξέλιξη",
        objectivePrefix: "Έλεγχος στόχου:",
        copiedNotice: "Αντιγράφηκε στο πρόχειρο",
        certificateSuccessNotice: "Λήφθηκε το αρχείο PDF ολοκλήρωσης 1 σελίδας.",
        ttlRemainingLabel: (m) => `${m} λεπ. ακόμη`,
        presenceSoloTooltip: "Ατομική συνεδρία (1 πρόγραμμα περιήγησης συνδεδεμένο)",
        presenceBadgeBrowsersOnly: (b) => `${b} συνδεδεμένοι περιηγητές`,
        presenceBadgeBrowsersAndUsers: (b, u) => `${b} περιηγητές · ${u} χρήστες`,
        presenceMoreParticipants: (c) => `+${c} ακόμη`,
        presenceSharedTooltip: (p) =>
            p
                ? `Κοινόχρηστο περιβάλλον — ενεργοί: ${p}. Οι εικονικοί συναγερμοί, οι αλλαγές λωρίδων και οι αλλαγές ενότητας επηρεάζουν όλα τα συνδεδεμένα προγράμματα περιήγησης.`
                : "Κοινόχρηστο περιβάλλον — οι εικονικοί συναγερμοί, οι αλλαγές λωρίδων και οι αλλαγές ενότητας επηρεάζουν όλα τα συνδεδεμένα προγράμματα περιήγησης.",
        sharedPresenceAlertTitle: (b) => `Κοινόχρηστο περιβάλλον: ${b} συνδεδεμένοι περιηγητές`,
        sharedPresenceAlertTitleWithUsers: (b, u) => `Κοινόχρηστο περιβάλλον: ${b} περιηγητές · ${u} συνδεδεμένοι χρήστες`,
        sharedPresenceParticipantsLine: (p) => `Ενεργοί συμμετέχοντες: ${p}`,
        sharedPresenceImpactNotice: "Οι εγχύσεις εικονικών συναγερμών, οι αλλαγές ενότητας και οι επαναφορές επηρεάζουν κάθε συνδεδεμένο περιηγητή σε αυτό το κοινόχρηστο περιβάλλον.",
        academyPersonalBadge: "ΠΡΟΣΩΠΙΚΗ ΑΚΑΔΗΜΙΑ",
        academyTabsCount: (t) => `${t} καρτέλες`,
        academyBadgeTooltip: (owner, idle) => {
            const parts = [
                owner
                    ? `Αποκλειστικό προσωπικό κοντέινερ Ακαδημίας για ${owner}`
                    : "Αποκλειστικό προσωπικό κοντέινερ Ακαδημίας",
            ];
            if (typeof idle === "number" && idle > 0) {
                parts.push(`Αδράνεια: ${idle} λεπ.`);
            }
            parts.push("Απομονωμένο από άλλους εκπαιδευόμενους και την παραγωγή");
            return parts.join(" · ");
        },
        academySessionNotice: (owner) =>
            owner
                ? `Προσωπική συνεδρία Ακαδημίας (${owner}) — πλήρως απομονωμένο κοντέινερ. Οι εικονικοί συναγερμοί, οι αλλαγές και οι επαναφορές σας δεν επηρεάζουν άλλους εκπαιδευόμενους.`
                : "Προσωπική συνεδρία Ακαδημίας — πλήρως απομονωμένο κοντέινερ. Οι εικονικοί συναγερμοί, οι αλλαγές και οι επαναφορές σας δεν επηρεάζουν άλλους εκπαιδευόμενους.",
        academySessionLimitsLine: (idle, dur, at) => {
            const hard = `Μέγιστο όριο: ${dur}${at ? ` (στις ${at})` : ""}`;
            return typeof idle === "number" && idle > 0
                ? `Αυτόματη διακοπή αδράνειας: ${idle} λεπ. · ${hard}. Εξαγάγετε το PDF ολοκλήρωσης πριν από τη λήξη.`
                : `${hard}. Εξαγάγετε το PDF ολοκλήρωσης πριν από τη λήξη.`;
        },
        academyResetSessionBtn: "Επαναφορά συνεδρίας",
        academyResettingSessionBtn: "Επαναφορά...",
        academyEndSessionBtn: "Τερματισμός συνεδρίας",
        academyEndingSessionBtn: "Τερματισμός...",
        academyResetConfirmPrompt: "Επαναφορά του προσωπικού κοντέινερ Ακαδημίας σε αρχική κατάσταση; Όλες οι μη αποθηκευμένες αλλαγές εξάσκησης θα διαγραφούν.",
        academyEndConfirmPrompt: "Τερματισμός και διαγραφή της προσωπικής συνεδρίας Ακαδημίας τώρα; Κατεβάστε πρώτα το PDF ολοκλήρωσης αν το χρειάζεστε.",
        academyResetConfirmBtn: "Επιβεβαίωση επαναφοράς",
        academyEndConfirmBtn: "Επιβεβαίωση τερματισμού",
        academyCancelActionBtn: "Ακύρωση",
    },
};

export const TRAINING_TRACKS: readonly TrainingTrackDefinition[] = [
    {
        id: "operator",
        shortLabel: {
            en: "1 · Operator",
            es: "1 · Operador",
            fr: "1 · Opérateur",
            el: "1 · Χειριστής",
        },
        title: {
            en: "Track 1 — Gatehouse Operator & Viewer (8 Labs)",
            es: "Bloque 1 — Operador de garita y Visor (8 ejercicios)",
            fr: "Parcours 1 — Opérateur de guérite et Observateur (8 ateliers)",
            el: "Ενότητα 1 — Χειριστής πύλης & Θεατής (8 ασκήσεις)",
        },
        subtitle: {
            en: "Complete frontline curriculum on DemoLane01: console orientation, shift alerts, fault triage, live waveforms & site/patrol maps, Disposition Codes 1–11, NORM/Extended/Neutron safety, OCR/.n42/QR, 16-bit Cargo X-Ray, and Custom Dashboards.",
            es: "Formación operativa completa en DemoLane01: orientación, alertas de turno, fallos, curvas y mapa/patrullas, Códigos 1–11, seguridad NORM/Neutrones, OCR/.n42/QR, rayos X UFF 16 bits y Paneles personalizados.",
            fr: "Formation terrain complète sur DemoLane01 : prise en main, alertes, défauts, courbes et carte/patrouilles, Codes 1–11, sûreté NORM/Neutrons, OCR/.n42/QR, rayons X UFF 16 bits et Tableaux personnalisés.",
            el: "Πλήρης εκπαίδευση πρώτης γραμμής στη DemoLane01: εισαγωγή, ειδοποιήσεις, βλάβες, καμπύλες & χάρτης/περίπολοι, Κωδικοί 1–11, NORM/Νετρόνια, OCR/.n42/QR, ακτινογραφίες UFF 16-bit και Προσαρμοσμένοι πίνακες.",
        },
        roleScope: {
            en: "Role guide: `Viewer` accounts monitor dashboards, events, maps, and reports (read-only); `Operator` accounts also submit adjudications, attach `.n42`/`.uff` evidence, and transfer QR packets.",
            es: "Guía de roles: `Visor` supervisa paneles, eventos, mapas e informes (solo lectura); `Operador` además adjudica alarmas, adjunta `.n42`/`.uff` y transfiere códigos QR.",
            fr: "Rôles : `Observateur` consulte tableaux, événements, cartes et rapports (lecture seule) ; `Opérateur` adjuge les alarmes, joint `.n42`/`.uff` et transfère des QR.",
            el: "Ρόλοι: `Θεατής` παρακολουθεί πίνακες, συμβάντα, χάρτες & αναφορές (μόνο ανάγνωση)· `Χειριστής` υποβάλλει αξιολογήσεις, `.n42`/`.uff` και μεταφορές QR.",
        },
    },
    {
        id: "supervisor",
        shortLabel: {
            en: "2 · Supervisor",
            es: "2 · Supervisor",
            fr: "2 · Superviseur",
            el: "2 · Επόπτης",
        },
        title: {
            en: "Track 2 — Shift Supervisor & Analyst (6 Labs)",
            es: "Bloque 2 — Supervisor de turno y analista (6 ejercicios)",
            fr: "Parcours 2 — Superviseur et analyste (6 ateliers)",
            el: "Ενότητα 2 — Επόπτης βάρδιας & αναλυτής (6 ασκήσεις)",
        },
        subtitle: {
            en: "Seeds 2 Operational View lanes (`north-gate`, `south-gate`) with SNM/Medical/NORM/multi-pass history: view scoping, deep event auditing & Legal Holds, all 7 report types & UpSet SNM analytics, multi-node federation, Support Bundles, and Predictive Subsystem Health, Bulk Triage & NMT Maintenance Handoff.",
            es: "Prepara 2 carriles (`north-gate`, `south-gate`) con historial SNM/Médico/NORM/multipasada: vistas, auditoría y retención legal, 7 tipos de informe y UpSet SNM, federación multinodo, paquetes de soporte y Salud predictiva, triaje masivo y Entrega de mantenimiento NMT.",
            fr: "Prépare 2 voies (`north-gate`, `south-gate`) avec historique SNM/Médical/NORM/multi-passages : vues, audit et gels juridiques, 7 types de rapports et UpSet SNM, fédération, dossiers de support et Santé prédictive, tri groupé et Transfert maintenance NMT.",
            el: "Προετοιμάζει 2 λωρίδες (`north-gate`, `south-gate`) με ιστορικό SNM/Ιατρικά/NORM: προβολές, έλεγχος & νομική δέσμευση, 7 τύποι αναφορών & UpSet SNM, ομοσπονδία, πακέτα υποστήριξης και Προγνωστική υγεία, μαζική διαλογή & Παράδοση συντήρησης NMT.",
        },
        roleScope: {
            en: "Role guide: Shift Supervisors typically hold `Operator` or `Administrator` privileges across all site views (`All Lanes`) to audit `9998`/`9999` auto-releases, run bulk adjudications, and federate sites.",
            es: "Guía de roles: los supervisores suelen tener privilegios de `Operador` o `Administrador` en todas las vistas (`Todos los carriles`) para auditar `9998`/`9999`, adjudicar en lote y federar sedes.",
            fr: "Rôles : les superviseurs disposent généralement des droits `Opérateur` ou `Administrateur` sur toutes les voies pour auditer `9998`/`9999`, adjuger en masse et fédérer les sites.",
            el: "Ρόλοι: οι επόπτες διαθέτουν συνήθως δικαιώματα `Χειριστή` ή `Διαχειριστή` σε όλες τις λωρίδες για έλεγχο `9998`/`9999`, μαζική αξιολόγηση και ομοσπονδία.",
        },
    },
    {
        id: "administrator",
        shortLabel: {
            en: "3 · Administrator",
            es: "3 · Administrador",
            fr: "3 · Administrateur",
            el: "3 · Διαχειριστής",
        },
        title: {
            en: "Track 3 — System Administrator (9 Labs · Blank Slate)",
            es: "Bloque 3 — Administrador del sistema (9 ejercicios · Desde cero)",
            fr: "Parcours 3 — Administrateur système (9 ateliers · Page blanche)",
            el: "Ενότητα 3 — Διαχειριστής συστήματος (9 ασκήσεις · Από το μηδέν)",
        },
        subtitle: {
            en: "Complete Day-0 to Year-10 lifecycle on a blank-slate sandbox (0 lanes + local Rapiscan/RS-350/RTSP/WebRelay): manual & CSV lane setup, EML/OCR/CAS Proxy, Users/RBAC/Passkeys/SSO, Extensions, WebRelay, Mobile Detectors, USB Backups/DR, and Zero-Login Updates + 10-Year Storage.",
            es: "Ciclo completo del Día 0 al Año 10 (0 carriles + simuladores locales): carriles manuales/CSV, EML/OCR/Proxy CAS, Usuarios/RBAC/Passkeys/SSO, Extensiones, WebRelay, Detectores móviles, Copias USB/DR y Actualizaciones + Almacenamiento 10 años.",
            fr: "Cycle complet du Jour 0 à l’An 10 (0 voie + simulateurs locaux) : voies manuelles/CSV, EML/OCR/Proxy CAS, Utilisateurs/RBAC/Passkeys/SSO, Extensions, WebRelay, Détecteurs mobiles, Sauvegardes USB/DR et Mises à jour + Stockage 10 ans.",
            el: "Πλήρης κύκλος ζωής από Ημέρα 0 έως Έτος 10 (0 λωρίδες + τοπικοί εξομοιωτές): χειροκίνητες/CSV λωρίδες, EML/OCR/CAS Proxy, Χρήστες/RBAC/Passkeys/SSO, Επεκτάσεις, WebRelay, Κινητοί ανιχνευτές, Αντίγραφα USB/DR και Ενημερώσεις + 10ετής αποθήκευση.",
        },
        roleScope: {
            en: "Role guide: Requires `Administrator` role (access to `/sensorhub/admin`, `/users` admin controls, `/extensions`, `/usb-backups`, and System Update). Nothing done on `:8444` ever touches production.",
            es: "Guía de roles: requiere rol `Administrador` (`/sensorhub/admin`, gestión de `/users`, `/extensions`, `/usb-backups` y Actualización del sistema). Nada en `:8444` afecta a producción.",
            fr: "Rôles : requiert le rôle `Administrateur` (`/sensorhub/admin`, gestion `/users`, `/extensions`, `/usb-backups` et Mise à jour système). Rien sur `:8444` ne touche la production.",
            el: "Ρόλοι: απαιτείται ρόλος `Διαχειριστή` (`/sensorhub/admin`, διαχείριση `/users`, `/extensions`, `/usb-backups` και Ενημέρωση συστήματος). Τίποτα στο `:8444` δεν επηρεάζει την παραγωγή.",
        },
    },
];

export const TRAINING_LABS: readonly TrainingLabDefinition[] = [
    ...OPERATOR_TRAINING_LABS,
    ...SUPERVISOR_TRAINING_LABS,
    ...ADMINISTRATOR_TRAINING_LABS,
];

export function getTrainingLabsForLocale(locale: Locale): TrainingLabDefinition[] {
    return TRAINING_LABS.map((lab) => getLocalizedTrainingLab(lab, locale));
}
