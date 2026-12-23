
"use strict";

/*
 * DSS01 - Manage Operations
 * Executable internal control testing.
 *
 * This module evaluates supplied evidence.
 * It does not collect system logs or modify systems.
 */

const DSS01Audit = {

    controls: [
        {
            id: "DSS01-OPS-001",
            name: "Operational Policy Compliance",
            description: "Verify that operational policies are documented.",
            objective: "DSS01",
            test: (evidence) => {
                if (!evidence.policyVersion) {
                    return {
                        status: "not_tested",
                        reason: "Policy version evidence unavailable."
                    };
                }

                return {
                    status: evidence.policyApproved === true
                        ? "pass" : "fail",
                    reason: "Policy approval verification."
                };
            }
        },

        {
            id: "DSS01-OPS-002",
            name: "Operational Event Monitoring",
            description: "Verify that operational events are being collected.",
            objective: "DSS01",
            test: (evidence) => {
                if (!Array.isArray(evidence.events)) {
                    return {
                        status: "not_tested",
                        reason: "Operational event records unavailable."
                    };
                }

                return {
                    status: evidence.events.length > 0
                        ? "pass" : "fail",
                    reason: "Operational event collection test."
                };
            }
        },

        {
            id: "DSS01-OPS-003",
            name: "Error Monitoring",
            description: "Verify that application errors are recorded.",
            objective: "DSS01",
            test: (evidence) => {
                if (!Array.isArray(evidence.errors)) {
                    return {
                        status: "not_tested",
                        reason: "Error log evidence unavailable."
                    };
                }

                const unclassified = evidence.errors.filter(
                    error => !error.category
                );

                return {
                    status: unclassified.length === 0
                        ? "pass" : "fail",
                    reason: `${unclassified.length} unclassified errors found.`
                };
            }
        },

        {
            id: "DSS01-OPS-004",
            name: "Indexed File Discovery",
            description: "Verify that discovered files have traceable indexing records.",
            objective: "DSS01",
            test: (evidence) => {
                if (!Array.isArray(evidence.indexedFiles)) {
                    return {
                        status: "not_tested",
                        reason: "File indexing evidence unavailable."
                    };
                }

                const incomplete = evidence.indexedFiles.filter(file =>
                    !file.path ||
                    !file.discoveredAt ||
                    !file.status ||
                    !file.contentHash
                );

                return {
                    status: incomplete.length === 0
                        ? "pass" : "fail",
                    reason: `${incomplete.length} incomplete indexing records.`
                };
            }
        }
    ],

    run: function (evidence) {
        const results = this.controls.map(control => {
            let result;

            try {
                result = control.test(evidence);
            } catch (error) {
                result = {
                    status: "not_tested",
                    reason: "Control execution error: " + error.message
                };
            }

            return {
                controlId: control.id,
                objective: control.objective,
                name: control.name,
                status: result.status,
                reason: result.reason,
                testedAt: new Date().toISOString()
            };
        });

        return {
            framework: "COBIT",
            objective: "DSS01",
            auditType: "Operational Control Assessment",
            results,
            summary: {
                total: results.length,
                passed: results.filter(r => r.status === "pass").length,
                failed: results.filter(r => r.status === "fail").length,
                notTested: results.filter(
                    r => r.status === "not_tested"
                ).length
            }
        };
    }
};

module.exports = DSS01Audit;
