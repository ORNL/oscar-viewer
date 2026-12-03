"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React, {useCallback, useContext, useEffect, useId, useMemo, useRef, useState} from "react";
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
    WarningAmberRounded,
    WaterDropRounded,
} from "@mui/icons-material";
import {useLanguage} from "@/app/contexts/LanguageContext";
import {getIntlLocale} from "@/app/utils/LocaleUtils";
import {DataSourceContext} from "@/app/contexts/DataSourceContext";
import {
    acknowledgeDiagnosticIndicator,
    type ActiveWeatherNotice,
    type BackfillControlAction,
    type BackfillState,
    controlDiagnosticsBackfill,
    type DiagnosticAckAction,
    type DiagnosticDomain,
    type DiagnosticIndicator,
    type DiagnosticSeverity,
    fetchSubsystemDiagnosticsSafe,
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

export interface SubsystemDiagnosticsConsoleProps {
    /** Optional preloaded diagnostics snapshot (bypasses initial network fetch when supplied). */
    initialData?: SubsystemDiagnosticsResponse | null;
    /** Controls whether network polling is active when `initialData` is not supplied. */
    enabled?: boolean;
    /** True when the current user has admin privileges (enables Voluntary Fleet Reliability Export). */
    isAdmin?: boolean;
    /** True when the current user can acknowledge / snooze / resolve indicators (operator or admin). */
    canAcknowledge?: boolean;
    /** Optional compact mode for custom dashboard widgets. */
    compact?: boolean;
    /** Optional operational view scope key. */
    activeViewKey?: string | null;
}

const POLL_INTERVAL_MS = 60_000;
const BACKFILL_POLL_INTERVAL_MS = 7_000;

const ACK_ACTIONS: ReadonlyArray<{value: DiagnosticAckAction; labelKey: string; helperKey: string}> = [
    {value: "SNOOZE_24H", labelKey: "diagAckSnooze24h", helperKey: "diagAckHelperSnooze"},
    {value: "SNOOZE_7D", labelKey: "diagAckSnooze7d", helperKey: "diagAckHelperSnooze"},
    {value: "SNOOZE_30D", labelKey: "diagAckSnooze30d", helperKey: "diagAckHelperSnooze"},
    {value: "DEFER_FOR_MAINTENANCE", labelKey: "diagAckDeferMaintenance", helperKey: "diagAckHelperDeferMaintenance"},
    {value: "DISMISS_AT_BASELINE", labelKey: "diagAckDismissAtBaseline", helperKey: "diagAckHelperDismissAtBaseline"},
    {value: "RESOLVE", labelKey: "diagAckResolve", helperKey: "diagAckHelperResolve"},
    {value: "REOPEN", labelKey: "diagAckReopen", helperKey: "diagAckHelperReopen"},
];

function isIndicatorOpenOnHealth(state: DiagnosticIndicator["state"]): boolean {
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

    const width = 220;
    const height = 56;
    const padX = 6;
    const padY = 6;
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
                {medianPairs.length >= 2 && (
                    <polyline
                        fill="none"
                        stroke={medianStroke}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        points={toPoints(medianPairs)}
                    />
                )}
                {lanePairs.length >= 2 && (
                    <polyline
                        fill="none"
                        stroke={laneStroke}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={toPoints(lanePairs)}
                    />
                )}
            </svg>
            <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="flex-end" sx={{mt: 0.25}}>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box component="span" sx={{width: 12, height: 2, bgcolor: laneStroke, display: "inline-block"}}/>
                    <Typography variant="caption" color="text.secondary">{laneLegend}</Typography>
                </Stack>
                {medianPairs.length >= 2 && (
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
    enabled = true,
    isAdmin = false,
    canAcknowledge = false,
    compact = false,
    activeViewKey: propViewKey,
}: SubsystemDiagnosticsConsoleProps) {
    const {language, t} = useLanguage();
    const intlLocale = getIntlLocale(language);
    const dataSourceCtx = useContext(DataSourceContext);
    const effectiveViewKey = propViewKey !== undefined ? propViewKey : (dataSourceCtx?.activeViewKey ?? null);
    const scopedHref = dataSourceCtx?.scopedHref ?? ((path: string) => path);
    const ackDialogTitleId = useId();
    const ackActionSelectId = useId();
    const ackServiceCategoryId = useId();

    const [domain, setDomain] = useState<DiagnosticDomain>("ALL");
    const [includeDismissed, setIncludeDismissed] = useState(false);
    const [data, setData] = useState<SubsystemDiagnosticsResponse | null>(initialData ?? null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [exportDialogOpen, setExportDialogOpen] = useState(false);

    // Acknowledge / Snooze / Resolve dialog state
    const [ackTarget, setAckTarget] = useState<DiagnosticIndicator | null>(null);
    const [ackAction, setAckAction] = useState<DiagnosticAckAction>("SNOOZE_7D");
    const [ackNote, setAckNote] = useState("");
    const [ackCreateAnnotation, setAckCreateAnnotation] = useState(false);
    const [ackServiceCategory, setAckServiceCategory] = useState<ServiceAnnotationCategory>("CALIBRATION");
    const [ackSubmitting, setAckSubmitting] = useState(false);
    const [ackError, setAckError] = useState<string | null>(null);

    // Historical rollup backfill admin controls & polite completion announcement
    const [backfillActionPending, setBackfillActionPending] = useState(false);
    const [backfillActionError, setBackfillActionError] = useState<string | null>(null);
    const [backfillStatusAnnouncement, setBackfillStatusAnnouncement] = useState("");
    const prevBackfillStateRef = useRef<BackfillState | null>(initialData?.backfill?.state ?? null);

    const hasControlledInitial = initialData !== undefined;

    useEffect(() => {
        if (initialData !== undefined) {
            setData(initialData);
        }
    }, [initialData]);

    const fetchDiagnostics = useCallback(async (
        nextDomain: DiagnosticDomain,
        nextIncludeDismissed: boolean,
        signal?: AbortSignal,
    ) => {
        setIsRefreshing(true);
        const payload = await fetchSubsystemDiagnosticsSafe({
            domain: nextDomain,
            view: effectiveViewKey,
            includeDismissed: nextIncludeDismissed,
            windowDays: 30,
            signal,
            priority: "low",
        });
        if (!signal?.aborted) {
            if (payload) {
                setData(payload);
            }
            setIsRefreshing(false);
        }
    }, [effectiveViewKey]);

    useEffect(() => {
        if (!enabled) {
            return;
        }
        // When initialData was provided (e.g. component tests), skip the automatic mount fetch
        // unless the user switches includeDismissed or triggers manual refresh.
        if (hasControlledInitial && !includeDismissed && domain === "ALL") {
            return;
        }
        if (hasControlledInitial) {
            return;
        }
        let active = true;
        let inFlight: AbortController | null = null;

        const poll = async () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden") {
                return;
            }
            inFlight?.abort();
            const controller = new AbortController();
            inFlight = controller;
            const payload = await fetchSubsystemDiagnosticsSafe({
                domain,
                view: effectiveViewKey,
                includeDismissed,
                windowDays: 30,
                signal: controller.signal,
                priority: "low",
            });
            if (active && !controller.signal.aborted) {
                setData(payload);
            }
        };

        void poll();
        const timer = window.setInterval(() => {
            void poll();
        }, POLL_INTERVAL_MS);

        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                void poll();
            }
        };
        if (typeof document !== "undefined") {
            document.addEventListener("visibilitychange", handleVisibility);
        }

        return () => {
            active = false;
            inFlight?.abort();
            window.clearInterval(timer);
            if (typeof document !== "undefined") {
                document.removeEventListener("visibilitychange", handleVisibility);
            }
        };
    }, [domain, effectiveViewKey, enabled, hasControlledInitial, includeDismissed]);

    const backfillState = data?.backfill?.state ?? null;
    const backfillMonthsCompleted = data?.backfill?.monthsCompleted ?? 0;
    const isBackfillRunning = backfillState === "RUNNING";

    // Soft background polling while historical rollup backfill is RUNNING;
    // stops cleanly on unmount or once COMPLETED / PAUSED / FAILED.
    useEffect(() => {
        if (!enabled || hasControlledInitial || !isBackfillRunning) {
            return;
        }
        let active = true;
        let inFlight: AbortController | null = null;

        const softPoll = async () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden") {
                return;
            }
            inFlight?.abort();
            const controller = new AbortController();
            inFlight = controller;
            const payload = await fetchSubsystemDiagnosticsSafe({
                domain,
                view: effectiveViewKey,
                includeDismissed,
                windowDays: 30,
                signal: controller.signal,
                priority: "low",
            });
            if (active && !controller.signal.aborted && payload) {
                setData(payload);
            }
        };

        const timer = window.setInterval(() => {
            void softPoll();
        }, BACKFILL_POLL_INTERVAL_MS);

        return () => {
            active = false;
            inFlight?.abort();
            window.clearInterval(timer);
        };
    }, [domain, effectiveViewKey, enabled, hasControlledInitial, includeDismissed, isBackfillRunning]);

    useEffect(() => {
        const previous = prevBackfillStateRef.current;
        if (previous === "RUNNING" && backfillState === "COMPLETED") {
            setBackfillStatusAnnouncement(
                t("diagBackfillCompletedAnnouncement", {months: backfillMonthsCompleted}),
            );
        } else if (backfillState === "RUNNING") {
            setBackfillStatusAnnouncement("");
        }
        if (previous !== backfillState) {
            setBackfillActionError(null);
        }
        prevBackfillStateRef.current = backfillState;
    }, [backfillMonthsCompleted, backfillState, t]);

    const handleBackfillAction = useCallback(async (action: BackfillControlAction) => {
        if (!isAdmin) return;
        setBackfillActionPending(true);
        setBackfillActionError(null);
        try {
            const updated = await controlDiagnosticsBackfill(action);
            setData((prev) => (prev ? {...prev, backfill: updated} : prev));
        } catch (err) {
            setBackfillActionError(
                err instanceof Error ? err.message : t("diagBackfillActionFailed"),
            );
        } finally {
            setBackfillActionPending(false);
        }
    }, [isAdmin, t]);

    const advisorNames = useMemo(() => {
        const map = new Map<string, string>();
        for (const adv of data?.advisors ?? []) {
            map.set(adv.advisorId, adv.displayName);
        }
        return map;
    }, [data?.advisors]);

    const allIndicators = useMemo(() => data?.indicators ?? [], [data?.indicators]);

    const visibleIndicators = useMemo(() => {
        return allIndicators.filter((ind) => {
            if (!includeDismissed && !isIndicatorOpenOnHealth(ind.state)) {
                return false;
            }
            if (domain !== "ALL" && String(ind.domain).toUpperCase() !== domain) {
                return false;
            }
            return true;
        });
    }, [allIndicators, domain, includeDismissed]);

    const domainCounts = useMemo(() => {
        const openList = allIndicators.filter((ind) => includeDismissed || isIndicatorOpenOnHealth(ind.state));
        return {
            ALL: openList.length,
            SENSORS: openList.filter((i) => String(i.domain).toUpperCase() === "SENSORS").length,
            NETWORK: openList.filter((i) => String(i.domain).toUpperCase() === "NETWORK").length,
            HOST: openList.filter((i) => String(i.domain).toUpperCase() === "HOST").length,
        };
    }, [allIndicators, includeDismissed]);

    if (!data) {
        return null;
    }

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
            setData((prev) => {
                if (!prev) return prev;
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
                    border: "error.main",
                };
            case "MAINTENANCE":
                return {
                    color: "warning" as const,
                    label: t("diagSeverityMaintenance"),
                    icon: <WarningAmberRounded fontSize="small" aria-hidden="true"/>,
                    border: "warning.main",
                };
            default:
                return {
                    color: "info" as const,
                    label: t("diagSeverityAdvisory"),
                    icon: <InfoRounded fontSize="small" aria-hidden="true"/>,
                    border: "info.main",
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

    const correlatedGroups = domain === "ALL" || domain === "NETWORK"
        ? (data.correlatedOutageGroups ?? [])
        : [];

    const showFleetMatrix = !compact && (domain === "ALL" || domain === "SENSORS");
    const showMobileStrip = !compact && (domain === "ALL" || domain === "SENSORS");
    const showHostCard = !compact && (domain === "ALL" || domain === "HOST");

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

                            {!hasControlledInitial && (
                                <Button
                                    type="button"
                                    size="small"
                                    variant="text"
                                    startIcon={<RefreshRounded fontSize="small" aria-hidden="true"/>}
                                    disabled={isRefreshing}
                                    onClick={() => void fetchDiagnostics(domain, includeDismissed)}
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

                    {/* Domain Tabs (single row, scrollable when narrow per tabs accessibility guidance) */}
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
                    <HistoricalBackfillBanner
                        backfill={data.backfill}
                        isAdmin={isAdmin}
                        compact={compact}
                        actionPending={backfillActionPending}
                        actionError={backfillActionError}
                        onControlAction={isAdmin ? handleBackfillAction : undefined}
                    />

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

                    {/* Active/filtered DTC Check-Engine cards or uncluttered nominal state */}
                    {visibleIndicators.length === 0 ? (
                        correlatedGroups.length === 0 && (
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
                                    bgcolor: (theme) =>
                                        theme.palette.mode === "dark"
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
                    ) : (
                        <Stack spacing={1.5}>
                            {visibleIndicators.map((ind) => {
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

                                return (
                                    <Paper
                                        key={ind.indicatorId}
                                        component="article"
                                        variant="outlined"
                                        data-testid={`dtc-card-${ind.dtcCode}-${targetSlug}`}
                                        sx={{
                                            p: 1.75,
                                            borderColor: isActive ? sev.border : "divider",
                                            borderInlineStartWidth: 4,
                                            ...(isDeferred
                                                ? {
                                                    borderInlineStartColor: "info.main",
                                                    bgcolor: (theme) =>
                                                        theme.palette.mode === "dark"
                                                            ? "rgba(41, 182, 246, 0.06)"
                                                            : "rgba(2, 136, 209, 0.03)",
                                                }
                                                : {}),
                                            opacity: isActive ? 1 : isDeferred ? 0.94 : 0.82,
                                        }}
                                    >
                                        <Stack spacing={1.25}>
                                            {/* Card top bar */}
                                            <Stack
                                                direction={{xs: "column", md: "row"}}
                                                spacing={1.25}
                                                justifyContent="space-between"
                                                alignItems={{xs: "flex-start", md: "flex-start"}}
                                            >
                                                <Stack spacing={0.75} sx={{minInlineSize: 0, flexGrow: 1}}>
                                                    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                                                        <Chip
                                                            size="small"
                                                            color={sev.color}
                                                            variant={isActive ? "filled" : "outlined"}
                                                            icon={sev.icon}
                                                            label={sev.label}
                                                            sx={{fontWeight: 700}}
                                                        />
                                                        <Chip
                                                            size="small"
                                                            variant="outlined"
                                                            label={ind.dtcCode}
                                                            sx={{fontFamily: "monospace", fontWeight: 700}}
                                                        />
                                                        <Typography variant="subtitle1" component="h3" fontWeight={700}>
                                                            {ind.targetLabel}
                                                        </Typography>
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
                                                        {!isActive && (
                                                            <Chip
                                                                size="small"
                                                                color={isDeferred ? "info" : "default"}
                                                                variant={isDeferred ? "outlined" : "filled"}
                                                                icon={isDeferred ? <BuildCircleRounded fontSize="small" aria-hidden="true"/> : undefined}
                                                                label={stateLabel(ind.state)}
                                                                data-testid={isDeferred ? "dtc-state-deferred-maintenance" : undefined}
                                                                sx={isDeferred ? {fontWeight: 600} : undefined}
                                                            />
                                                        )}
                                                    </Stack>

                                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {t("diagIndicatorMetaLine", {
                                                                count: ind.occurrenceCount,
                                                                days: ind.windowDays,
                                                                first: formatTimestamp(ind.firstSeenAt, intlLocale),
                                                                last: formatTimestamp(ind.lastSeenAt, intlLocale),
                                                            })}
                                                        </Typography>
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

                                            {/* Footer links & RBAC Acknowledge button */}
                                            <Stack
                                                direction="row"
                                                spacing={1}
                                                alignItems="center"
                                                justifyContent="space-between"
                                                flexWrap="wrap"
                                                useFlexGap
                                                sx={{pt: 0.5}}
                                            >
                                                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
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

                                                {canAcknowledge && (
                                                    <Button
                                                        type="button"
                                                        size="small"
                                                        variant="outlined"
                                                        startIcon={<TuneRounded fontSize="small" aria-hidden="true"/>}
                                                        onClick={() => openAckDialog(ind)}
                                                        data-testid="dtc-acknowledge-btn"
                                                        aria-label={`${t("diagAcknowledgeActionBtn")} — ${ind.dtcCode} ${ind.targetLabel}`}
                                                        sx={{textTransform: "none"}}
                                                    >
                                                        {t("diagAcknowledgeActionBtn")}
                                                    </Button>
                                                )}
                                            </Stack>
                                        </Stack>
                                    </Paper>
                                );
                            })}
                        </Stack>
                    )}

                    {/* Fleet Health Matrix Heatmap */}
                    {showFleetMatrix && (
                        <FleetHealthMatrixHeatmap matrix={data.fleetMatrix}/>
                    )}

                    {/* Mobile Units Health Strip */}
                    {showMobileStrip && (
                        <MobileHealthStrip units={data.mobileUnits ?? []}/>
                    )}

                    {/* Host Hardware Health Card */}
                    {showHostCard && (
                        <HostHardwareHealthCard snapshot={data.hostSnapshot}/>
                    )}

                    {/* Collapsible read-only Assessment Rules & Advisors introspection panel */}
                    {!compact && (
                        <AssessmentRulesPanel advisors={data.advisors ?? []}/>
                    )}

                    {/* Quiet historical rollup archive completion footer (COMPLETED & monthsTotal > 0) */}
                    <HistoricalBackfillFooter
                        backfill={data.backfill}
                        isAdmin={isAdmin}
                        actionPending={backfillActionPending}
                        actionError={backfillActionError}
                        onControlAction={isAdmin ? handleBackfillAction : undefined}
                    />
                </Stack>
            </Paper>

            <div
                className="oscar-backfill-sr-only"
                role="status"
                aria-live="polite"
                data-testid="subsystem-health-backfill-live-status"
            >
                {backfillStatusAnnouncement}
            </div>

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
