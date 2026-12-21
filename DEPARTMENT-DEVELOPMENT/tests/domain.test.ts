import {describe,it,expect} from "vitest";
import {validateProductPrefixes} from "../src/lib/prefixes";
import {signedAmount} from "../src/lib/ledger-math";
import {canAssignRole,hasPermission} from "../src/lib/rbac";
describe("prefix validation",()=>{it("accepts active primary prefix",()=>expect(validateProductPrefixes("SA-MP",[])).toBe(true));it("rejects unknown primary",()=>expect(validateProductPrefixes("BAD",[])).toBe(false));it("rejects primary duplicated as additional",()=>expect(validateProductPrefixes("SA-MP",["SA-MP"])).toBe(false));});
describe("ledger",()=>{it("calculates exact signed amounts",()=>{expect(signedAmount({amountMinor:1500n,direction:"CREDIT"})).toBe(1500n);expect(signedAmount({amountMinor:200n,direction:"DEBIT"})).toBe(-200n);});it("rejects non-positive minor units",()=>expect(()=>signedAmount({amountMinor:0n,direction:"CREDIT"})).toThrow());});
describe("role boundaries",()=>{it("prevents admin assigning THE_CREATOR",()=>expect(canAssignRole(["DEPARTMENT_ADMIN"],"THE_CREATOR")).toBe(false));it("allows creator assigning THE_CREATOR",()=>expect(canAssignRole(["THE_CREATOR"],"THE_CREATOR")).toBe(true));it("does not give admin owner critical permission",()=>expect(hasPermission(["DEPARTMENT_ADMIN"],"owner.critical")).toBe(false));});
