const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');

const PERMITTED_ROLES = ['💼 Boss', '🛠️ Bot Developer', '💼 Underboss']; // Rollen die dit mogen uitvoeren

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cleannaam')
    .setDescription('Clean de naam van één gekozen member naar S.H.T | displayName')
    .addUserOption(option =>
      option
        .setName('member')
        .setDescription('Kies de member waarvan de naam gecleaned moet worden')
        .setRequired(true)
    ),

  async execute(interaction) {
    const executor = interaction.member;

    // ✅ Permissie check: rol
    if (!executor.roles.cache.some(r => PERMITTED_ROLES.includes(r.name))) {
      return interaction.reply({
        content: `❌ Je hebt geen permissie om dit command te gebruiken. Vereiste rol: ${PERMITTED_ROLES.join(' of ')}`,
        ephemeral: true
      });
    }

    const member = interaction.options.getMember('member');
    if (!member) {
      return interaction.reply({
        content: '❌ Kon de member niet vinden.',
        ephemeral: true
      });
    }

    // ✅ Extra veiligheid: bot permissie check
    if (!interaction.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageNicknames)) {
      return interaction.reply({
        content: '❌ Ik heb geen permissie om nicknames te wijzigen.',
        ephemeral: true
      });
    }

    try {
      // Verwijder bestaande S.H.T | prefix
      const displayName = member.displayName.replace(/^(S\.H\.T \| )+/g, '').trim();
      const cleanName = `S.H.T | ${displayName}`;

      await member.setNickname(cleanName, 'Naam gecleaned door bot');

      const embed = new EmbedBuilder()
        .setTitle('✅ Naam gecleaned')
        .setDescription(`De naam van **${member.user.tag}** is aangepast naar:\n**${cleanName}**`)
        .setColor('Green')
        .setTimestamp()
        .setFooter({ text: `Uitgevoerd door ${executor.user.tag}` });

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (err) {
      console.error(err);
      await interaction.reply({
        content: '❌ Kon de naam niet aanpassen. Mogelijk is de rol hoger dan die van de bot.',
        ephemeral: true
      });
    }
  }
};