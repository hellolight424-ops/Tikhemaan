const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pnames')
    .setDescription('Toont de organisatie structuur')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {

    const guild = interaction.guild;
    await guild.members.fetch();

    const roles = [
      { id: '804731015696220180', name: '💼 Boss' },
      { id: '1475219478903132220', name: '💼 Underboss' },
      { id: '772535494386122793', name: '💼 Underboss' },
      { id: '766687717383077919', name: '💼  Rechterhand' },
      { id: '736983850764468307', name: '💼 Linkerhand' },
      { id: '1226855891844857947', name: '🕵🏽‍♂️ Adviseur' },
      { id: '772240082127421440', name: '🕵🏽‍♂️ Head-Hitman' },
      { id: '736247358425268225', name: '🕵🏽‍♂️ Hitman' },
      { id: '736246560089964576', name: '🔫 Top-shooter' },
      { id: '736246899694239775', name: '🔫  Shooter' },
      { id: '736247554874015887', name: '🔫 Full-Member' },
      { id: '1469874973886910557', name: '♟ Member' },
      { id: '1469875258566901944', name: '♟ Loopjongen' }
    ];

    let counter = 1;

    // ✅ Eerste embed met uitleg
    const startEmbed = new EmbedBuilder()
      .setTitle('👥 S.H.T Porto Namen')
      .setDescription(
`Je kan je naam kopiëren hier en ingame \`/nameinradio (naam)\`  
Doe je dit niet krijg je een warn of ontslag!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
      )
      .setColor('#693db9')
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setFooter({ text: 'S.H.T • Automatisch bijgewerkt' })
      .setTimestamp();

    await interaction.reply({ embeds: [startEmbed] });

    // ✅ Per rol één embed
    for (const roleData of roles) {

      const role = guild.roles.cache.get(roleData.id);
      if (!role) continue;

      const members = role.members.map(member => {
        const rawName = member.nickname || member.user.username;

        const cleanName = rawName
          .split('|').pop()
          .split('-').pop()
          .trim();

        return `S - ${String(counter++).padStart(2, '0')} - S.H.T | ${cleanName} | ${roleData.name}`;
      });

      const description = members.length
        ? members.join('\n')
        : '_Geen leden_';

      const embed = new EmbedBuilder()
        .setTitle(`👥 ${roleData.name}`)
        .setDescription(description)
        .setColor('#8B0000')
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .setFooter({ text: `S.H.T • ${role.members.size} leden` })
        .setTimestamp();

      await interaction.channel.send({ content: `${role}`, embeds: [embed] });
    }

    // ✅ Laatste update embed (optioneel)
    const lastUpdateEmbed = new EmbedBuilder()
      .setTitle('📌 Laatste update')
      .setDescription(`**Laatst bijgewerkt:** <t:${Math.floor(Date.now() / 1000)}:R>`)
      .setColor('#8B0000');

    await interaction.channel.send({ embeds: [lastUpdateEmbed] });

  }
};