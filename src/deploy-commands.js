const { REST, Routes } = require("discord.js");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// pad naar je commands map (één map omhoog van tools)
const commandsPath = path.join(__dirname, ".."); 
const commandFiles = fs.readdirSync(commandsPath)
    .filter(file => file.endsWith(".js") && file !== "tools.js");

const commands = [];

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    commands.push({
        ...command.data.toJSON(),
        // 🔒 Verberg command standaard voor iedereen
        default_member_permissions: "0"
    });
}

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log("⏳ Bezig met deployen van slash commands...");

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands }
        );

        console.log("✅ Alle commands succesvol gedeployed!");
    } catch (error) {
        console.error(error);
    }
})();
