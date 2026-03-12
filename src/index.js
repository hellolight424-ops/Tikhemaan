require('dotenv').config();
const { Client, IntentsBitField, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
    intents: [
        IntentsBitField.Flags.Guilds,                      // Nodig voor kanalen, rollen en basis server info
        IntentsBitField.Flags.GuildMembers,               // Nodig voor join/leave en profiel updates
        IntentsBitField.Flags.GuildModeration,            // Nodig voor Ban/Unban logs
        IntentsBitField.Flags.GuildEmojisAndStickers,     // Nodig voor Emoji en Sticker logs
        IntentsBitField.Flags.GuildIntegrations,          // Nodig voor Webhook en integratie logs
        IntentsBitField.Flags.GuildInvites,               // Nodig voor het aanmaken/verwijderen van invites
        IntentsBitField.Flags.GuildVoiceStates,           // Nodig voor alle Voice join/leave/switch logs
        IntentsBitField.Flags.GuildMessages,              // Nodig voor message delete/update
        IntentsBitField.Flags.MessageContent,             // Nodig om de INHOUD van verwijderde berichten te zien
        IntentsBitField.Flags.GuildScheduledEvents,       // Nodig voor Event logs
        IntentsBitField.Flags.AutoModerationConfiguration,// Nodig voor wijzigingen in Automod regels
        IntentsBitField.Flags.AutoModerationExecution     // Nodig voor logs wanneer Automod iemand blokkeert
    ],
    // Partials zijn cruciaal: hiermee logt de bot ook berichten 
    // die zijn verstuurd VOORDAT de bot opstond.
    partials: [
        Partials.Message, 
        Partials.Channel, 
        Partials.Reaction, 
        Partials.User, 
        Partials.GuildMember
    ],
});

client.commands = new Collection();
client.commandArray = [];

// ---------------------------------------------------------------------
// LAAD ALLE HANDLERS IN functions/handlers
// ---------------------------------------------------------------------

const handlersPath = path.join(__dirname, 'functions', 'handlers');
if (!fs.existsSync(handlersPath)) {
    console.error("❌ Map bestaat niet:", handlersPath);
    process.exit(1);
}

const handlerFiles = fs.readdirSync(handlersPath).filter(f => f.endsWith('.js'));
if (handlerFiles.length === 0) {
    console.error("❌ Geen .js bestanden gevonden in handlers map!");
    process.exit(1);
}

for (const file of handlerFiles) {
    const filePath = path.join(handlersPath, file);
    console.log("🔧 Handler laden:", filePath);

    const handler = require(filePath);
    if (typeof handler === 'function') {
        handler(client);
    } else {
        console.warn(`⚠️ Handler ${file} exporteert geen functie!`);
    }
}

// Controleer of de functies bestaan
console.log("👉 client.handleEvents =", client.handleEvents ? "✅ gevonden" : "❌ NIET gevonden");
console.log("👉 client.handleCommands =", client.handleCommands ? "✅ gevonden" : "❌ NIET gevonden");

// Nu aanroepen
(async () => {
    await client.handleEvents();
    await client.handleCommands();
    await client.login(process.env.TOKEN);
})();

