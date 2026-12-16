import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizePostHtml } from '../blog/html.ts';
test('removes executable HTML and unsafe link schemes', () => {
  const out = sanitizePostHtml('<p onclick="alert(1)">Hello<script>alert(1)</script><a href="javascript:alert(1)">link</a><img src="x" onerror="alert(1)"></p>');
  assert.doesNotMatch(out, /script|onclick|onerror|javascript:/i);
  assert.match(out, /Hello/);
});
test('keeps safe editorial markup', () => {
  const out = sanitizePostHtml('<p><strong>Safe</strong> <a href="https://example.com">link</a></p>');
  assert.match(out, /<strong>Safe<\/strong>/);
  assert.match(out, /https:\/\/example.com/);
});
