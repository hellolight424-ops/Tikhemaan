module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (!interaction.isCommand()) {
            const { commands } = client;
            const { commandName } = interaction;
            const command = commands.get(commandName);
            if (!command) return;


            try {
                await command.execute(interaction, client);
            }catch (error) {
                console.log(error);
                await interaction.reply({content: `Er is een fout opgetreden bij het uitvoeren van dit command, probeer het later opnieuw.`, epheremal: true });
            }
              if (interaction.isButton() || interaction.isModalSubmit()) {
    const command = client.commands.get("dev");
    if (command && command.handleInteraction) command.handleInteraction(interaction);
  }
}

        }
    };

