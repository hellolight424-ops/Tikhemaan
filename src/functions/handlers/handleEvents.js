const fs = require("fs");
const path = require("path");

module.exports = (client) => {
    client.handleEvents = async () => {
        const eventFolders = fs.readdirSync(path.join(__dirname, '../../events'));

        for (const folder of eventFolders) {
            const eventFiles = fs.readdirSync(path.join(__dirname, '../../events', folder))
                .filter(file => file.endsWith('.js'));

            for (const file of eventFiles) {
                const event = require(path.join(__dirname, '../../events', folder, file));

                if (event.once) {
                    client.once(event.name, (...args) => event.execute(...args, client));
                } else {
                    client.on(event.name, (...args) => event.execute(...args, client));
                }
            }
        }
        
        client.on('interactionCreate', async interaction => {
            if (!interaction.isChatInputCommand()) return;

            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(error);
                if (!interaction.replied) {
                    await interaction.followUp({ content: 'Er is een fout opgetreden.', ephemeral: true });
                }
            }
        });
    };
};