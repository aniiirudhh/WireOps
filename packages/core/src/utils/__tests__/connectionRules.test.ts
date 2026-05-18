import { describe, it, expect } from "vitest";
import { validateConnection } from "../connectionRules";

describe("validateConnection", () => {
  it("allows a valid pair (lb → ec2)", () => {
    expect(validateConnection("lb", "ec2")).toEqual({ allowed: true });
  });

  it("allows vpc → lb", () => {
    expect(validateConnection("vpc", "lb")).toEqual({ allowed: true });
  });

  it("allows ec2 → rds", () => {
    expect(validateConnection("ec2", "rds")).toEqual({ allowed: true });
  });

  it("blocks lambda → rds with a reason", () => {
    const result = validateConnection("lambda", "rds");
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(/Lambda/i);
    expect(result.reason).toMatch(/RDS/i);
  });

  it("allows rds → lambda (only one direction is blocked)", () => {
    expect(validateConnection("rds", "lambda")).toEqual({ allowed: true });
  });

  it("allows connection when source type is undefined", () => {
    expect(validateConnection(undefined, "ec2")).toEqual({ allowed: true });
  });

  it("allows connection when target type is undefined", () => {
    expect(validateConnection("ec2", undefined)).toEqual({ allowed: true });
  });

  it("allows connection when both types are undefined", () => {
    expect(validateConnection(undefined, undefined)).toEqual({ allowed: true });
  });

  it("allows unknown type pairs not in the blocklist", () => {
    expect(validateConnection("s3", "lambda")).toEqual({ allowed: true });
    expect(validateConnection("apigateway", "lambda")).toEqual({ allowed: true });
    expect(validateConnection("cloudfront", "lb")).toEqual({ allowed: true });
  });
});
