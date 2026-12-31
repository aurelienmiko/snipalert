import test from "node:test";
import assert from "node:assert/strict";
import { LANDING_PAGES } from "../../src/lib/landing-pages.ts";

test("search pages have unique addresses and texts that fit in Google results", () => {
    for (const key of ["slug", "title", "description", "heading"] as const) {
        const values = LANDING_PAGES.map((page) => page[key]);
        assert.equal(new Set(values).size, values.length, key);
    }
    for (const page of LANDING_PAGES) {
        assert.match(page.slug, /^[a-z]+(-[a-z]+)*$/);
        assert.ok(page.title.length <= 72, page.title);
        assert.ok(page.description.length <= 165, page.description);
    }
});
