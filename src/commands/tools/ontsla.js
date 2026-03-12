const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const LOG_CHANNEL_ID = '1436410160598876251';
const PERMITTED_ROLES = [
'💼 Boss',
'🛠️ Bot Developer',
'💼 Underboss'
];
const DATA_FILE = path.join(__dirname, 'ontslagen.json');

const ROLES_TO_REMOVE = [
'💼 Underboss',
'💼  Rechterhand',
'💼 Linkerhand',
'🕵🏽‍♂️ Adviseur',
'🕵🏽‍♂️ Head-Hitman',
'🕵🏽‍♂️ Hitman',
'🔫 Top-shooter',
'🔫  Shooter',
'🔫 Full-Member',
'♟ Member',
'♟ Loopjongen',
'S.H.T',
'Warn 1',
'Warn 2',
'Warn 3',
'✍️ Sollicitatie Behandelaar'
];

module.exports = {
data: new SlashCommandBuilder()
.setName('ontsla')
.setDescription('Verwijdert rollen van een gebruiker met unieke ID voor tracking.')
.addUserOption(option =>
option.setName('gebruiker')
.setDescription('De gebruiker die ontslagen wordt.')
.setRequired(true)
)
.addStringOption(option =>
option.setName('reden')
.setDescription('Reden van ontslag')
.setRequired(false)
),

async execute(interaction) {

const executor = await interaction.guild.members.fetch(interaction.user.id);

if (!executor.roles.cache.some(r => PERMITTED_ROLES.includes(r.name))) {
return interaction.reply({
content: `❌ Alleen **💼 Boss** of **🛠️ Bot Developer** mogen dit command gebruiken.`,
ephemeral: true
});
}

await interaction.deferReply();

const targetUser = interaction.options.getUser('gebruiker');
const reason = interaction.options.getString('reden') || 'Geen reden opgegeven';

const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

if (!targetMember) {
return interaction.editReply('❌ Gebruiker niet gevonden.');
}

const rolesToRemove = targetMember.roles.cache.filter(r => ROLES_TO_REMOVE.includes(r.name));

if (!rolesToRemove.size) {
return interaction.editReply('ℹ️ Geen rollen om te verwijderen.');
}

try {

await targetMember.roles.remove(rolesToRemove);

const uniqueId = Date.now().toString(36) + Math.floor(Math.random() * 1000);

let ontslagenData = {};
if (fs.existsSync(DATA_FILE)) {
ontslagenData = JSON.parse(fs.readFileSync(DATA_FILE));
}

ontslagenData[uniqueId] = {
gebruiker: targetUser.id,
executor: executor.id,
rolesRemoved: rolesToRemove.map(r => r.name),
reason,
timestamp: new Date(),
status: 'Ontslagen'
};

fs.writeFileSync(DATA_FILE, JSON.stringify(ontslagenData, null, 2));

const publicEmbed = new EmbedBuilder()
.setTitle('❌ Gebruiker Ontslagen')
.setColor('Red')
.addFields(
{ name: 'Gebruiker', value: `<@${targetUser.id}>` },
{ name: 'Ontslagen door', value: `<@${executor.id}>` },
{ name: 'Rollen verwijderd', value: rolesToRemove.map(r => r.name).join(', ') },
{ name: 'Reden', value: `\`${reason}\`` },
{ name: 'Unieke ID', value: `\`${uniqueId}\`` }
)
.setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
.setTimestamp();

await interaction.editReply({
embeds: [publicEmbed],
allowedMentions: { users: [targetUser.id] }
});

const logEmbed = new EmbedBuilder()
.setTitle('LOG | Gebruiker Ontslagen')
.setColor('DarkRed')
.addFields(
{ name: 'Gebruiker', value: `${targetUser.tag} (${targetUser.id})` },
{ name: 'Ontslagen door', value: `${executor.user.tag} (${executor.user.id})` },
{ name: 'Rollen verwijderd', value: rolesToRemove.map(r => r.name).join(', ') },
{ name: 'Reden', value: reason },
{ name: 'Unieke ID', value: uniqueId }
)
.setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
.setTimestamp();

const logChannel = await interaction.guild.channels.fetch(LOG_CHANNEL_ID).catch(() => null);

if (logChannel) {
await logChannel.send({ embeds: [logEmbed] });
}

} catch (error) {

console.error(error);

if (!interaction.replied) {
await interaction.editReply('❌ Er is iets misgegaan.');
}

}

}

};