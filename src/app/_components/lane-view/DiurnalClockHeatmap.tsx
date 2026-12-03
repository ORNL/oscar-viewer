"use client";

/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React from "react";
import {Box, Paper, Stack, Tooltip, Typography, useTheme} from "@mui/material";
import {WbSunnyRounded} from "@mui/icons-material";
import {useLanguage} from "@/app/contexts/LanguageContext";
import type {DiurnalMatrix} from "@/lib/data/oscar/SubsystemDiagnosticsApi";

export interface DiurnalClockHeatmapProps {
    matrix: DiurnalMatrix | null | undefined;
    laneLabel: string;
}

function getDeltaColor(deltaPct: number | null | undefined, isDark: boolean): string {
    if (typeof deltaPct !== "number" || !Number.isFinite(deltaPct)) {
        return isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
    }
    if (deltaPct >= 30) {
        return isDark ? "#c62828" : "#d32f2f";
    }
    if (deltaPct >= 15) {
        return isDark ? "#ef6c00" : "#f57c00";
    }
    if (deltaPct >= 6) {
        return isDark ? "#f9a825" : "#ffd54f";
    }
    if (deltaPct <= -20) {
        return isDark ? "#1565c0" : "#1976d2";
    }
    if (deltaPct <= -8) {
        return isDark ? "#0277bd" : "#64b5f6";
    }
    return isDark ? "#2e4033" : "#dcedc8";
}

export default function DiurnalClockHeatmap({matrix, laneLabel}: DiurnalClockHeatmapProps) {
    const {t} = useLanguage();
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const dates = matrix?.dates ?? [];
    const hours = matrix?.hoursUtc ?? [];
    const grid = matrix?.deltaPctGrid ?? [];

    if (dates.length === 0 || hours.length === 0 || grid.length === 0) {
        return null;
    }

    // Support both [dateIdx][hourIdx] and [hourIdx][dateIdx] defensively based on dimensions.
    const isHourMajor = grid.length === hours.length && (grid[0]?.length ?? 0) === dates.length;

    const getCellDelta = (dateIdx: number, hourIdx: number): number | null => {
        if (isHourMajor) {
            const val = grid[hourIdx]?.[dateIdx];
            return typeof val === "number" && Number.isFinite(val) ? val : null;
        }
        const val = grid[dateIdx]?.[hourIdx];
        return typeof val === "number" && Number.isFinite(val) ? val : null;
    };

    const legendStops = [
        {label: "≤ -20%", color: getDeltaColor(-25, isDark)},
        {label: "-10%", color: getDeltaColor(-10, isDark)},
        {label: "0%", color: getDeltaColor(0, isDark)},
        {label: "+15%", color: getDeltaColor(18, isDark)},
        {label: "≥ +30%", color: getDeltaColor(35, isDark)},
    ];

    return (
        <Paper variant="outlined" data-testid="lane-diurnal-heatmap" sx={{p: 1.5}}>
            <Stack spacing={1}>
                <Stack
                    direction={{xs: "column", sm: "row"}}
                    spacing={1}
                    alignItems={{xs: "flex-start", sm: "center"}}
                    justifyContent="space-between"
                    useFlexGap
                    flexWrap="wrap"
                >
                    <Stack direction="row" spacing={1} alignItems="center">
                        <WbSunnyRounded fontSize="small" color="warning" aria-hidden="true"/>
                        <Box>
                            <Typography variant="subtitle2" component="h3" fontWeight={700}>
                                {t("diagDiurnalHeatmapTitle")}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {t("diagDiurnalHeatmapSubtitle")}
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        {legendStops.map((stop) => (
                            <Stack key={stop.label} direction="row" spacing={0.5} alignItems="center">
                                <Box
                                    component="span"
                                    aria-hidden="true"
                                    sx={{
                                        width: 12,
                                        height: 12,
                                        borderRadius: 0.5,
                                        bgcolor: stop.color,
                                        border: "1px solid",
                                        borderColor: "divider",
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary">{stop.label}</Typography>
                            </Stack>
                        ))}
                    </Stack>
                </Stack>

                <Box sx={{overflowX: "auto", maxInlineSize: "100%"}}>
                    <Box
                        component="table"
                        aria-label={t("diagDiurnalHeatmapAria", {lane: laneLabel})}
                        sx={{
                            borderCollapse: "separate",
                            borderSpacing: "2px",
                            width: "100%",
                            minWidth: Math.max(420, 64 + dates.length * 16),
                        }}
                    >
                        <thead>
                            <tr>
                                <Box
                                    component="th"
                                    scope="col"
                                    sx={{
                                        fontSize: "0.68rem",
                                        fontWeight: 600,
                                        color: "text.secondary",
                                        textAlign: "left",
                                        pr: 0.75,
                                        whiteSpace: "nowrap",
                                        width: 52,
                                    }}
                                >
                                    UTC
                                </Box>
                                {dates.map((dateStr, idx) => {
                                    const showLabel = idx === 0
                                        || idx === dates.length - 1
                                        || idx % Math.max(1, Math.floor(dates.length / 6)) === 0;
                                    const shortDate = dateStr.length >= 10 ? dateStr.slice(5) : dateStr;
                                    return (
                                        <Box
                                            key={dateStr}
                                            component="th"
                                            scope="col"
                                            sx={{
                                                fontSize: "0.62rem",
                                                fontWeight: 500,
                                                color: "text.secondary",
                                                textAlign: "center",
                                                p: 0,
                                                whiteSpace: "nowrap",
                                            }}
                                            title={dateStr}
                                        >
                                            {showLabel ? shortDate : ""}
                                        </Box>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {hours.map((hour, hourIdx) => {
                                const hourLabel = `${String(hour).padStart(2, "0")}:00`;
                                return (
                                    <tr key={hour}>
                                        <Box
                                            component="th"
                                            scope="row"
                                            sx={{
                                                fontSize: "0.65rem",
                                                fontWeight: hour % 6 === 0 ? 700 : 400,
                                                color: "text.secondary",
                                                textAlign: "left",
                                                pr: 0.75,
                                                p: 0,
                                                whiteSpace: "nowrap",
                                                lineHeight: 1,
                                            }}
                                        >
                                            {hour % 3 === 0 ? hourLabel : ""}
                                        </Box>
                                        {dates.map((dateStr, dateIdx) => {
                                            const delta = getCellDelta(dateIdx, hourIdx);
                                            const deltaLabel = delta === null
                                                ? t("unknown")
                                                : `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`;
                                            const tip = `${dateStr} ${hourLabel} UTC · ${deltaLabel}`;
                                            return (
                                                <Box component="td" key={`${dateStr}-${hour}`} sx={{p: 0}}>
                                                    <Tooltip title={tip} arrow>
                                                        <Box
                                                            role="img"
                                                            aria-label={tip}
                                                            sx={{
                                                                height: 10,
                                                                minWidth: 10,
                                                                borderRadius: "2px",
                                                                bgcolor: getDeltaColor(delta, isDark),
                                                            }}
                                                        />
                                                    </Tooltip>
                                                </Box>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Box>
                </Box>
            </Stack>
        </Paper>
    );
}
