export type VendorFeeKey = "hourlyRate" | "emergencyRate" | "tripFee";
export type VendorFeePresence = Partial<Record<VendorFeeKey, boolean>>;

// Legacy zeroes may be blank inputs or actual zero fees; require confirmation.
export function isVendorFeeProvided(value: number | null | undefined, provided?: boolean): boolean {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 &&
    (provided ?? (value > 0));
}

export function isValidVendorFeeInput(raw: string): boolean {
  const value = raw.trim();
  return value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0);
}

