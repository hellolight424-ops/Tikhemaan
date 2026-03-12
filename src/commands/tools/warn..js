const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const LOG_CHANNEL_ID = '';
const WARN_ROLES = ['', '']; // Warn-rollen
const STAFF_ROLES = [
    '',
];
const FIRED_ROLE = '';
const ALLOWED_ROLE = ''; 

module.exports = {
data: new SlashCommandBuilder()
.setName('warn')
.setDescription('Geeft of verwijdert een waarschuwing bij een staff member.')
.addUserOption(option =>
option.setName('gebruiker')
.setDescription('De gebruiker die je wilt waarschuwen of de waarschuwing wilt verwijderen.')
.setRequired(true)
)
.addStringOption(option =>
option.setName('actie')
.setDescription('Wil je een warn toevoegen of verwijderen?')
.setRequired(true)
.addChoices(
{ name: 'Toevoegen', value: 'add' },
{ name: 'Verwijderen', value: 'remove' }
)
)
.addStringOption(option =>
option.setName('reden')
.setDescription('Reden van de waarschuwing.')
.setRequired(false)
),

async execute(interaction) {
    const executor = await interaction.guild.members.fetch(interaction.user.id);
    if (!executor.roles.cache.some(r => r.name === ALLOWED_ROLE)) {
        return interaction.reply({ content: `❌ Je hebt geen toestemming om dit command te gebruiken. Vereist rol: ${ALLOWED_ROLE}`, ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
        const targetUser = interaction.options.getUser('gebruiker');
        const action = interaction.options.getString('actie');
        const reason = interaction.options.getString('reden') || 'Geen reden opgegeven';
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!member) return interaction.editReply({ content: 'Deze gebruiker zit niet in de server.' });

        // Bepaal het huidige aantal warn-rollen
        let currentWarns = WARN_ROLES.filter(roleName => member.roles.cache.some(r => r.name === roleName)).length;

        if (action === 'add') {
            if (currentWarns < WARN_ROLES.length) {
                const roleToAdd = interaction.guild.roles.cache.find(r => r.name === WARN_ROLES[currentWarns]);
                if (roleToAdd) await member.roles.add(roleToAdd);
                currentWarns++;
            } else {
                // Derde waarschuwing: verwijder alle staff-rollen en geef ontslagrol
                for (const staffRoleName of STAFF_ROLES) {
                    const staffRole = interaction.guild.roles.cache.find(r => r.name === staffRoleName);
                    if (staffRole && member.roles.cache.has(staffRole.id)) await member.roles.remove(staffRole);
                }
                const firedRole = interaction.guild.roles.cache.find(r => r.name === FIRED_ROLE);
                if (firedRole) await member.roles.add(firedRole);
                currentWarns = WARN_ROLES.length + 1;

                // Stuur DM dat de gebruiker is ontslagen
                try {
                    const dmEmbed = new EmbedBuilder()
                        .setTitle('Je bent ontslagen!')
                        .setColor('Red')
                        .addFields(
                            { name: 'Door', value: `${interaction.user.displayName}` },
                            { name: 'Reden', value: reason }
                        )
                        .setTimestamp();
                    await member.send({ embeds: [dmEmbed] });
                } catch {}
            }
        } else if (action === 'remove') {
            if (currentWarns > 0) {
                const roleToRemove = interaction.guild.roles.cache.find(r => r.name === WARN_ROLES[currentWarns - 1]);
                if (roleToRemove) await member.roles.remove(roleToRemove);
                currentWarns--;
            } else {
                return interaction.editReply({ content: 'Deze gebruiker heeft geen warns om te verwijderen.' });
            }
        }

        // Log embed
        const logEmbed = new EmbedBuilder()
            .setTitle('Warn update')
            .setColor(action === 'add' ? 'Orange' : 'Blue')
            .addFields(
                { name: 'Gebruiker', value: `<@${targetUser.id}> (${targetUser.tag})` },
                { name: 'Actie door', value: `<@${interaction.user.id}> (${interaction.user.tag})` },
                { name: 'Reden', value: reason },
                { name: 'Aantal warns', value: `${currentWarns}` }
            )
            .setTimestamp();

        const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL_ID);
        if (logChannel) logChannel.send({ embeds: [logEmbed] });

        await interaction.editReply({ content: `✅ ${targetUser.tag} heeft nu ${currentWarns} warn(s).` });

    } catch (error) {
        console.error(error);
        if (!interaction.replied) await interaction.editReply({ content: '❌ Er is een fout opgetreden bij het uitvoeren van het command.' });
    }
}


};
