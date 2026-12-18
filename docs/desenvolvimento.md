# Desenvolvimento de Casa Errada

O jogo roda no navegador e usa um único contexto WebGL 2. A construção de modelos, a iluminação indireta e a síntese de áudio são etapas de produção. Um clone limpo com as dependências do npm basta para executar, testar e compilar a versão jogável.

## Organização

| Diretório | Responsabilidade |
| --- | --- |
| `src/world` | Planta em metros, construção dos cômodos, mobília, materiais, volumes de colisão e pontos de interação |
| `src/render` | Câmera, leitura de GLB, animação, materiais, iluminação dinâmica e visibilidade de cada cômodo |
| `src/simulation` | Controles de colisão com Rapier, atividades, falas, acervo de documentos, progresso e áudio espacial |
| `src/ui` | Caderno, planta, itens físicos, aparelhos, opções, mira e controles de toque |
| `src/game.ts`, `src/scenes.ts`, `src/instant.ts`, `src/film.ts` | Loop do jogo, ações programadas, fotografia dentro da casa e montagem dos fotogramas |
| `public` | Recursos prontos para o cliente. O Vite copia o diretório para a distribuição |
| `tools` | Compilação de geometria, cálculo de luz, gravações e testes de navegador |

O estado salvo inclui fase, posição, orientação, tarefas concluídas, portas, objetos móveis, itens examinados e fotos. As chaves de preferência e campanha são independentes. O navegador mantém o estado no dispositivo. Não existe servidor para receber as fotos ou o progresso. A tela Partidas usa o mesmo formato versionado para exportar e importar JSON. O leitor descarta campos fora do formato, impede URLs externas no álbum e exige fotos da câmera em JPEG de 848 × 636. Uma cópia sem o campo do álbum continua compatível. O importador confirma a substituição com o jogador. Uma partida concluída abre a mesa de luz diretamente. O teste `tools/completed-test.mjs` verifica a transferência das doze posições do álbum e também simula uma recusa de armazenamento pelo navegador.

O estado persistente muda nas ações concluídas. Uma leitura que ainda está aberta ou uma atividade interrompida pode ser retomada pelo objeto de origem. O esconderijo tem uma posição de retorno segura. Uma interrupção durante a montagem final volta ao instante anterior à troca da lâmpada.

## Verificações locais

```sh
npm ci
npm run build
npm test
npm run test:game -- --portable
```

Use `npm run format:check` para verificar o estilo do TypeScript, dos scripts de teste e da interface. O comando `npm run format` aplica a formatação do projeto. A checagem de tipos inclui os módulos auxiliares de desenvolvimento.

O teste de percurso em `tools/route.ts` calcula caminhos no espaço de colisão, atravessa cada trecho com o controlador de Rapier e testa a linha de visão do objeto. O teste de navegador em `tools/campaign.mjs` usa os pontos validados para posicionar o jogador. A interação, as escolhas, as atividades, os diálogos e as transições ocorrem no próprio jogo. É um percurso automatizado que avança falas. Seu tempo de execução não mede a duração da campanha.

Com `npm run dev` na porta 3000 é possível rodar verificações separadas.

```sh
node --import tsx tools/route.ts
node tools/check-puzzles.mjs
node tools/album-test.mjs
node tools/visibility.mjs
node tools/benchmark.mjs
```

A prova de visibilidade compara uma imagem de identificação dos cômodos com outra sem descarte de geometria. Examina as escadas de pé e agachado e inclui as posições da campanha. O relatório fica em `.cache/visibility.json`. Passe `--show` para inspecionar frestas com o fundo destacado em rosa. Os testes de interface gravam capturas em `artifacts`. O teste de toque usa gestos em retrato e paisagem. `node tools/layout.mjs` percorre sete dimensões de tela e procura centros de botões fora da janela ou sob outro elemento. Após rodar o percurso e compilar, `node tools/offline-ending.mjs` abre uma cópia pelo menu de transferência, abandona e repete a última atividade e conta os fotogramas exibidos pelo HTML portátil. Tanto esse teste quanto `tools/offline-test.mjs` entregam os bytes do arquivo em uma resposta local interceptada, com bloqueio de todos os demais pedidos. O navegador de testes usa SwiftShader para permitir execução sem GPU no servidor. Os arquivos `local-ui.html` e `local-scene.html` são páginas de inspeção do servidor de desenvolvimento e ficam fora da compilação.

`tools/offline-test.mjs` fornece os bytes de `dist/Casa-Errada.html` diretamente ao navegador por meio de uma resposta local simulada. Qualquer requisição extra é bloqueada e registrada. Isso verifica a autonomia do arquivo sem pressupor uma política específica para URLs locais.

## Atualizar os recursos

**Cenário.** Após alterar a geometria em `src/world`, execute `npm run bake`. A etapa usa Linux, g++ com C++17 e OpenMP, Embree 4 com cabeçalhos disponíveis e a biblioteca `libembree4.so.4`. O código gera `public/house/casa.glb`, `planta.json`, `luz.webp` e `abajures.webp`. O primeiro canal de iluminação armazena a contribuição das luminárias, o segundo armazena a luz natural e o terceiro representa a visibilidade local. `abajures.webp` guarda, nos canais vermelho e verde, a fração de luz de até dois abajures por cômodo. Os objetos menores recebem os mesmos valores em seus vértices. O motor interpola os circuitos ao acionar um interruptor e ajusta também o brilho das cúpulas e os reflexos. A ordem das luminárias em `planta.json` deve corresponder à usada no cálculo da luz. `node tools/lighting-test.mjs` mede o resultado em capturas da casa e recarrega uma partida com quatro circuitos desligados. Uma compilação de estudo com `npm run bake -- --quick` reduz as amostras. Rode o comando normal novamente antes de distribuir.

**Lanterna.** O feixe é calculado a partir de uma posição à direita e abaixo dos olhos. `src/render/beam.ts` grava um mapa de profundidade para projetar sombras das superfícies próximas. A mão e a lanterna formam uma única malha desenhada depois da casa, com uma perspectiva de 50°. O visor e o JPEG usam somente a vista da casa. `node tools/torch-test.mjs` mede a luz no quadro elétrico e confere o enquadramento em três formatos de tela.

**Reflexos.** `node tools/reflections.mjs` captura vistas da casa a partir da posição dos espelhos. Rode com o servidor de desenvolvimento ativo se modificar os cômodos refletidos. A imagem no vidro usa a direção refletida do olhar. Objetos móveis não são recalculados nesses reflexos.

**Efeitos e trilha.** `python3 tools/foley.py` sintetiza os efeitos e ambientes. Requer NumPy, SciPy e FFmpeg com o codificador libmp3lame. Use `python3 tools/broadcast.py` para produzir a música, os sons do salão de bilhar, a vinheta da rádio local e a trilha da previsão do tempo. O televisor da sala usa uma textura de 416 × 312 atualizada no máximo oito vezes por segundo. O relógio da emissora segue o da casa. O teste `node tools/television-test.mjs` verifica as três telas da emissora, a perda de sinal e a volta da programação. Os MP3 originais do projeto estão em `public/audio`.

**Voz.** O modelo de voz não é necessário para jogar. Para produzir falas novas, prepare uma instalação local de Piper TTS 1.9.2, NumPy, SciPy e FFmpeg. Coloque o modelo [Faber medium](https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium) e sua configuração em `.cache/pt_BR-faber-medium.onnx` e `.cache/pt_BR-faber-medium.onnx.json`. Edite as legendas em `src/simulation/voices.ts` e rode os comandos abaixo.

```sh
node --import tsx --input-type=module -e "import {voices} from './src/simulation/voices.ts'; console.log(JSON.stringify(voices))" > .cache/lines.json
OPENBLAS_NUM_THREADS=1 python3 tools/speech.py
```

Para renderizar apenas algumas falas, passe os respectivos identificadores ao script. O processamento muda a reverberação, a faixa de frequência e o caráter da gravação conforme a origem da voz.

**Distribuição.** `npm run notices` atualiza os avisos incorporados ao menu de créditos. `npm run build` verifica os tipos, gera a versão HTTP e reúne JavaScript, fontes, imagens, áudio e geometria no HTML portátil. A compilação não requer um serviço externo.

## Pacote para jogar

Depois de `npm run build`, execute `python3 tools/package.py` com Python 3.8 ou mais recente. O script grava `dist/Casa-Errada.zip` com o HTML portátil e o guia em português. Em seguida, lê os arquivos de volta, compara os bytes com os originais e imprime o SHA-256 do ZIP.

Uma publicação no GitHub usa a revisão do código que gerou o pacote. A branch `jogavel` mantém o arquivo `Casa-Errada.zip` e a soma SHA-256, separados da fonte em `casa-errada`. Ao publicar, mantenha o mesmo nome para preservar o [link permanente de download](https://raw.githubusercontent.com/Henrique-Girao/Jogo-Terror/jogavel/Casa-Errada.zip). As notas de cada versão apontam para o commit específico na branch de downloads, para que os pacotes anteriores permaneçam acessíveis.
