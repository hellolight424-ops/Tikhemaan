const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const COMMAND_CHANNEL_ID = '1442859051414327417'; // Kanaal waar command gebruikt mag worden
const STAFF_CHANNEL_ID = '1480924270086324234'; // Kanaal waar afwezigheid-info heen gaat
const DATA_FILE = path.join(__dirname, 'afwezigheden.json'); // Opslag van afwezigheden
const PERMITTED_ROLE_NAME = 'S.H.T'; // Rol die dit mag gebruiken

// Functie om een korte unieke ID te maken
function generateID(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = '';
    for (let i = 0; i < length; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
}

// Laad of maak de JSON-file
function loadData() {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

// Sla data op
function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 4));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('afwezigheid')
        .setDescription('Stuur je afwezigheid naar het staff-kanaal.')
        .addStringOption(opt =>
            opt.setName('reden')
                .setDescription('Reden van afwezigheid')
                .setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('vanaf')
                .setDescription('Vanaf wanneer ben je afwezig?')
                .setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('tot')
                .setDescription('Tot wanneer ben je afwezig?')
                .setRequired(true)
        ),

    async execute(interaction) {
        // Kanaal check
if (interaction.channel.id !== COMMAND_CHANNEL_ID) {
    return interaction.reply({
        content: `❌ Dit command mag alleen gebruikt worden in <#${COMMAND_CHANNEL_ID}>.`,
        ephemeral: true
    });
}
        const member = interaction.member;

        // ✅ Permissie-check
        if (!member.roles.cache.some(r => r.name === PERMITTED_ROLE_NAME)) {
            return interaction.reply({
                content: `❌ Je hebt geen toestemming om dit command te gebruiken. Vereist rol: ${PERMITTED_ROLE_NAME}`,
                ephemeral: true
            });
        }

        const reden = interaction.options.getString('reden');
        const vanaf = interaction.options.getString('vanaf');
        const tot = interaction.options.getString('tot');

        // ✅ Genereer unieke ID
        const id = generateID();

        // ✅ Opslaan in JSON
        const data = loadData();
        data[id] = {
            gebruiker: member.id,
            reden,
            vanaf,
            tot,
            timestamp: Date.now()
        };
        saveData(data);

        // ✅ DM naar gebruiker met strakke embed
        const dmEmbed = new EmbedBuilder()
            .setTitle('📬 Afwezigheid Ingediend')
            .setDescription(
                `Je afwezigheid is succesvol geregistreerd!\n\n` +
                `**Unieke ID:** \`${id}\`\n\n`+
                `Bewaar deze ID goed, hiermee kunnen staffleden je afwezigheid terugvinden als dat nodig is. en dit is ook de bewijs van je afwezigheid.\n\n` +
                `Deze afwezigheid id is een bewijs wat je kunt tonen als je ontslag, demote of warn krijgt kun je deze id laten zien aan de staff en dan kunnen ze zien dat je een geldige reden had voor je afwezigheid.`
            )
            .setColor('Green')
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 512 }))
            .setFooter({ text: `Bot developed by Murat` })
            .setTimestamp();

        try {
            await member.send({ embeds: [dmEmbed] });
        } catch {
            // Als DM niet kan
            console.log(`Kon geen DM sturen naar ${member.user.tag}`);
        }

        // ✅ Bevestiging in server
        const userEmbed = new EmbedBuilder()
            .setTitle('✅ Afwezigheid Verzonden')
            .setDescription('Je afwezigheid is succesvol verzonden en de ID is naar je DM gestuurd!')
            .setColor('Green')
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 512 }))
            .setTimestamp();

        await interaction.reply({ embeds: [userEmbed] });

        // ✅ Embed voor staff
        const staffChannel = interaction.guild.channels.cache.get(STAFF_CHANNEL_ID);
        if (!staffChannel) return;

        const staffEmbed = new EmbedBuilder()
            .setTitle('📌 Nieuwe Afwezigheid')
            .setDescription(
                `**ID:** \`${id}\`\n` +
                `**Gebruiker:** <@${member.id}>\n` +
                `**Reden:** ${reden}\n` +
                `**Vanaf:** ${vanaf}\n` +
                `**Tot:** ${tot}`
            )
            .setColor(0x00AE86)
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 512 }))
            .setFooter({ text: `Bot developed by Murat | Gebruiker ID: ${member.id}` })
            .setTimestamp();

        await staffChannel.send({ embeds: [staffEmbed] });
    }
};