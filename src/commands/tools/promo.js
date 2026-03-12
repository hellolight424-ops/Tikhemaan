const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');

const STAFF_ROLE = '804731015696220180';
const DevRol = '1436412101349605517';
const LOG_CHANNEL_ID = '1436410160598876251';

const PROMOTION_ROLES = [
  '804731015696220180', // SHT ROLLEN
  '772535494386122793',
  '766687717383077919',
  '736983850764468307',
  '1226855891844857947', // 
  '772240082127421440',
  '736247358425268225',//
  '736246560089964576',
  '736246899694239775', // shooter
  '736247554874015887', // ful member
  '1469874973886910557',
  '1469875258566901944'
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('promotie')
    .setDescription('Promoveer één of meerdere gebruikers')
    .addUserOption(o => o.setName('naam1').setDescription('Gebruiker 1').setRequired(true))
    .addStringOption(o => o.setName('reden').setDescription('Reden van promotie').setRequired(true))
    .addUserOption(o => o.setName('naam2').setDescription('Gebruiker 2'))
    .addUserOption(o => o.setName('naam3').setDescription('Gebruiker 3'))
    .addUserOption(o => o.setName('naam4').setDescription('Gebruiker 4'))
    .addUserOption(o => o.setName('naam5').setDescription('Gebruiker 5'))
    .addUserOption(o => o.setName('naam6').setDescription('Gebruiker 6'))
    .addUserOption(o => o.setName('naam7').setDescription('Gebruiker 7'))
    .addUserOption(o => o.setName('naam8').setDescription('Gebruiker 8'))
    .addUserOption(o => o.setName('naam9').setDescription('Gebruiker 9'))
    .addUserOption(o => o.setName('naam10').setDescription('Gebruiker 10'))
    .addUserOption(o => o.setName('naam11').setDescription('Gebruiker 11'))
    .addUserOption(o => o.setName('naam12').setDescription('Gebruiker 12'))
    .addUserOption(o => o.setName('naam13').setDescription('Gebruiker 13'))
    .addUserOption(o => o.setName('naam14').setDescription('Gebruiker 14'))
    .addUserOption(o => o.setName('naam15').setDescription('Gebruiker 15')),

  async execute(interaction) {
    const reden = interaction.options.getString('reden');

const isAdmin = interaction.member.permissions.has(PermissionsBitField.Flags.Administrator);
const isStaff = interaction.member.roles.cache.has(STAFF_ROLE);
const isDev = interaction.member.roles.cache.has(DevRol);

if (!isAdmin && !isStaff && !isDev) {
  return interaction.reply({ content: '❌ Geen permissie.', ephemeral: true });
}

    const targets = Array.from({ length: 15 }, (_, i) => interaction.options.getMember(`naam${i+1}`))
      .filter(Boolean);

    const success = [];
    const failed = [];

    for (const target of targets) {
      const index = PROMOTION_ROLES.findIndex(r => target.roles.cache.has(r));

      if (index === -1 || index === PROMOTION_ROLES.length - 1) {
        failed.push(`${target} (kan niet)`); 
        continue;
      }

      const oldRole = PROMOTION_ROLES[index];
      const newRole = PROMOTION_ROLES[index + 1];

      await target.roles.remove(oldRole).catch(() => failed.push(`${target} (verwijderen mislukt)`));
      await target.roles.add(newRole).catch(() => failed.push(`${target} (toevoegen mislukt)`));

      success.push(` <@&${oldRole}> → <@&${newRole}>\n${target}`);

      const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL_ID);
      if (logChannel) {
        logChannel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(0x57F287)
              .setTitle('📈 Promotie')
              .addFields(
                { name: 'Gebruiker', value: `${target}`, inline: true },
                { name: 'Door', value: `${interaction.user}`, inline: true },
                { name: 'Van', value: `<@&${oldRole}>`, inline: true },
                { name: 'Naar', value: `<@&${newRole}>`, inline: true },
                { name: 'Reden', value: reden }
              )
              .setTimestamp()
          ]
        }).catch(() => {});
      }
    }

    const resultEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📋 Promotie resultaat')
      .addFields(
        { name: '✅ Gelukt', value: success.length ? success.join('\n\n') : 'Niemand' }
      );

    // ❌ Alleen toevoegen als er iets is mislukt
    if (failed.length) {
      resultEmbed.addFields(
        { name: '❌ Mislukt', value: failed.join('\n\n') }
      );
    }

    resultEmbed.setTimestamp();

    await interaction.reply({ embeds: [resultEmbed] });
  }
};