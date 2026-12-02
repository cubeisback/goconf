import assert from 'node:assert/strict';
import { getApiUrl } from '../lib/apiUrl.mjs';

const path = '/backend/wp-json/pages/v2/home/';
for (const [version, mode, domain] of [
  ['local', 'development', 'dev.goconf.ru'],
  ['local', 'production', 'dev.goconf.ru'],
  ['dev', 'production', 'dev.goconf.ru'],
  ['production', 'production', 'goconf.ru'],
  ['prod', 'production', 'goconf.ru'],
  ['', 'development', 'dev.goconf.ru'],
  ['', 'production', 'goconf.ru'],
]) {
  process.env.NEXT_PUBLIC_VERSION = version;
  process.env.NODE_ENV = mode;
  assert.equal(getApiUrl(path), `https://${domain}${path}`);
  assert.equal(getApiUrl(path.slice(1)), `https://${domain}${path}`);
  assert.equal(getApiUrl('https://example.com/test'), 'https://example.com/test');
}
console.log('API routing: all 7 environment combinations passed.');
