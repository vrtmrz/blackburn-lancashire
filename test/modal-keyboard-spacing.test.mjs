// Regression test for the memo dialog keyboard spacing.
// The inner .blackburn-modal must not add --keyboard-height to its own
// padding (that produced a keyboard-sized blank area below the buttons).
// Instead, MemoModal marks the outer .modal-container with a dedicated
// class, and mobile styles reserve the safe area (Obsidian variables with
// env() fallback) on that container so the dialog itself shrinks above
// the keyboard. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "styles.css"), "utf8");
const modalTs = readFileSync(join(root, "src", "modal.ts"), "utf8");

function ruleBody(selectorPattern) {
	const match = css.match(selectorPattern);
	assert.ok(match, `styles.css must contain a rule matching ${selectorPattern}`);
	return match[0];
}

test("inner memo dialog does not consume --keyboard-height", () => {
	const bodies = [...css.matchAll(/\.blackburn-modal\s*\{[^}]*\}/g)].map((m) => m[0]);
	assert.ok(bodies.length > 0, "styles.css must define .blackburn-modal");
	for (const body of bodies) {
		assert.ok(
			!body.includes("--keyboard-height"),
			".blackburn-modal must not add --keyboard-height to its padding",
		);
	}
});

test("MemoModal marks the outer modal container", () => {
	assert.match(modalTs, /closest\(\s*["']\.modal-container["']\s*\)/);
	assert.match(modalTs, /blackburn-memo-dialog-container/);
});

test("mobile container reserves the safe area on all four sides", () => {
	const body = ruleBody(/body\.is-mobile\s+\.blackburn-memo-dialog-container\s*\{[^}]*\}/);
	assert.match(body, /box-sizing:\s*border-box/);
	for (const side of ["top", "right", "bottom", "left"]) {
		assert.match(
			body,
			new RegExp(
				`padding-${side}:\\s*var\\(--safe-area-inset-${side},\\s*env\\(safe-area-inset-${side},\\s*0px\\s*\\)\\s*\\)`,
			),
			`container must reserve the ${side} safe area with an env() fallback`,
		);
	}
});

test("mobile container caps the dialog height", () => {
	const body = ruleBody(
		/body\.is-mobile\s+\.blackburn-memo-dialog-container\s+\.modal\s*\{[^}]*\}/,
	);
	assert.match(body, /max-height:\s*100%/);
});
