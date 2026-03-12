const { ActivityType } = require('discord.js');

module.exports = {
  name: 'clientReady',
  once: true,
  execute(client) {
    console.log(`${client.user.tag} is online!`);

    client.user.setActivity("Murat's Shop", {
      type: ActivityType.Watching,
    });
  },
};
