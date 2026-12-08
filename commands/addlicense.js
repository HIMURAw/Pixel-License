const db = require('../DB/dbconnection.js');
const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addlicenses')
        .setDescription('Adds a license for a server IP, optionally for one product (game / resource / app)')
        .addStringOption(option =>
            option.setName('ip')
                .setDescription('IP address for the license')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('servername')
                .setDescription('A name for the licensed server or customer')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('product')
                .setDescription('Product this license is for (empty = every product)')
                .setRequired(false)),

    async execute(interaction) {
        const ipAddress = interaction.options.getString('ip');
        const servername = interaction.options.getString('servername');
        const product = interaction.options.getString('product') || null;

        const query = 'INSERT INTO licenses (ip_address, servername, product) VALUES (?, ?, ?)';
        db.query(query, [ipAddress, servername, product], (err) => {
            if (err) {
                console.error('Error occurred while adding data:', err);
                return interaction.reply({
                    content: 'An error occurred while adding the data!',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('License Added!')
                .setDescription(`License has been successfully added!`)
                .addFields(
                    { name: 'IP Address', value: ipAddress, inline: true },
                    { name: 'Server Name', value: servername, inline: true },
                    { name: 'Product', value: product || 'Any', inline: true }
                )
                .setFooter({ text: 'License System' })
                .setTimestamp();

            interaction.reply({
                content: `Successfully added: IP: ${ipAddress}, Server: ${servername}, Product: ${product || 'any'}`,
                embeds: [embed]
            });
        });
    }
};
