var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var os = require('os');
var path = require('path');

// createaccount.js throws at require time when dotenv finds no .env, so give it
// one and point the ledger somewhere disposable before loading the module.
var tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mofh-create-'));
var envPath = path.join(__dirname, '..', '.env');
var wroteEnv = false;
if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, 'mofh_api_user=test\nmofh_api_key=test\n');
    wroteEnv = true;
}
process.env.MOFH_CLIENTS_FILE = path.join(tmp, 'clients.json');

var axios = require('axios');
var clients = require('../lib/clients');
var createaccount = require('../commands/createaccount');

var originalPost = axios.post;

test.after(function () {
    axios.post = originalPost;
    fs.rmSync(tmp, { recursive: true, force: true });
    if (wroteEnv) fs.rmSync(envPath, { force: true });
});

function fakeMsg() {
    var sent = [];
    return {
        sent: sent,
        member: { hasPermission: function () { return true; } },
        channel: { send: function (payload) { sent.push(payload); return Promise.resolve(); } }
    };
}

var CREATED_XML = [
    '<createacct>',
    '  <result>',
    '    <status>1</status>',
    '    <statusmsg>Account created</statusmsg>',
    '    <options><vpusername>alice</vpusername></options>',
    '  </result>',
    '</createacct>'
].join('\n');

test('a successful create is recorded in the local client ledger', async function () {
    axios.post = function () { return Promise.resolve({ data: CREATED_XML }); };
    var msg = fakeMsg();

    await createaccount.run({ user: { username: 'bot' } }, msg, ['alice', 'pw', 'a@example.com', 'alice.example.com', 'basic']);

    assert.strictEqual(msg.sent.length > 0, true, 'the create must still reply to Discord');
    var list = clients.read();
    assert.strictEqual(list.length, 1, 'the created account must appear in the ledger');
    assert.strictEqual(list[0].username, 'alice');
    assert.strictEqual(list[0].domain, 'alice.example.com');
    assert.strictEqual(list[0].plan, 'basic');
});

test('a failed create is NOT recorded', async function () {
    axios.post = function () {
        return Promise.resolve({
            data: '<createacct><result><status>0</status><statusmsg>Username already exists</statusmsg></result></createacct>'
        });
    };
    var msg = fakeMsg();

    await createaccount.run({ user: { username: 'bot' } }, msg, ['bob', 'pw', 'b@example.com', 'bob.example.com', 'basic']);

    assert.strictEqual(clients.find('bob'), null, 'a rejected create must not be recorded');
    assert.strictEqual(clients.count(), 1);
});

test('a broken ledger does not turn a successful create into an error reply', async function () {
    fs.writeFileSync(clients.filePath(), '{not json');
    axios.post = function () { return Promise.resolve({ data: CREATED_XML }); };
    var msg = fakeMsg();

    await createaccount.run({ user: { username: 'bot' } }, msg, ['carol', 'pw', 'c@example.com', 'carol.example.com', 'basic']);

    var said = String(msg.sent[0] || '');
    assert.ok(said.indexOf('succesfully created') !== -1, 'the success reply must survive a ledger failure');
});
