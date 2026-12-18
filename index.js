// V9-BOT - Bot WhatsApp Réel
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        auth: state,
        printQRInTerminal: false,
        browser: ['V9-BOT', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('V9-BOT connecté !');
        }
    });

    // Demande du code de pairage
    if (!sock.authState.creds.registered) {
        const num = '22900000000'; // <-- Mets ton numéro ici sans +
        const code = await sock.requestPairingCode(num);
        console.log('CODE PAIRAGE V9 :', code);
    }

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';

        if (text === '.menu' || text === '.ping') {
            await sock.sendMessage(from, { text: '🤖 *V9-BOT en ligne !*\n\nTape .menu pour voir les commandes.' });
        }
        if (text === '.menu') {
            await sock.sendMessage(from, { text: '*MENU V9-BOT*\n\n.menu - Voir le menu\n.ping - Tester le bot\n.info - Infos du bot' });
        }
        if (text === '.info') {
            await sock.sendMessage(from, { text: '🤖 V9-BOT - Version Réelle\nCréé par Etchoromi' });
        }
    });
}

startBot();
