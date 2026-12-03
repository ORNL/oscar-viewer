/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import React, {useState} from "react";
import {ThemeProvider} from "@mui/material";
import {LanguageProvider} from "../../src/app/contexts/LanguageContext";
import {getTheme} from "../../src/app/style/theme";
import {
    DASHBOARD_WIDGETS_STORAGE_KEY,
    DEFAULT_DASHBOARD_WIDGET_VISIBILITY,
    getStoredDashboardWidgetVisibility,
    setStoredDashboardWidgetVisibility,
} from "../../src/app/utils/ChartUtils";
import CollapsedLaneExceptionStrip from "../../src/app/_components/dashboard/CollapsedLaneExceptionStrip";
import SubsystemDiagnosticsConsole from "../../src/app/_components/health/SubsystemDiagnosticsConsole";
import FleetReliabilityExportDialog from "../../src/app/_components/health/FleetReliabilityExportDialog";
import LaneLongTermHealthSection from "../../src/app/_components/lane-view/LaneLongTermHealthSection";
import NationalStatsTable from "../../src/app/_components/national/NationalStatsTable";
import ReportTypeSelect from "../../src/app/_components/reportgen/ReportTypeSelector";
import {parseJsonPreview} from "../../src/app/_components/reportgen/Report";
import {resolveEffectiveReportCommandType} from "../../src/lib/data/oscar/OSCARCommands";
import {WIDGET_REGISTRY} from "../../src/app/_components/layout/WidgetRegistry";
import {
    buildDefaultWidgetConfig,
    KNOWN_WIDGET_TYPES,
    PAGE_CONFIG_SCHEMA_VERSION,
} from "../../src/lib/layout/PageConfigTypes";
import {validateExportedConfig} from "../../src/lib/layout/ConfigValidation";
import {
    type ExceptionStripSummary,
    fetchHostHealthTrendsSafe,
    fetchLaneHealthTrendsSafe,
    fetchMobileHealthTrendsSafe,
    fetchNationalHealthSummarySafe,
    fetchSubsystemDiagnosticsSafe,
    type FleetExportPreviewResponse,
    type LaneHealthTrendsResponse,
    sanitizeTargetForTestId,
    type SubsystemDiagnosticsResponse,
} from "../../src/lib/data/oscar/SubsystemDiagnosticsApi";

function wrapProviders(children: React.ReactNode, mode: "light" | "dark" = "light") {
    return (
        <ThemeProvider theme={getTheme(mode)}>
            <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
    );
}

const SAMPLE_EXCEPTION_STRIP: ExceptionStripSummary = {
    camerasDown: 2,
    rpmsOffline: 1,
    tampersActive: 1,
    activeMaintenanceCount: 3,
    criticalMaintenanceCount: 0,
    advisoryCount: 1,
    mobileWarningsCount: 1,
    hostWarningsCount: 0,
    affectedSummary: [
        {
            type: "CAMERA_DOWN",
            targetUid: "urn:osh:system:lane:lane-02",
            label: "Lane02",
            severity: "CRITICAL",
            since: "2026-12-02T17:45:00Z",
        },
        {
            type: "RPM_OFFLINE",
            targetUid: "urn:osh:system:lane:lane-04",
            label: "Lane04",
            severity: "CRITICAL",
            since: "2026-12-02T18:01:00Z",
        },
        {
            type: "TAMPER_ACTIVE",
            targetUid: "urn:osh:system:lane:lane-05",
            label: "Lane05",
            severity: "MAINTENANCE",
            since: "2026-12-02T18:10:00Z",
        },
        {
            type: "MAINTENANCE_DTC",
            targetUid: "urn:osh:system:lane:lane-07",
            label: "Lane07",
            severity: "MAINTENANCE",
            dtcCode: "DIAG-GAMMA-DIURNAL",
            since: "2026-12-02T15:41:08Z",
        },
    ],
};

const NOMINAL_EXCEPTION_STRIP: ExceptionStripSummary = {
    camerasDown: 0,
    rpmsOffline: 0,
    tampersActive: 0,
    activeMaintenanceCount: 0,
    criticalMaintenanceCount: 0,
    advisoryCount: 0,
    mobileWarningsCount: 0,
    hostWarningsCount: 0,
    affectedSummary: [],
};

const MATRIX_DAYS_20 = Array.from({length: 20}, (_, idx) =>
    `2026-11-${String(idx + 11).padStart(2, "0")}`,
);

const SAMPLE_DIAGNOSTICS: SubsystemDiagnosticsResponse = {
    schemaVersion: 1,
    generatedAt: "2026-12-03T02:00:00Z",
    windowDays: 30,
    activeWeatherNotice: {
        dtcCode: "DIAG-WEATHER-RAINFALL",
        title: "Rainfall Washout Context Active (Pb-214)",
        message: "All site gamma portals elevated +18% in concert while neutron baselines remain flat.",
        operatorImpact: "Secondary inspection procedures still apply during active radiation faults.",
    },
    exceptionStrip: SAMPLE_EXCEPTION_STRIP,
    fleetMatrix: {
        days: MATRIX_DAYS_20,
        rows: [
            {
                targetUid: "urn:osh:system:lane:lane-07",
                label: "Lane07",
                domain: "SENSORS",
                equipmentFamily: "RAPISCAN_RPM",
                dailyStates: MATRIX_DAYS_20.map((_, idx) =>
                    idx >= 16 ? "MAINTENANCE" : idx >= 13 ? "ADVISORY" : "OK",
                ),
            },
            {
                targetUid: "urn:osh:system:lane:lane-08",
                label: "Lane08",
                domain: "SENSORS",
                equipmentFamily: "RAPISCAN_RPM",
                dailyStates: MATRIX_DAYS_20.map(() => "OK"),
            },
        ],
    },
    correlatedOutageGroups: [
        {
            groupId: "burst-2026-12-02T14:22:01Z",
            occurredAt: "2026-12-02T14:22:01Z",
            affectedLaneUids: [
                "urn:osh:system:lane:lane-01",
                "urn:osh:system:lane:lane-02",
                "urn:osh:system:lane:lane-03",
            ],
            affectedLaneLabels: ["Lane01", "Lane02", "Lane03"],
            durationSeconds: 18,
            summary: "3 lanes dropped offline within 2s — check shared Ethernet switch, fiber uplink, or lane power circuit.",
        },
    ],
    mobileUnits: [
        {
            deviceUid: "urn:osh:mobile:rs350-01",
            label: "RS350-Unit01",
            deviceModel: "RS-350",
            firmwareVersion: "2.4.1",
            status: "ADVISORY",
            estimatedFullRuntimeMin: 430,
            batteryDecayMinPer30d: -14.5,
            coldStartStabP50Sec: 78,
            coldStartStabP95Sec: 165,
            k40PeakDriftPct: 1.8,
            energyResolutionFwhmPct: 7.4,
            rtcClockSkewMaxSec: 1.5,
            gpsFixLossPct: 0.4,
            runtimeSparkline: [510, 492, 470, 452, 430],
        },
    ],
    hostSnapshot: {
        configured: true,
        available: true,
        stale: false,
        updatedAt: "2026-12-03T01:55:00Z",
        nvmeWearPctUsed: 12,
        nvmeAvailableSparePct: 98,
        nvmeMediaErrors: 0,
        usbBackupWearPctUsed: 4,
        hoursSinceVerifiedBackup: 0.5,
        diskUsedPct: 34.2,
        projectedDaysTo85PctDisk: 410,
        cpuTempCMax: 58,
        cpuThermalThrottleDelta: 0,
        nicLinkSpeedMbps: 1000,
        ntpMaxOffsetMs: 1.4,
        tlsCertDaysRemaining: 190,
        upsStatus: "ONLINE",
    },
    indicators: [
        {
            indicatorId: "ind-gamma-diurnal-07",
            dtcCode: "DIAG-GAMMA-DIURNAL",
            domain: "SENSORS",
            severity: "MAINTENANCE",
            subsystemType: "GAMMA",
            targetUid: "urn:osh:system:lane:lane-07",
            targetLabel: "Lane07",
            equipmentFamily: "RAPISCAN_RPM",
            advisorId: "rapiscan-rpm",
            state: "ACTIVE",
            firstSeenAt: "2026-11-26T09:14:22Z",
            lastSeenAt: "2026-12-02T15:41:08Z",
            resolvedAt: null,
            occurrenceCount: 6,
            windowDays: 7,
            currentRateMetric: 3.4,
            observedText: "Gamma background diurnal amplitude is 34% of mean (3.4x site median) over 6 of the last 7 days, peaking 15:00–17:00.",
            operatorImpact: "Detector sensitivity varies with afternoon temperature; screening remains active unless a Gamma High fault occurs.",
            possibleCauses: [
                "Possible photomultiplier tube (PMT) high-voltage thermal gain sensitivity",
                "Possible cabinet thermal insulation or ventilation degradation",
            ],
            recommendedChecks: [
                "Perform an MCA electronic alignment (e.g., MCA8000D / DET-RPM-RAP-CM01) on the affected gamma detector(s) during the next service visit.",
                "Verify cabinet ventilation and sun-shielding; review whether the Gamma High fault threshold needs temporary margin.",
            ],
            reachbackNotes: "Detector g2 (38% swing) and g4 (29% swing) show asymmetric thermal tracking compared to site peer median.",
            referenceTags: ["DET-RPM-RAP-CM01", "MCA-ALIGNMENT"],
            ack: {
                action: null,
                byUser: null,
                at: null,
                until: null,
                note: null,
                baselineRate: null,
                rearmCount: 0,
            },
            sparkline: {
                timestamps: ["2026-11-30T00:00:00Z", "2026-12-01T15:00:00Z", "2026-12-02T15:00:00Z"],
                laneValues: [121.2, 148.0, 154.5],
                siteMedianValues: [120.5, 121.1, 120.2],
            },
            recentFaultTimestamps: ["2026-12-02T15:41:08Z"],
            drilldownLinks: {
                laneView: "/lane-view?name=Lane07",
                eventLog: "/event-log?lane=Lane07&status=Fault",
            },
        },
        {
            indicatorId: "ind-host-nvme-01",
            dtcCode: "DIAG-HOST-STORAGE-THERMAL",
            domain: "HOST",
            severity: "CRITICAL",
            subsystemType: "STORAGE",
            targetUid: "urn:ornl:oscar:host:local",
            targetLabel: "OSCAR-Host",
            equipmentFamily: "HOST_APPLIANCE",
            advisorId: "host-ups",
            state: "ACTIVE",
            firstSeenAt: "2026-12-01T08:00:00Z",
            lastSeenAt: "2026-12-02T20:00:00Z",
            resolvedAt: null,
            occurrenceCount: 2,
            windowDays: 30,
            observedText: "Primary NVMe wear reached 84% with projected disk threshold within 21 days.",
            operatorImpact: "Continued archival writes may degrade storage resilience if drive replacement is deferred.",
            possibleCauses: ["High cumulative write amplification over extended operational service"],
            recommendedChecks: ["Verify USB NVMe backup parity and schedule primary SSD replacement."],
            referenceTags: ["SMART-WEAR"],
            ack: null,
            sparkline: null,
            drilldownLinks: null,
        },
        {
            indicatorId: "ind-snoozed-cam-02",
            dtcCode: "DIAG-CAM-OPTICS-OCR",
            domain: "SENSORS",
            severity: "ADVISORY",
            subsystemType: "CAMERA",
            targetUid: "urn:osh:system:lane:lane-02",
            targetLabel: "Lane02",
            equipmentFamily: "RTSP_CAMERA",
            advisorId: "camera-ocr",
            state: "SNOOZED",
            firstSeenAt: "2026-11-28T02:00:00Z",
            lastSeenAt: "2026-11-30T03:00:00Z",
            resolvedAt: null,
            occurrenceCount: 3,
            windowDays: 7,
            observedText: "Nighttime luminance fell below threshold for 2 consecutive nights.",
            operatorImpact: "Reduced nighttime license plate readability.",
            possibleCauses: ["Possible IR illuminator outage or lens fouling"],
            recommendedChecks: ["Inspect IR illuminator and clean camera housing glass."],
            ack: {
                action: "SNOOZE_7D",
                byUser: "tech1",
                at: "2026-11-30T10:00:00Z",
                until: "2026-12-07T10:00:00Z",
                note: "Waiting on replacement IR lamp",
                baselineRate: 1.0,
                rearmCount: 0,
            },
        },
    ],
    serviceAnnotations: [],
    advisors: [
        {advisorId: "rapiscan-rpm", displayName: "Rapiscan / TSA RPM Advisor", supportedFamilies: ["RAPISCAN_RPM"]},
        {advisorId: "host-ups", displayName: "Host & UPS Advisor", supportedFamilies: ["HOST_APPLIANCE"]},
        {advisorId: "camera-ocr", displayName: "Camera & OCR Advisor", supportedFamilies: ["RTSP_CAMERA"]},
    ],
};

const SAMPLE_LANE_TRENDS: LaneHealthTrendsResponse = {
    schemaVersion: 1,
    laneUid: "urn:osh:system:lane:lane-07",
    laneLabel: "Lane07",
    equipmentFamily: "RAPISCAN_RPM",
    days: 30,
    peerMode: "SITE_MEDIAN",
    laneSeries: [
        {
            bucketHourUtc: "2026-12-01T00:00:00Z",
            gammaBgMean: 120.5,
            gammaChannelMeans: [119.0, 124.0, 118.5, 120.5],
            neutronBgMean: 1.3,
            neutronChannelMeans: [0.32, 0.34, 0.31, 0.33],
        },
        {
            bucketHourUtc: "2026-12-01T15:00:00Z",
            gammaBgMean: 152.4,
            gammaChannelMeans: [122.0, 178.0, 121.0, 159.0],
            neutronBgMean: 1.4,
            neutronChannelMeans: [0.35, 0.36, 0.34, 0.35],
        },
        {
            bucketHourUtc: "2026-12-02T15:00:00Z",
            gammaBgMean: 148.2,
            gammaChannelMeans: [121.5, 168.5, 121.4, 152.1],
            neutronBgMean: 1.35,
            neutronChannelMeans: [0.34, 0.35, 0.33, 0.33],
        },
    ],
    sitePeerRibbon: [
        {bucketHourUtc: "2026-12-01T00:00:00Z", p25: 117.0, p50: 120.0, p75: 123.0},
        {bucketHourUtc: "2026-12-01T15:00:00Z", p25: 118.0, p50: 121.0, p75: 124.5},
        {bucketHourUtc: "2026-12-02T15:00:00Z", p25: 118.0, p50: 121.0, p75: 124.2},
    ],
    diurnalMatrix: {
        dates: ["2026-11-30", "2026-12-01", "2026-12-02"],
        hoursUtc: [0, 3, 6, 9, 12, 15, 18, 21],
        deltaPctGrid: [
            [0.2, 0.5, 1.0, 0.4, 4.0, 28.0, 19.0, 1.2],
            [0.1, -0.3, 0.8, 1.1, 6.0, 34.5, 22.0, 0.5],
            [-0.4, 0.2, 0.4, 0.9, 5.5, 31.2, 18.4, -0.1],
        ],
    },
    faultBarcodeTicks: [
        {timestampUtc: "2026-12-01T15:32:00Z", category: "GAMMA_HIGH", severity: "MAINTENANCE"},
        {timestampUtc: "2026-12-02T06:10:00Z", category: "TAMPER", severity: "ADVISORY"},
        {timestampUtc: "2026-12-02T15:41:08Z", category: "GAMMA_HIGH", severity: "MAINTENANCE"},
    ],
    serviceAnnotations: [
        {
            annotationId: "ann-1",
            scopeType: "LANE",
            targetUid: "urn:osh:system:lane:lane-07",
            targetLabel: "Lane07",
            serviceTimeUtc: "2026-12-01T14:00:00Z",
            category: "CALIBRATION",
            summary: "Aligned Lane07 g2/g4 via MCA8000D",
            author: "admin",
            linkedIndicatorIds: ["ind-gamma-diurnal-07"],
        },
    ],
    indicators: [SAMPLE_DIAGNOSTICS.indicators[0]],
};

const SAMPLE_EXPORT_PREVIEW: FleetExportPreviewResponse = {
    schemaVersion: 1,
    privacyChecklist: {
        passed: true,
        siteIdentityCount: 0,
        ipOrHostnameCount: 0,
        gpsCoordinateCount: 0,
        vehicleOrMediaCount: 0,
        operatorFreeTextCount: 0,
        violations: [],
    },
    exportPayload: {
        schemaVersion: 1,
        exportType: "OSCAR_VOLUNTARY_FLEET_RELIABILITY",
        exportedAtUtc: "2026-12-03T02:00:00Z",
        windowDays: 90,
        privacyAttestation: {
            allowlistSerialized: true,
            containsSiteIdentity: false,
            containsLocationOrIp: false,
            containsVehicleOrMediaData: false,
            containsOperatorFreeText: false,
            pseudonymMode: "EPHEMERAL_PER_EXPORT",
        },
        siteProfile: {
            dailyThroughputTier: "1K_TO_5K",
            climateTags: ["HUMID_COASTAL"],
        },
        portalModels: [],
        mobileModels: [],
        hostAndPowerProfile: {},
    },
};

describe("OSCAR v4.1.0 Predictive Subsystem Health frontend", () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.localStorage.setItem("language", "en");
    });

    it("degrades gracefully on 404/network failure across all Safe API helpers and sanitizes target IDs", () => {
        expect(sanitizeTargetForTestId("Lane07")).to.equal("Lane07");
        expect(sanitizeTargetForTestId("Lane 07 / North")).to.equal("Lane-07-North");

        const requestedUrls: string[] = [];
        cy.stub(window, "fetch").callsFake(async (input: RequestInfo | URL) => {
            requestedUrls.push(String(input));
            return new Response("", {status: 404});
        });

        cy.then(async () => {
            expect(await fetchSubsystemDiagnosticsSafe()).to.equal(null);
            expect(await fetchNationalHealthSummarySafe()).to.equal(null);
            expect(await fetchLaneHealthTrendsSafe("Lane07", {days: 30})).to.equal(null);
            expect(await fetchMobileHealthTrendsSafe("rs350-01", {days: 90})).to.equal(null);
            expect(await fetchHostHealthTrendsSafe({days: 30})).to.equal(null);
            expect(requestedUrls).to.include("/sensorhub/oscar/diagnostics/subsystems?domain=ALL&includeDismissed=false&windowDays=30");
            expect(requestedUrls).to.include("/oscar/diagnostics/subsystems?domain=ALL&includeDismissed=false&windowDays=30");
            expect(requestedUrls).to.include("/sensorhub/oscar/diagnostics/national-summary");
            expect(requestedUrls).to.include("/sensorhub/oscar/diagnostics/lanes/Lane07/trends?days=30");
        });
    });

    it("defaults Dashboard Lane Status to collapsed, renders CollapsedLaneExceptionStrip pills + popover drilldown, nominal badge, and 1-click expand", () => {
        expect(DEFAULT_DASHBOARD_WIDGET_VISIBILITY.laneStatus).to.equal(false);
        window.localStorage.removeItem(DASHBOARD_WIDGETS_STORAGE_KEY);
        expect(getStoredDashboardWidgetVisibility().laneStatus).to.equal(false);

        function ExpandHarness() {
            const [expanded, setExpanded] = useState(getStoredDashboardWidgetVisibility().laneStatus);
            const handleExpand = () => {
                setExpanded(true);
                setStoredDashboardWidgetVisibility({
                    ...DEFAULT_DASHBOARD_WIDGET_VISIBILITY,
                    laneStatus: true,
                });
            };
            return (
                <div>
                    {expanded ? (
                        <div data-testid="lane-status-expanded-sentinel">Lane Status Expanded</div>
                    ) : (
                        <CollapsedLaneExceptionStrip
                            exceptionStrip={SAMPLE_EXCEPTION_STRIP}
                            laneCount={50}
                            onExpand={handleExpand}
                        />
                    )}
                </div>
            );
        }

        cy.mount(wrapProviders(<ExpandHarness/>));
        cy.get('[data-testid="collapsed-lane-exception-strip"]').should("be.visible");
        cy.get('[data-testid="exception-pill-nominal"]').should("not.exist");
        cy.get('[data-testid="exception-pill-cameras"]').should("contain.text", "2 Cameras down");
        cy.get('[data-testid="exception-pill-rpms"]').should("contain.text", "1 RPMs offline");
        cy.get('[data-testid="exception-pill-tampers"]').should("contain.text", "1 Tampers active");
        cy.get('[data-testid="exception-pill-maintenance"]').should("contain.text", "3 Maintenance").click();

        cy.get('[data-testid="collapsed-lane-exception-popover"]').should("be.visible").within(() => {
            cy.contains("Lane07").should("be.visible");
            cy.contains("DIAG-GAMMA-DIURNAL").should("be.visible");
            cy.get('[data-testid="exception-popover-lane-link-Lane07"]')
                .should("have.attr", "href")
                .and("include", "/lane-view?name=Lane07");
            cy.get('[data-testid="exception-popover-health-link"]')
                .should("have.attr", "href", "/health");
        });

        // Close popover with Escape, then test 1-click expand and persistence
        cy.get("body").type("{esc}");
        cy.get('[data-testid="collapsed-lane-expand-btn"]').click();
        cy.get('[data-testid="lane-status-expanded-sentinel"]').should("be.visible");
        cy.then(() => {
            expect(getStoredDashboardWidgetVisibility().laneStatus).to.equal(true);
        });

        // Nominal strip renders muted green badge and hides all issue pills
        cy.mount(wrapProviders(
            <CollapsedLaneExceptionStrip
                exceptionStrip={NOMINAL_EXCEPTION_STRIP}
                laneCount={50}
                onExpand={cy.stub()}
            />,
        ));
        cy.get('[data-testid="exception-pill-nominal"]').should("be.visible").and("contain.text", "All subsystems nominal");
        cy.get('[data-testid="exception-pill-cameras"]').should("not.exist");
        cy.get('[data-testid="exception-pill-rpms"]').should("not.exist");
        cy.get('[data-testid="exception-pill-tampers"]').should("not.exist");
        cy.get('[data-testid="exception-pill-maintenance"]').should("not.exist");
    });

    it("renders SubsystemDiagnosticsConsole domain tabs, weather notice, correlated outages, DTC cards, acknowledge flow, matrix, mobile strip, and host card", () => {
        cy.intercept("POST", "/sensorhub/oscar/diagnostics/subsystems/ind-gamma-diurnal-07/acknowledge", (req) => {
            expect(req.body.action).to.equal("SNOOZE_7D");
            expect(req.body.note).to.equal("Scheduled MCA alignment next Tuesday");
            expect(req.body.createServiceAnnotation).to.equal(true);
            expect(req.body.serviceCategory).to.equal("CALIBRATION");
            req.reply({
                statusCode: 200,
                body: {
                    indicator: {
                        ...SAMPLE_DIAGNOSTICS.indicators[0],
                        state: "SNOOZED",
                        ack: {
                            action: "SNOOZE_7D",
                            byUser: "admin",
                            at: "2026-12-03T02:10:00Z",
                            until: "2026-12-10T02:10:00Z",
                            note: req.body.note,
                            baselineRate: 3.4,
                            rearmCount: 0,
                        },
                    },
                },
            });
        }).as("ackIndicator");

        cy.mount(wrapProviders(
            <SubsystemDiagnosticsConsole
                initialData={SAMPLE_DIAGNOSTICS}
                isAdmin
                canAcknowledge
            />,
        ));

        cy.get('[data-testid="diagnostics-console"]').should("be.visible");
        cy.get('[data-testid="diagnostics-weather-notice"]')
            .should("be.visible")
            .and("contain.text", "Pb-214")
            .and("contain.text", "Secondary inspection");
        cy.get('[data-testid="correlated-outage-card"]')
            .should("be.visible")
            .and("contain.text", "Lane01")
            .and("contain.text", "Lane03");

        // Verify evidence-first DTC card content and modular advisor chip
        cy.get('[data-testid="dtc-card-DIAG-GAMMA-DIURNAL-Lane07"]').should("be.visible").within(() => {
            cy.contains("Maintenance").should("be.visible");
            cy.contains("RAPISCAN_RPM").should("be.visible");
            cy.get('[data-testid="dtc-advisor-rapiscan-rpm"]').should("contain.text", "Rapiscan / TSA RPM Advisor");
            cy.contains("Observed Telemetry").should("be.visible");
            cy.contains("3.4x site median").should("be.visible");
            cy.contains("Operator Impact").should("be.visible");
            cy.contains("Possible Causes").should("be.visible");
            cy.contains("Recommended Checks").should("be.visible");
            cy.contains("MCA8000D").should("be.visible");
            cy.contains("DET-RPM-RAP-CM01").should("be.visible");
            cy.get('[data-testid="dtc-sparkline-Lane07"]').should("exist");
            cy.get('[data-testid="dtc-acknowledge-btn"]').should("be.visible");
        });

        // Snoozed indicator hidden by default, shown when toggle enabled
        cy.get('[data-testid="dtc-card-DIAG-CAM-OPTICS-OCR-Lane02"]').should("not.exist");
        cy.get('[data-testid="diagnostics-include-dismissed-toggle"] input[type="checkbox"]').click();
        cy.get('[data-testid="dtc-card-DIAG-CAM-OPTICS-OCR-Lane02"]').should("be.visible");
        cy.get('[data-testid="diagnostics-include-dismissed-toggle"] input[type="checkbox"]').click();

        // Domain tab filtering: HOST shows only host DTC and hides Lane07
        cy.get('[data-testid="diagnostics-tab-HOST"]').click();
        cy.get('[data-testid="dtc-card-DIAG-HOST-STORAGE-THERMAL-OSCAR-Host"]').should("be.visible");
        cy.get('[data-testid="dtc-card-DIAG-GAMMA-DIURNAL-Lane07"]').should("not.exist");
        cy.get('[data-testid="host-hardware-health-card"]').should("be.visible").and("contain.text", "12%");

        // Switch back to ALL and verify Fleet Matrix & Mobile Health Strip
        cy.get('[data-testid="diagnostics-tab-ALL"]').click();
        cy.get('[data-testid="fleet-health-matrix"]').should("be.visible").and("contain.text", "Lane07");
        cy.get('[data-testid="mobile-health-strip"]').should("be.visible").within(() => {
            cy.contains("RS350-Unit01").should("be.visible");
            cy.contains("430 min").should("be.visible");
            cy.contains("78s / 165s").should("be.visible");
            cy.contains("+1.80% · 7.4%").should("be.visible");
        });

        // Acknowledge / Snooze + create service annotation workflow
        cy.get('[data-testid="dtc-card-DIAG-GAMMA-DIURNAL-Lane07"] [data-testid="dtc-acknowledge-btn"]').click();
        cy.get('[data-testid="dtc-acknowledge-dialog"]').should("be.visible").within(() => {
            cy.get('[data-testid="dtc-ack-note-input"]').type("Scheduled MCA alignment next Tuesday");
            cy.get('[data-testid="dtc-ack-create-annotation-checkbox"] input[type="checkbox"]').check();
            cy.get('[data-testid="dtc-ack-submit-btn"]').click();
        });
        cy.wait("@ackIndicator");
        cy.get('[data-testid="dtc-card-DIAG-GAMMA-DIURNAL-Lane07"]').should("not.exist");

        // Nominal empty state when 0 indicators and 0 outages, and viewer RBAC hides admin/ack controls
        cy.mount(wrapProviders(
            <SubsystemDiagnosticsConsole
                initialData={{
                    ...SAMPLE_DIAGNOSTICS,
                    activeWeatherNotice: null,
                    correlatedOutageGroups: [],
                    indicators: [],
                    mobileUnits: [],
                    hostSnapshot: {configured: false, available: false, stale: false},
                }}
                isAdmin={false}
                canAcknowledge={false}
            />,
            "dark",
        ));
        cy.get('[data-testid="diagnostics-nominal-empty"]').should("be.visible");
        cy.get('[data-testid="diagnostics-open-fleet-export-btn"]').should("not.exist");
        cy.get('[data-testid="host-hardware-health-card"]').should("not.exist");
        cy.get('[data-testid="mobile-health-strip"]').should("not.exist");
    });

    it("renders LaneLongTermHealthSection with Peer Envelope Chart, g1..g4 toggle, Diurnal Heatmap, Barcode, and Service Annotations", () => {
        cy.intercept("GET", "/sensorhub/oscar/diagnostics/lanes/*/trends?days=90", {
            statusCode: 200,
            body: {...SAMPLE_LANE_TRENDS, days: 90},
        }).as("trends90d");

        cy.intercept("POST", "/sensorhub/oscar/diagnostics/service-annotations", (req) => {
            expect(req.body.scopeType).to.equal("LANE");
            expect(req.body.category).to.equal("CALIBRATION");
            expect(req.body.summary).to.equal("Replaced desiccant and re-aligned PMT HV");
            req.reply({
                statusCode: 200,
                body: {
                    annotationId: "ann-2",
                    scopeType: "LANE",
                    targetUid: req.body.targetUid,
                    targetLabel: req.body.targetLabel,
                    serviceTimeUtc: "2026-12-02T12:00:00Z",
                    category: req.body.category,
                    summary: req.body.summary,
                    author: "admin",
                    linkedIndicatorIds: [],
                },
            });
        }).as("createAnnotation");

        cy.mount(wrapProviders(
            <LaneLongTermHealthSection
                laneUid="urn:osh:system:lane:lane-07"
                laneLabel="Lane07"
                initialTrends={SAMPLE_LANE_TRENDS}
                canLogMaintenance
            />,
        ));

        cy.get('[data-testid="lane-long-term-health-section"]').should("be.visible");
        cy.get('[data-testid="lane-peer-envelope-chart"]').should("be.visible");
        cy.get('[data-testid="lane-peer-envelope-ribbon"]').should("exist");
        cy.get('[data-testid="service-annotation-marker"]').should("have.length", 1);

        // Toggle per-channel g1..g4 traces
        cy.get('[data-testid="lane-peer-channel-toggle"] input[type="checkbox"]').click();
        cy.get('[data-testid="lane-peer-channel-g1"]').should("exist");
        cy.get('[data-testid="lane-peer-channel-g4"]').should("exist");

        // Verify diurnal clock heatmap & event burst barcode
        cy.get('[data-testid="lane-diurnal-heatmap"]').should("be.visible");
        cy.get('[data-testid="event-burst-barcode"]').should("be.visible");
        cy.get('[data-testid="event-burst-tick"]').should("have.length", 3);

        // Log a new maintenance action and verify marker count increases to 2
        cy.get('[data-testid="log-service-annotation-btn"]').click();
        cy.get('[data-testid="log-service-annotation-dialog"]').should("be.visible").within(() => {
            cy.get('[data-testid="service-annotation-summary-input"]').type("Replaced desiccant and re-aligned PMT HV");
            cy.get('[data-testid="service-annotation-submit-btn"]').click();
        });
        cy.wait("@createAnnotation");
        cy.get('[data-testid="service-annotation-marker"]').should("have.length", 2);

        // Switch range selector to 90d
        cy.get('[data-testid="lane-trends-range-90d"]').click();
        cy.wait("@trends90d");
    });

    it("verifies FleetReliabilityExportDialog privacy checklist, JSON preview, download, and violation gating", () => {
        cy.intercept("POST", "/sensorhub/oscar/diagnostics/fleet-export/preview", {
            statusCode: 200,
            body: SAMPLE_EXPORT_PREVIEW,
        }).as("exportPreview");

        cy.intercept("POST", "/sensorhub/oscar/diagnostics/fleet-export/download", {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json",
                "Content-Disposition": 'attachment; filename="oscar-fleet-reliability-90d.json"',
            },
            body: JSON.stringify(SAMPLE_EXPORT_PREVIEW.exportPayload),
        }).as("exportDownload");

        cy.mount(wrapProviders(
            <FleetReliabilityExportDialog open onClose={cy.stub()}/>,
        ));

        cy.wait("@exportPreview");
        cy.get('[data-testid="fleet-reliability-export-dialog"]').should("be.visible");
        cy.get('[data-testid="fleet-export-privacy-checklist"]')
            .should("be.visible")
            .and("contain.text", "0 site names")
            .and("contain.text", "0 IPs / hostnames")
            .and("contain.text", "0 GPS coordinates")
            .and("contain.text", "0 vehicle / media IDs")
            .and("contain.text", "0 operator free text");

        cy.get('[data-testid="fleet-export-preview-summary"]').click();
        cy.get('[data-testid="fleet-export-preview-json"]')
            .should("be.visible")
            .and("contain.text", "OSCAR_VOLUNTARY_FLEET_RELIABILITY");

        cy.get('[data-testid="fleet-export-download-btn"]').should("be.enabled").click();
        cy.wait("@exportDownload");

        // Violation blocks download button
        cy.intercept("POST", "/sensorhub/oscar/diagnostics/fleet-export/preview", {
            statusCode: 200,
            body: {
                ...SAMPLE_EXPORT_PREVIEW,
                privacyChecklist: {
                    passed: false,
                    siteIdentityCount: 1,
                    ipOrHostnameCount: 0,
                    gpsCoordinateCount: 0,
                    vehicleOrMediaCount: 0,
                    operatorFreeTextCount: 0,
                    violations: ["Detected restricted site hostname token"],
                },
            },
        }).as("exportPreviewBlocked");

        cy.mount(wrapProviders(
            <FleetReliabilityExportDialog open onClose={cy.stub()}/>,
        ));
        cy.wait("@exportPreviewBlocked");
        cy.get('[data-testid="fleet-export-privacy-checklist"]')
            .should("contain.text", "Detected restricted site hostname token");
        cy.get('[data-testid="fleet-export-download-btn"]').should("be.disabled");
    });

    it("supports SUBSYSTEM_HEALTH streaming reports, NationalStatsTable health chips, and custom dashboard widget registration", () => {
        // 1. Streaming Report command encoding & JSON preview
        expect(resolveEffectiveReportCommandType("SUBSYSTEM_HEALTH", "PDF")).to.equal("SUBSYSTEM_HEALTH");
        expect(resolveEffectiveReportCommandType("SUBSYSTEM_HEALTH", "CSV")).to.equal("SUBSYSTEM_HEALTH_CSV");
        expect(resolveEffectiveReportCommandType("SUBSYSTEM_HEALTH", "JSON")).to.equal("SUBSYSTEM_HEALTH_JSON");
        expect(resolveEffectiveReportCommandType("SUBSYSTEM_HEALTH", "XLSX")).to.equal("SUBSYSTEM_HEALTH_XLSX");

        const previewTable = parseJsonPreview(JSON.stringify({
            reportType: "SUBSYSTEM_HEALTH",
            indicators: [SAMPLE_DIAGNOSTICS.indicators[0]],
        }));
        expect(previewTable.headers).to.include("DTC Code");
        expect(previewTable.rows[0][0]).to.equal("DIAG-GAMMA-DIURNAL");
        expect(previewTable.rows[0][3]).to.equal("Lane07");

        // Verify ReportTypeSelect exposes report-type-subsystem-health option
        const onSelectReport = cy.stub().as("onSelectReport");
        cy.mount(wrapProviders(<ReportTypeSelect report="" onSelect={onSelectReport}/>));
        cy.get('[role="combobox"]').click();
        cy.get('[data-testid="report-type-subsystem-health"]')
            .should("be.visible")
            .and("contain.text", "Subsystem Health & Maintenance History")
            .click();
        cy.get("@onSelectReport").should("have.been.calledWith", "SUBSYSTEM_HEALTH");

        // 2. NationalStatsTable maintenance & offline subsystem chips
        cy.mount(wrapProviders(
            <NationalStatsTable
                selectedTimeRangeCounts={[
                    {
                        id: 1,
                        site: "Port Alpha",
                        numOccupancies: 1200,
                        numGammaAlarms: 5,
                        numNeutronAlarms: 0,
                        numGammaNeutronAlarms: 1,
                        numFaults: 2,
                        numGammaFaults: 2,
                        numNeutronFaults: 0,
                        numTampers: 0,
                        activeMaintenanceCount: 3,
                        criticalMaintenanceCount: 1,
                        offlineSubsystemsCount: 2,
                        topDtcCodes: ["DIAG-GAMMA-DIURNAL", "DIAG-CAM-OPTICS-OCR"],
                    },
                ]}
            />,
        ));
        cy.get('[data-testid="national-maintenance-count"]').should("be.visible").and("contain.text", "3");
        cy.get('[data-testid="national-offline-subsystems-count"]').should("be.visible").and("contain.text", "2");

        // 3. Custom Dashboard opt-in widget registration & config validation
        expect(KNOWN_WIDGET_TYPES).to.include("subsystem-maintenance");
        expect(WIDGET_REGISTRY["subsystem-maintenance"]).to.exist;
        const validated = validateExportedConfig({
            kind: "oscar-viewer-pages",
            schemaVersion: PAGE_CONFIG_SCHEMA_VERSION,
            exportedAt: "2026-12-03T02:00:00Z",
            pages: [
                {
                    id: "page-maint",
                    title: "Maintenance Wallboard",
                    widgets: [
                        {
                            id: "w-maint-1",
                            type: "subsystem-maintenance",
                            config: buildDefaultWidgetConfig("subsystem-maintenance"),
                        },
                    ],
                    layouts: {
                        lg: [{i: "w-maint-1", x: 0, y: 0, w: 6, h: 10}],
                    },
                },
            ],
        });
        expect(validated.ok).to.equal(true);
    });
});
