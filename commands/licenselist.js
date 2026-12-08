const db = require('../DB/dbconnection.js');
const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('listlicenses')
        .setDescription('Lists all licenses, or the ones for one product')
        .addStringOption(option =>
            option.setName('product')
                .setDescription('Only this product (and licenses valid for every product)')
                .setRequired(false)),

    async execute(interaction) {
        const product = interaction.options.getString('product');
        const query = product
            ? 'SELECT ip_address, servername, product FROM licenses WHERE product = ? OR product IS NULL'
            : 'SELECT ip_address, servername, product FROM licenses';
        db.query(query, product ? [product] : [], async (err, results) => {
            if (err) {
                console.error('Error occurred while fetching data:', err);
                return interaction.reply({
                    content: 'An error occurred while fetching data!',
                    ephemeral: true
                });
            }

            if (results.length === 0) {
                return interaction.reply({
                    content: 'No licenses found in the database.',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor(0x3498DB)
                .setTitle('Registered Licenses')
                .setFooter({ text: 'License System' })
                .setTimestamp();

            // A Discord embed holds at most 25 fields.
            results.slice(0, 25).forEach((row, index) => {
                embed.addFields({
                    name: `#${index + 1} - ${row.servername}`,
                    value: `IP: ${row.ip_address} · Product: ${row.product || 'any'}`,
                    inline: false
                });
            });
            if (results.length > 25)
                embed.setDescription(`Showing 25 of ${results.length}.`);

            await interaction.reply({ embeds: [embed] });
        });
    }
};
