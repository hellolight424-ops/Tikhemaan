const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'afwezigheden.json');
const PERMITTED_ROLE_NAME = '🛠️ Bot Developer';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('infoafwezigheid')
        .setDescription('Bekijk info van een afwezigheid')
        .addStringOption(option =>
            option.setName('id')
                .setDescription('Unieke afwezigheid ID')
                .setRequired(false)
        )
        .addUserOption(option =>
            option.setName('gebruiker')
                .setDescription('Selecteer een gebruiker')
                .setRequired(false)
        ),

    async execute(interaction) {
        const member = interaction.member;

        // Permissie check
        if (!member.roles.cache.some(r => r.name === PERMITTED_ROLE_NAME)) {
            return interaction.reply({
                content: `❌ Je hebt geen toestemming. Vereist rol: ${PERMITTED_ROLE_NAME}`,
                ephemeral: true
            });
        }

        if (!fs.existsSync(DATA_FILE)) {
            return interaction.reply({
                content: '❌ Geen afwezigheden gevonden.',
                ephemeral: true
            });
        }

        const data = JSON.parse(fs.readFileSync(DATA_FILE));

        const id = interaction.options.getString('id');
        const user = interaction.options.getUser('gebruiker');

        let afwezigheid;
        let gevondenId;

        // Zoek op ID
        if (id) {
            afwezigheid = data[id];
            gevondenId = id;
        }

        // Zoek op gebruiker
        if (!afwezigheid && user) {
            for (const key in data) {
                if (data[key].gebruiker === user.id) {
                    afwezigheid = data[key];
                    gevondenId = key;
                    break;
                }
            }
        }

        if (!afwezigheid) {
            return interaction.reply({
                content: '❌ Geen afwezigheid gevonden.',
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setTitle('📋 Afwezigheid Info')
            .setDescription(
                `\`ID:\` ${gevondenId}\n` +
                `\`Gebruiker:\` <@${afwezigheid.gebruiker}>\n` +
                `\`Reden:\` ${afwezigheid.reden}\n` +
                `\`Vanaf:\` ${afwezigheid.vanaf}\n` +
                `\`Tot:\` ${afwezigheid.tot}`
            )
            .setColor('Blue')
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 512 }))
            .setTimestamp(afwezigheid.timestamp ? new Date(afwezigheid.timestamp) : new Date());

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};