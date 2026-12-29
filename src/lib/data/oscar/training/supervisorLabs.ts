/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import {
    defineTrainingLab,
    TrainingLabDefinition,
} from "@/lib/data/oscar/training/types";

export const SUPERVISOR_TRAINING_LABS: readonly TrainingLabDefinition[] = [
    defineTrainingLab({
        id: "sup-1",
        trackId: "supervisor",
        badge: "2.1",
        route: "/event-log",
        pageIconKey: "scoped-view",
        videoGuideSlug: "10-operational-views-scoping",
        screenshotFile: "35-vehicle-pass-comparison.png",
        durationEstimate: "4 min",
        copySnippets: [
            { value: "SCFU8572724" },
        ],
        spotlights: [
            { id: "scoped-view", selector: '[data-testid="navbar-scoped-view-select"], [data-testid="navbar-scoped-view-badge"]', iconKey: "scoped-view" },
            { id: "events", selector: '[data-testid="nav-item-events"]', iconKey: "events" },
        ],
        spotlightSelector: '[data-testid="navbar-scoped-view-select"]',
        spotlightLabel: "Highlight Scoped View Selector",
        isAutoVerified: (v, ix) =>
            v.operationalViewCount >= 2 &&
            v.multiPassVehicleCount >= 1 &&
            (ix.switchedScopedView ||
                ix.searchedMultiPassContainer ||
                ix.copiedSnippets.includes("SCFU8572724")),
    }),
    defineTrainingLab({
        id: "sup-audit",
        trackId: "supervisor",
        badge: "2.2",
        route: "/event-log",
        pageIconKey: "events",
        videoGuideSlug: "13-event-details-adjudication-and-daily-file",
        relatedVideoGuideSlugs: ["38-operator-assessment-and-bulk-oversight"],
        screenshotFile: "28-event-details-summary.png",
        durationEstimate: "4 min",
        spotlights: [
            { id: "events", selector: '[data-testid="nav-item-events"]', iconKey: "events" },
        ],
        spotlightSelector: '[data-testid="nav-item-events"]',
        spotlightLabel: "Highlight Events Icon",
        isAutoVerified: (v, ix) => {
            const adjIncreased =
                ix.baselineOperatorAdjudicatedCount !== null
                    ? v.operatorAdjudicatedCount > ix.baselineOperatorAdjudicatedCount
                    : v.operatorAdjudicatedCount >= 1;
            const evidenceIncreased =
                ix.baselineAdjudicatedWithEvidenceCount !== null
                    ? v.adjudicatedWithEvidenceCount > ix.baselineAdjudicatedWithEvidenceCount
                    : v.adjudicatedWithEvidenceCount >= 1;
            return ix.submittedHumanAdjudication || adjIncreased || evidenceIncreased;
        },
    }),
    defineTrainingLab({
        id: "sup-2",
        trackId: "supervisor",
        badge: "2.3",
        route: "/report",
        pageIconKey: "report",
        videoGuideSlug: "16-national-statistics-and-reports",
        relatedVideoGuideSlugs: ["39-multi-year-operational-analytics-and-fleet-benchmarking"],
        screenshotFile: "40-upset-category-filters-and-other-snm.png",
        durationEstimate: "5 min",
        copySnippets: [
            { value: "SCFU8572724" },
        ],
        spotlights: [
            { id: "report", selector: '[data-testid="nav-item-report"]', iconKey: "report" },
            { id: "events", selector: '[data-testid="nav-item-events"]', iconKey: "events" },
        ],
        spotlightSelector: '[data-testid="nav-item-report"]',
        spotlightLabel: "Highlight Report Generator Icon",
        isAutoVerified: (v, ix) => {
            if (ix.baselineGeneratedReportCount !== null) {
                return v.generatedReportCount > ix.baselineGeneratedReportCount;
            }
            return v.generatedReportCount >= 1 && ix.visitedRoutes.includes("/report");
        },
    }),
    defineTrainingLab({
        id: "sup-health",
        trackId: "supervisor",
        badge: "2.4",
        route: "/health",
        pageIconKey: "health",
        videoGuideSlug: "37-predictive-subsystem-health",
        screenshotFile: "62-predictive-subsystem-health-issues.png",
        durationEstimate: "6 min",
        injectActions: [
            { scenario: "seed_health_demo" },
        ],
        copySnippets: [
            {
                value: "OSCAR-SR:1:1/1/A1B2C3D4:6BF9Y58DAWOOXQ2ECWKMP GILERPUVSEB9K8EFA* 3/6V- 9E 6%T4L$4KW8 DU3$E5HPHB7W87-$S:MKULK*DAW98FR65U1X%HT:29BA1MD108WV9GT07URNY8WV91QA9X18FH*-NASQVI1%7QH%4%67E6PGW68UE7YD3X3XY7IQ4N8D.JC.2J0.B9:BGTS+L54%C.$UZTCDHK%MFMX5B HG-T/F5SHB5W9NLMY.6FR88SK19OKD472VWH3TZSZXD KTJAFN+S5%K.MOF75%IDD2B5.N:OM: TWGR266LNSWAFWTQ4/PSXNO%D+7IIJR.7G9ZJF7V55M5/PJQAL/M*VL3O3P2G4/J9FIMEGV2IIRB*76M1WV4B RGLEIYC4M7CB0DK$9Y4GU/1WW7-$J:66PTL:Y7OTMVOA+EWVAW-JL:VF",
            },
        ],
        spotlights: [
            { id: "health", selector: '[data-testid="nav-item-health"]', iconKey: "health" },
            { id: "health-posture-issues", selector: '[data-testid="health-posture-issues"], [data-testid="health-tab-issues"]', iconKey: "health" },
            { id: "health-posture-fleet", selector: '[data-testid="health-posture-fleet"], [data-testid="health-tab-fleet"]', iconKey: "health" },
            { id: "health-posture-infrastructure", selector: '[data-testid="health-posture-infrastructure"], [data-testid="health-tab-infrastructure"]', iconKey: "health" },
            { id: "national", selector: '[data-testid="nav-item-national"]', iconKey: "national" },
            { id: "help", selector: '[data-testid="navbar-help-button"]', iconKey: "help" },
        ],
        spotlightSelector: '[data-testid="nav-item-health"]',
        spotlightLabel: "Highlight Status of Health Icon",
        isAutoVerified: (v, ix) =>
            (v.healthAcknowledgedCount ?? 0) >= 1 ||
            (ix.visitedRoutes.includes("/health") &&
                (ix.injectedScenarios.includes("seed_health_demo") || ix.performedHealthTriage)),
    }),
];
