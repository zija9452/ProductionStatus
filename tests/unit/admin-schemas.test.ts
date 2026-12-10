import { describe, expect, it } from "vitest";
import { Category, CustomerDoc, Fabric, GarmentWeights, Named, PanelSizes, PriceRow, RushCharge, StaffCreate, StaffUpdate, Terms, UploadRequest, Style, CustomerStyle } from "@/lib/admin/schemas";

describe("StaffCreate", () => {
  const ok = { name: "Bilal", username: " Bilal ", email: "", role: "filing-designer", password: "12345678" };
  it("normalizes username and empty email", () => {
    const r = StaffCreate.parse(ok);
    expect(r.username).toBe("bilal");
    expect(r.email).toBeNull();
  });
  it("rejects bad usernames, roles, short passwords, bad emails", () => {
    expect(StaffCreate.safeParse({ ...ok, username: "a b" }).success).toBe(false);
    expect(StaffCreate.safeParse({ ...ok, role: "admin-cutting" }).success).toBe(false);
    expect(StaffCreate.safeParse({ ...ok, password: "123" }).success).toBe(false);
    expect(StaffCreate.safeParse({ ...ok, email: "not-mail" }).success).toBe(false);
  });
});

it("StaffUpdate keeps an optional email", () =>
  expect(StaffUpdate.parse({ id: "u1", name: "Sara", username: "Sara", email: "Sara@JNS.pk", role: "mockup-designer" }).email).toBe("sara@jns.pk"));

const CUST = "8d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f";
const PROD = "1d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f";

it("Article needs a name and one category", () => {
  const p = { active: true, sortOrder: 0, groupId: PROD };
  expect(Category.safeParse({ ...p, name: " " }).success).toBe(false);
  expect(Category.safeParse({ ...p, name: "Jersey", groupId: "" }).success).toBe(false);
  expect(Category.parse({ ...p, name: " Jersey " }).name).toBe("Jersey");
});

it("Style needs a product, a name, and one main mockup pattern (no size specs: per customer, 2026-12-08)", () => {
  const png = { provider: "cloudinary", key: "company/docs/mockup_pattern/r.png", name: "r.png", mime: "image/png", size: 10 };
  const s = {
    categoryId: PROD, name: " Round neck ", active: true, sortOrder: 0, patterns: ["Front", "Back"],
    mockups: [{ file: png, isMain: true }],
  };
  expect(Style.parse(s).name).toBe("Round neck");
  expect(Style.safeParse({ ...s, name: "" }).success).toBe(false);
  expect(Style.safeParse({ ...s, categoryId: "" }).success).toBe(false);
  expect(Style.safeParse({ ...s, mockups: [] }).success).toBe(false);
  expect(Style.safeParse({ ...s, patterns: ["Front", "front"] }).success).toBe(false);
  // Spec 017: sizes in order, no repeats; left out = none.
  expect(Style.parse(s).sizes).toEqual([]);
  expect(Style.parse({ ...s, sizes: [" S ", "M"] }).sizes).toEqual(["S", "M"]);
  expect(Style.safeParse({ ...s, sizes: ["M", "m"] }).success).toBe(false);
  expect(Style.safeParse({ ...s, mockups: [{ file: png, isMain: true }, { file: png, isMain: true }] }).success).toBe(false);
  expect(Style.safeParse({ ...s, mockups: [{ file: { ...png, name: "r.zip", mime: "application/zip" }, isMain: true }] }).success).toBe(true);
});

it("CustomerStyle: active only with a size spec, one main, PDF or image", () => {
  const png = { provider: "cloudinary", key: "customers/x/docs/size_chart/c.png", name: "c.png", mime: "image/png", size: 10 };
  const c = { customerId: CUST, styleId: PROD, active: true, specs: [{ file: png, isMain: true }] };
  expect(CustomerStyle.safeParse(c).success).toBe(true);
  expect(CustomerStyle.safeParse({ ...c, specs: [] }).success).toBe(false);
  expect(CustomerStyle.safeParse({ ...c, active: false, specs: [] }).success).toBe(true);
  expect(CustomerStyle.safeParse({ ...c, specs: [{ file: png, isMain: false }] }).success).toBe(false);
  expect(CustomerStyle.safeParse({ ...c, specs: [{ file: png, isMain: true }, { file: png, isMain: true }] }).success).toBe(false);
  expect(CustomerStyle.safeParse({ ...c, specs: [{ file: { ...png, name: "c.zip", mime: "application/zip" }, isMain: true }] }).success).toBe(false);
});

describe("CustomerDoc", () => {
  const base = { customerId: CUST, categoryId: PROD, chart: null, name: "Slim", note: "", active: true, sortOrder: 0 };
  const chart = { unit: "in", columns: ["Chest"], rows: [{ size: "M", values: ["20"] }] };
  const pdf = { provider: "cloudinary", key: "customers/x/docs/size_chart/slim.pdf", name: "slim.pdf", mime: "application/pdf", size: 1000 };
  it("size charts take PDF/image only", () => {
    expect(CustomerDoc.safeParse({ ...base, kind: "size_chart", file: pdf }).success).toBe(true);
    expect(CustomerDoc.safeParse({ ...base, kind: "size_chart", file: { ...pdf, name: "p.zip", mime: "application/zip" } }).success).toBe(false);
  });
  it("patterns also take AI, DXF and ZIP", () => {
    expect(CustomerDoc.safeParse({ ...base, kind: "pattern", file: { ...pdf, name: "pattern.dxf", mime: "" } }).success).toBe(true);
    expect(CustomerDoc.safeParse({ ...base, kind: "pattern", file: { ...pdf, name: "pattern.exe", mime: "application/x-msdownload" } }).success).toBe(false);
  });
  it("files are at most 20 MB and need a customer", () => {
    expect(CustomerDoc.safeParse({ ...base, kind: "pattern", file: { ...pdf, size: 21 * 1024 * 1024 } }).success).toBe(false);
    expect(CustomerDoc.safeParse({ ...base, customerId: "x", kind: "pattern", file: pdf }).success).toBe(false);
  });
  it("company defaults have no customer; charts and mockup patterns need a product", () => {
    expect(CustomerDoc.safeParse({ ...base, customerId: null, kind: "size_chart", file: pdf }).success).toBe(true);
    expect(CustomerDoc.safeParse({ ...base, categoryId: null, kind: "size_chart", file: pdf }).success).toBe(false);
    expect(CustomerDoc.safeParse({ ...base, categoryId: null, kind: "mockup_pattern", file: pdf }).success).toBe(false);
    expect(CustomerDoc.safeParse({ ...base, categoryId: null, kind: "pattern", file: pdf }).success).toBe(true);
  });
  it("size charts and patterns need a file (a size chart is a picture, owner 2026-10-27)", () => {
    expect(CustomerDoc.safeParse({ ...base, kind: "size_chart", file: null }).success).toBe(false);
    expect(CustomerDoc.safeParse({ ...base, kind: "size_chart", file: null, chart }).success).toBe(false);
    // An empty table with a picture keeps only the picture.
    const r = CustomerDoc.parse({ ...base, kind: "size_chart", file: { provider: "cloudinary", key: "k.png", name: "k.png", mime: "image/png", size: 10 }, chart: { ...chart, rows: [{ size: "M", values: [""] }] } });
    expect(r.chart).toBeNull();
    expect(CustomerDoc.safeParse({ ...base, kind: "mockup_pattern", file: null }).success).toBe(false);
    expect(CustomerDoc.safeParse({ ...base, kind: "mockup_pattern", file: null, hasFile: true }).success).toBe(true);
  });
  it("upload requests follow the same file rules", () => {
    expect(UploadRequest.safeParse({ customerId: CUST, kind: "pattern", fileName: "a.ai", mime: "", size: 10 }).success).toBe(true);
    expect(UploadRequest.safeParse({ customerId: CUST, kind: "size_chart", fileName: "a.ai", mime: "", size: 10 }).success).toBe(false);
  });
});

it("PriceRow: single piece or kit (a pair), whole non-negative cents (owner 2026-12-09)", () => {
  const piece = { productId: "8d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f", styleId: "9d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f", fabric: "Polyzone 160 GSM" };
  const row = { customerId: CUST, kind: "single", currency: "USD", pieces: [piece], price: 1450, sizePrices: [{ size: "2XL", price: 1550 }] };
  expect(PriceRow.safeParse(row).success).toBe(true);
  expect(PriceRow.safeParse({ ...row, price: -5 }).success).toBe(false);
  expect(PriceRow.safeParse({ ...row, sizePrices: [{ size: "2XL", price: 1.5 }] }).success).toBe(false);
  // Cents (owner 2026-12-09: $12.50 = 1250); whole rupees are checked on save with the customer's currency.
  expect(PriceRow.safeParse({ ...row, price: 1250 }).success).toBe(true);
  expect(PriceRow.safeParse({ ...row, currency: "EUR" }).success).toBe(false);
  expect(PriceRow.safeParse({ ...row, kind: "kit" }).success).toBe(false);
  expect(PriceRow.safeParse({ ...row, kind: "kit", pieces: [piece, piece] }).success).toBe(true);
  expect(PriceRow.safeParse({ ...row, pieces: [piece, piece] }).success).toBe(false);
});

it("Terms cannot be empty", () => expect(Terms.safeParse({ customerId: CUST, body: "   " }).success).toBe(false));

describe("Spec 017: customer catalog", () => {
  const STYLE = "2d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f";
  it("Named and Fabric are global unless a customer is given", () => {
    expect(Named.parse({ name: "Baseball", active: true, sortOrder: 0 }).customerId).toBeNull();
    expect(Named.parse({ name: "Baseball", active: true, sortOrder: 0, customerId: CUST }).customerId).toBe(CUST);
    expect(Named.safeParse({ name: "Baseball", active: true, sortOrder: 0, customerId: "x" }).success).toBe(false);
  });
  it("Fabric needs a whole GSM from 1 to 2000", () => {
    const f = { name: "Interlock", active: true, sortOrder: 0 };
    expect(Fabric.safeParse(f).success).toBe(false);
    expect(Fabric.safeParse({ ...f, gsm: 0 }).success).toBe(false);
    expect(Fabric.safeParse({ ...f, gsm: 160.5 }).success).toBe(false);
    expect(Fabric.safeParse({ ...f, gsm: 2001 }).success).toBe(false);
    expect(Fabric.parse({ ...f, gsm: 160, customerId: CUST })).toMatchObject({ gsm: 160, customerId: CUST });
  });
  it("PanelSizes takes inches (empty = not given) with up to 4 decimals, no small limit", () => {
    const cell = (width: string, height: string) => ({ styleId: STYLE, cells: [{ panel: "Front", size: "M", width, height }] });
    expect(PanelSizes.parse(cell("18.5", "")).cells[0]).toMatchObject({ width: "18.5", height: null });
    expect(PanelSizes.parse(cell(" 20.125 ", "28")).cells[0]).toMatchObject({ width: "20.125", height: "28" });
    expect(PanelSizes.parse(cell("120", "3600")).cells[0]).toMatchObject({ width: "120", height: "3600" });
    expect(PanelSizes.parse(cell("22.1727", "31.5556")).cells[0]).toMatchObject({ width: "22.1727", height: "31.5556" });
    expect(PanelSizes.safeParse(cell("18.12345", "1")).success).toBe(false);
    expect(PanelSizes.safeParse(cell("100000", "1")).success).toBe(false);
    expect(PanelSizes.safeParse(cell("-1", "1")).success).toBe(false);
    expect(PanelSizes.safeParse(cell("18in", "1")).success).toBe(false);
  });
});

describe("GarmentWeights (owner 2026-11-25: kg of a ready piece per size; 2026-11-28: per fabric)", () => {
  const styleId = "7eb1b7e4-5ec3-4bb9-af74-91addc6783a7";
  const fabricId = "3a1c0c2e-9f4b-4d1a-8e2b-6c5d4e3f2a10";
  it("takes kg with up to 3 decimals per fabric and size, and an empty box as not given", () => {
    const p = GarmentWeights.safeParse({ styleId, cells: [{ fabricId, size: "S", kg: "0.195" }, { fabricId, size: "M", kg: "" }] });
    expect(p.success && p.data.cells).toEqual([{ fabricId, size: "S", kg: "0.195" }, { fabricId, size: "M", kg: null }]);
  });
  it("refuses 0, letters and more than 3 decimals", () => {
    for (const kg of ["0", "0.000", "abc", "0.1955"]) expect(GarmentWeights.safeParse({ styleId, cells: [{ fabricId, size: "S", kg }] }).success).toBe(false);
  });
  it("needs the fabric of each weight", () => {
    expect(GarmentWeights.safeParse({ styleId, cells: [{ size: "S", kg: "0.195" }] }).success).toBe(false);
  });
});

describe("RushCharge", () => {
  const id = "11111111-1111-4111-8111-111111111111";
  it("takes flat or percent with an amount, or none", () => {
    expect(RushCharge.safeParse({ customerId: id, kind: "flat", value: 150, currency: "USD" }).success).toBe(true);
    expect(RushCharge.safeParse({ customerId: id, kind: "percent", value: 1000, currency: "USD" }).success).toBe(true);
    expect(RushCharge.safeParse({ customerId: id, kind: null, value: null, currency: "USD" }).success).toBe(true);
  });
  it("refuses an amount without a type, a type without an amount, and over 100%", () => {
    expect(RushCharge.safeParse({ customerId: id, kind: null, value: 150, currency: "USD" }).success).toBe(false);
    expect(RushCharge.safeParse({ customerId: id, kind: "flat", value: null, currency: "USD" }).success).toBe(false);
    expect(RushCharge.safeParse({ customerId: id, kind: "percent", value: 10001, currency: "USD" }).success).toBe(false);
  });
});
