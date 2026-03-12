const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('servericon')
    .setDescription('Bekijk de servericon'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle(`${interaction.guild.name} - Server Icon`)
      .setImage(interaction.guild.iconURL({ dynamic: true, size: 1024 }))
      .setColor('Blue');

    return interaction.reply({ embeds: [embed] });
  },
};
