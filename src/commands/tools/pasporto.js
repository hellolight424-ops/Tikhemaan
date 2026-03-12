const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pasporto')
    .setDescription('Stuurt de porto informatie')
    .addStringOption(option =>
      option
        .setName('nummer')
        .setDescription('Porto nummer')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const guild = interaction.guild; // 👈 guild definieren
    const portoNummer = interaction.options.getString('nummer');

    const embed = new EmbedBuilder()
      .setTitle('Gang Porto')
      .setColor('#5943b9')
      .setDescription(`
**Beste, <@&736248025516736513>**

Onze porto is \`${portoNummer}\` als je in game bent join deze porto  
als je dit niet doet volgen er sancties kijk naar de Porto namen kanaal en zet hem hier erin

\`/nameinradio S.H.T | Naam | Rang\`

dit moet je naam zijn in porto
Deze porto is alleen voor leden van de S.H.T en is strikt persoonlijk, deel deze niet met anderen.
zodra je deze porto deelt met iemand die geen lid is van de S.H.T of als je deze porto gebruikt terwijl je geen lid bent, 
zullen er sancties volgen.
      `)
      .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
      .setFooter({ text: 'S.H.T • Automatisch verzonden' })
      .setTimestamp();

    // 👻 command reply voor de gebruiker (ephemeral zodat niemand het ziet)
    await interaction.reply({ content: '✅ Je porto is gestuurd!', ephemeral: true });

    // 👥 embed zichtbaar voor iedereen
    await interaction.channel.send({ embeds: [embed] });
  }
};
