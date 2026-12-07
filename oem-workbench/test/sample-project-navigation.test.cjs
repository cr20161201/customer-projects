const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const main = fs.readFileSync(new URL('../src/main.js', `file://${__filename}`), 'utf8');
const moduleSource = fs.readFileSync(new URL('../src/SampleProjectsModule.js', `file://${__filename}`), 'utf8');

test('sample project list is mounted once and project detail routes to the same module', () => {
  assert.match(main, /<SampleProjectsModule v-if="routeAllowed && \(route==='samples' \|\| route\.startsWith\('sample-project\/'\)\)"/);
  assert.doesNotMatch(main, /<div v-if="routeAllowed && route==='samples'" class="business-card-grid"/);
});

test('whole project card links to its project detail route and returning restores list route', () => {
  assert.match(moduleSource, /class="business-image-card sample-project-card" :href="'#sample-project\/'\+encodeURIComponent\(project\.id\)"/);
  assert.match(moduleSource, /location\.hash = `#sample-project\/\$\{encodeURIComponent\(project\.id\)\}`/);
  assert.match(moduleSource, /const closeDetail = \(\) => \{ location\.hash = '#samples'; \}/);
  assert.match(moduleSource, /<section v-if="projectId && detailDraft" class="vue-module-page list-module-page sample-project-detail-page">/);
  assert.doesNotMatch(moduleSource, /v-model:visible="detailOpen"/);
});

test('sample library, production orders and purchases render in separate route containers', () => {
  assert.match(main, /<section v-if="routeAllowed && route==='sample-library'"[^>]*sample-library-page/);
  assert.match(main, /<BulkOrders v-if="routeAllowed && \(route==='orders'/);
  assert.match(main, /<PurchaseOrdersModule v-if="routeAllowed && route==='purchases'"/);
  assert.doesNotMatch(main, /\['sample-library','orders','purchases'\]\.includes\(route\)/);
});
