import { describe, expect, it } from "vitest";
import { ART_MSG, articlePictures, articleRev, articleVersion, articleVersions, customerVersion, forwardLock, forwardMoves, nextArticleVersion, nextVersionOf, replacedByNew, sentBackByDesigner, validateRevisionFiles, type ArticleRow } from "@/lib/domain/articles";
import { stampLabel } from "@/lib/domain/rev-stamp";
import type { Stage } from "@/lib/domain/article-flow";

const a = (id: string, name: string, stage: Stage | null = "designer", over: Partial<ArticleRow> = {}): ArticleRow => ({
  id, categoryId: "c", categoryName: "Jersey", itemName: name, stage, ...over,
});

describe("validateRevisionFiles", () => {
  it("needs new pictures for at least one article with the designer, none for the others", () => {
    const items = [a("h", "Home"), a("w", "Away", "admin")];
    expect(validateRevisionFiles(items, [{ itemId: "h" }])).toBe("");
    expect(validateRevisionFiles(items, [])).toBe(ART_MSG.nothing);
    // One of two articles with the designer can go on its own.
    expect(validateRevisionFiles([a("h", "Home"), a("t", "Third")], [{ itemId: "t" }])).toBe("");
    expect(validateRevisionFiles(items, [{ itemId: "h" }, { itemId: "w" }])).toBe(ART_MSG.notWithYou("Jersey · Away"));
  });
  it("refuses pictures without an article, and a submit with nothing to do", () => {
    expect(validateRevisionFiles([a("h", "Home")], [{ itemId: null }])).toBe(ART_MSG.noArticle);
    expect(validateRevisionFiles([a("h", "Home")], [{ itemId: "zz" }])).toBe(ART_MSG.noArticle);
    expect(validateRevisionFiles([a("h", "Home", "approved")], [])).toBe(ART_MSG.nothing);
  });
});

describe("articlePictures / articleRev", () => {
  it("puts the designer's main picture first (owner 2026-11-03)", () => {
    const f = (id: string, isMain: boolean) => ({ id, scope: "mockup_rev", itemId: "a", rev: 1, isMain });
    expect(articlePictures([f("x", false), f("y", true), f("z", false)], "a", 1).map((p) => p.id)).toEqual(["y", "x", "z"]);
  });
  const f = (itemId: string, rev: number, id = `${itemId}${rev}`) => ({ id, itemId, rev, scope: "mockup_rev" });
  // Rev 1: all three; Rev 2: only the home jersey changed.
  const files = [f("h", 1), f("w", 1), f("s", 1), f("h", 2, "h2a"), f("h", 2, "h2b")];
  it("shows each article's last changed pictures", () => {
    expect(articlePictures(files, "h", 2).map((x) => x.id)).toEqual(["h2a", "h2b"]);
    expect(articlePictures(files, "w", 2).map((x) => x.id)).toEqual(["w1"]);
    expect(articlePictures(files, "h", 1).map((x) => x.id)).toEqual(["h1"]);
    expect(articlePictures(files, "h", null)).toEqual([]);
  });
  it("counts each article's own revisions", () => {
    expect(articleRev(files, "h", 2)).toBe(2);
    expect(articleRev(files, "w", 2)).toBe(1);
  });
});

describe("forwardMoves / forwardLock", () => {
  const items = [a("h", "Home", "incharge"), a("w", "Away", "admin"), a("s", "Shorts", "designer")];
  const r = { type: "mockup", items };
  const pic = (itemId: string) => ({ scope: "mockup_rev", itemId });
  it("forwarding an article on moves only that article, if it waits for the forwarder", () => {
    expect(forwardMoves("incharge", "admin_incharge", r, [pic("h"), pic("w")]).map((x) => x.id)).toEqual(["h"]);
    expect(forwardMoves("admin", "customer", r, [pic("w")]).map((x) => x.id)).toEqual(["w"]);
    expect(forwardMoves("admin", "admin_incharge", r, [pic("w")])).toEqual([]);
    expect(forwardMoves("incharge", "admin_incharge", r, [{ scope: "reply", itemId: "h" }])).toEqual([]);
  });
  it("Admin can't send an article the Incharge hasn't passed on", () => {
    expect(forwardLock("admin", "customer", r, [pic("h")])).toMatch(/hasn't approved/);
    expect(forwardLock("admin", "customer", r, [pic("w")])).toBeNull();
    expect(forwardLock("incharge", "admin_incharge", r, [pic("h")])).toBeNull();
  });
});

describe("article versions (customer redo = whole number, team redo = point)", () => {
  it("counts team changes as points and customer changes as a new number", () => {
    // Pictures at request revisions 1, 2, 3 (team asked), 5 (customer asked on 3), 6 (team asked).
    const v = articleVersions([1, 2, 3, 5, 6], [3]);
    expect([...v.values()]).toEqual(["1", "1.1", "1.2", "2.2", "2.3"]);
  });
  it("gives the next version", () => {
    expect(nextArticleVersion([], [])).toBe("1");
    expect(nextArticleVersion([1, 2], [])).toBe("1.2");
    expect(nextArticleVersion([1, 2], [2])).toBe("2.1");
    expect(nextArticleVersion([1], [1])).toBe("2");
  });
  it("reads files and history", () => {
    const files = [{ scope: "mockup_rev", itemId: "h", rev: 1 }, { scope: "mockup_rev", itemId: "h", rev: 4 }];
    const history = [{ itemId: "h", action: "Customer requested changes", rev: 1 }];
    // Mockup Revs start at 0 (owner 2026-11-12).
    expect(articleVersion(files, history, "h", 4)).toBe("1");
    expect(articleVersion(files, history, "h", 1)).toBe("0");
    expect(articleVersion(files, history, "x", 4)).toBeNull();
  });
  it("customers see the whole number only", () => {
    expect(customerVersion("2.3")).toBe("2");
    expect(customerVersion("1")).toBe("1");
  });
});

describe("mockup Revs count customer rounds only (owner 2026-11-12)", () => {
  const f = (id: string, rev: number, provider = "cloudinary") => ({ id, scope: "mockup_rev", itemId: "h", rev, provider });
  const sent = [{ itemId: "h", action: "Sent to customer", rev: 1 }];
  it("staff and customer see the same whole number", () => {
    const files = [f("a", 1), f("b", 2), f("c", 3)];
    expect(articleVersion(files, sent, "h", 3)).toBe("0");
    const asked = [...sent, { itemId: "h", action: "Customer requested changes", rev: 1 }];
    expect(articleVersion(files, asked, "h", 3)).toBe("1");
    expect(nextVersionOf(files, asked, "h")).toBe("1");
    expect(nextVersionOf([], [], "h")).toBe("0");
  });
  it("new pictures replace only those the customer never got", () => {
    const files = [f("a", 1), f("b", 2), f("c", 3, "replaced")];
    expect(replacedByNew(files, sent, "h").map((x) => x.id)).toEqual(["b"]);
    expect(replacedByNew(files, [], "h").map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("counts internal backs per article and designer, not changes passed down from the customer", () => {
    const files = [{ ...f("a", 1), uploadedBy: "hira" }, { ...f("b", 3, "replaced"), uploadedBy: "samra" }, { ...f("c", 4), uploadedBy: "samra" }];
    const history = [
      ...sent,
      { itemId: "h", action: "Customer requested changes", rev: 1 },
      { itemId: "h", action: "Sent back", rev: 2 },
      { itemId: "h", action: "Sent back", rev: 3 },
    ];
    // The back on rev 2 passes the customer's changes down (Rev 1 was sent); the back on Samra's rev 3 counts.
    expect(sentBackByDesigner([{ id: "h", designerId: "samra" }, { id: "x", designerId: "hira" }], files, history))
      .toEqual([{ n: 1, designerId: "samra", backs: 1 }, { n: 2, designerId: "hira", backs: 0 }]);
    expect(sentBackByDesigner([{ id: "h" }], files, sent)).toEqual([]);
  });
  it("band has no code", () => {
    expect(stampLabel("MR-1003", 1, "2")).toBe("J&S · MR-1003 · A1 · Rev 2");
  });
});

describe("validateRevisionFiles with designers per article", () => {
  const items = [
    { id: "a", categoryId: "c", categoryName: "Jersey", itemName: "Home", stage: "designer" as const, designerId: "ali" },
    { id: "b", categoryId: "c", categoryName: "Jersey", itemName: "Away", stage: "designer" as const, designerId: "sara" },
  ];
  it("asks only for the designer's own articles", () => {
    expect(validateRevisionFiles(items, [{ itemId: "a" }], "ali")).toBe("");
    expect(validateRevisionFiles(items, [{ itemId: "a" }, { itemId: "b" }], "ali")).not.toBe("");
    expect(validateRevisionFiles(items, [], "sara")).toBe(ART_MSG.nothing);
  });
});
