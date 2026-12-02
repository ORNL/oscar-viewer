import React from "react";
import {LanguageProvider} from "../../src/app/contexts/LanguageContext";
import UpsStatusPanel, {UpsGlobalAlertBanner} from "../../src/app/_components/health/UpsStatusPanel";
import {
    fetchUpsStatusSafe,
    formatUpsRuntime,
    isUpsAlertState,
    isUpsCriticalState,
    type UpsPowerStatus,
} from "../../src/lib/data/oscar/UpsStatusApi";

function mountPanel(status: UpsPowerStatus | null) {
    cy.mount(
        <LanguageProvider>
            <UpsStatusPanel status={status}/>
        </LanguageProvider>,
    );
}

function mountGlobalBanner(status: UpsPowerStatus | null) {
    cy.mount(
        <LanguageProvider>
            <UpsGlobalAlertBanner status={status}/>
        </LanguageProvider>,
    );
}

const HEALTHY_UPS: UpsPowerStatus = {
    configured: true,
    available: true,
    stale: false,
    status: "ONLINE",
    driver: "usbhid-ups",
    upsName: "oscar-ups",
    model: "APC Smart-UPS 1500",
    rawStatus: "OL",
    onBattery: false,
    lowBattery: false,
    replaceBattery: false,
    overload: false,
    shutdownInProgress: false,
    batteryChargePct: 100,
    batteryRuntimeSeconds: 2400,
    loadPct: 26,
    inputVoltage: 121.4,
    shutdownPolicy: {
        autoShutdownEnabled: true,
        minBatteryPct: 20,
        minRuntimeSeconds: 300,
        powerOffHost: true,
    },
    updatedAt: "2026-12-01T18:00:00.000Z",
    checkedAt: "2026-12-01T18:00:05.000Z",
};

describe("UPS status client helpers and UI", () => {
    beforeEach(() => {
        localStorage.setItem("language", "en");
    });

    it("classifies UPS alert and critical states accurately and formats runtime cleanly", () => {
        expect(isUpsAlertState(null)).to.equal(false);
        expect(isUpsAlertState({...HEALTHY_UPS, configured: false, status: "UNCONFIGURED"})).to.equal(false);
        expect(isUpsAlertState(HEALTHY_UPS)).to.equal(false);
        expect(isUpsAlertState({...HEALTHY_UPS, status: "ON_BATTERY"})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, status: "LOW_BATTERY"})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, status: "SHUTTING_DOWN"})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, status: "COMMS_LOST"})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, status: "STALE"})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, replaceBattery: true})).to.equal(true);
        expect(isUpsAlertState({...HEALTHY_UPS, overload: true})).to.equal(true);

        expect(isUpsCriticalState({...HEALTHY_UPS, status: "ON_BATTERY"})).to.equal(false);
        expect(isUpsCriticalState({...HEALTHY_UPS, replaceBattery: true})).to.equal(false);
        expect(isUpsCriticalState({...HEALTHY_UPS, status: "LOW_BATTERY"})).to.equal(true);
        expect(isUpsCriticalState({...HEALTHY_UPS, status: "SHUTTING_DOWN"})).to.equal(true);
        expect(isUpsCriticalState({...HEALTHY_UPS, overload: true})).to.equal(true);

        const labels = {hoursShort: "h", minutesShort: "min", secondsShort: "s"};
        expect(formatUpsRuntime(45, labels)).to.equal("45 s");
        expect(formatUpsRuntime(2400, labels)).to.equal("40 min");
        expect(formatUpsRuntime(5400, labels)).to.equal("1 h 30 min");
        expect(formatUpsRuntime(null, labels)).to.equal(null);
    });

    it("fetches /ups-status with fallback and returns null silently on 404 or network failure", () => {
        const calls: string[] = [];
        const stub = cy.stub(window, "fetch").callsFake(async (input: RequestInfo | URL) => {
            const url = String(input);
            calls.push(url);
            if (url.startsWith("/sensorhub/")) {
                return new Response("", {status: 404});
            }
            return new Response(JSON.stringify(HEALTHY_UPS), {
                status: 200,
                headers: {"Content-Type": "application/json"},
            });
        });

        cy.then(async () => {
            const result = await fetchUpsStatusSafe();
            expect(result?.status).to.equal("ONLINE");
            expect(calls).to.deep.equal([
                "/sensorhub/oscar/diagnostics/ups-status",
                "/oscar/diagnostics/ups-status",
            ]);

            stub.rejects(new Error("network down"));
            const failed = await fetchUpsStatusSafe();
            expect(failed).to.equal(null);
        });
    });

    it("renders nothing in UpsStatusPanel when unconfigured or null", () => {
        mountPanel(null);
        cy.get('[data-testid="ups-status-panel"]').should("not.exist");

        mountPanel({...HEALTHY_UPS, configured: false, status: "UNCONFIGURED"});
        cy.get('[data-testid="ups-status-panel"]').should("not.exist");
    });

    it("renders ONLINE UPS panel without assertive live region and keeps secondary telemetry inside native details", () => {
        mountPanel(HEALTHY_UPS);

        cy.get('[data-testid="ups-status-panel"]').should("be.visible");
        cy.get('[data-testid="ups-status-chip"]').should("contain.text", "Online (AC Power)");
        cy.get('[data-testid="ups-battery-pct-chip"]').should("contain.text", "Battery: 100%");
        cy.get('[data-testid="ups-runtime-chip"]').should("contain.text", "Est. runtime: 40 min");
        cy.get('[data-testid="ups-load-pct-chip"]').should("contain.text", "Load: 26%");

        // Normal ONLINE state must never assertively interrupt assistive technology.
        cy.get('[data-testid="ups-status-primary"]')
            .should("not.have.attr", "role", "alert")
            .and("not.have.attr", "aria-live", "assertive");
        cy.get('[data-testid="ups-status-panel"] svg').each(($svg) => {
            expect($svg).to.have.attr("aria-hidden", "true");
        });

        // Native <details>/<summary> starts collapsed and contains no heading elements inside <summary>.
        cy.get('[data-testid="ups-status-details"]').should("not.have.attr", "open");
        cy.get('[data-testid="ups-status-details"]').within(() => {
            cy.get("summary").find("h1, h2, h3, h4, h5, h6").should("not.exist");
            cy.get("summary").click();
            cy.contains("APC Smart-UPS 1500").should("be.visible");
            cy.contains("usbhid-ups").should("be.visible");
            cy.contains("121.4 V").should("be.visible");
            cy.contains("≤ 20% · ≤ 5 min").should("be.visible");
        });
    });

    it("sets assertive alert role on UpsStatusPanel only during active power-loss/fault states", () => {
        mountPanel({
            ...HEALTHY_UPS,
            status: "ON_BATTERY",
            onBattery: true,
            batteryChargePct: 62,
            batteryRuntimeSeconds: 1080,
        });

        cy.get('[data-testid="ups-status-primary"]')
            .should("have.attr", "role", "alert")
            .and("have.attr", "aria-live", "assertive");
        cy.get('[data-testid="ups-status-chip"]').should("contain.text", "On Battery");
        cy.get('[data-testid="ups-battery-pct-chip"]').should("contain.text", "Battery: 62%");
        cy.get('[data-testid="ups-runtime-chip"]').should("contain.text", "Est. runtime: 18 min");
    });

    it("renders global alert banner only on active alert states with correct warning vs error severity", () => {
        mountGlobalBanner(null);
        cy.get('[data-testid="ups-global-alert-banner"]').should("not.exist");

        mountGlobalBanner({...HEALTHY_UPS, configured: false, status: "UNCONFIGURED"});
        cy.get('[data-testid="ups-global-alert-banner"]').should("not.exist");

        mountGlobalBanner(HEALTHY_UPS);
        cy.get('[data-testid="ups-global-alert-banner"]').should("not.exist");

        mountGlobalBanner({
            ...HEALTHY_UPS,
            status: "ON_BATTERY",
            onBattery: true,
            batteryChargePct: 54,
            batteryRuntimeSeconds: 900,
        });
        cy.get('[data-testid="ups-global-alert-banner"]')
            .should("be.visible")
            .and("have.attr", "role", "alert")
            .and("have.attr", "aria-live", "assertive")
            .and("have.class", "MuiAlert-filledWarning")
            .and("contain.text", "On Battery")
            .and("contain.text", "Battery: 54%")
            .and("contain.text", "Est. runtime: 15 min");

        mountGlobalBanner({
            ...HEALTHY_UPS,
            status: "SHUTTING_DOWN",
            onBattery: true,
            lowBattery: true,
            shutdownInProgress: true,
            batteryChargePct: 12,
            batteryRuntimeSeconds: 120,
        });
        cy.get('[data-testid="ups-global-alert-banner"]')
            .should("be.visible")
            .and("have.attr", "role", "alert")
            .and("have.attr", "aria-live", "assertive")
            .and("have.class", "MuiAlert-filledError")
            .and("contain.text", "Shutting Down")
            .and("contain.text", "Battery: 12%")
            .and("contain.text", "Est. runtime: 2 min");

        mountGlobalBanner({
            ...HEALTHY_UPS,
            status: "COMMS_LOST",
        });
        cy.get('[data-testid="ups-global-alert-banner"]')
            .should("be.visible")
            .and("have.class", "MuiAlert-filledWarning")
            .and("contain.text", "Comms Lost");

        mountGlobalBanner({
            ...HEALTHY_UPS,
            status: "ONLINE",
            overload: true,
        });
        cy.get('[data-testid="ups-global-alert-banner"]')
            .should("be.visible")
            .and("have.class", "MuiAlert-filledError");
    });
});
