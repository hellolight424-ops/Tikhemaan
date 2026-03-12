const { SlashCommandBuilder } = require('discord.js');

const TARGET_ROLE_ID = '736248025516736513';
const PERMITTED_ROLES = ['💼 Boss', '🛠️ Bot Developer']; // permissie-rollen

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cleanrolnamen')
    .setDescription('Clean de namen van alle leden met een bepaalde rol naar B.A. | NAAM'),

  async execute(interaction) {
    const member = interaction.member;

    // ✅ Permissie check
    if (!member.roles.cache.some(r => PERMITTED_ROLES.includes(r.name))) {
      return interaction.reply({
        content: `❌ Je hebt geen permissie om dit command te gebruiken. Vereiste rol: ${PERMITTED_ROLES.join(' of ')}`,
        ephemeral: true
      });
    }

    // Defereer reply zodat we later kunnen follow-upen
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    await guild.members.fetch();

    const roleMembers = guild.members.cache.filter(member =>
      member.roles.cache.has(TARGET_ROLE_ID)
    );

    if (!roleMembers.size) {
      return interaction.editReply({
        content: '❌ Geen leden gevonden met deze rol.'
      });
    }

    let succesCount = 0;
    let failCount = 0;
    let failUsers = [];

    for (const [id, member] of roleMembers) {
      try {
        // Pak displayName en verwijder alle B.A. | prefixen aan het begin
        let displayName = member.displayName;
        displayName = displayName.replace(/^(B\.A\. \| )+/g, '').trim();

        const cleanName = `S.H.T | ${displayName}`;

        await member.setNickname(cleanName, 'Naam gecleaned door bot');
        succesCount++;
      } catch (err) {
        failCount++;
        failUsers.push(member.user.tag);
      }
    }

    let replyMessage = `✅ Klaar! ${succesCount} leden aangepast.`;
    if (failCount > 0) {
      replyMessage += `\n⚠️ Mislukt bij ${failCount} leden:\n${failUsers.join(', ')}`;
    }

    await interaction.editReply({ content: replyMessage });
  }
};