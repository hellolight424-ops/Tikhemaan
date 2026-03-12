const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removerole')
        .setDescription('Verwijdert een rol van een gebruiker.')
        .addUserOption(option =>
            option.setName('gebruiker')
                  .setDescription('Selecteer een gebruiker')
                  .setRequired(true)
        )
        .addRoleOption(option =>
            option.setName('rol')
                  .setDescription('Selecteer de rol die je wilt verwijderen')
                  .setRequired(true)
        ),
    async execute(interaction) {
        const targetMember = interaction.options.getMember('gebruiker');
        const role = interaction.options.getRole('rol');

        const PERMISSIE_ROL_ID = '1436412101349605517';

        if (
            !interaction.member.permissions.has(PermissionsBitField.Flags.ManageRoles) &&
            !interaction.member.roles.cache.has(PERMISSIE_ROL_ID)
        ) {
            const embed = new EmbedBuilder()
                .setTitle('Geen permissie')
                .setDescription('Je hebt geen permissies om deze rol te beheren.')
                .setColor('Red');
            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        if (!targetMember) {
            const embed = new EmbedBuilder()
                .setTitle('Gebruiker niet gevonden')
                .setDescription('Selecteer een geldige gebruiker.')
                .setColor('Red');
            return interaction.reply({ embeds: [embed], flags: 64 });
        }

        try {
            await targetMember.roles.remove(role);
            const embed = new EmbedBuilder()
                .setTitle('Rol verwijderd')
                .setDescription(`Rol ${role} succesvol verwijderd van ${targetMember}`)
                .setColor('Green');
            return interaction.reply({ embeds: [embed], flags: 64 });
        } catch (err) {
            console.error(err);
            const embed = new EmbedBuilder()
                .setTitle('Fout')
                .setDescription('Er is iets misgegaan bij het verwijderen van de rol.')
                .setColor('Red');
            return interaction.reply({ embeds: [embed], flags: 64 });
        }
    },
};
