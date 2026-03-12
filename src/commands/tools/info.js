const { 
SlashCommandBuilder,
EmbedBuilder,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const PERMITTED_ROLE_NAME = '🛠️ Bot Developer';
const ONTSLAGEN_FILE = path.join(__dirname, 'ontslagen.json');

module.exports = {
data: new SlashCommandBuilder()
.setName('lijstinfo')
.setDescription('Bekijk alle aanvragen en ontslagen'),

async execute(interaction) {

const executor = await interaction.guild.members.fetch(interaction.user.id);

if (!executor.roles.cache.some(r => r.name === PERMITTED_ROLE_NAME)) {
return interaction.reply({
content: `❌ Alleen leden met de rol ${PERMITTED_ROLE_NAME} kunnen dit command gebruiken.`,
ephemeral: true
});
}

let ontslagen = {};

if (fs.existsSync(ONTSLAGEN_FILE)) {
ontslagen = JSON.parse(fs.readFileSync(ONTSLAGEN_FILE));
}

const allData = Object.entries({
...ontslagen
});

if (allData.length === 0) {
return interaction.reply({
content: '❌ Geen aanvragen of ontslagen gevonden.',
ephemeral: true
});
}

let page = 0;

function generateEmbed(page) {

const [id, data] = allData[page];

const tijd = data.timestamp
? `<t:${Math.floor(new Date(data.timestamp).getTime() / 1000)}:f>`
: 'Onbekend';

const embed = new EmbedBuilder()
.setTitle(`📋 Info`)
.setColor(
data.status === 'Goedgekeurd' || data.status === 'Ontslagen'
? 'Green'
: data.status === 'Afgewezen'
? 'Red'
: 'Blue'
)
.setFooter({ text: `Pagina ${page + 1} / ${allData.length}` })
.setTimestamp(data.timestamp ? new Date(data.timestamp) : new Date())
.addFields(
{ name: 'Unieke ID', value: id, inline: false },
{ name: '👤 Gebruiker', value: `<@${data.gebruiker}>`, inline: true },
{ name: '🛠️ Door', value: `<@${data.executor}>`, inline: true },
{ name: '📊 Status', value: data.status, inline: true },
{ name: '📝 Reden', value: data.reason || 'Geen reden', inline: false },
{ name: '🕒 Tijdstip', value: tijd, inline: false }
);

if (data.optionalRole) {
embed.addFields({ name: '⭐ Optionele rol', value: data.optionalRole, inline: false });
}

if (data.rolesGiven) {
embed.addFields({
name: '🎭 Rollen',
value: data.rolesGiven.join(', '),
inline: false
});
}

if (data.approvedBy) {
embed.addFields({
name: '✅ Goedgekeurd door',
value: `<@${data.approvedBy}>`,
inline: true
});
}

if (data.rejectedBy) {
embed.addFields({
name: '❌ Afgewezen door',
value: `<@${data.rejectedBy}>`,
inline: true
});
}

return embed;

}

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId('prev')
.setLabel('⬅️')
.setStyle(ButtonStyle.Secondary),

new ButtonBuilder()
.setCustomId('next')
.setLabel('➡️')
.setStyle(ButtonStyle.Secondary)
);

const message = await interaction.reply({
embeds: [generateEmbed(page)],
components: [row],
ephemeral: true,
fetchReply: true
});

const collector = message.createMessageComponentCollector({
time: 120000
});

collector.on('collect', async i => {

if (i.user.id !== interaction.user.id) {
return i.reply({ content: '❌ Dit is niet jouw menu.', ephemeral: true });
}

if (i.customId === 'prev') {
page = page > 0 ? page - 1 : allData.length - 1;
}

if (i.customId === 'next') {
page = page + 1 < allData.length ? page + 1 : 0;
}

await i.update({
embeds: [generateEmbed(page)],
components: [row]
});

});

}
};