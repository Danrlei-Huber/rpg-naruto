// Transcrito de clas.txt. `bonus` = só bônus passivos incondicionais; o resto vai em `descricao`.
export const CLAS = [
  // ---------- Konoha ----------
  { id: 'senju', nome: 'Senju', vila: 'konoha',
    descricao: 'Vantagens nos rolls para aprender/criar jutsus e elementos.',
    bonus: { atributos: { vigor: 2, ninjutsu: 2, taijutsu: 2 }, recursos: { chakra: 10 } } },
  { id: 'uchiha', nome: 'Uchiha', vila: 'konoha',
    descricao: 'Sharingan lvl 1: PERCEPÇÃO +2. Lvl 2: consegue copiar jutsus. Lvl 3: sabe quanto de vida o oponente tem e as próximas ações dele no combate. Facilidade com Katon.' },
  { id: 'hyuga', nome: 'Hyuga', vila: 'konoha',
    descricao: 'Byakugan lvl 1: PERCEPÇÃO +2. Lvl 2: imune à cegueira. Lvl 3: sabe quanto de vida o oponente tem, visão telescópica e +10 de Chakra ao ativar. Uso de Juken (Punho Suave).',
    bonus: { atributos: { taijutsu: 2 } } },
  { id: 'uzumaki', nome: 'Uzumaki', vila: 'konoha',
    descricao: 'Estado de Resistência por 1 turno no começo do combate; estado de Regeneração por 3 turnos após ser ferido pela primeira vez no combate.',
    bonus: { atributos: { selamentos: 2 }, recursos: { chakra: 10 } } },
  { id: 'nara', nome: 'Nara', vila: 'konoha',
    descricao: 'Kagemane no Jutsu (controle da sombra do adversário). Vantagem ao montar estratégia contra um adversário, ganhando o estado Estratégia Forte com mais facilidade.',
    bonus: { atributos: { ninjutsu: 2, percepcao: 2 } } },
  { id: 'akimichi', nome: 'Akimichi', vila: 'konoha',
    descricao: 'Transformam calorias corporais em tamanho físico. Baika no Jutsu: aumenta o corpo, oferecendo TAIJUTSU +5 e VIDA +5 enquanto ativo.' },
  { id: 'yamanaka', nome: 'Yamanaka', vila: 'konoha',
    descricao: 'Transferência de consciência e controle mental.',
    bonus: { atributos: { ninjutsu: 3 } } },
  { id: 'aburame', nome: 'Aburame', vila: 'konoha',
    descricao: 'Possuem insetos que se alimentam do chakra do corpo; os insetos ajudam nos combates e rastreiam para o usuário.',
    bonus: { atributos: { ninjutsu: 2 } } },
  { id: 'inuzuka', nome: 'Inuzuka', vila: 'konoha',
    descricao: 'Possuem cachorros e podem fazer simbiose com eles para realizar movimentos giratórios em combate.',
    tecnicas: [
      { tipo: 'taijutsu', nome: 'Ataque Giratório Inuzuka', custo: '1 de Estamina', dano: '4', nivel: 1, rank: 'C',
        exigencias: 'Ser um Inuzuka.',
        aoUsar: 'Faz a simbiose com seu cão ninja e realizam ataques giratórios em conjunto causando danos no oponente com suas garras.' },
    ] },
  { id: 'sarutobi', nome: 'Sarutobi', vila: 'konoha',
    descricao: 'Vantagens nos rolls para aprender/criar jutsus e elementos; facilidade com invocações.',
    bonus: { recursos: { chakra: 10 } } },

  // ---------- Suna ----------
  { id: 'shirogane', nome: 'Shirogane', vila: 'suna',
    descricao: 'Técnicas especiais de marionetes; jovens prodígios controlam 2 marionetes simultaneamente. Hiden: fazer marionetes de todo tipo e materiais. Ambição natural de serem os maiores marionetistas do mundo.' },
  { id: 'houki', nome: 'Houki', vila: 'suna',
    descricao: 'Hiden: Houki Iryōjutsu. Vantagem em dar diagnósticos sobre venenos no corpo de ninjas.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Ninjutsu Médico', custo: '1 de Chakra', dano: '', nivel: 1, rank: 'C',
        exigencias: '', aoUsar: 'Cura 5 de Vida. Ao tocar em um companheiro de combate, o ninja cura o aliado.' },
      { tipo: 'ninjutsu', nome: 'Houki Iryōjutsu', custo: '3 de Chakra', dano: '', nivel: 1, rank: 'C',
        exigencias: '', aoUsar: 'Ao tocar o corpo de um ninja morto, vê em terceira pessoa os 20 últimos segundos de vida dele, sem ouvir pensamentos e memórias.' },
    ] },
  { id: 'shinosuna', nome: 'Shinosuna', vila: 'suna',
    descricao: 'Manipulam areia ou outros tipos de poeira.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Jutsu de Manipulação de Areia', custo: '1 de Chakra', dano: '1 até 5', nivel: 1, rank: 'D',
        exigencias: 'Estilo Areia.', aoUsar: 'O ninja consegue controlar areia para se defender ou atacar um alvo.' },
    ] },
  { id: 'hai', nome: 'Hai', vila: 'suna',
    descricao: 'Nascem com facilidade com o estilo vento e iniciam com um abanador (leque ou outro condutor para seu Futon).',
    tecnicas: [
      { tipo: 'arma', nome: 'Abanador', custo: 'Produção: 1 Tecido, 3 Madeiras', dano: '3', nivel: 1, rank: 'D',
        exigencias: '', aoUsar: 'Causa dano quando usado com Futon. Por ser focado em melhorar o Futon, não precisa da segunda rolagem: usa apenas 1d20 de ninjutsu.' },
    ] },
  { id: 'sabakusasori', nome: 'Sabakusasori', vila: 'suna',
    descricao: 'Criadouros de escorpiões do deserto; treinam e fortalecem os escorpiões com chakra e alimentos especiais, tornando-os ajudantes pessoais e pets.' },

  // ---------- Kumo ----------
  { id: 'chinoike', nome: 'Chinoike', vila: 'kumo',
    descricao: 'Portam o Ketsuryūgan. Lvl 1: enxerga o Chakra e Vida do alvo. Lvl 2: manipula ferro e sangue de um alvo, imobilizando-o. Lvl 3: manipula ferro e sangue e faz o alvo causar danos a si mesmo.' },
  { id: 'b', nome: 'B', vila: 'kumo',
    descricao: 'Adequados a serem portadores de bijuus por terem mais controle emocional sobre as criaturas.',
    bonus: { atributos: { vigor: 2, percepcao: 2, destreza: 2 } } },
  { id: 'yotsuki', nome: 'Yotsuki', vila: 'kumo',
    descricao: 'Físico naturalmente forte; facilidade com Raiton. Desde crianças selam chakra em um pergaminho pessoal para a Sobrecarga Yotsuki.',
    bonus: { atributos: { taijutsu: 1 }, recursos: { estamina: 3 } },
    tecnicas: [
      { tipo: 'taijutsu', nome: 'Sobrecarga Yotsuki', custo: 'Exausto após o uso', dano: '', nivel: 1, rank: 'A',
        exigencias: 'Ser um Yotsuki ou aprender essa hiden com um Yotsuki.',
        aoUsar: 'Rompe o selo e reabsorve todo o chakra armazenado: TAIJUTSU +3, ESTAMINA +7, CHAKRA +20, ATAQUE BÁSICO +10, estados Resistência e Preservado.' },
    ] },
  { id: 'raijin', nome: 'Raijin', vila: 'kumo',
    descricao: 'Nascem com Raiton. Kekkei Genkai: Espada de Raijin.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Espada de Raijin', custo: '5 de Chakra', dano: '20', nivel: 1, rank: 'S',
        exigencias: 'Ser membro do clã Raijin.',
        aoUsar: 'O ninja solta um raio de sua mão como se fosse uma espada em direção ao adversário, causando danos severos.' },
    ] },
  { id: 'minashigo', nome: 'Minashigo', vila: 'kumo',
    descricao: 'Facilidade em Raiton e Doton. Kekkei Genkai: Fúria Sanguinária.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Fúria Sanguinária', custo: '10 de Chakra (em níveis altos pode ferir o corpo)', dano: '', nivel: 1, rank: 'S',
        exigencias: 'Ser membro do clã Minashigo. Limite de nível: 4.',
        aoUsar: 'O ninja se torna semelhante a um oni: estados Resistência, Regeneração e Estratégia Forte, TAIJUTSU +3, ESTAMINA +10. O poder aumenta ao beber o sangue dos alvos em combate.' },
    ] },

  // ---------- Iwa ----------
  { id: 'kamizuru', nome: 'Kamizuru', vila: 'iwa',
    descricao: 'Têm abelhas e criadouros; podem aumentar o tamanho das abelhas e usá-las para as funções que desejarem.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Clone de Cera', custo: '3 de Chakra e 1 de Chakra por turno para cada clone', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Kamizuru.',
        aoUsar: 'Role 1d4 para invocar até quatro clones de cera. Eles ajudam no combate, têm mais resistência que clones normais e regeneração.' },
    ] },
  { id: 'sekiei', nome: 'Sekiei', vila: 'iwa',
    descricao: 'Nascem com estilo quartzo; precisam usar Doton para trazer pedra ao campo antes de usar o quartzo.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Armadura de Quartzo', custo: '1 de Chakra e 1 de Chakra por turno para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Sekiei.',
        aoUsar: 'Uma armadura de quartzo cobre uma região do corpo: por 1 turno dá o estado Resistência e diminui em 1 o dano recebido.' },
    ] },
  { id: 'saikutsu', nome: 'Saikutsu', vila: 'iwa',
    descricao: 'Kekkei Genkai: detectar vibrações na terra em um raio de 10 metros.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Sentido Sísmico (Shindō Kanchi)', custo: '1 de Chakra para liberar e 1 por turno para manter', dano: '', nivel: 1, rank: 'D',
        exigencias: 'Ser um Saikutsu.',
        aoUsar: 'Ao tocar o chão sem nada atrapalhando, detecta minérios e seres vivos, abaixo e acima, em um raio de 10 metros.' },
    ] },
  { id: 'keikaku', nome: 'Keikaku', vila: 'iwa',
    descricao: 'Cultivadores de argila que a transformam em argila explosiva (hiden). Kekkei Genkai: Olhos da Argila — veem pelos olhos de estátuas de argila que moldaram (as estátuas precisam ter olhos) e podem explodi-las.' },
  { id: 'kajiya', nome: 'Kajiya', vila: 'iwa',
    descricao: 'Ferreiros de Iwa. Usam Jinton (estilo poeira) para criar armas e materiais; começam apenas diminuindo e aumentando peso e, como mestres, podem usar o jutsu dos Tsuchikages. Hiden: Forja de Poeira.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Manipulação de Peso', custo: '1 de Chakra por turno para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Kajiya e usar Jinton (estilo poeira).',
        aoUsar: 'Diminui o peso de um objeto: o usuário pode voar se usar em si mesmo, ou fazer um objeto flutuar ou ficar muito leve para carregar.' },
    ] },

  // ---------- Kiri ----------
  { id: 'hozuki', nome: 'Hōzuki', vila: 'kiri',
    descricao: 'Transformam o corpo em água mantendo a consciência e se rematerializam; hiden muito versátil, aperfeiçoada por mestres do clã.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Hidratação', custo: '1 de Chakra para começar e 1 por turno para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Saber Suiton e aprender com um Hōzuki.',
        aoUsar: 'O corpo vira água e aguenta temperaturas extremamente baixas e ataques: estado Resistência enquanto ativo, mas não pode contra-atacar.' },
    ] },
  { id: 'hoshigaki', nome: 'Hoshigaki', vila: 'kiri',
    descricao: 'Características de tubarão: respiram debaixo da água, enxergam e lutam sem desvantagem submersos, nadam mais rápido e rastreiam inimigos que passaram pela água. Kekkei Genkai: Suiryū no Taijutsu.',
    tecnicas: [
      { tipo: 'taijutsu', nome: 'Suiryū no Taijutsu', custo: '2 de Estamina', dano: '4', nivel: 1, rank: 'C',
        exigencias: 'Ser um Hoshigaki.',
        aoUsar: 'O usuário luta com facilidade dentro da água; este movimento tem vantagem no dado contra oponentes.' },
    ] },
  { id: 'yuki', nome: 'Yuki', vila: 'kiri',
    descricao: 'Kekkei Genkai: Hyōton (Estilo Gelo). Hiden: Shinkai no Iki (Sopro do Abismo), abaixa a temperatura de um local à vontade. Na terceira guerra ninja estão sendo perseguidos dentro da vila.' },
  { id: 'kaguya', nome: 'Kaguya', vila: 'kiri',
    descricao: 'Manipulam os ossos do próprio corpo (crescimento e regeneração). Cultura agressiva. Hiden: Hone no Mai (Dança dos Ossos), taijutsu com ossos.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Expansão de Ossos', custo: '1 de Chakra', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Kaguya.',
        aoUsar: 'Um osso do usuário expande em velocidade anormal e cria uma ferramenta adequada: arma, defesa, equipamento etc.' },
    ] },
  { id: 'karatachi', nome: 'Karatachi', vila: 'kiri',
    descricao: 'Kekkei Genkai: Sucção de Chakra. Hiden (alta sociedade): Técnica de Absorção de Chakra — redistribui o chakra sugado, servindo de bateria para aliados.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Sucção de Chakra', custo: 'Nenhum', dano: '', nivel: 1, rank: 'A',
        exigencias: 'Ser um Karatachi.',
        aoUsar: 'Suga o chakra de um jutsu, ser vivo ou objeto para se encher de chakra ou cancelar um ataque. A sucção é extremamente rápida e o chakra precisa ser gasto logo para não ferir o usuário.' },
    ] },
  { id: 'tachibana', nome: 'Tachibana', vila: 'kiri',
    descricao: 'Exímios usuários do jutsu de natureza: controlam plantas e flores, produzem venenos e rastreiam pelo chakra nas plantas. Kekkei Genkai: Kafuton (Estilo Floral).' },
  { id: 'funato', nome: 'Funato', vila: 'kiri',
    descricao: 'Pescadores, marinheiros e piratas. Kekkei Genkai: Chakra Marcador (localiza um objeto marcado, com limite de distância e tempo). Hiden: Marca de Navegação Funato — preparada por 3 dias, localiza o objeto pelo resto da vida.' },

  // ---------- Janguru ----------
  { id: 'mokuren', nome: 'Mokuren', vila: 'janguru',
    descricao: 'Usam o estilo madeira encantada (não é Mokuton). Precisam de solo com terra e umidade; os jutsus custam muito mais chakra, porém o efeito é mais forte.' },
  { id: 'karyo', nome: 'Karyō', vila: 'janguru',
    descricao: 'Características de felinos, mais humanizados que os Hoshigaki. Enxergam no escuro, olfato mais aguçado e audição melhorada.',
    bonus: { atributos: { percepcao: 5, vigor: 5 }, recursos: { estamina: 5 } },
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Modo Predador', custo: '10 de Chakra', dano: '', nivel: 1, rank: 'B',
        exigencias: 'Ser um Karyō.',
        aoUsar: 'Forma mais animalesca: todas as rolagens de percepção, vigor e destreza passam como sucesso médio; sentidos e habilidades de caça e rastreamento muito mais fortes.' },
    ] },
  { id: 'dokugan', nome: 'Dokugan', vila: 'janguru',
    descricao: 'Melhores médicos do País da Selva; egocêntricos, mas apoiam com curas e diagnósticos. Dokugan lvl 1: vê a circulação e os pontos de chakra do alvo. Lvl 2: vê toxinas e alterações químicas. Lvl 3: vê respiração, veneno circulando e a vida do alvo.' },
  { id: 'jurei', nome: 'Jurei', vila: 'janguru',
    descricao: 'Nascem com uma semente espiritual (Kekkei Genkai) que cresce pelo chakra deles; dá acesso ao estilo natureza e conexão com uma espécie de planta específica para obter informações. Não começam sabendo os jutsus do clã.' },
  { id: 'shizume', nome: 'Shizume', vila: 'janguru',
    descricao: 'Características de camaleão (Kekkei Genkai): destreza e disfarces avançados, camuflam-se com facilidade.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Camuflagem Natural', custo: '1 de Chakra para manter', dano: '', nivel: 1, rank: 'B',
        exigencias: 'Ser um Shizume.',
        aoUsar: 'Camuflado no ambiente (não 100% invisível): DESTREZA +5; o oponente precisa usar percepção para vê-lo ou recebe o estado Exposto.' },
    ] },
  { id: 'hebikawa', nome: 'Hebikawa', vila: 'janguru',
    descricao: 'Características de serpentes: regeneração passiva de +1 de vida por turno em combate, produzem venenos nos dentes e nascem com o Estilo Veneno (Kekkei Genkai).',
    bonus: { atributos: { destreza: 5 } } },
  { id: 'amehana', nome: 'Amehana', vila: 'janguru',
    descricao: 'Kekkei Genkai: manipulação de umidade — criar névoa, condensar água, retirar umidade do solo. Vantagem natural em ambientes de selva.' },

  // ---------- Tani ----------
  { id: 'kageito', nome: 'Kageito', vila: 'tani',
    descricao: 'Especialistas em armadilhas; responsáveis por muitas mortes de quem cruza as fronteiras sem autorização. Hiden: Fios de Kageito.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Fios Kageito', custo: '1 de Chakra por turno para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Aprender com um Kageito.',
        aoUsar: 'Invoca de 1 a 3 fios de chakra muito resistentes que se grudam em algo: prender, preparar armadilhas explosivas, lançar e puxar kunais e shurikens.' },
    ] },
  { id: 'mizukagami', nome: 'Mizukagami', vila: 'tani',
    descricao: 'Os olhos de Tanigakure. Kekkei Genkai: conectar-se à água preparada com seu chakra e ver através dela. Hiden: Olho do Espelho d\'Água.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Olho do Espelho d\'Água', custo: '3 de Chakra para ativar e 1 por turno para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Mizukagami.',
        aoUsar: 'Transforma uma superfície de água preparada em ponto de observação de uma região marcada com seu chakra. Apenas vê; não ouve nem sente.' },
    ] },
  { id: 'iwabari', nome: 'Iwabari', vila: 'tani',
    descricao: 'Equipe de resgate de Tanigakure. Kekkei Genkai: Chakra Perfurador — materializam chakra e perfuram materiais sólidos. Hiden: Punho Perfurante Iwabari.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Punho Perfurante Iwabari', custo: '2 de Chakra', dano: '5', nivel: 1, rank: 'C',
        exigencias: 'Ser Iwabari.',
        aoUsar: 'Concentra chakra na mão e atravessa materiais resistentes: pedras, paredes, armaduras e adversários.' },
    ] },
  { id: 'karasu', nome: 'Karasu', vila: 'tani',
    descricao: 'Correios, espiões e reconhecimento de Tanigakure. Kekkei Genkai: Chakra Corvídeo — corvos são atraídos por eles e, ao receber seu chakra pelo toque, obedecem comandos simples. Hiden: Olho do Corvo.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Olho do Corvo', custo: '3 de Chakra para ativar e 1 de Chakra para manter', dano: '', nivel: 1, rank: 'C',
        exigencias: 'Ser um Karasu.',
        aoUsar: 'Conecta seu chakra ao de um corvo previamente marcado e enxerga pelos olhos do animal enquanto a técnica estiver ativa.' },
    ] },
  { id: 'shigure', nome: 'Shigure', vila: 'tani',
    descricao: 'Suporte contra grupos ou inimigos mais fortes. Kekkei Genkai: Lançamento de Chakra — projeta chakra carregado de uma intenção. Hiden: Desejo de Morte.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Desejo de Morte', custo: '5 de Chakra', dano: '', nivel: 1, rank: 'A',
        exigencias: 'Ser um Shigure.',
        aoUsar: 'Lança chakra impregnado com o desejo de enfraquecer o alvo, provocando estados negativos. Em níveis avançados pode reduzir a força do alvo pela metade.' },
    ] },

  // ---------- Ame ----------
  { id: 'meneki', nome: 'Meneki', vila: 'ame',
    descricao: 'Kekkei Genkai: Sangue Imune — envenenam o próprio sangue com chakra para combate ou armadilhas; imunes a muitas doenças e venenos. Hiden: Pacto das Salamandras (invocação que evolui junto com o ninja).' },
  { id: 'reda', nome: 'Rēdā', vila: 'ame',
    descricao: 'Rastreamento e investigação. Kekkei Genkai: Pacificador — quem olha nos olhos do usuário cai em um genjutsu que libera dopamina enquanto paralisado. Hiden: Chuva Espetacular do Tigre.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Chuva Espetacular do Tigre', custo: '5 de Chakra e 1 de Chakra para manter', dano: '', nivel: 1, rank: 'A',
        exigencias: 'Aprender com um Rēdā.',
        aoUsar: 'As nuvens de chuva são preenchidas com seu chakra; ao tocar alguém não registrado na vila, o chakra da gota é cortado e gera alerta para o usuário.' },
    ] },
  { id: 'tishu', nome: 'Tishu', vila: 'ame',
    descricao: 'Kekkei Genkai: Estilo Papel. Hiden: Armadilha de Papel.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Armadilha de Papel', custo: '40 de Chakra', dano: '500', nivel: 1, rank: 'A',
        exigencias: 'Ser um Tishu. Precisa ser preparada com antecedência.',
        aoUsar: 'Transforma objetos ao redor, papéis que já tem e o próprio corpo em papel para criar uma explosão massiva por um longo período.' },
    ] },
  { id: 'hiro', nome: 'Hīrō', vila: 'ame',
    descricao: 'Muito conectados com o chakra. Kekkei Genkai: Armadura de Chakra. Hiden: Extração de Alma.',
    tecnicas: [
      { tipo: 'ninjutsu', nome: 'Armadura de Chakra', custo: '5 de Chakra e 2 de Chakra por turno', dano: '', nivel: 1, rank: 'S',
        exigencias: 'Ser um Hīrō.',
        aoUsar: 'Uma armadura de chakra envolve o corpo: estado Resistência até o chakra acabar.' },
      { tipo: 'ninjutsu', nome: 'Extração de Alma', custo: '20 de Chakra', dano: '', nivel: 1, rank: 'S',
        exigencias: 'Ser um Hīrō.',
        aoUsar: 'Após 3 turnos segurando o peito ou a testa do alvo, suga a alma e o elimina instantaneamente.' },
    ] },
  { id: 'shinkokuna', nome: 'Shinkokuna', vila: 'ame',
    descricao: 'Kekkei Genkai: genjutsu que faz as pessoas dormirem instantaneamente ao olhar para o dedo indicador do Shinkokuna.',
    tecnicas: [
      { tipo: 'genjutsu', nome: 'Inércia Mental', custo: '4 de Chakra', dano: '0', nivel: 1, rank: 'B',
        exigencias: 'Ser um Shinkokuna.',
        aoUsar: 'Coloca a pessoa para dormir instantaneamente ao olhar para o dedo indicador; tira 3 de estamina por turno enquanto dorme.' },
    ] },
];

export const CLA_LIVRE = {
  id: 'outro', nome: 'Família menor / outro', vila: null,
  descricao: 'Clã personalizável. Descreva as habilidades em "Habilidades extras".',
};

export function obterCla(id) {
  if (id === CLA_LIVRE.id) return CLA_LIVRE;
  return CLAS.find((c) => c.id === id);
}

export function clasDaVila(vilaId) {
  return CLAS.filter((c) => c.vila === vilaId);
}
