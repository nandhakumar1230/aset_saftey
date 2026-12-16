import test from 'node:test';
import assert from 'node:assert/strict';
import { sameOrigin } from './request.ts';
const make = (headers) => new Request('https://www.asetcollege.ac.in/api/enquiry', { method:'POST', headers });
test('accepts same-origin form submissions', () => {
  assert.equal(sameOrigin(make({origin:'https://www.asetcollege.ac.in','sec-fetch-site':'same-origin'})), true);
  assert.equal(sameOrigin(make({referer:'https://www.asetcollege.ac.in/contact'})), true);
  assert.equal(sameOrigin(new Request('http://localhost:3000/api/enquiry', { method:'POST', headers:{host:'www.asetcollege.ac.in','x-forwarded-proto':'https',origin:'https://www.asetcollege.ac.in'} })), true);
});
test('rejects cross-origin, same-site and unverifiable submissions', () => {
  for (const headers of [{origin:'https://evil.example'}, {origin:'https://www.asetcollege.ac.in','sec-fetch-site':'cross-site'}, {origin:'https://admin.asetcollege.ac.in','sec-fetch-site':'same-site'}, {}, {origin:'null'}]) assert.equal(sameOrigin(make(headers)), false);
});
