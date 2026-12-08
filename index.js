const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('./config.json');
const db = require('./DB/dbconnection.js');

const PORT = config.PORT ?? 3000;
const WEBHOOK = config.LICENSE_WEBHOOK ?? config.LICANCE_WEBHOOK; // old key still read

const app = express();
app.use(express.json());
// Behind nginx / Cloudflare, set TRUST_PROXY so the caller's real IP is used.
app.set('trust proxy', config.TRUST_PROXY ?? false);

// ---------- Discord bot: /addlicense, /removelicense, /listlicenses ----------

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();
const commands = [];

const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
    } else {
        console.warn(`[WARNING] '${file}' is not a valid command.`);
    }
}

const rest = new REST({ version: '10' }).setToken(config.TOKEN);
(async () => {
    try {
        await rest.put(Routes.applicationCommands(config.CLIENT_ID), { body: commands });
        console.log('Slash commands loaded.');
    } catch (error) {
        console.error('Error loading commands:', error);
    }
})();

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand())
        return;
    const command = client.commands.get(interaction.commandName);
    if (!command)
        return;
    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        await interaction.reply({ content: 'An error occurred while executing the command.', ephemeral: true });
    }
});

client.once('ready', () => console.log(`${client.user.tag} logged in and is ready.`));

// ---------- Verification API ----------
// GET /check?product=my-game          -> checks the caller's own IP (no IP lookup needed on the client)
// GET /check?ip=1.2.3.4&product=...   -> checks a given IP
// GET /check_ip?ip=1.2.3.4            -> the original endpoint, unchanged
// Answers with plain text: VALID, INVALID or ERROR (and JSON with ?format=json).

function callerIp(req) {
    return String(req.ip ?? '').replace(/^::ffff:/, '');
}

function check(req, res) {
    const ip = String(req.query.ip ?? callerIp(req)).trim();
    const product = req.query.product ? String(req.query.product).trim() : null;
    const json = req.query.format === 'json';
    const answer = (code, status, extra = {}) =>
        res.status(code).type(json ? 'json' : 'text').send(json ? { status, ip, product, ...extra } : status);
    const info = { ip, product, userAgent: req.get('user-agent'), host: req.get('host') };

    if (!ip) {
        notify('IP missing from the request', { ...info, status: 'INVALID' });
        return answer(400, 'INVALID');
    }

    // A license with no product is valid for every product.
    const sql = product
        ? 'SELECT servername FROM licenses WHERE ip_address = ? AND (product = ? OR product IS NULL) LIMIT 1'
        : 'SELECT servername FROM licenses WHERE ip_address = ? LIMIT 1';
    db.query(sql, product ? [ip, product] : [ip], (err, rows) => {
        if (err) {
            console.error(err);
            notify(`Database error: ${err.message}`, { ...info, status: 'ERROR' });
            return answer(500, 'ERROR');
        }
        if (rows.length) {
            notify('Licensed server verified', { ...info, server: rows[0].servername, status: 'VALID' });
            return answer(200, 'VALID', { server: rows[0].servername });
        }
        notify('Unlicensed attempt', { ...info, status: 'INVALID' });
        return answer(200, 'INVALID');
    });
}

app.get('/check', check);
app.get('/check_ip', check);
app.get('/health', (_req, res) => res.send('OK'));

function notify(title, { ip, product, server, userAgent, host, status }) {
    if (!WEBHOOK || WEBHOOK === 'DISCORD_CHANNEL_WEBHOOK')
        return;
    const colors = { VALID: 0x00ff00, INVALID: 0xff0000, ERROR: 0xffff00 };
    const fields = [
        { name: 'IP Address', value: ip || 'Unknown', inline: true },
        { name: 'Product', value: product || 'Any', inline: true },
    ];
    if (server)
        fields.push({ name: 'Server', value: server, inline: true });
    fields.push(
        { name: 'User Agent', value: userAgent || 'Unknown', inline: false },
        { name: 'Host', value: host || 'Unknown', inline: false },
    );
    axios.post(WEBHOOK, {
        embeds: [{ title, color: colors[status] ?? 0x3498db, fields, timestamp: new Date(), footer: { text: 'Pixel License' } }],
    }).catch(err => console.error('Discord webhook error:', err.message));
}

app.listen(PORT, () => console.log(`License API listening on port ${PORT}.`));
client.login(config.TOKEN);
