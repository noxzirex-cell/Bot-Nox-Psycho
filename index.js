require('dotenv').config();
const { 
    Client, GatewayIntentBits, Partials, REST, Routes, 
    SlashCommandBuilder, ChannelType, PermissionFlagsBits, 
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    ContainerBuilder, SectionBuilder, TextDisplayBuilder, 
    SeparatorBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    MessageFlags // <-- IMPORTANTE: Flag para os Componentes v2
} = require('discord.js');
const discordTranscripts = require('discord-html-transcripts');

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const config = {
    canalBan: "1566206192823312404",
    categoriaVendas: "1568308808424489112",
    categoriaSuporte: "1568308808424489112", // Se tiveres uma categoria só para suporte, troca aqui
    canalContadorVoz: "1568304762653380711",
    canalLogsBan: "1567307867466498164",
    canalLogsSaida: "1578648674685161482",
    canalLogsEntrada: "1568353700068597770",
    canalTranscript: "1568355243824254976"
};

const COR_BORDA = 0x2B2D31; // Cinza/Transparente
const COR_AVISO = 0xFF0000; // Vermelho
const spamMap = new Map();
const xpDB = new Map();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

// ==========================================
// 1. REGISTRO DE COMANDOS SLASH
// ==========================================
const commands = [
    new SlashCommandBuilder().setName('regras').setDescription('Mostra as regras do servidor.'),
    new SlashCommandBuilder().setName('xp').setDescription('Mostra o seu XP atual.'),
    new SlashCommandBuilder().setName('redes').setDescription('Mostra as redes sociais.'),
    new SlashCommandBuilder().setName('live').setDescription('Avisa que a live começou.'),
    new SlashCommandBuilder().setName('video').setDescription('Avisa que um novo vídeo saiu.'),
    new SlashCommandBuilder().setName('loja').setDescription('Mostra a loja de mira fixa.'),
    new SlashCommandBuilder().setName('painel-ticket').setDescription('Cria o painel de tickets.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(cmd => cmd.toJSON());

client.once('clientReady', async () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('✅ Comandos registrados com sucesso.');
    } catch (error) { 
        console.error('❌ Erro ao registrar comandos:', error); 
    }
});

// ==========================================
// 2. LOGS DE ENTRADA, SAÍDA E CONTADOR
// ==========================================
client.on('guildMemberAdd', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsEntrada);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📥 Novo Membro\n**${member.user.tag}** entrou no servidor.\n\u200B`))
                    .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${member.id}\``));
        await canalLog.send({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }
});

client.on('guildMemberRemove', async member => {
    const canalVoz = member.guild.channels.cache.get(config.canalContadorVoz);
    if (canalVoz) canalVoz.setName(`👥 Membros: ${member.guild.memberCount}`).catch(() => {});

    const canalLog = member.guild.channels.cache.get(config.canalLogsSaida);
    if (canalLog) {
        const container = new ContainerBuilder()
            .setAccentColor(COR_AVISO)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 📤 Membro Saiu\n**${member.user.tag}** saiu do servidor.\n\u200B`))
                    .setThumbnailAccessory(member.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${member.id}\``));
        await canalLog.send({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }
});

// ==========================================
// 3. MODERAÇÃO (BAN e ANTI-SPAM) e XP
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    // --- 1. BAN NO CANAL PROIBIDO ---
    if (message.channel.id === config.canalBan) {
        try {
            const membro = await message.guild.members.fetch(message.author.id);
            if (membro.bannable) {
                await membro.ban({ reason: 'Auto-Ban: Mensagem enviada no canal proibido.' });
                await message.delete().catch(() => {});
                
                const logBan = message.guild.channels.cache.get(config.canalLogsBan);
                if (logBan) {
                    const container = new ContainerBuilder()
                        .setAccentColor(COR_AVISO)
                        .addSectionComponents(
                            new SectionBuilder()
                                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🔨 Auto-Ban Executado\n**${message.author.tag}** foi banido.\n**Motivo:** Mensagem no canal proibido.\n\u200B`))
                                .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                        )
                        .addSeparatorComponents(new SeparatorBuilder())
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${message.author.id}\``));
                    await logBan.send({ 
                        components: [container],
                        flags: MessageFlags.IsComponentsV2 // Flag obrigatória
                    });
                }
            }
        } catch (err) { console.log('❌ Erro ao banir:', err); }
        return;
    }

    // --- 2. ANTI-SPAM ---
    const userId = message.author.id;
    const agora = Date.now();
    const userData = spamMap.get(userId) || { timestamps: [] };
    userData.timestamps.push(agora);
    userData.timestamps = userData.timestamps.filter(ts => agora - ts < 3000);

    if (userData.timestamps.length >= 5) {
        try {
            const membro = await message.guild.members.fetch(userId);
            const messages = await message.channel.messages.fetch({ limit: 10 });
            const msgsParaApagar = messages.filter(m => m.author.id === userId && agora - m.createdTimestamp < 5000);
            await message.channel.bulkDelete(msgsParaApagar, true).catch(() => {});
            
            await membro.timeout(10 * 60 * 1000, 'Spam detectado.').catch(() => {});
            
            const logBan = message.guild.channels.cache.get(config.canalLogsBan);
            if (logBan) {
                const container = new ContainerBuilder()
                    .setAccentColor(COR_AVISO)
                    .addSectionComponents(
                        new SectionBuilder()
                            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🚫 Spam Detectado\n**${message.author.tag}** recebeu castigo de 10 minutos.\n**Canal:** <#${message.channel.id}>\n\u200B`))
                            .setThumbnailAccessory(message.author.displayAvatarURL({ dynamic: true }))
                    )
                    .addSeparatorComponents(new SeparatorBuilder())
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ID: \`${userId}\``));
                await logBan.send({ 
                    components: [container],
                    flags: MessageFlags.IsComponentsV2 // Flag obrigatória
                });
            }
            spamMap.delete(userId);
        } catch (err) { console.log('❌ Erro anti-spam:', err); }
        return;
    }
    spamMap.set(userId, userData);

    // --- 3. XP ---
    let xpAtual = xpDB.get(userId) || 0;
    xpDB.set(userId, xpAtual + 10);
});

// ==========================================
// 4. SISTEMA DE TICKETS E INTERAÇÕES
// ==========================================
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton()) return;

    // --- SISTEMA DE TICKETS ---
    if (interaction.isButton()) {
        if (interaction.customId === 'abrir_vendas' || interaction.customId === 'abrir_suporte') {
            const isVendas = interaction.customId === 'abrir_vendas';
            const tipo = isVendas ? 'Vendas' : 'Suporte';
            const categoria = isVendas ? config.categoriaVendas : config.categoriaSuporte;

            const canalTicket = await interaction.guild.channels.create({
                name: `🎫-${tipo.toLowerCase()}-${interaction.user.username}`,
                type: ChannelType.GuildText,
                parent: categoria,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
                ]
            });

            await interaction.reply({ content: `✅ Ticket de ${tipo} aberto! Vá para <#${canalTicket.id}>`, ephemeral: true });
            
            const rowFechar = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('fechar_ticket').setLabel('Fechar Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒')
            );
            
            const container = new ContainerBuilder()
                .setAccentColor(COR_BORDA)
                .addSectionComponents(
                    new SectionBuilder()
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# 🎫 Ticket de ${tipo}\nOlá ${interaction.user}, aguarde que a equipa irá atender você em breve.\n\u200B`))
                        .setThumbnailAccessory(interaction.user.displayAvatarURL({ dynamic: true }))
                )
                .addSeparatorComponents(new SeparatorBuilder())
                .addActionRowComponents(rowFechar);

            await canalTicket.send({ 
                components: [container],
                flags: MessageFlags.IsComponentsV2 // Flag obrigatória
            });
        }

        // --- FECHAR TICKET COM TRANSCRIPT ---
        if (interaction.customId === 'fechar_ticket') {
            await interaction.reply('🔒 A gerar transcript e a fechar o ticket em 3 segundos...');
            
            try {
                const transcript = await discordTranscripts.createTranscript(interaction.channel, {
                    limit: -1,
                    fileName: `transcript-${interaction.channel.name}.html`,
                    returnType: 'attachment'
                });

                const canalTrans = interaction.guild.channels.cache.get(config.canalTranscript);
                if (canalTrans) {
                    await canalTrans.send({ 
                        content: `📄 Transcript do ticket **${interaction.channel.name}** (Fechado por ${interaction.user.tag})`,
                        files: [transcript] 
                    });
                }

                setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
            } catch (err) {
                console.log('❌ Erro ao gerar transcript:', err);
                interaction.channel.delete().catch(() => {});
            }
        }
        return;
    }

    // --- COMANDOS SLASH (Componentes v2) ---
    
    if (interaction.commandName === 'regras') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# 👑 REGRAS DO SERVIDOR\n*Estas são as regras do servidor. Ao entrar no mesmo e participar da comunidade, **você concorda com todas**.*`)
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `**📁 1. Arquivos**\nNão nos responsabilizamos por arquivos de terceiros.\n\n` +
                    `**🤝 2. Comportamento**\nÉ dever de todos manter o respeito com qualquer membro. Proibido racismo, gordofobia, pedofilia, etc.\n\n` +
                    `**⚠️ 3. Arquivos maliciosos**\nProibido arquivos com gore, pedofilia ou dados de terceiros.\n\n` +
                    `**📢 4. Divulgação**\nProibida divulgação de serviços sem consentimento da staff.\n\n` +
                    `**💬 5. Uso dos canais**\nUso correto e sem bagunçar.\n\n` +
                    `**🚫 6. Hack**\nProibido uso ou apologia a hacks e cheats.\n\n` +
                    `**🧠 7. Bom senso**\nExigimos respeito total. Punições cabíveis até banimento.`
                )
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(`*Nox Psycho • Boa estadia!*`));

        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'xp') {
        const userXp = xpDB.get(interaction.user.id) || 0;
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addSectionComponents(
                new SectionBuilder()
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent(`# ✨ Níveis\nO teu XP atual: **${userXp} XP**`))
                    .setThumbnailAccessory(interaction.user.displayAvatarURL({ dynamic: true }))
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    '🔴 **/veterano III** 125.000 XP - Silenciar e ensurdecer.\n' +
                    '🔴 **/veterano II** 85.000 XP - Mover membros de call.\n' +
                    '🔴 **/veterano I** 60.000 XP - Figurinhas externas.\n\n' +
                    '🟡 **/mestre III** 40.000 XP - Emojis externos.\n' +
                    '🟡 **/mestre II** 20.000 XP - Mais 1.0x multiplicador.\n' +
                    '🟡 **/mestre I** 10.000 XP - Efeitos sonoros.\n\n' +
                    '🟣 **/aprendiz III** 5.500 XP - Efeitos do Discord.\n' +
                    '🟣 **/aprendiz II** 2.500 XP - Mais 1.0x multiplicador.\n' +
                    '🟣 **/aprendiz I** 500 XP - Cor diferente no nome.'
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'redes') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# Fica por perto 🤍\nVídeos, lives e um pouco do meu dia a dia.`)
            )
            .addSeparatorComponents(new SeparatorBuilder())
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setLabel('TikTok').setURL('https://www.tiktok.com/@noxdu7').setStyle(ButtonStyle.Link),
                    new ButtonBuilder().setLabel('Instagram').setURL('https://www.instagram.com/_.rafaeldu7/').setStyle(ButtonStyle.Link)
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'live') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_AVISO)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# 🔴 Estamos em Direto!\nA live já começou! Vem conversar e acompanhar.`)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setLabel('Entrar na Live').setURL('https://www.tiktok.com/@noxdu7/live').setStyle(ButtonStyle.Link)
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'video') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# 🎬 Vídeo Novo!\nQuem puder ir dar uma força 🙌 Passa por lá, deixa o gosto e diz o que achaste!`)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setLabel('Ver Vídeo no TikTok').setURL('https://www.tiktok.com/@noxdu7').setStyle(ButtonStyle.Link)
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'loja') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# 🎯 Nox Crosshair\n**Adquira seu aim abaixo** ⬇️`)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('comprar_mira').setLabel('Comprar').setEmoji('🛒').setStyle(ButtonStyle.Success)
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }

    if (interaction.commandName === 'painel-ticket') {
        const container = new ContainerBuilder()
            .setAccentColor(COR_BORDA)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# 🎫 Central de Atendimento\nSelecione o tipo de ticket abaixo:`)
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('abrir_vendas').setLabel('Vendas').setEmoji('🛒').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('abrir_suporte').setLabel('Suporte').setEmoji('🛠️').setStyle(ButtonStyle.Secondary)
                )
            );
        await interaction.reply({ 
            components: [container],
            flags: MessageFlags.IsComponentsV2 // Flag obrigatória
        });
    }
});

process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

// Correção do aviso de depreciação do evento ready
client.once('ready', () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
});

client.login(process.env.TOKEN);
