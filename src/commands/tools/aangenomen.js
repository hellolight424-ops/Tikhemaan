const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('aangenomen')
    .setDescription('Neemt een gebruiker aan en logt alles')
    .addUserOption(option =>
      option.setName('gebruiker')
        .setDescription('Gebruiker die aangenomen wordt')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reden')
        .setDescription('De reden van het aannemen')
        .setRequired(true)
    ),

  async execute(interaction) {
    const devrol = '🛠️ Bot Developer'; // extra rol die het command mag gebruiken
    const vereisteRol = '💼 Boss'; // rol die het command mag gebruiken

    const rol1Naam = 'S.H.T'; // eerste rol
    const rol2Naam = '♟ Loopjongen'; // tweede rol

    const logKanaal = interaction.guild.channels.cache.get('1436410160598876251');

    // Controleer permissie
const heeftBossRol = interaction.member.roles.cache.some(r => r.name === vereisteRol);
const heeftDevRol = interaction.member.roles.cache.some(r => r.name === devrol);

if (!heeftBossRol && !heeftDevRol) {
  return interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle('❌ Geen permissie')
        .setDescription(`Je hebt **${vereisteRol}** of **${devrol}** nodig om dit command te gebruiken.`)
    ],
    flags: 64
  });
}

    const user = interaction.options.getUser('gebruiker');
    const member = interaction.guild.members.cache.get(user.id);
    const reden = interaction.options.getString('reden');

    const rol1 = interaction.guild.roles.cache.find(r => r.name === rol1Naam);
    const rol2 = interaction.guild.roles.cache.find(r => r.name === rol2Naam);

    if (!rol1 || !rol2) {
      return interaction.reply({
        content: '❌ Eén van de rollen bestaat niet!',
        flags: 64
      });
    }

    try {
      // Voeg beide rollen toe
      await member.roles.add([rol1, rol2]);

      // DM naar gebruiker
      const dmEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('🎉 Je bent aangenomen!')
        .setDescription(`Gefeliciteerd, je bent aangenomen bij **${interaction.guild.name}**.`)
        .addFields(
          { name: 'Rollen', value: `${rol1Naam} & ${rol2Naam}` },
          { name: 'Reden', value: reden },
          { name: 'Aangenomen door', value: interaction.user.tag }
        )
        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
        .setTimestamp();

      try {
        await user.send({ embeds: [dmEmbed] });
      } catch (err) {
        console.log(`Kon geen DM sturen naar ${user.tag}`);
      }

      // Bevestiging in chat
      const confirmEmbed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('✅ Gebruiker aangenomen')
        .setDescription(`${user.tag} is succesvol aangenomen.`)
        .addFields(
          { name: 'Rollen gegeven', value: `${rol1Naam} & ${rol2Naam}` },
          { name: 'Reden', value: reden }
        )
        .setTimestamp();

      await interaction.reply({ embeds: [confirmEmbed] });

      // Log kanaal
      if (logKanaal) {
        const logEmbed = new EmbedBuilder()
          .setColor(0x00FF00)
          .setTitle('📄 Aangenomen')
          .addFields(
            { name: 'Gebruiker', value: `${user.tag} (${user.id})` },
            { name: 'Aangenomen door', value: `${interaction.user.tag}` },
            { name: 'Rollen gegeven', value: `${rol1Naam} & ${rol2Naam}` },
            { name: 'Reden', value: reden }
          )
          .setTimestamp();

        logKanaal.send({ embeds: [logEmbed] });
      }

    } catch (err) {
      console.log(err);
      return interaction.reply({
        content: 'Er is iets misgegaan bij het aannemen van de gebruiker.',
        flags: 64
      });
    }
  },
};