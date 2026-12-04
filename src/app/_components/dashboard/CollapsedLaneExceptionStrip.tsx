"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React, {useContext, useEffect, useId, useMemo, useState} from "react";
import {
    Box,
    Button,
    Chip,
    Divider,
    Link as MuiLink,
    List,
    ListItem,
    ListItemText,
    Paper,
    Popover,
    Stack,
    Typography,
} from "@mui/material";
import {
    BuildRounded,
    CheckCircleOutlineRounded,
    ExpandMoreRounded,
    GppMaybeRounded,
    MonitorHeartRounded,
    NotificationsActiveRounded,
    OpenInNewRounded,
    SensorsOffRounded,
    VideocamOffRounded,
} from "@mui/icons-material";
import {useLanguage} from "@/app/contexts/LanguageContext";
import {DataSourceContext} from "@/app/contexts/DataSourceContext";
import type {ActiveLiveAlarm} from "@/lib/state/EventDataSlice";
import {
    type AffectedSummaryItem,
    type ExceptionStripSummary,
    fetchSubsystemDiagnosticsSafe,
} from "@/lib/data/oscar/SubsystemDiagnosticsApi";
import "@/app/_components/GlobalActiveAlarmBanner.css";

type PillCategory = "cameras" | "rpms" | "tampers" | "maintenance";

export interface CollapsedLaneExceptionStripProps {
    onExpand: () => void;
    /** Optional preloaded exception summary (skips network polling when provided). */
    exceptionStrip?: ExceptionStripSummary | null;
    /** Optional total lane count hint shown next to the Lane Status label. */
    laneCount?: number;
    /** Optional active live radiation alarms surfaced ahead of subsystem exception pills. */
    activeLiveAlarms?: ActiveLiveAlarm[];
    /** Optional callback invoked before navigating to a lane link (e.g. to sync Redux currentLane). */
    onSelectLane?: (laneName: string) => void;
    /** Controls whether internal polling is enabled when `exceptionStrip` prop is omitted. */
    fetchEnabled?: boolean;
}

const POLL_INTERVAL_MS = 30_000;

function matchesCategory(item: AffectedSummaryItem, category: PillCategory): boolean {
    const normalizedType = String(item.type ?? "").toUpperCase();
    switch (category) {
        case "cameras":
            return normalizedType === "CAMERA_DOWN";
        case "rpms":
            return normalizedType === "RPM_OFFLINE";
        case "tampers":
            return normalizedType === "TAMPER_ACTIVE";
        case "maintenance":
            return normalizedType === "MAINTENANCE_DTC"
                || (normalizedType !== "CAMERA_DOWN"
                    && normalizedType !== "RPM_OFFLINE"
                    && normalizedType !== "TAMPER_ACTIVE");
    }
}

export default function CollapsedLaneExceptionStrip({
    onExpand,
    exceptionStrip: controlledStrip,
    laneCount,
    activeLiveAlarms = [],
    onSelectLane,
    fetchEnabled = true,
}: CollapsedLaneExceptionStripProps) {
    const {t} = useLanguage();
    const dataSourceCtx = useContext(DataSourceContext);
    const activeViewKey = dataSourceCtx?.activeViewKey ?? null;
    const scopedHref = dataSourceCtx?.scopedHref ?? ((path: string) => path);
    const popoverId = useId();

    const [fetchedStrip, setFetchedStrip] = useState<ExceptionStripSummary | null>(null);
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [activeCategory, setActiveCategory] = useState<PillCategory | null>(null);

    const isControlled = controlledStrip !== undefined;

    useEffect(() => {
        if (isControlled || !fetchEnabled) {
            return;
        }
        let active = true;
        let inFlight: AbortController | null = null;

        const load = async () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden") {
                return;
            }
            inFlight?.abort();
            const controller = new AbortController();
            inFlight = controller;
            const payload = await fetchSubsystemDiagnosticsSafe({
                domain: "ALL",
                view: activeViewKey,
                includeDismissed: false,
                windowDays: 30,
                signal: controller.signal,
                priority: "low",
            });
            if (active && !controller.signal.aborted) {
                setFetchedStrip(payload?.exceptionStrip ?? null);
            }
        };

        void load();
        const timer = window.setInterval(() => {
            void load();
        }, POLL_INTERVAL_MS);

        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                void load();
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
    }, [activeViewKey, fetchEnabled, isControlled]);

    const strip = isControlled ? controlledStrip : fetchedStrip;

    const camerasDown = strip?.camerasDown ?? 0;
    const rpmsOffline = strip?.rpmsOffline ?? 0;
    const tampersActive = strip?.tampersActive ?? 0;
    const activeMaintenanceCount = strip?.activeMaintenanceCount ?? 0;
    const criticalMaintenanceCount = strip?.criticalMaintenanceCount ?? 0;
    const hasActiveLiveAlarms = activeLiveAlarms.length > 0;
    const hasAnyIssue = hasActiveLiveAlarms || camerasDown > 0 || rpmsOffline > 0 || tampersActive > 0 || activeMaintenanceCount > 0;

    const popoverItems = useMemo(() => {
        if (!activeCategory || !strip?.affectedSummary) {
            return [];
        }
        return strip.affectedSummary.filter((item) => matchesCategory(item, activeCategory));
    }, [activeCategory, strip]);

    const openPopover = (category: PillCategory, event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
        setActiveCategory(category);
    };

    const closePopover = () => {
        setAnchorEl(null);
        setActiveCategory(null);
    };

    const popoverTitle = useMemo(() => {
        switch (activeCategory) {
            case "cameras":
                return t("diagExceptionCamerasDownTitle");
            case "rpms":
                return t("diagExceptionRpmsOfflineTitle");
            case "tampers":
                return t("diagExceptionTampersActiveTitle");
            case "maintenance":
                return t("diagExceptionMaintenanceTitle");
            default:
                return t("diagSubsystemHealthTitle");
        }
    }, [activeCategory, t]);

    const healthHref = scopedHref("/health?tab=issues");

    const buildLaneHref = (label: string) => {
        const base = scopedHref("/lane-view");
        const separator = base.includes("?") ? "&" : "?";
        return `${base}${separator}name=${encodeURIComponent(label)}`;
    };

    const pillButtonSx = {
        textTransform: "none",
        fontWeight: 600,
        borderRadius: "999px",
        px: 1.25,
        py: 0.25,
        minBlockSize: "28px",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
        "@media (pointer: coarse)": {
            minBlockSize: "44px",
            px: 1.5,
        },
        "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: "2px",
        },
        "@media (forced-colors: active)": {
            border: "1px solid ButtonText",
        },
    } as const;

    const popoverOpen = Boolean(anchorEl && activeCategory);

    return (
        <Paper
            variant="outlined"
            data-testid="collapsed-lane-exception-strip"
            sx={{
                px: 1.5,
                py: 0.75,
                borderColor: hasActiveLiveAlarms ? "error.main" : hasAnyIssue ? "warning.main" : "divider",
                borderInlineStartWidth: hasAnyIssue ? 4 : 1,
            }}
        >
            <Stack
                direction={{xs: "column", sm: "row"}}
                spacing={1}
                alignItems={{xs: "flex-start", sm: "center"}}
                justifyContent="space-between"
                useFlexGap
                flexWrap="wrap"
            >
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <MonitorHeartRounded fontSize="small" color="action" aria-hidden="true"/>
                    <Typography variant="subtitle2" fontWeight={700} component="span">
                        {t("laneStatus")}
                    </Typography>
                    {typeof laneCount === "number" && laneCount > 0 && (
                        <Typography variant="caption" color="text.secondary" component="span">
                            {t("diagLaneCountCompact", {count: laneCount})}
                        </Typography>
                    )}

                    {activeLiveAlarms.map((alarm) => (
                        <Button
                            key={`live-alarm-${alarm.laneName}`}
                            component="a"
                            href={buildLaneHref(alarm.laneName)}
                            size="small"
                            variant="contained"
                            color="error"
                            className="oscar-lane-alarm-pulsing"
                            startIcon={<NotificationsActiveRounded fontSize="small" aria-hidden="true"/>}
                            onClick={() => onSelectLane?.(alarm.laneName)}
                            data-testid={`exception-pill-active-alarm-${alarm.laneName}`}
                            sx={pillButtonSx}
                        >
                            {`${t("alarmBadgeShort")}: ${alarm.laneName}`}
                        </Button>
                    ))}

                    {strip && !hasAnyIssue && (
                        <Chip
                            size="small"
                            color="success"
                            variant="outlined"
                            icon={<CheckCircleOutlineRounded fontSize="small" aria-hidden="true"/>}
                            label={t("diagAllSubsystemsNominal")}
                            data-testid="exception-pill-nominal"
                            sx={{
                                fontWeight: 500,
                                opacity: 0.9,
                                "@media (forced-colors: active)": {
                                    borderColor: "CanvasText",
                                },
                            }}
                        />
                    )}

                    {camerasDown > 0 && (
                        <Button
                            type="button"
                            size="small"
                            variant="contained"
                            color="error"
                            startIcon={<VideocamOffRounded fontSize="small" aria-hidden="true"/>}
                            aria-haspopup="dialog"
                            aria-expanded={popoverOpen && activeCategory === "cameras"}
                            aria-controls={popoverOpen && activeCategory === "cameras" ? popoverId : undefined}
                            onClick={(e) => openPopover("cameras", e)}
                            data-testid="exception-pill-cameras"
                            sx={pillButtonSx}
                        >
                            {t("diagExceptionCamerasPill", {count: camerasDown})}
                        </Button>
                    )}

                    {rpmsOffline > 0 && (
                        <Button
                            type="button"
                            size="small"
                            variant="contained"
                            color="error"
                            startIcon={<SensorsOffRounded fontSize="small" aria-hidden="true"/>}
                            aria-haspopup="dialog"
                            aria-expanded={popoverOpen && activeCategory === "rpms"}
                            aria-controls={popoverOpen && activeCategory === "rpms" ? popoverId : undefined}
                            onClick={(e) => openPopover("rpms", e)}
                            data-testid="exception-pill-rpms"
                            sx={pillButtonSx}
                        >
                            {t("diagExceptionRpmsPill", {count: rpmsOffline})}
                        </Button>
                    )}

                    {tampersActive > 0 && (
                        <Button
                            type="button"
                            size="small"
                            variant="contained"
                            color="warning"
                            startIcon={<GppMaybeRounded fontSize="small" aria-hidden="true"/>}
                            aria-haspopup="dialog"
                            aria-expanded={popoverOpen && activeCategory === "tampers"}
                            aria-controls={popoverOpen && activeCategory === "tampers" ? popoverId : undefined}
                            onClick={(e) => openPopover("tampers", e)}
                            data-testid="exception-pill-tampers"
                            sx={pillButtonSx}
                        >
                            {t("diagExceptionTampersPill", {count: tampersActive})}
                        </Button>
                    )}

                    {activeMaintenanceCount > 0 && (
                        <Button
                            type="button"
                            size="small"
                            variant="contained"
                            color={criticalMaintenanceCount > 0 ? "error" : "warning"}
                            startIcon={<BuildRounded fontSize="small" aria-hidden="true"/>}
                            aria-haspopup="dialog"
                            aria-expanded={popoverOpen && activeCategory === "maintenance"}
                            aria-controls={popoverOpen && activeCategory === "maintenance" ? popoverId : undefined}
                            onClick={(e) => openPopover("maintenance", e)}
                            data-testid="exception-pill-maintenance"
                            sx={pillButtonSx}
                        >
                            {t("diagExceptionMaintenancePill", {count: activeMaintenanceCount})}
                        </Button>
                    )}
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        endIcon={<ExpandMoreRounded fontSize="small" aria-hidden="true"/>}
                        onClick={onExpand}
                        data-testid="collapsed-lane-expand-btn"
                        sx={{
                            textTransform: "none",
                            whiteSpace: "nowrap",
                            minBlockSize: "28px",
                            "@media (pointer: coarse)": {
                                minBlockSize: "44px",
                            },
                            "&:focus-visible": {
                                outline: "2px solid",
                                outlineColor: "primary.main",
                                outlineOffset: "2px",
                            },
                        }}
                    >
                        {t("diagExpandLaneStatus")}
                    </Button>
                </Stack>
            </Stack>

            <Popover
                id={popoverId}
                open={popoverOpen}
                anchorEl={anchorEl}
                onClose={closePopover}
                anchorOrigin={{vertical: "bottom", horizontal: "left"}}
                transformOrigin={{vertical: "top", horizontal: "left"}}
                slotProps={{
                    paper: {
                        sx: {
                            p: 1.5,
                            minWidth: 280,
                            maxWidth: 420,
                        },
                        role: "dialog",
                        "aria-label": popoverTitle,
                    },
                }}
                data-testid="collapsed-lane-exception-popover"
            >
                <Stack spacing={1}>
                    <Typography variant="subtitle2" fontWeight={700}>
                        {popoverTitle}
                    </Typography>
                    <Divider/>
                    {popoverItems.length > 0 ? (
                        <List dense disablePadding sx={{maxHeight: 260, overflowY: "auto"}}>
                            {popoverItems.map((item, idx) => {
                                const laneHref = buildLaneHref(item.label);
                                return (
                                    <ListItem
                                        key={`${item.targetUid}-${item.dtcCode ?? item.type}-${idx}`}
                                        disableGutters
                                        secondaryAction={
                                            <Stack direction="row" spacing={0.75} alignItems="center">
                                                <MuiLink
                                                    href={laneHref}
                                                    underline="hover"
                                                    variant="caption"
                                                    fontWeight={600}
                                                    onClick={() => {
                                                        onSelectLane?.(item.label);
                                                        closePopover();
                                                    }}
                                                    data-testid={`exception-popover-lane-link-${item.label}`}
                                                >
                                                    {t("laneView")}
                                                </MuiLink>
                                            </Stack>
                                        }
                                        sx={{pr: 9}}
                                    >
                                        <ListItemText
                                            primary={
                                                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
                                                    <Typography variant="body2" fontWeight={600} component="span">
                                                        {item.label}
                                                    </Typography>
                                                    {item.dtcCode && (
                                                        <Chip
                                                            size="small"
                                                            variant="outlined"
                                                            color={item.severity === "CRITICAL" ? "error" : "warning"}
                                                            label={item.dtcCode}
                                                            sx={{height: 20, fontSize: "0.7rem", fontFamily: "monospace"}}
                                                        />
                                                    )}
                                                </Stack>
                                            }
                                            secondary={item.since ? t("diagSinceLabel", {time: item.since}) : undefined}
                                        />
                                    </ListItem>
                                );
                            })}
                        </List>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            {t("diagExceptionSeeHealthConsole")}
                        </Typography>
                    )}
                    <Divider/>
                    <Box sx={{display: "flex", justifyContent: "flex-end"}}>
                        <Button
                            component="a"
                            href={healthHref}
                            size="small"
                            variant="text"
                            endIcon={<OpenInNewRounded fontSize="small" aria-hidden="true"/>}
                            onClick={closePopover}
                            data-testid="exception-popover-health-link"
                            sx={{textTransform: "none"}}
                        >
                            {t("diagOpenHealthConsole")}
                        </Button>
                    </Box>
                </Stack>
            </Popover>
        </Paper>
    );
}
