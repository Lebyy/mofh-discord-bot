var fs = require('fs');
var path = require('path');

// MOFH's reseller API has no "list every account" endpoint. The only
// enumeration it offers is getuserdomains.php, which needs a username you
// already know. So the bot keeps its own ledger of accounts it created.
var DEFAULT_FILE = path.join(__dirname, '..', 'clients.json');

function filePath() {
    return process.env.MOFH_CLIENTS_FILE || DEFAULT_FILE;
}

function read() {
    var file = filePath();
    var raw;
    try {
        raw = fs.readFileSync(file, 'utf8');
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
    if (!raw.trim()) return [];
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
        throw new Error('clients.json must contain a JSON array');
    }
    return parsed;
}

function write(list) {
    var file = filePath();
    fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n');
    return list;
}

// Records one created account. The username is the key: creating the same
// username twice must not produce two rows.
function add(entry) {
    if (!entry || !entry.username) {
        throw new Error('add() needs an entry with a username');
    }
    var list = read();
    var row = {
        username: String(entry.username),
        domain: entry.domain ? String(entry.domain) : null,
        plan: entry.plan ? String(entry.plan) : null,
        created_at: entry.created_at || new Date().toISOString()
    };
    var replaced = false;
    for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].username === row.username) {
            list[i] = row;
            replaced = true;
            break;
        }
    }
    if (!replaced) list.push(row);
    write(list);
    return row;
}

function all() {
    var list = read();
    list.sort(function (a, b) {
        return String(a.username).localeCompare(String(b.username));
    });
    return list;
}

function count() {
    return read().length;
}

function find(username) {
    var wanted = String(username || '').toLowerCase();
    var list = read();
    for (var i = 0; i < list.length; i++) {
        if (list[i] && String(list[i].username).toLowerCase() === wanted) return list[i];
    }
    return null;
}

module.exports = { read: read, write: write, add: add, all: all, count: count, find: find, filePath: filePath };
