// src/handlers/commandHandler.js
const { REST } = require("@discordjs/rest");
const { Routes } = require("discord-api-types/v10");
const fs = require("fs");

module.exports = (client) => {
    client.handleCommands = async () => {
        client.commandArray = []; // Zorg dat de array leeg is bij elke run
        const commandFolders = fs.readdirSync("./src/commands");

        for (const folder of commandFolders) {
            const commandFiles = fs.readdirSync(`./src/commands/${folder}`).filter(file => file.endsWith(".js"));
            for (const file of commandFiles) {
                const command = require(`../../commands/${folder}/${file}`);

                if (!command || !command.data || !command.data.name) {
                    console.warn(`⚠️  Bestand ${file} in map ${folder} heeft geen geldige export!`);
                    continue;
                }

                client.commands.set(command.data.name, command);
                client.commandArray.push(command.data.toJSON());
                console.log(`✅ Command geladen: ${command.data.name}`);
            }
        }

        console.log(`Totaal ${client.commandArray.length} commands geladen.`);

        // REST client instellen
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

        try {
            console.log("De slashcommands worden geüpdatet...");

            // Registreer voor een specifieke server (guild)
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                { body: client.commandArray }
            );

            console.log("✅ Slashcommands succesvol geregistreerd!");
        } catch (error) {
            console.error("❌ Fout bij registreren van slashcommands:", error);
        }
    };
};
