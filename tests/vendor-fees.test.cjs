const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  module._compile(output, filename);
};

const { isVendorFeeProvided, isValidVendorFeeInput } = require("../lib/vendor-fees.ts");

test("legacy zero is unknown; explicit zero and legacy positive are provided", () => {
  assert.equal(isVendorFeeProvided(0, undefined), false);
  assert.equal(isVendorFeeProvided(0, true), true);
  assert.equal(isVendorFeeProvided(0, false), false);
  assert.equal(isVendorFeeProvided(125, undefined), true);
  assert.equal(isVendorFeeProvided(125, false), false);
  assert.equal(isVendorFeeProvided(undefined, true), false);
  assert.equal(isVendorFeeProvided(-1, true), false);
  assert.equal(isVendorFeeProvided(Infinity, true), false);
  assert.equal(isVendorFeeProvided(NaN, true), false);
});

test("blank or finite nonnegative fee inputs are valid", () => {
  for (const value of ["", "  ", "0", "125", "1.5"]) assert.equal(isValidVendorFeeInput(value), true, value);
  for (const value of ["-1", "NaN", "Infinity", "abc"]) assert.equal(isValidVendorFeeInput(value), false, value);
});

require.extensions[".tsx"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  module._compile(output, filename);
};

const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { VendorSelectionPanel } = require("../components/vendor-selection-panel.tsx");
const baseVendor = {
  serviceCategories: ["AC"], pricingNotes: "", commonRepairCosts: "", baselineRepairPricing: [],
  jobsAssigned: 0, jobsAccepted: 0, jobsCompleted: 0, jobsDropped: 0,
  completionRate: "", dropRate: "", averageAcceptanceTime: "", averageArrivalTime: "", averageCompletionTime: "",
  completionHistoryCount: 0, ratingPlaceholder: "", complianceBadge: "", verificationBadges: [],
  occupiedHomeEligibilityStatus: "", licenseStatus: "", insuranceStatus: "", requestStatus: "Vendor interested",
  requestedAt: "", warnings: []
};
const unknown = { ...baseVendor, userId: "unknown", businessName: "Unknown", hourlyRate: null, emergencyRate: null, tripFee: null };
const free = { ...baseVendor, userId: "free", businessName: "Free", hourlyRate: 0, emergencyRate: 150, tripFee: null };
const paid = { ...baseVendor, userId: "paid", businessName: "Paid", hourlyRate: 90, emergencyRate: 200, tripFee: 25 };
function renderPanel(vendors) {
  const action = () => {};
  return renderToStaticMarkup(React.createElement(VendorSelectionPanel, {
    vendors, ticketId: "test", category: "AC", ticketStatus: "Vendor interested",
    currentVendorUserId: null, currentVendorBusinessName: null,
    approveVendorAction: action, declineVendorAction: action, assignLandlordVendorAction: action
  }));
}

test("comparison excludes unknown fees while retaining explicit zero", () => {
  const html = renderPanel([unknown, free, paid]);
  assert.match(html.slice(html.indexOf("Lowest hourly"), html.indexOf("Lowest trip fee")), /Free.* \$0\/hr/);
  assert.match(html.slice(html.indexOf("Lowest trip fee"), html.indexOf("Lowest emergency fee")), /Paid.* \$25/);
  assert.match(html.slice(html.indexOf("Lowest emergency fee"), html.indexOf("Most complete verification")), /Free.* \$150/);
  assert.match(html, /Not provided/);
});

test("comparison does not name a lowest vendor when all fees are unknown", () => {
  const html = renderPanel([unknown]);
  const feeRows = html.slice(html.indexOf("Lowest hourly"), html.indexOf("Most complete verification"));
  assert.equal((feeRows.match(/Not enough data yet/g) || []).length, 3);
  assert.equal((html.match(/Not provided/g) || []).length, 3);
});

