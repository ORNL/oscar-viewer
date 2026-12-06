"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid,
    Stack,
    Typography,
} from '@mui/material';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import Link from 'next/link';
import { Locale } from '@/app/contexts/LanguageContext';
import {
    DiagnosticsExtensionStatus,
    downloadExtensionArtifact,
    RuntimeExtensionsFullStatus,
} from '@/lib/data/oscar/RuntimeExtensionsApi';
import DiagnosticsVisualRuleEditor from '@/app/_components/extensions/DiagnosticsVisualRuleEditor';
import {
    ExtensionUploadHandler,
    ExtUiCopy,
    PendingConfirmAction,
} from '@/app/_components/extensions/extensionTypes';
import {
    ExtensionDropzone,
    ExtensionSourceChip,
    FilenameDisplay,
} from '@/app/_components/extensions/ExtensionPanelShared';

interface DiagnosticsExtCopy {
    statusCardTitle: string;
    uploadCardTitle: string;
    kpiRulesLabel: string;
    kpiRulesBreakdown: (builtin: number, custom: number) => string;
    kpiAdvisorsLabel: string;
    kpiAdvisorsBreakdown: (builtin: number, custom: number) => string;
    kpiOverridesLabel: string;
    kpiOverridesCaption: string;
    kpiDisabledLabel: string;
    kpiDisabledCaption: string;
    packageKindLabels: Record<string, string>;
    activePackLabel: string;
    fileLabel: string;
    sha256Label: string;
    loadedAtLabel: string;
    customRulesHeading: string;
    customAdvisorsHeading: string;
    overriddenRulesHeading: string;
    disabledRulesHeading: string;
    builtinSummaryNote: string;
    downloadTemplateBtn: string;
    exportConfigBtn: string;
    openHealthBtn: string;
    uploadGuidance: string;
    dropzoneHint: string;
    specSummary: string;
    specBody: string;
    specAriaLabel: string;
}

const DIAGNOSTICS_EXT_COPY: Record<Locale, DiagnosticsExtCopy> = {
    en: {
        statusCardTitle: 'Active Predictive Maintenance Rules & Advisors',
        uploadCardTitle: 'Upload Rule Pack or Diagnostic SPI Plugin',
        kpiRulesLabel: 'Active Assessment Rules',
        kpiRulesBreakdown: (builtin, custom) => `${builtin} built-in + ${custom} custom`,
        kpiAdvisorsLabel: 'Active Equipment Advisors',
        kpiAdvisorsBreakdown: (builtin, custom) => `${builtin} built-in + ${custom} custom`,
        kpiOverridesLabel: 'Threshold Overrides',
        kpiOverridesCaption: 'Tuned parameters',
        kpiDisabledLabel: 'Disabled Rules',
        kpiDisabledCaption: 'Built-in rules toggled off',
        packageKindLabels: {
            builtin: 'Built-In Default',
            'json-pack': 'JSON Rule Pack (json-pack)',
            'spi-jar': 'Java SPI Plugin (spi-jar)',
            'hybrid-zip': 'Hybrid Bundle (hybrid-zip)',
        },
        activePackLabel: 'Active Package:',
        fileLabel: 'File:',
        sha256Label: 'SHA-256:',
        loadedAtLabel: 'Loaded:',
        customRulesHeading: 'Custom Assessment Rules',
        customAdvisorsHeading: 'Custom Equipment Advisors',
        overriddenRulesHeading: 'Rules with Threshold Overrides',
        disabledRulesHeading: 'Disabled Rules',
        builtinSummaryNote:
            'OSCAR’s shipped predictive maintenance assessment rules and equipment diagnostic advisors are active out of the box. Upload a no-code JSON pack or SPI plugin anytime without modifying built-in defaults.',
        downloadTemplateBtn: 'Download Starter Rule Pack',
        exportConfigBtn: 'Export Active Config',
        openHealthBtn: 'Open Subsystem Health & Issues',
        uploadGuidance:
            'Upload either a no-code diagnostics-rules.json pack (tune built-in thresholds, toggle rules, or adjust site metadata) OR a compiled Java SubsystemAssessmentRule / EquipmentDiagnosticAdvisor .jar SPI plugin (or a combined .zip hybrid bundle). Packages are persisted upgrade-safe under /var/lib/oscar/extensions/diagnostics/ and survive every oscar upgrade.',
        dropzoneHint:
            'Drop a no-code diagnostics-rules.json pack, a Java SubsystemAssessmentRule / EquipmentDiagnosticAdvisor SPI .jar, or a combined .zip bundle.',
        specSummary: 'Rule Pack (.json) & SPI Plugin (.jar / .zip) Specification',
        specBody:
            'Use diagnostics-rules.json for zero-code threshold overrides and rule enable/disable toggles, or package ServiceLoader SPI implementations (META-INF/services/com.botts.impl.service.oscar.diagnostics.spi.SubsystemAssessmentRule and EquipmentDiagnosticAdvisor) inside a .jar or hybrid .zip archive.',
        specAriaLabel: 'diagnostics-rules.json example',
    },
    es: {
        statusCardTitle: 'Reglas y asesores activos de mantenimiento predictivo',
        uploadCardTitle: 'Cargar paquete de reglas o complemento SPI de diagnóstico',
        kpiRulesLabel: 'Reglas de evaluación activas',
        kpiRulesBreakdown: (builtin, custom) => `${builtin} integradas + ${custom} personalizadas`,
        kpiAdvisorsLabel: 'Asesores de equipos activos',
        kpiAdvisorsBreakdown: (builtin, custom) => `${builtin} integrados + ${custom} personalizados`,
        kpiOverridesLabel: 'Ajustes de umbral',
        kpiOverridesCaption: 'Parámetros personalizados',
        kpiDisabledLabel: 'Reglas desactivadas',
        kpiDisabledCaption: 'Reglas integradas deshabilitadas',
        packageKindLabels: {
            builtin: 'Predeterminado integrado',
            'json-pack': 'Paquete JSON (json-pack)',
            'spi-jar': 'Complemento Java SPI (spi-jar)',
            'hybrid-zip': 'Paquete híbrido (hybrid-zip)',
        },
        activePackLabel: 'Paquete activo:',
        fileLabel: 'Archivo:',
        sha256Label: 'SHA-256:',
        loadedAtLabel: 'Cargado:',
        customRulesHeading: 'Reglas de evaluación personalizadas',
        customAdvisorsHeading: 'Asesores de equipos personalizados',
        overriddenRulesHeading: 'Reglas con umbrales personalizados',
        disabledRulesHeading: 'Reglas desactivadas',
        builtinSummaryNote:
            'Las reglas de evaluación de mantenimiento predictivo y los asesores de equipos integrados de OSCAR están activos por defecto. Puede cargar un paquete JSON sin código o un complemento SPI en cualquier momento sin sobrescribir los valores integrados.',
        downloadTemplateBtn: 'Descargar paquete inicial',
        exportConfigBtn: 'Exportar configuración activa',
        openHealthBtn: 'Abrir salud de subsistemas y avisos',
        uploadGuidance:
            'Cargue un paquete sin código diagnostics-rules.json (para ajustar umbrales o activar/desactivar reglas integradas) O un complemento Java SPI .jar de SubsystemAssessmentRule / EquipmentDiagnosticAdvisor (o un archivo .zip híbrido combinado). Los paquetes se guardan de forma persistente en /var/lib/oscar/extensions/diagnostics/ y sobreviven a cada actualización de OSCAR.',
        dropzoneHint:
            'Arrastre un paquete sin código diagnostics-rules.json, un .jar SPI de SubsystemAssessmentRule / EquipmentDiagnosticAdvisor o un archivo .zip híbrido.',
        specSummary: 'Especificación de paquete (.json) y complemento SPI (.jar / .zip)',
        specBody:
            'Use diagnostics-rules.json para ajustar umbrales y activar/desactivar reglas sin código, o empaquete implementaciones ServiceLoader SPI (SubsystemAssessmentRule / EquipmentDiagnosticAdvisor) en un .jar o archivo .zip híbrido.',
        specAriaLabel: 'Ejemplo de diagnostics-rules.json',
    },
    fr: {
        statusCardTitle: 'Règles et conseillers actifs de maintenance prédictive',
        uploadCardTitle: 'Téléverser un pack de règles ou un greffon SPI de diagnostic',
        kpiRulesLabel: 'Règles d’évaluation actives',
        kpiRulesBreakdown: (builtin, custom) => `${builtin} intégrées + ${custom} personnalisées`,
        kpiAdvisorsLabel: 'Conseillers d’équipement actifs',
        kpiAdvisorsBreakdown: (builtin, custom) => `${builtin} intégrés + ${custom} personnalisés`,
        kpiOverridesLabel: 'Seuils personnalisés',
        kpiOverridesCaption: 'Paramètres surchargés',
        kpiDisabledLabel: 'Règles désactivées',
        kpiDisabledCaption: 'Règles intégrées désactivées',
        packageKindLabels: {
            builtin: 'Défaut intégré',
            'json-pack': 'Pack JSON (json-pack)',
            'spi-jar': 'Greffon Java SPI (spi-jar)',
            'hybrid-zip': 'Archive hybride (hybrid-zip)',
        },
        activePackLabel: 'Paquet actif :',
        fileLabel: 'Fichier :',
        sha256Label: 'SHA-256 :',
        loadedAtLabel: 'Chargé le :',
        customRulesHeading: 'Règles d’évaluation personnalisées',
        customAdvisorsHeading: 'Conseillers d’équipement personnalisés',
        overriddenRulesHeading: 'Règles avec seuils personnalisés',
        disabledRulesHeading: 'Règles désactivées',
        builtinSummaryNote:
            'Les règles d’évaluation de maintenance prédictive et les conseillers d’équipement intégrés d’OSCAR sont actifs par défaut. Téléversez un pack JSON sans code ou un greffon SPI à tout moment sans écraser les défauts intégrés.',
        downloadTemplateBtn: 'Télécharger le pack de démarrage',
        exportConfigBtn: 'Exporter la configuration active',
        openHealthBtn: 'Ouvrir Santé des sous-systèmes & avis',
        uploadGuidance:
            'Téléversez soit un pack sans code diagnostics-rules.json (ajustement des seuils et activation/désactivation de règles intégrées), soit un greffon Java SPI .jar SubsystemAssessmentRule / EquipmentDiagnosticAdvisor (ou une archive hybride .zip combinée). Les paquets sont conservés de manière persistante sous /var/lib/oscar/extensions/diagnostics/ lors de chaque mise à niveau d’OSCAR.',
        dropzoneHint:
            'Déposez un pack sans code diagnostics-rules.json, un greffon Java SPI .jar (SubsystemAssessmentRule / EquipmentDiagnosticAdvisor) ou une archive .zip hybride.',
        specSummary: 'Spécification Pack de règles (.json) et Greffon SPI (.jar / .zip)',
        specBody:
            'Utilisez diagnostics-rules.json pour modifier les seuils et activer/désactiver des règles sans code, ou regroupez des implémentations ServiceLoader SPI (SubsystemAssessmentRule / EquipmentDiagnosticAdvisor) dans un .jar ou une archive hybride .zip.',
        specAriaLabel: 'Exemple diagnostics-rules.json',
    },
    el: {
        statusCardTitle: 'Ενεργοί κανόνες & σύμβουλοι προβλεπτικής συντήρησης',
        uploadCardTitle: 'Μεταφόρτωση πακέτου κανόνων ή προσθέτου SPI διαγνωστικών',
        kpiRulesLabel: 'Ενεργοί κανόνες αξιολόγησης',
        kpiRulesBreakdown: (builtin, custom) => `${builtin} ενσωματωμένοι + ${custom} προσαρμοσμένοι`,
        kpiAdvisorsLabel: 'Ενεργοί σύμβουλοι εξοπλισμού',
        kpiAdvisorsBreakdown: (builtin, custom) => `${builtin} ενσωματωμένοι + ${custom} προσαρμοσμένοι`,
        kpiOverridesLabel: 'Παρακάμψεις ορίων',
        kpiOverridesCaption: 'Προσαρμοσμένες παράμετροι',
        kpiDisabledLabel: 'Απενεργοποιημένοι κανόνες',
        kpiDisabledCaption: 'Ενσωματωμένοι κανόνες εκτός',
        packageKindLabels: {
            builtin: 'Ενσωματωμένη προεπιλογή',
            'json-pack': 'Πακέτο JSON (json-pack)',
            'spi-jar': 'Πρόσθετο Java SPI (spi-jar)',
            'hybrid-zip': 'Υβριδικό πακέτο (hybrid-zip)',
        },
        activePackLabel: 'Ενεργό πακέτο:',
        fileLabel: 'Αρχείο:',
        sha256Label: 'SHA-256:',
        loadedAtLabel: 'Φορτώθηκε:',
        customRulesHeading: 'Προσαρμοσμένοι κανόνες αξιολόγησης',
        customAdvisorsHeading: 'Προσαρμοσμένοι σύμβουλοι εξοπλισμού',
        overriddenRulesHeading: 'Κανόνες με παρακάμψεις ορίων',
        disabledRulesHeading: 'Απενεργοποιημένοι κανόνες',
        builtinSummaryNote:
            'Οι ενσωματωμένοι κανόνες προβλεπτικής συντήρησης και οι σύμβουλοι εξοπλισμού του OSCAR είναι ενεργοί από προεπιλογή. Μπορείτε να μεταφορτώσετε ένα πακέτο JSON χωρίς κώδικα ή ένα πρόσθετο SPI οποιαδήποτε στιγμή χωρίς να αλλοιωθούν οι προεπιλογές.',
        downloadTemplateBtn: 'Λήψη αρχικού πακέτου κανόνων',
        exportConfigBtn: 'Εξαγωγή ενεργής διαμόρφωσης',
        openHealthBtn: 'Άνοιγμα Υγείας υποσυστημάτων & ζητημάτων',
        uploadGuidance:
            'Μεταφορτώστε είτε ένα πακέτο χωρίς κώδικα diagnostics-rules.json (προσαρμογή ορίων και ενεργοποίηση/απενεργοποίηση ενσωματωμένων κανόνων) Ή ένα μεταγλωττισμένο πρόσθετο Java SPI .jar για SubsystemAssessmentRule / EquipmentDiagnosticAdvisor (ή συνδυασμένο υβριδικό αρχείο .zip). Τα πακέτα αποθηκεύονται μόνιμα στο /var/lib/oscar/extensions/diagnostics/ και διατηρούνται σε κάθε αναβάθμιση του OSCAR.',
        dropzoneHint:
            'Αποθέστε ένα πακέτο diagnostics-rules.json, ένα πρόσθετο Java SPI .jar (SubsystemAssessmentRule / EquipmentDiagnosticAdvisor) ή ένα συνδυασμένο υβριδικό αρχείο .zip.',
        specSummary: 'Προδιαγραφή πακέτου κανόνων (.json) & προσθέτου SPI (.jar / .zip)',
        specBody:
            'Χρησιμοποιήστε το diagnostics-rules.json για προσαρμογή ορίων και διακόπτες κανόνων χωρίς κώδικα, ή συσκευάστε υλοποιήσεις ServiceLoader SPI (SubsystemAssessmentRule / EquipmentDiagnosticAdvisor) σε αρχείο .jar ή υβριδικό .zip.',
        specAriaLabel: 'Παράδειγμα diagnostics-rules.json',
    },
};

const DEFAULT_DIAGNOSTICS_STATUS: DiagnosticsExtensionStatus = {
    activeSource: 'builtin',
    customActive: false,
    packageKind: 'builtin',
    fileName: '',
    sha256: '',
    packId: '',
    packVersion: '',
    displayName: '',
    description: '',
    builtinRuleCount: 19,
    customRuleCount: 0,
    totalRuleCount: 19,
    disabledRuleCount: 0,
    disabledRuleIds: [],
    parameterOverrideCount: 0,
    overriddenRuleIds: [],
    customRuleIds: [],
    builtinAdvisorCount: 6,
    customAdvisorCount: 0,
    totalAdvisorCount: 6,
    customAdvisorIds: [],
    loadedAt: null,
    lastError: '',
};

export interface DiagnosticsExtensionPanelProps {
    baseId: string;
    language: Locale;
    intlLocale: string;
    copy: ExtUiCopy;
    diagnostics?: DiagnosticsExtensionStatus;
    isActive: boolean;
    refreshNonce: number;
    uploading: boolean;
    onStatusChange: (status: RuntimeExtensionsFullStatus) => void;
    onUploadFile: ExtensionUploadHandler;
    onOpenConfirmDialog: (action: PendingConfirmAction) => void;
    onError: (message: string | null) => void;
}

export default function DiagnosticsExtensionPanel({
    baseId,
    language,
    intlLocale,
    copy,
    diagnostics,
    isActive,
    refreshNonce,
    uploading,
    onStatusChange,
    onUploadFile,
    onOpenConfirmDialog,
    onError,
}: DiagnosticsExtensionPanelProps) {
    const diagCopy = DIAGNOSTICS_EXT_COPY[language] ?? DIAGNOSTICS_EXT_COPY.en;
    const diag = diagnostics ?? DEFAULT_DIAGNOSTICS_STATUS;
    const customRuleIds = Array.isArray(diag.customRuleIds) ? diag.customRuleIds : [];
    const customAdvisorIds = Array.isArray(diag.customAdvisorIds) ? diag.customAdvisorIds : [];
    const overriddenRuleIds = Array.isArray(diag.overriddenRuleIds) ? diag.overriddenRuleIds : [];
    const disabledRuleIds = Array.isArray(diag.disabledRuleIds) ? diag.disabledRuleIds : [];
    const pkgKindLabel = diagCopy.packageKindLabels[diag.packageKind] || diag.packageKind;
    const loadedAtFormatted = (() => {
        if (!diag.loadedAt) return '';
        const parsed = new Date(diag.loadedAt);
        if (Number.isNaN(parsed.getTime())) return diag.loadedAt;
        try {
            return new Intl.DateTimeFormat(intlLocale, {
                dateStyle: 'medium',
                timeStyle: 'short',
            }).format(parsed);
        } catch {
            return diag.loadedAt;
        }
    })();

    return (
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <DiagnosticsVisualRuleEditor
                    active={isActive}
                    refreshNonce={refreshNonce}
                    onStatusUpdated={onStatusChange}
                />
            </Grid>

            <Grid item xs={12} md={6}>
                <Card variant="outlined">
                    <CardContent>
                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            flexWrap="wrap"
                            useFlexGap
                            spacing={1}
                            sx={{ mb: 1.5 }}
                        >
                            <Typography variant="h6" component="h2">
                                {diagCopy.statusCardTitle}
                            </Typography>
                            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                                <ExtensionSourceChip copy={copy} customActive={diag.customActive} />
                                {diag.customActive && diag.packageKind && (
                                    <Chip
                                        size="small"
                                        variant="outlined"
                                        color="info"
                                        label={pkgKindLabel}
                                        data-testid="diagnostics-package-kind-chip"
                                    />
                                )}
                            </Stack>
                        </Stack>
                        <Divider sx={{ mb: 1.5 }} />

                        {/* KPI Summary Grid */}
                        <div className="oscar-ext-kpi-grid" data-testid="diagnostics-kpi-grid">
                            <div className="oscar-ext-kpi-tile" data-testid="diagnostics-kpi-rules">
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {diagCopy.kpiRulesLabel}
                                </Typography>
                                <div className="oscar-ext-kpi-value">{diag.totalRuleCount}</div>
                                <Typography variant="caption" color="text.secondary">
                                    {diagCopy.kpiRulesBreakdown(diag.builtinRuleCount, diag.customRuleCount)}
                                </Typography>
                            </div>
                            <div className="oscar-ext-kpi-tile" data-testid="diagnostics-kpi-advisors">
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {diagCopy.kpiAdvisorsLabel}
                                </Typography>
                                <div className="oscar-ext-kpi-value">{diag.totalAdvisorCount}</div>
                                <Typography variant="caption" color="text.secondary">
                                    {diagCopy.kpiAdvisorsBreakdown(diag.builtinAdvisorCount, diag.customAdvisorCount)}
                                </Typography>
                            </div>
                            <div className="oscar-ext-kpi-tile" data-testid="diagnostics-kpi-overrides">
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {diagCopy.kpiOverridesLabel}
                                </Typography>
                                <div className="oscar-ext-kpi-value">{diag.parameterOverrideCount}</div>
                                <Typography variant="caption" color="text.secondary">
                                    {diagCopy.kpiOverridesCaption}
                                </Typography>
                            </div>
                            <div className="oscar-ext-kpi-tile" data-testid="diagnostics-kpi-disabled">
                                <Typography variant="caption" color="text.secondary" display="block">
                                    {diagCopy.kpiDisabledLabel}
                                </Typography>
                                <div className="oscar-ext-kpi-value">{diag.disabledRuleCount}</div>
                                <Typography variant="caption" color="text.secondary">
                                    {diagCopy.kpiDisabledCaption}
                                </Typography>
                            </div>
                        </div>

                        {diag.customActive ? (
                            <Stack spacing={1.25} data-testid="diagnostics-custom-details">
                                {(diag.displayName || diag.packId || diag.packVersion) && (
                                    <Typography variant="body2">
                                        <strong>{diagCopy.activePackLabel}</strong>{' '}
                                        {diag.displayName || diag.packId}
                                        {diag.packId && (
                                            <>
                                                {' '}(<code>{diag.packId}</code>
                                                {diag.packVersion ? ` v${diag.packVersion}` : ''})
                                            </>
                                        )}
                                        {!diag.packId && diag.packVersion ? ` (v${diag.packVersion})` : ''}
                                    </Typography>
                                )}
                                {diag.description && (
                                    <Typography variant="body2" color="text.secondary">
                                        {diag.description}
                                    </Typography>
                                )}
                                {diag.fileName && (
                                    <Typography variant="body2">
                                        <strong>{diagCopy.fileLabel}</strong>{' '}
                                        <FilenameDisplay value={diag.fileName} />
                                    </Typography>
                                )}
                                {diag.sha256 && (
                                    <Typography variant="body2" component="div" data-testid="diagnostics-sha256">
                                        <strong>{diagCopy.sha256Label}</strong>{' '}
                                        <code className="oscar-ext-sha">{diag.sha256}</code>
                                    </Typography>
                                )}
                                {loadedAtFormatted && (
                                    <Typography variant="caption" color="text.secondary">
                                        <strong>{diagCopy.loadedAtLabel}</strong> {loadedAtFormatted}
                                    </Typography>
                                )}

                                {customRuleIds.length > 0 && (
                                    <Box data-testid="diagnostics-custom-rules-list">
                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                            {diagCopy.customRulesHeading} ({customRuleIds.length})
                                        </Typography>
                                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                            {customRuleIds.map((id) => (
                                                <Chip key={id} size="small" color="primary" variant="outlined" label={id} />
                                            ))}
                                        </Stack>
                                    </Box>
                                )}

                                {customAdvisorIds.length > 0 && (
                                    <Box data-testid="diagnostics-custom-advisors-list">
                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                            {diagCopy.customAdvisorsHeading} ({customAdvisorIds.length})
                                        </Typography>
                                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                            {customAdvisorIds.map((id) => (
                                                <Chip key={id} size="small" color="secondary" variant="outlined" label={id} />
                                            ))}
                                        </Stack>
                                    </Box>
                                )}

                                {overriddenRuleIds.length > 0 && (
                                    <Box data-testid="diagnostics-overridden-rules-list">
                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                            {diagCopy.overriddenRulesHeading} ({overriddenRuleIds.length})
                                        </Typography>
                                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                            {overriddenRuleIds.map((id) => (
                                                <Chip key={id} size="small" color="info" variant="outlined" label={id} />
                                            ))}
                                        </Stack>
                                    </Box>
                                )}

                                {disabledRuleIds.length > 0 && (
                                    <Box data-testid="diagnostics-disabled-rules-list">
                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                            {diagCopy.disabledRulesHeading} ({disabledRuleIds.length})
                                        </Typography>
                                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                            {disabledRuleIds.map((id) => (
                                                <Chip key={id} size="small" color="warning" variant="outlined" label={id} />
                                            ))}
                                        </Stack>
                                    </Box>
                                )}
                            </Stack>
                        ) : (
                            <Typography variant="body2" color="text.secondary" data-testid="diagnostics-builtin-note">
                                {diagCopy.builtinSummaryNote}
                            </Typography>
                        )}

                        {diag.lastError && (
                            <Alert severity="warning" sx={{ mt: 1.5 }} data-testid="diagnostics-last-error">
                                {diag.lastError}
                            </Alert>
                        )}

                        <Stack direction="row" spacing={1.25} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
                            <Button
                                variant="outlined"
                                size="small"
                                type="button"
                                startIcon={<DownloadRoundedIcon aria-hidden="true" />}
                                onClick={() =>
                                    void downloadExtensionArtifact(
                                        '/templates/diagnostics-pack.json',
                                        'oscar-diagnostics-pack-template.json'
                                    ).catch((err: any) =>
                                        onError(err?.message || 'Unable to download starter rule pack')
                                    )
                                }
                                data-testid="diagnostics-download-template-btn"
                            >
                                {diagCopy.downloadTemplateBtn}
                            </Button>
                            <Button
                                variant="outlined"
                                size="small"
                                type="button"
                                startIcon={<DownloadRoundedIcon aria-hidden="true" />}
                                onClick={() =>
                                    void downloadExtensionArtifact(
                                        '/diagnostics/export',
                                        'oscar-diagnostics-pack.json'
                                    ).catch((err: any) =>
                                        onError(err?.message || 'Unable to export active diagnostics config')
                                    )
                                }
                                data-testid="diagnostics-export-config-btn"
                            >
                                {diagCopy.exportConfigBtn}
                            </Button>
                            <Button
                                component={Link}
                                href="/health?tab=issues"
                                variant="outlined"
                                size="small"
                                endIcon={<OpenInNewRoundedIcon aria-hidden="true" />}
                                data-testid="diagnostics-open-health-btn"
                            >
                                {diagCopy.openHealthBtn}
                            </Button>
                            {diag.customActive && (
                                <Button
                                    variant="outlined"
                                    color="warning"
                                    size="small"
                                    type="button"
                                    startIcon={<RestartAltRoundedIcon aria-hidden="true" />}
                                    onClick={() =>
                                        onOpenConfirmDialog({
                                            domain: 'diagnostics',
                                            payload: { action: 'reset' },
                                            title: copy.confirmResetTitle,
                                            body: copy.confirmResetBody,
                                            confirmLabel: copy.confirmResetAction,
                                        })
                                    }
                                    data-testid="diagnostics-reset-default-btn"
                                >
                                    {copy.resetToDefaultBtn}
                                </Button>
                            )}
                        </Stack>
                    </CardContent>
                </Card>
            </Grid>

            <Grid item xs={12} md={6}>
                <Card variant="outlined">
                    <CardContent>
                        <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                            {diagCopy.uploadCardTitle}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.75 }}>
                            {diagCopy.uploadGuidance}
                        </Typography>
                        <ExtensionDropzone
                            baseId={baseId}
                            domain="diagnostics"
                            accept=".json,.jar,.zip"
                            hintText={diagCopy.dropzoneHint}
                            uploadBtnLabel={copy.uploadBtn}
                            uploading={uploading}
                            onSelectFile={(file) => onUploadFile('diagnostics', file)}
                            testIds={{
                                inputTestId: 'diagnostics-extension-file-input',
                                buttonTestId: 'diagnostics-extension-upload-btn',
                            }}
                        />
                        <details className="oscar-ext-details">
                            <summary>{diagCopy.specSummary}</summary>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                {diagCopy.specBody}
                            </Typography>
                            <pre
                                className="oscar-ext-codeblock"
                                tabIndex={0}
                                role="region"
                                aria-label={diagCopy.specAriaLabel}
                            >
                                <code>{`{
  "packId": "site-predictive-tuning-v1",
  "packVersion": "1.0.0",
  "displayName": "Site Predictive Threshold Pack",
  "ruleOverrides": {
    "gamma-diurnal-drift": {
      "enabled": true,
      "parameters": { "amplitudeThresholdPct": 30.0 }
    },
    "camera-optics-ocr": {
      "enabled": false
    }
  }
}`}</code>
                            </pre>
                        </details>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
}
