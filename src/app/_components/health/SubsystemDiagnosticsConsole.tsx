"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React, {useContext, useId, useMemo, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    FormHelperText,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import {
    BuildCircleRounded,
    CheckCircleOutlineRounded,
    ErrorRounded,
    ExtensionRounded,
    InfoRounded,
    OpenInNewRounded,
    PrivacyTipRounded,
    RefreshRounded,
    TuneRounded,
    UnfoldLessRounded,
    UnfoldMoreRounded,
    WarningAmberRounded,
    WaterDropRounded,
} from "@mui/icons-material";
import {useLanguage} from "@/app/contexts/LanguageContext";
import {getIntlLocale} from "@/app/utils/LocaleUtils";
import {DataSourceContext} from "@/app/contexts/DataSourceContext";
import {
    acknowledgeDiagnosticIndicator,
    type ActiveWeatherNotice,
    type DiagnosticAckAction,
    type DiagnosticDomain,
    type DiagnosticIndicator,
    type DiagnosticSeverity,
    type IndicatorSparkline,
    sanitizeTargetForTestId,
    type ServiceAnnotationCategory,
    type SubsystemDiagnosticsResponse,
} from "@/lib/data/oscar/SubsystemDiagnosticsApi";
import CorrelatedOutageCard from "./CorrelatedOutageCard";
import FleetHealthMatrixHeatmap from "./FleetHealthMatrixHeatmap";
import MobileHealthStrip from "./MobileHealthStrip";
import HostHardwareHealthCard from "./HostHardwareHealthCard";
import FleetReliabilityExportDialog from "./FleetReliabilityExportDialog";
import HistoricalBackfillBanner, {HistoricalBackfillFooter} from "./HistoricalBackfillBanner";
import AssessmentRulesPanel from "./AssessmentRulesPanel";
import {useSubsystemDiagnostics} from "./useSubsystemDiagnostics";
import "./SubsystemDiagnosticsConsole.css";

export type DiagnosticsSectionMode = "full" | "issues";
export type DiagnosticsGroupMode = "flat" | "by_type" | "by_lane";

export interface SubsystemDiagnosticsConsoleProps {
    /** Optional preloaded diagnostics snapshot (bypasses initial network fetch when supplied). */
    initialData?: SubsystemDiagnosticsResponse | null;
    /** Optional controlled diagnostics snapshot owned by a parent page (e.g. `/health`). */
    controlledData?: SubsystemDiagnosticsResponse | null;
    /** Called when controlled data mutates (e.g. after acknowledging an indicator). */
    onControlledDataChange?: (next: SubsystemDiagnosticsResponse) => void;
    /** Optional controlled includeDismissed flag when owned by `/health`. */
    includeDismissed?: boolean;
    /** Callback invoked when the includeDismissed toggle changes in controlled mode. */
    onIncludeDismissedChange?: (checked: boolean) => void;
    /** Optional parent-supplied refresh handler when in controlled mode. */
    onRequestRefresh?: () => void | Promise<void>;
    /** Optional parent-supplied refreshing indicator. */
    externalRefreshing?: boolean;
    /** Controls whether network polling is active when `initialData`/`controlledData` is not supplied. */
    enabled?: boolean;
    /** True when the current user has admin privileges (enables Voluntary Fleet Reliability Export). */
    isAdmin?: boolean;
    /** True when the current user can acknowledge / snooze / resolve indicators (operator or admin). */
    canAcknowledge?: boolean;
    /** Optional compact mode for custom dashboard widgets. */
    compact?: boolean;
    /** Optional operational view scope key. */
    activeViewKey?: string | null;
    /**
     * - `"full"` (default): renders all diagnostic sections (standalone tests & widgets).
     * - `"issues"`: renders header, domain tabs, weather/outages, and compact triage rows
     *   (used inside `/health` Tab 2 while Fleet/Host/Rules live in Tabs 3 & 4).
     */
    sectionMode?: DiagnosticsSectionMode;
    /** Suppresses the HistoricalBackfillBanner when `/health` already shows it above the tabs. */
    hideBackfillBanner?: boolean;
    /** Optional active lane filter (when jumped from Tab 1 or Tab 3). */
    laneFilter?: string | null;
    /** Callback to clear the active lane filter. */
    onClearLaneFilter?: () => void;
}

const ACK_ACTIONS: ReadonlyArray<{value: DiagnosticAckAction; labelKey: string; helperKey: string}> = [
    {value: "SNOOZE_24H", labelKey: "diagAckSnooze24h", helperKey: "diagAckHelperSnooze"},
    {value: "SNOOZE_7D", labelKey: "diagAckSnooze7d", helperKey: "diagAckHelperSnooze"},
    {value: "SNOOZE_30D", labelKey: "diagAckSnooze30d", helperKey: "diagAckHelperSnooze"},
    {value: "DEFER_FOR_MAINTENANCE", labelKey: "diagAckDeferMaintenance", helperKey: "diagAckHelperDeferMaintenance"},
    {value: "DISMISS_AT_BASELINE", labelKey: "diagAckDismissAtBaseline", helperKey: "diagAckHelperDismissAtBaseline"},
    {value: "RESOLVE", labelKey: "diagAckResolve", helperKey: "diagAckHelperResolve"},
    {value: "REOPEN", labelKey: "diagAckReopen", helperKey: "diagAckHelperReopen"},
];

export function isIndicatorOpenOnHealth(state: DiagnosticIndicator["state"]): boolean {
    return state === "ACTIVE" || state === "DEFERRED_MAINTENANCE";
}

const SERVICE_CATEGORIES: ReadonlyArray<{value: ServiceAnnotationCategory; labelKey: string}> = [
    {value: "CALIBRATION", labelKey: "diagServiceCatCalibration"},
    {value: "HARDWARE_REPLACE", labelKey: "diagServiceCatHardwareReplace"},
    {value: "CLEANING_ALIGNMENT", labelKey: "diagServiceCatCleaningAlignment"},
    {value: "NETWORK_FIX", labelKey: "diagServiceCatNetworkFix"},
    {value: "FIRMWARE_UPDATE", labelKey: "diagServiceCatFirmwareUpdate"},
    {value: "OTHER", labelKey: "diagServiceCatOther"},
];

const SEVERITY_RANK: Record<DiagnosticSeverity, number> = {
    CRITICAL: 3,
    MAINTENANCE: 2,
    ADVISORY: 1,
};

function highestSeverity(items: DiagnosticIndicator[]): DiagnosticSeverity {
    let best: DiagnosticSeverity = "ADVISORY";
    for (const item of items) {
        if ((SEVERITY_RANK[item.severity] ?? 0) > (SEVERITY_RANK[best] ?? 0)) {
            best = item.severity;
        }
    }
    return best;
}

function formatTimestamp(raw: string | null | undefined, locale: string): string {
    if (!raw) return "—";
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw;
    return parsed.toLocaleString(locale);
}

function renderWeatherNoticeText(notice: ActiveWeatherNotice): {title?: string; body: string; impact?: string} | null {
    if (!notice) return null;
    if (typeof notice === "string") {
        const trimmed = notice.trim();
        return trimmed ? {body: trimmed} : null;
    }
    const body = notice.message || notice.summary || notice.observedText || "";
    if (!body && !notice.title) return null;
    return {
        title: notice.title,
        body: body || notice.title || "",
        impact: notice.operatorImpact,
    };
}

function computeSparklinePoints(
    sparkline: IndicatorSparkline,
    width: number,
    height: number,
    padX: number,
    padY: number,
): {lanePoints: string | null; medianPoints: string | null} | null {
    const lanePairs: Array<{idx: number; val: number}> = [];
    const medianPairs: Array<{idx: number; val: number}> = [];

    const count = Math.max(sparkline.laneValues?.length ?? 0, sparkline.siteMedianValues?.length ?? 0);
    if (count < 2) {
        return null;
    }

    for (let i = 0; i < count; i++) {
        const lv = sparkline.laneValues?.[i];
        if (typeof lv === "number" && Number.isFinite(lv)) {
            lanePairs.push({idx: i, val: lv});
        }
        const mv = sparkline.siteMedianValues?.[i];
        if (typeof mv === "number" && Number.isFinite(mv)) {
            medianPairs.push({idx: i, val: mv});
        }
    }

    const allVals = [...lanePairs.map((p) => p.val), ...medianPairs.map((p) => p.val)];
    if (allVals.length < 2) {
        return null;
    }

    const min = Math.min(...allVals);
    const max = Math.max(...allVals);
    const span = Math.max(1e-6, max - min);

    const toPoints = (pairs: Array<{idx: number; val: number}>) =>
        pairs
            .map((p) => {
                const x = padX + (p.idx / Math.max(1, count - 1)) * (width - padX * 2);
                const y = height - padY - ((p.val - min) / span) * (height - padY * 2);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ");

    return {
        lanePoints: lanePairs.length >= 2 ? toPoints(lanePairs) : null,
        medianPoints: medianPairs.length >= 2 ? toPoints(medianPairs) : null,
    };
}

function MiniSummarySparkline({sparkline}: {sparkline: IndicatorSparkline}) {
    const theme = useTheme();
    const width = 76;
    const height = 22;
    const computed = computeSparklinePoints(sparkline, width, height, 3, 3);
    if (!computed) {
        return null;
    }
    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            aria-hidden="true"
            style={{display: "block", flexShrink: 0}}
        >
            {computed.medianPoints && (
                <polyline
                    fill="none"
                    stroke={theme.palette.text.secondary}
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                    points={computed.medianPoints}
                />
            )}
            {computed.lanePoints && (
                <polyline
                    fill="none"
                    stroke={theme.palette.warning.main}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={computed.lanePoints}
                />
            )}
        </svg>
    );
}

function IndicatorComparisonSparkline({
    sparkline,
    targetLabel,
    laneLegend,
    medianLegend,
    ariaLabel,
}: {
    sparkline: IndicatorSparkline;
    targetLabel: string;
    laneLegend: string;
    medianLegend: string;
    ariaLabel: string;
}) {
    const theme = useTheme();
    const width = 220;
    const height = 56;
    const computed = computeSparklinePoints(sparkline, width, height, 6, 6);
    if (!computed) {
        return null;
    }

    const laneStroke = theme.palette.warning.main;
    const medianStroke = theme.palette.text.secondary;

    return (
        <Box sx={{flexShrink: 0}}>
            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label={ariaLabel}
                data-testid={`dtc-sparkline-${sanitizeTargetForTestId(targetLabel)}`}
                style={{display: "block"}}
            >
                <title>{ariaLabel}</title>
                {computed.medianPoints && (
                    <polyline
                        fill="none"
                        stroke={medianStroke}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        points={computed.medianPoints}
                    />
                )}
                {computed.lanePoints && (
                    <polyline
                        fill="none"
                        stroke={laneStroke}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={computed.lanePoints}
                    />
                )}
            </svg>
            <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="flex-end" sx={{mt: 0.25}}>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box component="span" sx={{width: 12, height: 2, bgcolor: laneStroke, display: "inline-block"}}/>
                    <Typography variant="caption" color="text.secondary">{laneLegend}</Typography>
                </Stack>
                {computed.medianPoints && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                        <Box
                            component="span"
                            sx={{
                                width: 12,
                                borderBottom: "2px dashed",
                                borderColor: medianStroke,
                                display: "inline-block",
                            }}
                        />
                        <Typography variant="caption" color="text.secondary">{medianLegend}</Typography>
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}

export default function SubsystemDiagnosticsConsole({
    initialData,
    controlledData,
    onControlledDataChange,
    includeDismissed: controlledIncludeDismissed,
    onIncludeDismissedChange,
    onRequestRefresh,
    externalRefreshing = false,
    enabled = true,
    isAdmin = false,
    canAcknowledge = false,
    compact = false,
    activeViewKey: propViewKey,
    sectionMode = "full",
    hideBackfillBanner = false,
    laneFilter = null,
    onClearLaneFilter,
}: SubsystemDiagnosticsConsoleProps) {
    const {language, t} = useLanguage();
    const theme = useTheme();
    const intlLocale = getIntlLocale(language);
    const dataSourceCtx = useContext(DataSourceContext);
    const effectiveViewKey = propViewKey !== undefined ? propViewKey : (dataSourceCtx?.activeViewKey ?? null);
    const scopedHref = dataSourceCtx?.scopedHref ?? ((path: string) => path);
    const ackDialogTitleId = useId();
    const ackActionSelectId = useId();
    const ackServiceCategoryId = useId();

    const isExternallyControlled = controlledData !== undefined;
    const isIssuesOnly = sectionMode === "issues";

    const [domain, setDomain] = useState<DiagnosticDomain>("ALL");
    const [localIncludeDismissed, setLocalIncludeDismissed] = useState(false);
    const includeDismissed = controlledIncludeDismissed !== undefined
        ? controlledIncludeDismissed
        : localIncludeDismissed;
    const setIncludeDismissed = (checked: boolean) => {
        if (onIncludeDismissedChange) {
            onIncludeDismissedChange(checked);
        } else {
            setLocalIncludeDismissed(checked);
        }
    };

    const [exportDialogOpen, setExportDialogOpen] = useState(false);

    // Grouping & disclosure state for compact triage rows
    const [userGroupMode, setUserGroupMode] = useState<DiagnosticsGroupMode | null>(null);
    const [openIndicatorOverrides, setOpenIndicatorOverrides] = useState<Record<string, boolean>>({});
    const [openGroupOverrides, setOpenGroupOverrides] = useState<Record<string, boolean>>({});

    // Acknowledge / Snooze / Resolve dialog state
    const [ackTarget, setAckTarget] = useState<DiagnosticIndicator | null>(null);
    const [ackAction, setAckAction] = useState<DiagnosticAckAction>("SNOOZE_7D");
    const [ackNote, setAckNote] = useState("");
    const [ackCreateAnnotation, setAckCreateAnnotation] = useState(false);
    const [ackServiceCategory, setAckServiceCategory] = useState<ServiceAnnotationCategory>("CALIBRATION");
    const [ackSubmitting, setAckSubmitting] = useState(false);
    const [ackError, setAckError] = useState<string | null>(null);

    const internalHook = useSubsystemDiagnostics({
        enabled: !isExternallyControlled && enabled,
        domain: "ALL",
        view: effectiveViewKey,
        includeDismissed,
        windowDays: 30,
        isAdmin,
        initialData: isExternallyControlled ? controlledData : initialData,
    });

    const data = isExternallyControlled ? controlledData : internalHook.data;
    const isRefreshing = isExternallyControlled ? externalRefreshing : internalHook.isRefreshing;
    const hasControlledInitial = initialData !== undefined;

    const applyDataUpdate = (updater: (prev: SubsystemDiagnosticsResponse) => SubsystemDiagnosticsResponse) => {
        if (isExternallyControlled) {
            if (controlledData && onControlledDataChange) {
                onControlledDataChange(updater(controlledData));
            }
            return;
        }
        internalHook.setData((prev) => (prev ? updater(prev) : prev));
    };

    const advisorNames = useMemo(() => {
        const map = new Map<string, string>();
        for (const adv of data?.advisors ?? []) {
            map.set(adv.advisorId, adv.displayName);
        }
        return map;
    }, [data?.advisors]);

    const allIndicators = useMemo(() => data?.indicators ?? [], [data?.indicators]);

    const normalizedLaneFilter = laneFilter?.trim().toLowerCase() ?? "";

    const laneScopedIndicators = useMemo(() => {
        if (!normalizedLaneFilter) {
            return allIndicators;
        }
        return allIndicators.filter((ind) => {
            const label = String(ind.targetLabel ?? "").trim().toLowerCase();
            const uid = String(ind.targetUid ?? "").trim().toLowerCase();
            return label === normalizedLaneFilter || uid === normalizedLaneFilter;
        });
    }, [allIndicators, normalizedLaneFilter]);

    const visibleIndicators = useMemo(() => {
        return laneScopedIndicators.filter((ind) => {
            if (!includeDismissed && !isIndicatorOpenOnHealth(ind.state)) {
                return false;
            }
            if (domain !== "ALL" && String(ind.domain).toUpperCase() !== domain) {
                return false;
            }
            return true;
        });
    }, [domain, includeDismissed, laneScopedIndicators]);

    const domainCounts = useMemo(() => {
        const openList = laneScopedIndicators.filter((ind) => includeDismissed || isIndicatorOpenOnHealth(ind.state));
        return {
            ALL: openList.length,
            SENSORS: openList.filter((i) => String(i.domain).toUpperCase() === "SENSORS").length,
            NETWORK: openList.filter((i) => String(i.domain).toUpperCase() === "NETWORK").length,
            HOST: openList.filter((i) => String(i.domain).toUpperCase() === "HOST").length,
        };
    }, [includeDismissed, laneScopedIndicators]);

    // Auto-default to "By Issue Type" when >= 6 indicators share a DTC code, otherwise "Flat".
    const autoGroupMode: DiagnosticsGroupMode = useMemo(() => {
        if (visibleIndicators.length < 6) {
            return "flat";
        }
        const uniqueCodes = new Set(visibleIndicators.map((ind) => ind.dtcCode));
        return uniqueCodes.size < visibleIndicators.length ? "by_type" : "flat";
    }, [visibleIndicators]);

    const effectiveGroupMode: DiagnosticsGroupMode = userGroupMode ?? autoGroupMode;

    const groupedIndicators = useMemo(() => {
        if (effectiveGroupMode === "flat") {
            return [];
        }
        const map = new Map<string, {key: string; label: string; items: DiagnosticIndicator[]}>();
        for (const ind of visibleIndicators) {
            const key = effectiveGroupMode === "by_type" ? ind.dtcCode : (ind.targetLabel || ind.targetUid);
            let bucket = map.get(key);
            if (!bucket) {
                bucket = {key, label: key, items: []};
                map.set(key, bucket);
            }
            bucket.items.push(ind);
        }
        return Array.from(map.values()).sort((a, b) => {
            const sevDiff = (SEVERITY_RANK[highestSeverity(b.items)] ?? 0) - (SEVERITY_RANK[highestSeverity(a.items)] ?? 0);
            if (sevDiff !== 0) return sevDiff;
            if (b.items.length !== a.items.length) return b.items.length - a.items.length;
            return a.label.localeCompare(b.label, undefined, {numeric: true});
        });
    }, [effectiveGroupMode, visibleIndicators]);

    if (!data) {
        return null;
    }

    const defaultRowExpanded = visibleIndicators.length <= 3;

    const isIndicatorExpanded = (indicatorId: string): boolean =>
        indicatorId in openIndicatorOverrides
            ? openIndicatorOverrides[indicatorId]
            : defaultRowExpanded;

    const isGroupExpanded = (groupKey: string): boolean =>
        groupKey in openGroupOverrides
            ? openGroupOverrides[groupKey]
            : true;

    const allGroupsOpen = effectiveGroupMode === "flat"
        || groupedIndicators.every((group) => isGroupExpanded(group.key));
    const allVisibleExpanded = visibleIndicators.length > 0
        && allGroupsOpen
        && visibleIndicators.every((ind) => isIndicatorExpanded(ind.indicatorId));

    const handleToggleExpandAll = () => {
        const nextOpen = !allVisibleExpanded;
        setOpenIndicatorOverrides((prev) => {
            const next = {...prev};
            for (const ind of visibleIndicators) {
                next[ind.indicatorId] = nextOpen;
            }
            return next;
        });
        if (effectiveGroupMode !== "flat") {
            setOpenGroupOverrides((prev) => {
                const next = {...prev};
                for (const group of groupedIndicators) {
                    next[group.key] = true;
                }
                return next;
            });
        }
    };

    const weatherNotice = renderWeatherNoticeText(data.activeWeatherNotice);

    const openAckDialog = (indicator: DiagnosticIndicator) => {
        setAckTarget(indicator);
        setAckAction(
            indicator.state === "ACTIVE"
                ? "SNOOZE_7D"
                : indicator.state === "DEFERRED_MAINTENANCE"
                    ? "RESOLVE"
                    : "REOPEN",
        );
        setAckNote(indicator.ack?.note ?? "");
        setAckCreateAnnotation(false);
        setAckServiceCategory("CALIBRATION");
        setAckError(null);
    };

    const closeAckDialog = () => {
        if (ackSubmitting) return;
        setAckTarget(null);
        setAckError(null);
    };

    const handleAckSubmit = async () => {
        if (!ackTarget) return;
        setAckSubmitting(true);
        setAckError(null);
        try {
            const result = await acknowledgeDiagnosticIndicator(ackTarget.indicatorId, {
                action: ackAction,
                note: ackNote.trim() || undefined,
                createServiceAnnotation: ackCreateAnnotation,
                serviceCategory: ackCreateAnnotation ? ackServiceCategory : undefined,
            });
            applyDataUpdate((prev) => {
                const updatedIndicators = prev.indicators.map((ind) =>
                    ind.indicatorId === ackTarget.indicatorId ? result.indicator : ind,
                );
                const updatedAnnotations = result.serviceAnnotation
                    ? [result.serviceAnnotation, ...(prev.serviceAnnotations ?? [])]
                    : prev.serviceAnnotations;
                return {
                    ...prev,
                    indicators: updatedIndicators,
                    serviceAnnotations: updatedAnnotations,
                };
            });
            setAckTarget(null);
        } catch (err) {
            setAckError(err instanceof Error ? err.message : t("diagAckSubmitFailed"));
        } finally {
            setAckSubmitting(false);
        }
    };

    const severityMeta = (sev: DiagnosticSeverity) => {
        switch (sev) {
            case "CRITICAL":
                return {
                    color: "error" as const,
                    label: t("diagSeverityCritical"),
                    icon: <ErrorRounded fontSize="small" aria-hidden="true"/>,
                    accentCss: theme.palette.error.main,
                };
            case "MAINTENANCE":
                return {
                    color: "warning" as const,
                    label: t("diagSeverityMaintenance"),
                    icon: <WarningAmberRounded fontSize="small" aria-hidden="true"/>,
                    accentCss: theme.palette.warning.main,
                };
            default:
                return {
                    color: "info" as const,
                    label: t("diagSeverityAdvisory"),
                    icon: <InfoRounded fontSize="small" aria-hidden="true"/>,
                    accentCss: theme.palette.info.main,
                };
        }
    };

    const stateLabel = (st: DiagnosticIndicator["state"] | string) => {
        switch (st) {
            case "DEFERRED_MAINTENANCE":
                return t("diagIndicatorStateDeferred");
            case "SNOOZED":
                return t("diagIndicatorStateSnoozed");
            case "DISMISSED":
            case "DISMISSED_AT_BASELINE":
                return t("diagIndicatorStateDismissed");
            case "RESOLVED":
                return t("diagIndicatorStateResolved");
            default:
                return t("diagIndicatorStateActive");
        }
    };

    const selectedAckHelperKey = ACK_ACTIONS.find((opt) => opt.value === ackAction)?.helperKey ?? "diagAckHelperSnooze";
    const ackActionHelperId = `${ackActionSelectId}-helper`;

    const buildDrilldownHref = (rawPath: string | null | undefined, fallbackLabel?: string) => {
        if (rawPath && rawPath.startsWith("/")) {
            return scopedHref(rawPath);
        }
        if (fallbackLabel) {
            const base = scopedHref("/lane-view");
            const sep = base.includes("?") ? "&" : "?";
            return `${base}${sep}name=${encodeURIComponent(fallbackLabel)}`;
        }
        return null;
    };

    const correlatedGroups = !normalizedLaneFilter && (domain === "ALL" || domain === "NETWORK")
        ? (data.correlatedOutageGroups ?? [])
        : [];

    const showFleetMatrix = !isIssuesOnly && !compact && (domain === "ALL" || domain === "SENSORS");
    const showMobileStrip = !isIssuesOnly && !compact && (domain === "ALL" || domain === "SENSORS");
    const showHostCard = !isIssuesOnly && !compact && (domain === "ALL" || domain === "HOST");
    const showRulesPanel = !isIssuesOnly && !compact;
    const showBackfillBanner = !hideBackfillBanner;
    const showBackfillFooter = !isIssuesOnly;

    const showRefreshButton = isExternallyControlled ? Boolean(onRequestRefresh) : !hasControlledInitial;
    const handleRefreshClick = () => {
        if (isExternallyControlled) {
            void onRequestRefresh?.();
        } else {
            void internalHook.refresh();
        }
    };

    const renderIndicatorRow = (ind: DiagnosticIndicator) => {
        const sev = severityMeta(ind.severity);
        const targetSlug = sanitizeTargetForTestId(ind.targetLabel || ind.targetUid);
        const advisorLabel = ind.advisorId
            ? (advisorNames.get(ind.advisorId) ?? ind.advisorId)
            : null;
        const isLaneScopedTarget = ind.domain === "SENSORS" &&
            ind.subsystemType !== "MOBILE" &&
            Boolean(ind.targetLabel) &&
            !ind.targetLabel.startsWith("Site ");
        const laneFallbackLabel = !ind.drilldownLinks && isLaneScopedTarget
            ? ind.targetLabel
            : undefined;
        const laneHref = isLaneScopedTarget
            ? buildDrilldownHref(ind.drilldownLinks?.laneView, laneFallbackLabel)
            : null;
        const eventLogHref = isLaneScopedTarget
            ? buildDrilldownHref(ind.drilldownLinks?.eventLog)
            : null;
        const trimmedRuleId = ind.ruleId?.trim() || "";
        const trimmedRuleVersion = ind.ruleVersion?.trim() || "";
        const ruleTagText = trimmedRuleId
            ? (trimmedRuleVersion ? `${trimmedRuleId}@${trimmedRuleVersion}` : trimmedRuleId)
            : null;

        const isActive = ind.state === "ACTIVE";
        const isDeferred = ind.state === "DEFERRED_MAINTENANCE";
        const isOpen = isIndicatorExpanded(ind.indicatorId);

        const surfaceBg = isDeferred
            ? (theme.palette.mode === "dark" ? "rgba(41, 182, 246, 0.06)" : "rgba(2, 136, 209, 0.03)")
            : theme.palette.background.paper;
        const accentColor = isDeferred
            ? theme.palette.info.main
            : isActive
                ? sev.accentCss
                : theme.palette.divider;

        return (
            <details
                key={ind.indicatorId}
                open={isOpen}
                onToggle={(event) => {
                    if (event.target !== event.currentTarget) return;
                    const nextOpen = event.currentTarget.open;
                    setOpenIndicatorOverrides((prev) => ({
                        ...prev,
                        [ind.indicatorId]: nextOpen,
                    }));
                }}
                className="oscar-dtc-details"
                data-testid={`dtc-card-${ind.dtcCode}-${targetSlug}`}
                style={{
                    "--dtc-border-color": isActive ? sev.accentCss : theme.palette.divider,
                    "--dtc-accent-color": accentColor,
                    "--dtc-divider-color": theme.palette.divider,
                    "--dtc-surface-bg": surfaceBg,
                    "--dtc-focus-color": theme.palette.primary.main,
                    opacity: isActive ? 1 : isDeferred ? 0.94 : 0.84,
                } as React.CSSProperties}
            >
                <summary className="oscar-dtc-summary">
                    <Stack
                        direction="row"
                        spacing={0.85}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                        sx={{flex: 1, minInlineSize: 0}}
                    >
                        <Chip
                            size="small"
                            color={sev.color}
                            variant={isActive ? "filled" : "outlined"}
                            icon={sev.icon}
                            label={sev.label}
                            sx={{fontWeight: 700, flexShrink: 0}}
                        />
                        <Typography
                            variant="subtitle2"
                            component="span"
                            fontWeight={700}
                            sx={{whiteSpace: "nowrap", flexShrink: 0}}
                        >
                            {ind.targetLabel}
                        </Typography>
                        <Chip
                            size="small"
                            variant="outlined"
                            label={ind.dtcCode}
                            sx={{fontFamily: "monospace", fontWeight: 700, flexShrink: 0}}
                        />
                        {!isActive && (
                            <Chip
                                size="small"
                                color={isDeferred ? "info" : "default"}
                                variant={isDeferred ? "outlined" : "filled"}
                                icon={isDeferred ? <BuildCircleRounded fontSize="small" aria-hidden="true"/> : undefined}
                                label={stateLabel(ind.state)}
                                data-testid={isDeferred ? "dtc-state-deferred-maintenance" : undefined}
                                sx={isDeferred ? {fontWeight: 600, flexShrink: 0} : {flexShrink: 0}}
                            />
                        )}
                        <Typography
                            variant="body2"
                            component="span"
                            color="text.secondary"
                            sx={{
                                flex: "1 1 220px",
                                minInlineSize: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {ind.observedText}
                        </Typography>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" sx={{flexShrink: 0}}>
                        {ind.sparkline && !isOpen && (
                            <MiniSummarySparkline sparkline={ind.sparkline}/>
                        )}
                        {canAcknowledge && (
                            <Button
                                type="button"
                                size="small"
                                variant="outlined"
                                startIcon={<TuneRounded fontSize="small" aria-hidden="true"/>}
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    openAckDialog(ind);
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.stopPropagation();
                                    }
                                }}
                                data-testid="dtc-acknowledge-btn"
                                aria-label={`${t("diagAcknowledgeActionBtn")} — ${ind.dtcCode} ${ind.targetLabel}`}
                                sx={{
                                    textTransform: "none",
                                    whiteSpace: "nowrap",
                                    minBlockSize: "28px",
                                    minInlineSize: "28px",
                                    py: 0.25,
                                    px: 1,
                                    "@media (pointer: coarse)": {
                                        minBlockSize: "44px",
                                    },
                                }}
                            >
                                {t("diagAcknowledgeActionBtn")}
                            </Button>
                        )}
                    </Stack>
                </summary>

                <div className="oscar-dtc-body">
                    <Stack spacing={1.25}>
                        {/* Metadata, advisor/family chips, rule tag, and full comparison sparkline */}
                        <Stack
                            direction={{xs: "column", md: "row"}}
                            spacing={1.25}
                            justifyContent="space-between"
                            alignItems={{xs: "flex-start", md: "flex-start"}}
                        >
                            <Stack spacing={0.75} sx={{minInlineSize: 0, flexGrow: 1}}>
                                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                                    {ind.equipmentFamily && (
                                        <Chip
                                            size="small"
                                            variant="outlined"
                                            label={ind.equipmentFamily}
                                        />
                                    )}
                                    {advisorLabel && (
                                        <Chip
                                            size="small"
                                            variant="outlined"
                                            color="primary"
                                            icon={<ExtensionRounded fontSize="small" aria-hidden="true"/>}
                                            label={advisorLabel}
                                            data-testid={`dtc-advisor-${ind.advisorId}`}
                                        />
                                    )}
                                    {ruleTagText && (
                                        <Tooltip
                                            title={t("diagRuleTagTooltip", {rule: ruleTagText})}
                                            arrow
                                        >
                                            <Chip
                                                size="small"
                                                variant="outlined"
                                                label={ruleTagText}
                                                data-testid="dtc-rule-tag"
                                                sx={{
                                                    height: 20,
                                                    fontSize: "0.68rem",
                                                    fontFamily: "monospace",
                                                    color: "text.secondary",
                                                    borderColor: "divider",
                                                    "& .MuiChip-label": {px: 0.75},
                                                }}
                                            />
                                        </Tooltip>
                                    )}
                                </Stack>

                                <Typography variant="caption" color="text.secondary">
                                    {t("diagIndicatorMetaLine", {
                                        count: ind.occurrenceCount,
                                        days: ind.windowDays,
                                        first: formatTimestamp(ind.firstSeenAt, intlLocale),
                                        last: formatTimestamp(ind.lastSeenAt, intlLocale),
                                    })}
                                </Typography>
                            </Stack>

                            {ind.sparkline && (
                                <IndicatorComparisonSparkline
                                    sparkline={ind.sparkline}
                                    targetLabel={ind.targetLabel}
                                    laneLegend={ind.targetLabel}
                                    medianLegend={t("diagSiteMedianLabel")}
                                    ariaLabel={t("diagSparklineAria", {
                                        target: ind.targetLabel,
                                        code: ind.dtcCode,
                                    })}
                                />
                            )}
                        </Stack>

                        <Divider/>

                        {/* Evidence-First Structured Copy */}
                        <Stack spacing={1}>
                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                                    {t("diagObservedTelemetryHeading")}
                                </Typography>
                                <Typography variant="body2">
                                    {ind.observedText}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                                    {t("diagOperatorImpactHeading")}
                                </Typography>
                                <Typography variant="body2">
                                    {ind.operatorImpact}
                                </Typography>
                            </Box>

                            {!compact && (
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {xs: "1fr", md: "1fr 1fr"},
                                        gap: 1.5,
                                    }}
                                >
                                    {Array.isArray(ind.possibleCauses) && ind.possibleCauses.length > 0 && (
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                                                {t("diagPossibleCausesHeading")}
                                            </Typography>
                                            <Box component="ul" sx={{m: 0, mt: 0.5, pl: 2.25, typography: "body2"}}>
                                                {ind.possibleCauses.map((cause, idx) => (
                                                    <li key={idx}>{cause}</li>
                                                ))}
                                            </Box>
                                        </Box>
                                    )}

                                    {Array.isArray(ind.recommendedChecks) && ind.recommendedChecks.length > 0 && (
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                                                {t("diagRecommendedChecksHeading")}
                                            </Typography>
                                            <Box component="ol" sx={{m: 0, mt: 0.5, pl: 2.25, typography: "body2"}}>
                                                {ind.recommendedChecks.map((check, idx) => (
                                                    <li key={idx}>{check}</li>
                                                ))}
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                            )}

                            {!compact && (ind.reachbackNotes || (ind.referenceTags && ind.referenceTags.length > 0)) && (
                                <Box
                                    sx={{
                                        p: 1,
                                        borderRadius: 1,
                                        bgcolor: "action.hover",
                                    }}
                                >
                                    <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
                                        {t("diagReachbackNotesHeading")}
                                    </Typography>
                                    {ind.reachbackNotes && (
                                        <Typography variant="body2" sx={{mt: 0.25}}>
                                            {ind.reachbackNotes}
                                        </Typography>
                                    )}
                                    {Array.isArray(ind.referenceTags) && ind.referenceTags.length > 0 && (
                                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{mt: 0.75}}>
                                            {ind.referenceTags.map((tag) => (
                                                <Chip
                                                    key={tag}
                                                    size="small"
                                                    variant="outlined"
                                                    label={tag}
                                                    sx={{height: 20, fontSize: "0.7rem", fontFamily: "monospace"}}
                                                />
                                            ))}
                                        </Stack>
                                    )}
                                </Box>
                            )}

                            {ind.ack?.action && (
                                <Typography variant="caption" color="text.secondary">
                                    {t("diagAckStatusSummary", {
                                        action: ind.ack.action,
                                        user: ind.ack.byUser || t("unknown"),
                                        note: ind.ack.note ? ` — ${ind.ack.note}` : "",
                                    })}
                                </Typography>
                            )}
                        </Stack>

                        {/* Footer links */}
                        {(laneHref || eventLogHref) && (
                            <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                flexWrap="wrap"
                                useFlexGap
                                sx={{pt: 0.25}}
                            >
                                {laneHref && (
                                    <Button
                                        component="a"
                                        href={laneHref}
                                        size="small"
                                        variant="text"
                                        endIcon={<OpenInNewRounded fontSize="small" aria-hidden="true"/>}
                                        sx={{textTransform: "none"}}
                                    >
                                        {t("diagInspectLaneTrends")}
                                    </Button>
                                )}
                                {eventLogHref && (
                                    <Button
                                        component="a"
                                        href={eventLogHref}
                                        size="small"
                                        variant="text"
                                        endIcon={<OpenInNewRounded fontSize="small" aria-hidden="true"/>}
                                        sx={{textTransform: "none"}}
                                    >
                                        {t("diagOpenEventLog")}
                                    </Button>
                                )}
                            </Stack>
                        )}
                    </Stack>
                </div>
            </details>
        );
    };

    return (
        <Box component="section" data-testid="diagnostics-console">
            <Paper variant="outlined" sx={{p: compact ? 1.5 : 2}}>
                <Stack spacing={2}>
                    {/* Header row */}
                    <Stack
                        direction={{xs: "column", md: "row"}}
                        spacing={1.25}
                        alignItems={{xs: "flex-start", md: "center"}}
                        justifyContent="space-between"
                        useFlexGap
                        flexWrap="wrap"
                    >
                        <Stack direction="row" spacing={1} alignItems="center">
                            <BuildCircleRounded color="primary" aria-hidden="true"/>
                            <Box>
                                <Typography variant={compact ? "subtitle1" : "h6"} component="h2" fontWeight={700}>
                                    {t("diagConsoleTitle")}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {t("diagConsoleSubtitle", {days: data.windowDays ?? 30})}
                                </Typography>
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={includeDismissed}
                                        onChange={(_e, checked) => setIncludeDismissed(checked)}
                                        inputProps={{"aria-label": t("diagIncludeDismissedLabel")}}
                                    />
                                }
                                label={
                                    <Typography variant="caption" color="text.secondary">
                                        {t("diagIncludeDismissedLabel")}
                                    </Typography>
                                }
                                data-testid="diagnostics-include-dismissed-toggle"
                                sx={{mr: 0.5}}
                            />

                            {showRefreshButton && (
                                <Button
                                    type="button"
                                    size="small"
                                    variant="text"
                                    startIcon={<RefreshRounded fontSize="small" aria-hidden="true"/>}
                                    disabled={isRefreshing}
                                    onClick={handleRefreshClick}
                                    sx={{textTransform: "none"}}
                                >
                                    {t("refresh")}
                                </Button>
                            )}

                            {isAdmin && (
                                <Button
                                    type="button"
                                    size="small"
                                    variant="outlined"
                                    startIcon={<PrivacyTipRounded fontSize="small" aria-hidden="true"/>}
                                    onClick={() => setExportDialogOpen(true)}
                                    data-testid="diagnostics-open-fleet-export-btn"
                                    sx={{textTransform: "none"}}
                                >
                                    {t("diagOpenFleetExportBtn")}
                                </Button>
                            )}
                        </Stack>
                    </Stack>

                    {/* Domain Tabs (single row, scrollable, selection by activation, constant weight) */}
                    <Box sx={{borderBottom: 1, borderColor: "divider"}}>
                        <Tabs
                            value={domain}
                            onChange={(_e, val: DiagnosticDomain) => setDomain(val)}
                            variant="scrollable"
                            scrollButtons="auto"
                            aria-label={t("diagDomainTabsAria")}
                            data-testid="diagnostics-domain-tabs"
                            sx={{
                                minHeight: 40,
                                "& .MuiTab-root": {
                                    minHeight: 40,
                                    textTransform: "none",
                                    fontWeight: 600,
                                    whiteSpace: "nowrap",
                                },
                                "@media (forced-colors: active)": {
                                    "& .MuiTab-root.Mui-selected": {
                                        borderBottom: "3px solid Highlight",
                                    },
                                },
                            }}
                        >
                            <Tab value="ALL" label={`${t("diagDomainAll")} (${domainCounts.ALL})`} data-testid="diagnostics-tab-ALL"/>
                            <Tab value="SENSORS" label={`${t("diagDomainSensors")} (${domainCounts.SENSORS})`} data-testid="diagnostics-tab-SENSORS"/>
                            <Tab value="NETWORK" label={`${t("diagDomainNetwork")} (${domainCounts.NETWORK})`} data-testid="diagnostics-tab-NETWORK"/>
                            <Tab value="HOST" label={`${t("diagDomainHost")} (${domainCounts.HOST})`} data-testid="diagnostics-tab-HOST"/>
                        </Tabs>
                    </Box>

                    {/* Historical rollup backfill progress banner (RUNNING / PAUSED / FAILED) */}
                    {showBackfillBanner && (
                        <HistoricalBackfillBanner
                            backfill={data.backfill}
                            isAdmin={isAdmin}
                            compact={compact}
                            actionPending={internalHook.backfillActionPending}
                            actionError={internalHook.backfillActionError}
                            onControlAction={isAdmin ? internalHook.handleBackfillAction : undefined}
                        />
                    )}

                    {/* Active lane filter chip + Group By + Expand/Collapse all toolbar */}
                    {(Boolean(laneFilter) || visibleIndicators.length > 0) && (
                        <Stack
                            direction={{xs: "column", sm: "row"}}
                            spacing={1}
                            alignItems={{xs: "flex-start", sm: "center"}}
                            justifyContent="space-between"
                            flexWrap="wrap"
                            useFlexGap
                        >
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                {laneFilter && (
                                    <Chip
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        label={t("healthFilteredToLane", {lane: laneFilter})}
                                        onDelete={onClearLaneFilter}
                                        data-testid="diagnostics-lane-filter-chip"
                                        sx={{fontWeight: 600}}
                                    />
                                )}
                                {visibleIndicators.length > 0 && !compact && (
                                    <Stack direction="row" spacing={0.75} alignItems="center">
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                            {t("diagGroupByLabel")}:
                                        </Typography>
                                        <ToggleButtonGroup
                                            size="small"
                                            exclusive
                                            value={effectiveGroupMode}
                                            aria-label={t("diagGroupByLabel")}
                                            data-testid="diagnostics-group-mode"
                                            onChange={(_e, nextMode: DiagnosticsGroupMode | null) => {
                                                if (nextMode) {
                                                    setUserGroupMode(nextMode);
                                                }
                                            }}
                                        >
                                            <ToggleButton
                                                value="flat"
                                                data-testid="diagnostics-group-flat"
                                                sx={{py: 0.25, px: 1, textTransform: "none", minBlockSize: 28}}
                                            >
                                                {t("diagGroupFlat")}
                                            </ToggleButton>
                                            <ToggleButton
                                                value="by_type"
                                                data-testid="diagnostics-group-by-type"
                                                sx={{py: 0.25, px: 1, textTransform: "none", minBlockSize: 28}}
                                            >
                                                {t("diagGroupByType")}
                                            </ToggleButton>
                                            <ToggleButton
                                                value="by_lane"
                                                data-testid="diagnostics-group-by-lane"
                                                sx={{py: 0.25, px: 1, textTransform: "none", minBlockSize: 28}}
                                            >
                                                {t("diagGroupByLane")}
                                            </ToggleButton>
                                        </ToggleButtonGroup>
                                    </Stack>
                                )}
                            </Stack>

                            {visibleIndicators.length > 0 && (
                                <Button
                                    type="button"
                                    size="small"
                                    variant="text"
                                    aria-expanded={allVisibleExpanded}
                                    startIcon={
                                        allVisibleExpanded
                                            ? <UnfoldLessRounded fontSize="small" aria-hidden="true"/>
                                            : <UnfoldMoreRounded fontSize="small" aria-hidden="true"/>
                                    }
                                    onClick={handleToggleExpandAll}
                                    data-testid="diagnostics-toggle-expand-all"
                                    sx={{
                                        textTransform: "none",
                                        minBlockSize: 28,
                                        "@media (pointer: coarse)": {minBlockSize: 44},
                                    }}
                                >
                                    {allVisibleExpanded ? t("diagCollapseAll") : t("diagExpandAll")}
                                </Button>
                            )}
                        </Stack>
                    )}

                    {/* Informational weather context notice */}
                    {weatherNotice && (
                        <Alert
                            severity="info"
                            icon={<WaterDropRounded fontSize="small" aria-hidden="true"/>}
                            data-testid="diagnostics-weather-notice"
                        >
                            <Stack spacing={0.25}>
                                {weatherNotice.title && (
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {weatherNotice.title}
                                    </Typography>
                                )}
                                <Typography variant="body2">{weatherNotice.body}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {weatherNotice.impact || t("diagWeatherSecondaryReminder")}
                                </Typography>
                            </Stack>
                        </Alert>
                    )}

                    {/* Correlated multi-lane outage group cards */}
                    {correlatedGroups.length > 0 && (
                        <CorrelatedOutageCard groups={correlatedGroups}/>
                    )}

                    {/* Active/filtered compact expandable DTC triage rows or uncluttered nominal state */}
                    {visibleIndicators.length === 0 ? (
                        laneFilter ? (
                            <Stack
                                direction={{xs: "column", sm: "row"}}
                                spacing={1.25}
                                alignItems={{xs: "flex-start", sm: "center"}}
                                justifyContent="space-between"
                                sx={{
                                    px: 1.75,
                                    py: 1.25,
                                    borderRadius: 1.5,
                                    border: "1px solid",
                                    borderColor: "divider",
                                }}
                                data-testid="diagnostics-lane-filter-empty"
                            >
                                <Typography variant="body2" color="text.secondary">
                                    {t("healthNoIssuesForLane", {lane: laneFilter})}
                                </Typography>
                                {onClearLaneFilter && (
                                    <Button
                                        type="button"
                                        size="small"
                                        variant="outlined"
                                        onClick={onClearLaneFilter}
                                        sx={{textTransform: "none"}}
                                    >
                                        {t("healthClearLaneFilter")}
                                    </Button>
                                )}
                            </Stack>
                        ) : correlatedGroups.length === 0 && (
                            <Box
                                data-testid="diagnostics-nominal-empty"
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.25,
                                    px: 1.75,
                                    py: 1.25,
                                    borderRadius: 1.5,
                                    border: "1px solid",
                                    borderColor: "success.main",
                                    bgcolor: (tTheme) =>
                                        tTheme.palette.mode === "dark"
                                            ? "rgba(46, 125, 50, 0.14)"
                                            : "rgba(46, 125, 50, 0.06)",
                                }}
                            >
                                <CheckCircleOutlineRounded color="success" aria-hidden="true"/>
                                <Box>
                                    <Typography variant="body2" fontWeight={700}>
                                        {t("diagNoActiveIndicatorsTitle")}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {t("diagNoActiveIndicatorsSubtitle")}
                                    </Typography>
                                </Box>
                            </Box>
                        )
                    ) : effectiveGroupMode === "flat" ? (
                        <Stack spacing={1}>
                            {visibleIndicators.map(renderIndicatorRow)}
                        </Stack>
                    ) : (
                        <Stack spacing={1.25}>
                            {groupedIndicators.map((group) => {
                                const groupSev = severityMeta(highestSeverity(group.items));
                                const groupSlug = sanitizeTargetForTestId(group.key);
                                const countLabel = effectiveGroupMode === "by_type"
                                    ? t("diagGroupTargetsCount", {count: group.items.length})
                                    : t("diagGroupIssuesCount", {count: group.items.length});
                                return (
                                    <details
                                        key={group.key}
                                        open={isGroupExpanded(group.key)}
                                        onToggle={(event) => {
                                            if (event.target !== event.currentTarget) return;
                                            const nextOpen = event.currentTarget.open;
                                            setOpenGroupOverrides((prev) => ({
                                                ...prev,
                                                [group.key]: nextOpen,
                                            }));
                                        }}
                                        className="oscar-dtc-group"
                                        data-testid={`dtc-group-${groupSlug}`}
                                        style={{
                                            "--dtc-divider-color": theme.palette.divider,
                                            "--dtc-group-bg": theme.palette.mode === "dark"
                                                ? "rgba(255, 255, 255, 0.02)"
                                                : "rgba(15, 23, 42, 0.018)",
                                            "--dtc-focus-color": theme.palette.primary.main,
                                        } as React.CSSProperties}
                                    >
                                        <summary className="oscar-dtc-group-summary">
                                            <Chip
                                                size="small"
                                                color={groupSev.color}
                                                variant="outlined"
                                                icon={groupSev.icon}
                                                label={groupSev.label}
                                                sx={{fontWeight: 700}}
                                            />
                                            <Typography
                                                component="span"
                                                variant="subtitle2"
                                                fontWeight={700}
                                                sx={effectiveGroupMode === "by_type" ? {fontFamily: "monospace"} : undefined}
                                            >
                                                {group.label}
                                            </Typography>
                                            <Typography component="span" variant="caption" color="text.secondary">
                                                {`· ${countLabel}`}
                                            </Typography>
                                        </summary>
                                        <div className="oscar-dtc-group-body">
                                            <Stack spacing={1}>
                                                {group.items.map(renderIndicatorRow)}
                                            </Stack>
                                        </div>
                                    </details>
                                );
                            })}
                        </Stack>
                    )}

                    {/* Fleet Health Matrix Heatmap (full mode only) */}
                    {showFleetMatrix && (
                        <FleetHealthMatrixHeatmap matrix={data.fleetMatrix}/>
                    )}

                    {/* Mobile Units Health Strip (full mode only) */}
                    {showMobileStrip && (
                        <MobileHealthStrip units={data.mobileUnits ?? []}/>
                    )}

                    {/* Host Hardware Health Card (full mode only) */}
                    {showHostCard && (
                        <HostHardwareHealthCard snapshot={data.hostSnapshot}/>
                    )}

                    {/* Collapsible read-only Assessment Rules & Advisors introspection panel (full mode only) */}
                    {showRulesPanel && (
                        <AssessmentRulesPanel advisors={data.advisors ?? []}/>
                    )}

                    {/* Quiet historical rollup archive completion footer (full mode only) */}
                    {showBackfillFooter && (
                        <HistoricalBackfillFooter
                            backfill={data.backfill}
                            isAdmin={isAdmin}
                            actionPending={internalHook.backfillActionPending}
                            actionError={internalHook.backfillActionError}
                            onControlAction={isAdmin ? internalHook.handleBackfillAction : undefined}
                        />
                    )}
                </Stack>
            </Paper>

            {!isExternallyControlled && (
                <div
                    className="oscar-backfill-sr-only"
                    role="status"
                    aria-live="polite"
                    data-testid="subsystem-health-backfill-live-status"
                >
                    {internalHook.backfillStatusAnnouncement}
                </div>
            )}

            {/* Acknowledge / Snooze / Dismiss / Resolve Dialog */}
            <Dialog
                open={Boolean(ackTarget)}
                onClose={closeAckDialog}
                maxWidth="sm"
                fullWidth
                aria-labelledby={ackDialogTitleId}
                data-testid="dtc-acknowledge-dialog"
            >
                <DialogTitle id={ackDialogTitleId}>
                    {ackTarget
                        ? `${t("diagAckDialogTitle")} — ${ackTarget.dtcCode} (${ackTarget.targetLabel})`
                        : t("diagAckDialogTitle")}
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2} sx={{pt: 0.5}}>
                        <FormControl size="small" fullWidth>
                            <InputLabel id={`${ackActionSelectId}-label`}>
                                {t("diagAckActionLabel")}
                            </InputLabel>
                            <Select
                                labelId={`${ackActionSelectId}-label`}
                                id={ackActionSelectId}
                                label={t("diagAckActionLabel")}
                                value={ackAction}
                                onChange={(e) => setAckAction(e.target.value as DiagnosticAckAction)}
                                SelectDisplayProps={{"aria-describedby": ackActionHelperId}}
                                data-testid="dtc-ack-action-select"
                            >
                                {ACK_ACTIONS.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value} data-testid={`dtc-ack-option-${opt.value}`}>
                                        {t(opt.labelKey)}
                                    </MenuItem>
                                ))}
                            </Select>
                            <FormHelperText
                                id={ackActionHelperId}
                                data-testid="dtc-ack-action-helper"
                                sx={{mx: 0, mt: 0.75}}
                            >
                                {t(selectedAckHelperKey)}
                            </FormHelperText>
                        </FormControl>

                        <TextField
                            size="small"
                            fullWidth
                            multiline
                            minRows={2}
                            label={t("diagAckNoteLabel")}
                            placeholder={t("diagAckNotePlaceholder")}
                            value={ackNote}
                            onChange={(e) => setAckNote(e.target.value)}
                            inputProps={{maxLength: 500, "data-testid": "dtc-ack-note-input"}}
                        />

                        <FormControlLabel
                            control={
                                <Checkbox
                                    size="small"
                                    checked={ackCreateAnnotation}
                                    onChange={(e) => setAckCreateAnnotation(e.target.checked)}
                                    data-testid="dtc-ack-create-annotation-checkbox"
                                />
                            }
                            label={t("diagAckCreateServiceAnnotation")}
                        />

                        {ackCreateAnnotation && (
                            <FormControl size="small" fullWidth>
                                <InputLabel id={`${ackServiceCategoryId}-label`}>
                                    {t("diagServiceCategoryLabel")}
                                </InputLabel>
                                <Select
                                    labelId={`${ackServiceCategoryId}-label`}
                                    id={ackServiceCategoryId}
                                    label={t("diagServiceCategoryLabel")}
                                    value={ackServiceCategory}
                                    onChange={(e) => setAckServiceCategory(e.target.value as ServiceAnnotationCategory)}
                                    data-testid="dtc-ack-service-category-select"
                                >
                                    {SERVICE_CATEGORIES.map((cat) => (
                                        <MenuItem key={cat.value} value={cat.value}>
                                            {t(cat.labelKey)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {ackError && (
                            <Alert severity="error" role="alert">
                                {ackError}
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button type="button" onClick={closeAckDialog} disabled={ackSubmitting}>
                        {t("cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="contained"
                        disabled={ackSubmitting}
                        onClick={() => void handleAckSubmit()}
                        data-testid="dtc-ack-submit-btn"
                    >
                        {ackSubmitting ? t("saving") : t("save")}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Admin-only Voluntary Fleet Reliability Export Dialog */}
            {isAdmin && (
                <FleetReliabilityExportDialog
                    open={exportDialogOpen}
                    onClose={() => setExportDialogOpen(false)}
                />
            )}
        </Box>
    );
}
