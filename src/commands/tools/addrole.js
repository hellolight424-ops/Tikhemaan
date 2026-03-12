const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const LOG_CHANNEL_ID = '1436410160598876251';
const REQUIRED_ROLE_ID = '1436412101349605517';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addrole')
        .setDescription('Geef een rol aan een gebruiker.')
        .addUserOption(option =>
            option.setName('gebruiker')
                .setDescription('De gebruiker die je de rol wilt geven.')
                .setRequired(true)
        )
        .addRoleOption(option =>
            option.setName('rol')
                .setDescription('De rol die je wilt geven.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reden')
                .setDescription('De reden voor het toekennen van de rol.')
                .setRequired(true)
        ),

    async execute(interaction) {

        if (!interaction.member.roles.cache.has(REQUIRED_ROLE_ID)) {
            return interaction.reply({
                content: '❌ Je hebt geen permissie om dit commando te gebruiken. Vereiste rol: <@&1451251947087855752>',
                ephemeral: true
            });
        }

        const target = interaction.options.getMember('gebruiker');
        const role = interaction.options.getRole('rol');
        const reason = interaction.options.getString('reden');

        if (!target) return interaction.reply({ content: 'Gebruiker niet gevonden.', ephemeral: true });
        if (!role) return interaction.reply({ content: 'Rol niet gevonden.', ephemeral: true });

        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({
                content: 'Ik kan deze rol niet toewijzen omdat deze hoger of gelijk staat aan mijn hoogste rol.',
                ephemeral: true
            });
        }

        try {
            await target.roles.add(role, reason);

            const embed = new EmbedBuilder()
                .setTitle('✨ Rol Toegekend')
                .setColor('#ff0000')
                .addFields(
                    { name: '👤 Gebruiker', value: `${target.user.tag} (${target.id})` },
                    { name: '🧩 Rol', value: `${role.name}` },
                    { name: '🛠 Toegekend door', value: `${interaction.user.tag}` },
                    { name: '📝 Reden', value: reason }
                )
                .setTimestamp();

            await interaction.reply({
                embeds: [embed],
            });

            const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL_ID);
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setTitle('📒 Log: Rol Toegekend')
                    .setColor('#3498db')
                    .addFields(
                        { name: 'Gebruiker', value: `${target.user.tag} (${target.id})` },
                        { name: 'Rol', value: role.name },
                        { name: 'Toegewezen door', value: `${interaction.user.tag} (${interaction.user.id})` },
                        { name: 'Reden', value: reason }
                    )
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

        } catch (err) {
            console.error(err);
            return interaction.reply({
                content: '❌ Er ging iets mis bij het toewijzen van de rol.',
                ephemeral: true
            });
        }
    }
};
