const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'afwezigheden.json');
const PERMITTED_ROLE_NAME = '💼 Boss';
const devrol = '🛠️ Bot Developer';

function loadData() {
    if (!fs.existsSync(DATA_FILE)) return {};
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 4));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('afwezigheid-verwijder')
        .setDescription('Verwijder een afwezigheid via ID of gebruiker')
        .addStringOption(option =>
            option.setName('id')
                .setDescription('De afwezigheid ID')
                .setRequired(false)
        )
        .addUserOption(option =>
            option.setName('gebruiker')
                .setDescription('De gebruiker waarvan je de afwezigheid wilt verwijderen')
                .setRequired(false)
        ),

    async execute(interaction) {
        const member = interaction.member;

        // ✅ Permissie check: Boss of Bot Developer
        if (!member.roles.cache.some(r => r.name === PERMITTED_ROLE_NAME || r.name === devrol)) {
            return interaction.reply({
                content: `❌ Alleen leden met de rol **${PERMITTED_ROLE_NAME}** of **${devrol}** kunnen dit doen.`,
                ephemeral: true
            });
        }

        const id = interaction.options.getString('id');
        const targetUser = interaction.options.getUser('gebruiker');

        if (!id && !targetUser) {
            return interaction.reply({
                content: '❌ Je moet een **ID** of een **gebruiker** opgeven.',
                ephemeral: true
            });
        }

        const data = loadData();
        let removed;
        let entryId;

        if (id) {
            if (!data[id]) {
                return interaction.reply({
                    content: `❌ Geen afwezigheid gevonden met ID: \`${id}\``,
                    ephemeral: true
                });
            }
            removed = data[id];
            entryId = id;
        } else if (targetUser) {
            // Zoek afwezigheid van gebruiker
            entryId = Object.keys(data).find(key => data[key].gebruiker === targetUser.id);
            if (!entryId) {
                return interaction.reply({
                    content: `❌ Geen afwezigheid gevonden voor ${targetUser.tag}`,
                    ephemeral: true
                });
            }
            removed = data[entryId];
        }

        // Verwijder entry
        delete data[entryId];
        saveData(data);

        // ✅ Nette embed met description
        const description = 
`**🆔 ID:** \`${entryId}\`\n
**👤 Gebruiker:** <@${removed.gebruiker}>\n
**📝 Reden:** ${removed.reden || 'Geen reden opgegeven'}\n
**📅 Vanaf:** ${removed.vanaf || 'Niet opgegeven'}\n
**📅 Tot:** ${removed.tot || 'Niet opgegeven'}\n
**🗑️ Verwijderd door:** <@${member.id}>`;

        const embed = new EmbedBuilder()
            .setTitle('🗑️ Afwezigheid Verwijderd')
            .setColor('Red')
            .setDescription(description)
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 512 }))
            .setFooter({ text: `Bot developed by Murat` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};