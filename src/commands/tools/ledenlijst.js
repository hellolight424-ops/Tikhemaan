const {
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');

REQUIRED_ROLE_ID = '1436412101349605517'

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ledenlijstupd')
    .setDescription('Update de S.H.T ledenlijst (25 seconden delay)'),

  async execute(interaction) {

            if (!interaction.member.roles.cache.has(REQUIRED_ROLE_ID)) {
            return interaction.reply({
                content: '❌ Je hebt geen permissie om dit commando te gebruiken. Vereiste rol: <@&1436412101349605517>',
                ephemeral: true
            });
        }

    await interaction.deferReply({ ephemeral: true });

    try {
      const guild = interaction.guild;
      await guild.members.fetch();

      const rollen = [
        '804731015696220180', // Boss
        '1475219478903132220', // Underboos Rood
        '772535494386122793', // underboss zwart (nigga)
        '766687717383077919', // rechterhand
        '736983850764468307', // linkerhand
        '1226855891844857947', // Adviseur
        '772240082127421440', // Head Hitman
        '736247358425268225', // hitman
        '736246560089964576', // top shooter
        '736246899694239775', // shooter
        '736247554874015887', // full member
        '1469874973886910557', // member
        '1469875258566901944' // loopjonkee
      ];

      let totaal = 0;
      let roleBlocks = '';

      for (const rolNaam of rollen) {
        const role = guild.roles.cache.find(r => r.id === rolNaam);
        if (!role) continue;

        // 👥 leden onder elkaar
        const leden = [...role.members.values()].map(m => `• <@${m.id}>`);
        totaal += leden.length;

        // 🏷️ rol taggen
        roleBlocks += `<@&${role.id}> — **${leden.length} leden**\n`;
        roleBlocks += leden.length
          ? `${leden.join('\n')}\n`
          : `_Geen leden_\n`;

        roleBlocks += '\n';
      }

      const beschrijving =
        `📊 **Totaal:** ${totaal} leden\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Laatste update: <t:${Math.floor(Date.now() / 1000)}:R>\n\n` +
        roleBlocks;

      const embed = new EmbedBuilder()
        .setTitle('👥 S.H.T Ledenlijst')
        .setDescription(beschrijving)
        .setColor('Blue')
        .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
        .setFooter({ text: 'Bot Developed By Murat' });

      const CHANNEL_ID = interaction.channel.id;
      const MESSAGE_ID = '1481033959709081725';

      const channel = await guild.channels.fetch(CHANNEL_ID);

      let bericht = null;

      try {
        const fetched = await channel.messages.fetch(MESSAGE_ID);

        if (fetched.author.id === interaction.client.user.id) {
          await fetched.edit({ embeds: [embed] });
          bericht = fetched;
        }
      } catch {
        // niks doen
      }

      if (!bericht) {
        const nieuw = await channel.send({ embeds: [embed] });

        await interaction.editReply(
          `⚠️ Oud bericht was niet van de bot.\n` +
          `🆕 Nieuw bericht aangemaakt.\n` +
          `**Nieuwe Message ID:** \`${nieuw.id}\``
        );
        return;
      }

      await interaction.editReply('✅ Ledenlijst succesvol geüpdatet!');
    } catch (err) {
      console.error(err);
      await interaction.editReply('❌ Er ging iets mis bij het updaten.');
    }
  }
};
