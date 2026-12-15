import assert from 'node:assert/strict';

export async function assertPageRedirect(response, path) {
  if (response.status === 307) {
    assert.equal(response.headers.get('location'), path);
    return;
  }
  // Request-time redirects can be emitted after the public Suspense shell streams.
  assert.equal(response.status, 200);
  const html = await response.text();
  assert(html.includes('NEXT_REDIRECT;replace;' + path + ';307;') ||
    html.includes('http-equiv="refresh" content="1;url=' + path + '"'),
  'Expected a streamed redirect to ' + path);
}
