
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const BADGES = [
  {
    role: "Helper",
    emoji: "<:Helper:1575860113066033294>"
  },
  {
    role: "YouTuber",
    emoji: "<:YouTuber:1575858916141572197>"
  },
  {
    role: "TEAM",
    emoji: "<:TEAM:1575859454509846579>"
  },
  {
    role: "Admin_discord",
    emoji: "<:Admin_discord:1575859406564892702>"
  }
];

const EXTRA_EMOJIS = [
  "<:Extra1:1544523176204304424>",
  "<:Extra2:1546574918110552095>"
];

client.once("ready", async () => {
  console.log(`KAIZEN BADGES ONLINE: ${client.user.tag}`);

  const commands = [
    new SlashCommandBuilder()
      .setName("badges")
      .setDescription("عرض شارات وأعضاء KAIZEN")
      .toJSON()
  ];

  const rest = new REST({ version: "10" })
    .setToken(process.env.DISCORD_TOKEN);

  try {
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );

    console.log("KAIZEN BADGES command registered!");
  } catch (error) {
    console.error("Command registration error:", error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "badges") return;

  await interaction.deferReply();

  try {
    const guild = interaction.guild;
    const members = await guild.members.fetch();

    const embed = new EmbedBuilder()
      .setColor(0x8A2BE2)
      .setTitle("👑 KAIZEN BADGES")
      .setDescription("Official KAIZEN server badges")
      .setFooter({ text: "KAIZEN BADGES SYSTEM" })
      .setTimestamp();

    for (const badge of BADGES) {
      const role = guild.roles.cache.find(
        r => r.name === badge.role
      );

      if (!role) {
        embed.addFields({
          name: `${badge.emoji} ${badge.role}`,
          value: "Role not found",
          inline: false
        });
        continue;
      }

      const roleMembers = members.filter(
        member => member.roles.cache.has(role.id)
      );

      const names = roleMembers
        .map(member => member.toString())
        .slice(0, 15);

      embed.addFields({
        name: `${badge.emoji} ${badge.role} (${roleMembers.size})`,
        value: names.length
          ? names.join("\n")
          : "No members yet",
        inline: false
      });
    }

    embed.addFields({
      name: "✨ Extra KAIZEN Emojis",
      value: EXTRA_EMOJIS.join("  "),
      inline: false
    });

    await interaction.editReply({ embeds: [embed] });

  } catch (error) {
    console.error(error);
    await interaction.editReply(
      "حدث خطأ أثناء تحميل شارات KAIZEN."
    );
  }
});

client.login(process.env.DISCORD_TOKEN);

