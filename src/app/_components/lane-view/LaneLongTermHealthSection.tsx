"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React, {useEffect, useId, useState} from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Collapse,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from "@mui/material";
import {
    BuildRounded,
    ExpandLessRounded,
    ExpandMoreRounded,
    MonitorHeartRounded,
} from "@mui/icons-material";
import {useLanguage} from "@/app/contexts/LanguageContext";
import {
    getCachedSessionInfo,
    subscribeSessionInfo,
} from "@/lib/data/oscar/AuthSessionApi";
import {
    createServiceAnnotation,
    fetchLaneHealthTrendsSafe,
    type LaneHealthTrendsResponse,
    type ServiceAnnotationCategory,
} from "@/lib/data/oscar/SubsystemDiagnosticsApi";
import {
    formatDtcTitle,
    formatEquipmentFamily,
} from "@/lib/data/oscar/diagnosticsI18n";
import LanePeerEnvelopeChart from "./LanePeerEnvelopeChart";
import DiurnalClockHeatmap from "./DiurnalClockHeatmap";
import EventBurstBarcode from "./EventBurstBarcode";

export interface LaneLongTermHealthSectionProps {
    laneUid: string | null | undefined;
    laneLabel: string | null | undefined;
    /** Optional preloaded trends payload (bypasses initial network fetch for component testing). */
    initialTrends?: LaneHealthTrendsResponse | null;
    /** Optional override for RBAC maintenance logging capability (defaults to session role). */
    canLogMaintenance?: boolean;
}

const DAY_RANGES = [7, 30, 90] as const;

const SERVICE_CATEGORIES: ReadonlyArray<{value: ServiceAnnotationCategory; labelKey: string}> = [
    {value: "CALIBRATION", labelKey: "diagServiceCatCalibration"},
    {value: "HARDWARE_REPLACE", labelKey: "diagServiceCatHardwareReplace"},
    {value: "CLEANING_ALIGNMENT", labelKey: "diagServiceCatCleaningAlignment"},
    {value: "NETWORK_FIX", labelKey: "diagServiceCatNetworkFix"},
    {value: "FIRMWARE_UPDATE", labelKey: "diagServiceCatFirmwareUpdate"},
    {value: "OTHER", labelKey: "diagServiceCatOther"},
];

export default function LaneLongTermHealthSection({
    laneUid,
    laneLabel,
    initialTrends,
    canLogMaintenance: canLogProp,
}: LaneLongTermHealthSectionProps) {
    const {t} = useLanguage();
    const dialogTitleId = useId();
    const categorySelectId = useId();

    const [days, setDays] = useState<number>(initialTrends?.days ?? 30);
    const [expanded, setExpanded] = useState<boolean>(true);
    const [trends, setTrends] = useState<LaneHealthTrendsResponse | null>(initialTrends ?? null);
    const [sessionCanEdit, setSessionCanEdit] = useState<boolean>(() => {
        const sess = getCachedSessionInfo();
        return Boolean(sess?.isAdmin || sess?.canAdjudicate);
    });

    const [dialogOpen, setDialogOpen] = useState(false);
    const [serviceCategory, setServiceCategory] = useState<ServiceAnnotationCategory>("CALIBRATION");
    const [serviceSummary, setServiceSummary] = useState("");
    const [serviceTimeUtc, setServiceTimeUtc] = useState(() => new Date().toISOString().slice(0, 16));
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const hasControlledInitial = initialTrends !== undefined;
    const canEdit = canLogProp !== undefined ? canLogProp : sessionCanEdit;

    useEffect(() => {
        if (initialTrends !== undefined) {
            setTrends(initialTrends);
        }
    }, [initialTrends]);

    useEffect(() => {
        return subscribeSessionInfo((sess) => {
            setSessionCanEdit(Boolean(sess?.isAdmin || sess?.canAdjudicate));
        });
    }, []);

    useEffect(() => {
        const target = laneUid || laneLabel;
        if (!target) {
            setTrends(null);
            return;
        }
        if (hasControlledInitial && days === (initialTrends?.days ?? 30)) {
            return;
        }
        const controller = new AbortController();
        void fetchLaneHealthTrendsSafe(target, {days, signal: controller.signal}).then((payload) => {
            if (!controller.signal.aborted) {
                if (payload) {
                    setTrends(payload);
                } else if (!hasControlledInitial) {
                    setTrends(null);
                }
            }
        });
        return () => controller.abort();
    }, [days, hasControlledInitial, initialTrends?.days, laneLabel, laneUid]);

    if (!trends) {
        return null;
    }

    const displayLabel = trends.laneLabel || laneLabel || laneUid || "";
    const resolvedUid = trends.laneUid || laneUid || displayLabel;

    const handleOpenDialog = () => {
        setServiceCategory("CALIBRATION");
        setServiceSummary("");
        setServiceTimeUtc(new Date().toISOString().slice(0, 16));
        setSubmitError(null);
        setDialogOpen(true);
    };

    const handleSubmitAnnotation = async () => {
        const trimmed = serviceSummary.trim();
        if (!trimmed) {
            setSubmitError(t("diagServiceSummaryRequired"));
            return;
        }
        setSubmitting(true);
        setSubmitError(null);
        try {
            const isoTime = serviceTimeUtc.endsWith("Z")
                ? serviceTimeUtc
                : new Date(`${serviceTimeUtc}:00Z`).toISOString();
            const created = await createServiceAnnotation({
                scopeType: "LANE",
                targetUid: resolvedUid,
                targetLabel: displayLabel,
                serviceTimeUtc: isoTime,
                category: serviceCategory,
                summary: trimmed,
                linkedIndicatorIds: (trends.indicators ?? []).map((ind) => ind.indicatorId),
            });
            setTrends((prev) =>
                prev
                    ? {
                        ...prev,
                        serviceAnnotations: [...(prev.serviceAnnotations ?? []), created],
                    }
                    : prev,
            );
            setDialogOpen(false);
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : t("diagServiceAnnotationFailed"));
        } finally {
            setSubmitting(false);
        }
    };

    const windowStartUtc = trends.laneSeries?.[0]?.bucketHourUtc ?? null;
    const windowEndUtc = trends.laneSeries?.[trends.laneSeries.length - 1]?.bucketHourUtc ?? null;

    return (
        <Paper
            variant="outlined"
            data-testid="lane-long-term-health-section"
            sx={{p: 1.75}}
        >
            <Stack spacing={1.5}>
                <Stack
                    direction={{xs: "column", md: "row"}}
                    spacing={1.25}
                    alignItems={{xs: "flex-start", md: "center"}}
                    justifyContent="space-between"
                    useFlexGap
                    flexWrap="wrap"
                >
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        <MonitorHeartRounded color="primary" fontSize="small" aria-hidden="true"/>
                        <Typography variant="subtitle1" component="h2" fontWeight={700}>
                            {t("diagLaneLongTermHealthTitle")}
                        </Typography>
                        {trends.equipmentFamily && (
                            <Chip size="small" variant="outlined" label={formatEquipmentFamily(trends.equipmentFamily, t)}/>
                        )}
                        {(trends.indicators ?? []).map((ind) => (
                            <Tooltip key={ind.indicatorId} title={ind.dtcCode} arrow>
                                <Chip
                                    size="small"
                                    color={ind.severity === "CRITICAL" ? "error" : ind.severity === "MAINTENANCE" ? "warning" : "info"}
                                    label={formatDtcTitle(ind.dtcCode, t)}
                                    data-dtc-code={ind.dtcCode}
                                    sx={{fontWeight: 700}}
                                />
                            </Tooltip>
                        ))}
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        <ToggleButtonGroup
                            size="small"
                            exclusive
                            value={days}
                            aria-label={t("diagLaneRangeSelectorAria")}
                            data-testid="lane-trends-range-selector"
                            onChange={(_e, val) => {
                                if (typeof val === "number") {
                                    setDays(val);
                                }
                            }}
                        >
                            {DAY_RANGES.map((rangeDays) => (
                                <ToggleButton
                                    key={rangeDays}
                                    value={rangeDays}
                                    data-testid={`lane-trends-range-${rangeDays}d`}
                                    sx={{py: 0.25, px: 1, textTransform: "none"}}
                                >
                                    {`${rangeDays}d`}
                                </ToggleButton>
                            ))}
                        </ToggleButtonGroup>

                        {canEdit && (
                            <Button
                                type="button"
                                size="small"
                                variant="outlined"
                                startIcon={<BuildRounded fontSize="small" aria-hidden="true"/>}
                                onClick={handleOpenDialog}
                                data-testid="log-service-annotation-btn"
                                sx={{textTransform: "none"}}
                            >
                                {t("diagLogMaintenanceActionBtn")}
                            </Button>
                        )}

                        <Button
                            type="button"
                            size="small"
                            variant="text"
                            endIcon={expanded
                                ? <ExpandLessRounded fontSize="small" aria-hidden="true"/>
                                : <ExpandMoreRounded fontSize="small" aria-hidden="true"/>}
                            aria-expanded={expanded}
                            onClick={() => setExpanded((prev) => !prev)}
                            sx={{textTransform: "none"}}
                        >
                            {expanded ? t("diagCollapseSection") : t("diagExpandSection")}
                        </Button>
                    </Stack>
                </Stack>

                <Collapse in={expanded}>
                    <Stack spacing={1.5}>
                        <LanePeerEnvelopeChart
                            laneLabel={displayLabel}
                            peerMode={trends.peerMode}
                            laneSeries={trends.laneSeries ?? []}
                            sitePeerRibbon={trends.sitePeerRibbon ?? []}
                            serviceAnnotations={trends.serviceAnnotations ?? []}
                        />

                        <DiurnalClockHeatmap
                            matrix={trends.diurnalMatrix}
                            laneLabel={displayLabel}
                        />

                        <EventBurstBarcode
                            ticks={trends.faultBarcodeTicks ?? []}
                            windowStartUtc={windowStartUtc}
                            windowEndUtc={windowEndUtc}
                            laneLabel={displayLabel}
                        />
                    </Stack>
                </Collapse>
            </Stack>

            {/* Log Maintenance / Service Action Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={() => {
                    if (!submitting) setDialogOpen(false);
                }}
                maxWidth="sm"
                fullWidth
                aria-labelledby={dialogTitleId}
                data-testid="log-service-annotation-dialog"
            >
                <DialogTitle id={dialogTitleId}>
                    {t("diagLogMaintenanceDialogTitle", {lane: displayLabel})}
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2} sx={{pt: 0.5}}>
                        <FormControl size="small" fullWidth>
                            <InputLabel id={`${categorySelectId}-label`}>
                                {t("diagServiceCategoryLabel")}
                            </InputLabel>
                            <Select
                                labelId={`${categorySelectId}-label`}
                                id={categorySelectId}
                                label={t("diagServiceCategoryLabel")}
                                value={serviceCategory}
                                onChange={(e) => setServiceCategory(e.target.value as ServiceAnnotationCategory)}
                                data-testid="service-annotation-category-select"
                            >
                                {SERVICE_CATEGORIES.map((cat) => (
                                    <MenuItem key={cat.value} value={cat.value}>
                                        {t(cat.labelKey)}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            size="small"
                            fullWidth
                            type="datetime-local"
                            label={t("diagServiceTimeUtcLabel")}
                            value={serviceTimeUtc}
                            onChange={(e) => setServiceTimeUtc(e.target.value)}
                            InputLabelProps={{shrink: true}}
                            inputProps={{"data-testid": "service-annotation-time-input"}}
                        />

                        <TextField
                            size="small"
                            fullWidth
                            multiline
                            minRows={2}
                            required
                            label={t("diagServiceSummaryLabel")}
                            placeholder={t("diagServiceSummaryPlaceholder")}
                            value={serviceSummary}
                            onChange={(e) => setServiceSummary(e.target.value)}
                            inputProps={{maxLength: 500, "data-testid": "service-annotation-summary-input"}}
                        />

                        {submitError && (
                            <Alert severity="error" role="alert">
                                {submitError}
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button type="button" onClick={() => setDialogOpen(false)} disabled={submitting}>
                        {t("cancel")}
                    </Button>
                    <Button
                        type="button"
                        variant="contained"
                        disabled={submitting}
                        onClick={() => void handleSubmitAnnotation()}
                        data-testid="service-annotation-submit-btn"
                    >
                        {submitting ? t("saving") : t("save")}
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}
