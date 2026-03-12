const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

// status variabele
let currentStatus = 'open'; // 'open', 'few', 'full'

// specifieke rol die het command mag uitvoeren
const allowedRoleId = '1436412101349605517'; // rol die mag wijzigen
const gangRoleId = '736985139506184192';   // rol die getagd moet worden
const thumbnailUrl = 'https://image2url.com/r2/default/images/1773147415039-9f713c7d-fca5-4429-9cd0-7fec1055704b.png'; // thumbnail URL

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Bekijk of stel de sollicitatiestatus in')
    .addStringOption(option =>
      option.setName('status')
        .setDescription('Kies de status: open / few / full')
        .setRequired(false)
        .addChoices(
          { name: 'Open', value: 'open' },
          { name: 'Weinig plekken', value: 'weinig plekken' },
          { name: 'Vol', value: 'vol' }
        )
    ),

  async execute(interaction) {
    try {
      const memberHasRole = interaction.member.roles.cache.has(allowedRoleId);
      const chosenStatus = interaction.options.getString('status');

      // Status aanpassen (alleen als gebruiker juiste rol heeft)
      if (chosenStatus) {
        if (!memberHasRole) {
          return await interaction.reply({ 
            content: '❌ Je hebt geen toestemming om de status te wijzigen.', 
            ephemeral: true 
          });
        }
        currentStatus = chosenStatus;
      }

      // Embed opstellen
      const embed = new EmbedBuilder()
        .setTitle(`📋 Sollicitatie Status`)
        .setDescription(`Beste <@&${gangRoleId}>\n\nWe gebruiken dit kleurensysteem om te laten zien hoe vol de sollicitaties zijn:\n
🔴 **Vol**  
> Er zijn nu geen plekken meer vrij.

🟠 **Bijna vol**  
> Er zijn nog een paar plekken over, reageer snel!

🟢 **Open**  
> We nemen nu gewoon sollicitaties aan.

---

**Huidige status:** ${getEmoji(currentStatus)} **${capitalize(currentStatus)}**

Vragen over het solliciteren?  
➡️ **Open een ticket via [Tickets](https://discord.com/channels/736245826896003082/1225840521302380706), dan helpen we je zo snel mogelijk!**`)
        .setColor(getColor(currentStatus))
        .setThumbnail(thumbnailUrl);

      // Embed sturen in kanaal zichtbaar voor iedereen
      await interaction.channel.send({ embeds: [embed] });

      // Ephemeral reply voor command-uitvoerder zodat de command zelf niet zichtbaar is
      if (!interaction.replied) {
        await interaction.reply({ content: '✅ Status bijgewerkt.', ephemeral: true });
      }

    } catch (error) {
      console.error(error);
      if (!interaction.replied) await interaction.reply({ content: '❌ Er is iets misgegaan bij het uitvoeren van het command.', ephemeral: true });
    }
  }
};

// Hulp functies
function getEmoji(status) {
  if (status === 'open') return '🟢';
  if (status === 'weinig plekken') return '🟠';
  if (status === 'vol') return '🔴';
  return '🟢';
}

function getColor(status) {
  if (status === 'open') return 0x00FF00; // groen
  if (status === 'weinig plekken') return 0xFFA500; // oranje
  if (status === 'vol') return 0xFF0000; // rood
  return 0x00FF00;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
