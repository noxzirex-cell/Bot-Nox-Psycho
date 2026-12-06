require('dotenv').config();
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, 
    ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder,
    ContainerBuilder, SectionBuilder, TextDisplayBuilder, 
    SeparatorBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    MessageFlags, AttachmentBuilder
} = require('discord.js');
const discordTranscripts = require('discord-html-transcripts');
const { createCanvas } = require('@napi-rs/canvas');

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const config = {
    canalBan: "1566206192823312404", 
    canalLogsBan: "1567307867466498164", 
    canalLogsSaida: "1578648674685161482",
    canalLogsEntrada: "1568353700068597770",
    canalContadorVoz: "1568304762653380711",
    canalTranscript: "1568355243824254976",
    categoriaVendas: "1568308808424489112",
    categoriaSuporte: "1568308808424489112", 
    cargoVerificado: "1560785907509108787", 
    cargosStaffTicket: [
        "1568545123590209608", "1567314709164851362", "1563910348459737178",
        "1567833576760680548", "1567833641055424573", "1567837093223469137",
        "1567844705646018611"
    ]
};

const CORES = {
    DISCORD: 0x5865F2, VERMELHO: 0xED4245, VERDE: 0x57F287,
    DOURADO: 0xFEE75C, CINZA: 0x2B2D31, ROXO: 0x9B59B6
};

const spamMap = new Map();
const xpDB = new Map();
const verificacoesAtivas = new Map();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

// ==========================================
// FUNÇÃO PARA GERAR CAPTCHA
// ==========================================
function gerarCaptcha() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; 
    const numeros = '0123456789';
    
    let codigoCorreto = '';
    for (let i = 0; i < 3; i++) codigoCorreto += letras.charAt(Math.floor(Math.random() * letras.length));
    for (let i = 0; i < 3; i++) codigoCorreto += numeros.charAt(Math.floor(Math.random() * numeros.length));
    codigoCorreto = codigoCorreto.split('').sort(() => 0.5 - Math.random()).join('');

    const opcoes = [codigoCorreto];
    while (opcoes.length < 5) {
        let fake = '';
        for (let i = 0; i < 3; i++) fake += letras.charAt(Math.floor(Math.random() * letras.length));
        for (let i = 0; i < 3; i++) fake += numeros.charAt(Math.floor(Math.random() * numeros.length));
        fake = fake.split('').sort(() => 0.5 - Math.random()).join('');
        if (!opcoes.includes(fake)) opcoes.push(fake);
    }

    opcoes.sort(() => Math.random() - 0.5);

    const canvas = createCanvas(400, 100);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1a1b1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#4a4b4d';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 400, Math.random() * 100);
        ctx.lineTo(Math.random() * 400, Math.random() * 100);
        ctx.stroke();
    }

    ctx.font = 'bold 50px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    ctx.save();
    ctx.translate(200, 50);
    ctx.rotate((Math.random() - 0.5) * 0.1);
    ctx.fillText(codigoCorreto, 0, 0);
    ctx.restore();

    return { buffer: canvas.toBuffer('image/png'), opcoes, codigoCorreto };
}

// ==========================================
// 1. REGISTRO DE COMANDOS
// ==========================================
const commands = [
    new SlashCommandBuilder().setName('regras').setDescription('Mostra as regras do servidor.'),
    new SlashCommandBuilder().setName('xp').setDescription('Mostra o seu XP atual.'),
    new SlashCommandBuilder().setName('redes').setDescription('Mostra as redes sociais.'),
    new SlashCommandBuilder().setName('live').setDescription('Avisa que a live começou.'),
    new SlashCommandBuilder().setName('video').setDescription('Avisa que um novo vídeo saiu.'),
    new SlashCommandBuilder().setName('loja').setDescription('Mostra a loja de mira fixa.'),
    new SlashCommandBuilder().setName('painel-ticket').setDescription('Cria o painel de tickets.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('painel-verificacao').setDescription('Cria o painel de verificação.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder().setName('ban').setDescription('Bane um utilizador.')
        .addUserOption(option => option.setName('utilizador').setDescription('O membro').setRequired(true))
        .addStringOption(option => option.setName('motivo').setDescription('Motivo').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
].map(cmd => cmd.toJSON());

client.once('clientReady', async () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('✅ Comandos registrados com sucesso.');
    } catch (error) { console.error(error); }
});

// ==========================================
// 2. EVENTOS DE MEMBROS E LOGS
// ==========================================
client.on('guildMemberAdd', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsEntrada);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(CORES.VERDE)
            .addSectionComponents(new SectionBuilder()
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📥 Novo Membro\n> **${member.user.tag}** entrou.\n\u200B`))
                .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${member.id}\``));
        await canalLog.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }
});

client.on('guildMemberRemove', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsSaida);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(CORES.VERMELHO)
            .addSectionComponents(new SectionBuilder()
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📤 Membro Saiu\n> **${member.user.tag}** saiu.\n\u200B`))
                .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${member.id}\``));
        await canalLog.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
    }
});

// ==========================================
// 3. MODERAÇÃO (BAN E ANTI-SPAM)
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    if (message.channel.id === config.canalBan) {
        try {
            const membro = await message.guild.members.fetch(message.author.id);
            if (membro.bannable) {
                await membro.ban({ reason: 'Auto-Ban: Canal proibido.' });
                await message.delete().catch(() => {});
                const logBan = message.guild.channels.cache.get(config.canalLogsBan);
                if (logBan) {
                    const container = new ContainerBuilder()
                        .setAccentColor(CORES.VERMELHO)
                        .addSectionComponents(new SectionBuilder()
                            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🔨 Auto-Ban\n> **${message.author.tag}** banido.\n**Motivo:** Canal proibido.\n\u200B`))
                            .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                        )
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${message.author.id}\``));
                    await logBan.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
                }
            }
        } catch (err) { console.log(err); }
        return;
    }

    const userId = message.author.id;
    const agora = Date.now();
    const userData = spamMap.get(userId) || { timestamps: [] };
    userData.timestamps.push(agora);
    userData.timestamps = userData.timestamps.filter(ts => agora - ts < 3000);

    if (userData.timestamps.length >= 5) {
        try {
            const membro = await message.guild.members.fetch(userId);
            await membro.timeout(10 * 60 * 1000, 'Spam.').catch(() => {});
            const logBan = message.guild.channels.cache.get(config.canalLogsBan);
            if (logBan) {
                const container = new ContainerBuilder()
                    .setAccentColor(CORES.VERMELHO)
                    .addSectionComponents(new SectionBuilder()
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🚫 Spam\n> **${message.author.tag}** castigado 10 min.\n\u200B`))
                        .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                    );
                await logBan.send({ components: [container], flags: MessageFlags.IsComponentsV2 });
            }
            spamMap.delete(userId);
        } catch (err) { console.log(err); }
        return;
    }
    spamMap.set(userId, userData);
    let xpAtual = xpDB.get(userId) || 0;
    xpDB.set(userId, xpAtual + 10);
});

// ==========================================
// 4. INTERAÇÕES
// ==========================================
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton() && !interaction.isStringSelectMenu()) return;

    // --- COMANDOS SLASH ---
    if (interaction.isChatInputCommand()) {
        if (interaction.commandName === 'ban') {
            const alvo = interaction.options.getUser('utilizador');
            const motivo = interaction.options.getString('motivo');
            const membro = await interaction.guild.members.fetch(alvo.id).catch(() => null);
            if (!membro) return interaction.reply({ content: '❌ Não encontrado.', ephemeral: true });
            try {
                await membro.ban({ reason: motivo });
                await interaction.reply({ content: `✅ **${alvo.tag}** banido.`, ephemeral: true });
            } catch { await interaction.reply({ content: '❌ Erro.', ephemeral: true }); }
        }

        if (interaction.commandName === 'painel-verificacao') {
            const container = new ContainerBuilder()
                .setAccentColor(CORES.CINZA)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# ☑️ Verificação de Segurança\nConfirme que você é um humano respondendo a um **DESAFIO** de segurança.`))
                .addSeparatorComponents(new SeparatorBuilder())
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    `**Atenção!**\n- Você tem **10 MINUTOS** para responder;\n- Se errar será kickado;\n- Não precisa vincular conta.`
                ))
                .addSeparatorComponents(new SeparatorBuilder())
                .addActionRowComponents(new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('iniciar_verificacao').setLabel('Responder').setEmoji('✅').setStyle(ButtonStyle.Primary)
                ));
            await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        }

        if (interaction.commandName === 'painel-ticket') {
            const container = new ContainerBuilder()
                .setAccentColor(CORES.DISCORD)
                .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL('https://media.discordapp.net/attachments/1560786047456120832/1562103341935235163/e08b778c6701dd50d351715f1bf3072d.gif?ex=6b16135b&is=6b14c1db&hm=d8ad03fb3d0cb83a4ae665ddf8e0c8bf39e5a0c23600b12b3783b3c6e4069aa4')))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🎫 Central de Atendimento`))
                .addActionRowComponents(new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('abrir_vendas').setLabel('Vendas').setEmoji('🛒').setStyle(ButtonStyle.Success), 
                    new ButtonBuilder().setCustomId('abrir_suporte').setLabel('Suporte').setEmoji('🛠️').setStyle(ButtonStyle.Primary) 
                ));
            await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        }
    }

    // --- BOTÕES ---
    if (interaction.isButton()) {
        if (interaction.customId === 'iniciar_verificacao') {
            const { buffer, opcoes, codigoCorreto } = gerarCaptcha();
            verificacoesAtivas.set(interaction.user.id, { codigo: codigoCorreto, timeout: setTimeout(() => {
                const membro = interaction.guild.members.cache.get(interaction.user.id);
                if (membro) membro.kick('Verificação expirada.').catch(() => {});
                verificacoesAtivas.delete(interaction.user.id);
            }, 10 * 60 * 1000) });

            const menu = new StringSelectMenuBuilder().setCustomId('menu_verificacao').setPlaceholder('Selecione...')
                .addOptions(opcoes.map(o => ({ label: o, value: o })));

            try {
                const dm = await interaction.user.createDM();
                await dm.send({ content: `**${interaction.user.username}**, selecione o código:`, files: [new AttachmentBuilder(buffer, { name: 'captcha.png' })], components: [new ActionRowBuilder().addComponents(menu)] });
                await interaction.reply({ content: '✅ Desafio enviado na DM.', ephemeral: true });
            } catch {
                await interaction.reply({ content: '❌ Abre as DMs.', ephemeral: true });
            }
        }

        if (interaction.customId === 'abrir_vendas' || interaction.customId === 'abrir_suporte') {
            const isVendas = interaction.customId === 'abrir_vendas';
            const categoria = isVendas ? config.categoriaVendas : config.categoriaSuporte;
            const permissionOverwrites = [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
            ];
            config.cargosStaffTicket.forEach(cargoId => permissionOverwrites.push({ id: cargoId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }));

            const canalTicket = await interaction.guild.channels.create({
                name: `🎫-${isVendas ? 'vendas' : 'suporte'}-${interaction.user.username}`,
                type: ChannelType.GuildText, parent: categoria, permissionOverwrites: permissionOverwrites
            });
            await interaction.reply({ content: `✅ Ticket aberto em <#${canalTicket.id}>`, ephemeral: true });
        }
    }

    // --- MENU DE VERIFICAÇÃO ---
    if (interaction.isStringSelectMenu() && interaction.customId === 'menu_verificacao') {
        const dados = verificacoesAtivas.get(interaction.user.id);
        if (!dados) return interaction.reply({ content: '❌ Expirado.', ephemeral: true });

        if (interaction.values[0] === dados.codigo) {
            clearTimeout(dados.timeout);
            verificacoesAtivas.delete(interaction.user.id);
            try {
                const membro = await interaction.guild.members.fetch(interaction.user.id);
                await membro.roles.add(config.cargoVerificado);
                await interaction.reply({ content: '✅ Verificado!', ephemeral: true });
            } catch { await interaction.reply({ content: '❌ Erro.', ephemeral: true }); }
        } else {
            clearTimeout(dados.timeout);
            verificacoesAtivas.delete(interaction.user.id);
            const membro = await interaction.guild.members.fetch(interaction.user.id);
            if (membro) membro.kick('Falhou na verificação.').catch(() => {});
            await interaction.reply({ content: '❌ Errado. Foste kickado.', ephemeral: true });
        }
    }
});

process.on('unhandledRejection', error => console.error(error));
client.login(process.env.TOKEN);
