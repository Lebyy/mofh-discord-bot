var Discord = require('discord.js');
const config = require('../config.json');
const clients = require('../lib/clients');

exports.run = async(client, msg, args) => {
    if (!msg.member.hasPermission("ADMINISTRATOR")) return msg.channel.send(`**:x: | You don't have enough permissionns to run this command**`)
    let prefix = config.prefix;

    var list;
    try {
        list = clients.all();
    } catch (error) {
        return msg.channel.send(`**:x: | Could not read the client list: ${error.message}**`);
    }

    if (list.length === 0) {
        return msg.channel.send(`**:information_source: | No accounts recorded yet. Run \`${prefix}createaccount\` and they will show up here.**`);
    }

    // Discord caps a message at 2000 characters. Build one line per account and
    // split into extra embeds before that limit, rather than truncating silently.
    var lines = [];
    for (var i = 0; i < list.length; i++) {
        var row = list[i];
        var domain = row.domain ? row.domain : 'no domain recorded';
        var plan = row.plan ? row.plan : 'no plan recorded';
        lines.push(`**\`${row.username}\`** - ${domain} - ${plan}`);
    }

    var chunks = [];
    var current = '';
    for (var j = 0; j < lines.length; j++) {
        var candidate = current ? current + '\n' + lines[j] : lines[j];
        if (candidate.length > 3800) {
            chunks.push(current);
            current = lines[j];
        } else {
            current = candidate;
        }
    }
    if (current) chunks.push(current);

    for (var k = 0; k < chunks.length; k++) {
        var embed = new Discord.MessageEmbed()
            .setTitle(k === 0 ? `👥 | Clients (${list.length})` : `👥 | Clients (${list.length}) - part ${k + 1}`)
            .setDescription(chunks[k])
            .setFooter(`${client.user.username} | ${clients.filePath()}`)
            .setColor(`#44a6e3`);
        await msg.channel.send(embed);
    }

    return JSON.stringify({ success: true, message: list, error: '' });
}
