var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');

// Point the ledger at a throwaway file before any command module reads it.
var tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mofh-clients-'));
process.env.MOFH_CLIENTS_FILE = path.join(tmp, 'clients.json');

var clients = require('../lib/clients');

test.after(function () {
    fs.rmSync(tmp, { recursive: true, force: true });
});

test('a missing ledger reads as an empty list, not an error', function () {
    assert.deepStrictEqual(clients.read(), []);
    assert.strictEqual(clients.count(), 0);
});

test('add() records an account and creates the file', function () {
    clients.add({ username: 'alice', domain: 'alice.example.com', plan: 'basic' });
    assert.ok(fs.existsSync(clients.filePath()));
    var list = clients.read();
    assert.strictEqual(list.length, 1);
    assert.strictEqual(list[0].username, 'alice');
    assert.strictEqual(list[0].domain, 'alice.example.com');
    assert.strictEqual(list[0].plan, 'basic');
    assert.ok(list[0].created_at, 'add() should stamp created_at');
});

test('add() is keyed on username, so a repeat does not duplicate the row', function () {
    clients.add({ username: 'alice', domain: 'alice2.example.com', plan: 'pro' });
    var list = clients.read();
    assert.strictEqual(list.length, 1, 'alice must appear once');
    assert.strictEqual(list[0].domain, 'alice2.example.com', 'the later create wins');
    assert.strictEqual(list[0].plan, 'pro');
});

test('all() returns rows sorted by username regardless of insert order', function () {
    clients.add({ username: 'carol' });
    clients.add({ username: 'bob' });
    var names = clients.all().map(function (r) { return r.username; });
    assert.deepStrictEqual(names, ['alice', 'bob', 'carol']);
});

test('find() is case-insensitive and returns null for a miss', function () {
    assert.strictEqual(clients.find('ALICE').username, 'alice');
    assert.strictEqual(clients.find('nobody'), null);
    assert.strictEqual(clients.find(undefined), null);
});

test('add() rejects an entry with no username', function () {
    assert.throws(function () { clients.add({}); }, /needs an entry with a username/);
    assert.throws(function () { clients.add(null); }, /needs an entry with a username/);
});

test('missing domain and plan are stored as null, not undefined', function () {
    clients.add({ username: 'dave' });
    var row = clients.find('dave');
    assert.strictEqual(row.domain, null);
    assert.strictEqual(row.plan, null);
});

test('a corrupt ledger fails loudly instead of silently dropping accounts', function () {
    fs.writeFileSync(clients.filePath(), '{not json');
    assert.throws(function () { clients.read(); });
    fs.writeFileSync(clients.filePath(), '{"a":1}');
    assert.throws(function () { clients.read(); }, /must contain a JSON array/);
});
