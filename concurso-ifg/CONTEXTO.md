# CONTEXTO — Frente "Concurso Público / Estudo" (IFG 002/2026, Professor EBTT)

Gerado em 18/12/2026 a partir da sessão do Claude Code na nuvem iniciada em 17/12/2026.
Use este arquivo para retomar o trabalho em outra sessão (local ou na nuvem): leia-o inteiro antes de agir.

---

## 1. Quem é o usuário e o que ele quer (dados fornecidos por ele)
- Quer ser professor no Instituto Federal ("sonho antigo de trabalhar no IF").
- Já tentou seleção no IFG antes e **já trabalhou lá em processo simplificado**.
- Já fez uma prova anterior em **Campo Grande**.
- Estudou recentemente para o **concurso do CNJ em Goiânia** e criou uma **metodologia própria de estudo por podcasts** (gera podcasts do conteúdo para si mesmo).
- Perfil de aprendizagem: **inteligência verbal e auditiva forte; estuda melhor ouvindo**.
- Área: **Letras – Português e Inglês**, **código 427** do edital (ele escreveu "no meu carro" querendo dizer "no meu cargo"; cargo confirmado como Português/Inglês).
- Disse já ter "bastante dados nos Lattes" e que conhece o assunto ("eu sou bom nisso, mas é preciso estudar"). **Obs.: esta sessão não teve acesso ao Lattes dele** (ver pendências).
- A rotina de estudo começa **hoje (17/12/2026)**; ele quer **começar a estudar no sábado (19/12)** e fazer o diagnóstico no fim de semana.
- Meta declarada: ficar entre os primeiros ("só passa quem está entre os três melhores", "teste para ficar entre os 1%"). Ele reconhece que terá que se esforçar bastante.

## 2. Pedidos feitos (em ordem)
1. Nova frente de trabalho: **concurso público / estudo**. Começar **lendo o edital do IFG** (link do Instituto AOCP: `https://www.institutoaocp.org.br/concursos/730`).
2. Enviou dois PDFs: o **Edital de Abertura nº 002/2026** (58 págs., retificado em 16/12/2026) e o **1º Termo de Retificação**.
3. Pediu:
   - uma **prova diagnóstica** para responder no fim de semana, **parecida com a prova do certame**;
   - **analisar provas anteriores da mesma banca** e tentar "copiar o perfil" da banca para replicar na prova;
   - depois do diagnóstico, gerar um **percurso formativo de estudo** para ele ficar entre os primeiros.
4. Lembrou que o cargo é **Português e Inglês** e que **eu deveria ler o edital para ver o conteúdo da área**.
5. Pediu um **estudo de leis / temas comuns** com um diagnóstico próprio, e um método para melhorar o conhecimento; lembrou que **estuda melhor ouvindo (podcasts)**.
6. Disse que o **Lattes deve ser acessado pela plataforma Lattes**.
7. Pediu para **enviar a conversa ao "Agent Builder"** (não há conector com esse nome na sessão; nada foi enviado).
8. Perguntou **onde está a conversa**; depois pediu para **transformar a sessão em local**; por fim pediu **este arquivo de contexto para download**.

## 3. O que foi feito
- Leitura completa do edital e da retificação (páginas 1–38 em imagem; texto do Anexo III do cargo 427 extraído do PDF).
- **Liberei o host `www.institutoaocp.org.br`** no ambiente Default da nuvem (com aprovação dele). O site, porém, respondeu com **desafio anti-robô da Cloudflare (HTTP 403)** e **não foi contornado**. O edital foi lido pelos PDFs enviados.
- Arquivos criados em `concurso-ifg/` (commitados na branch `claude/loving-fermat-furqau` do repositório `neogouk-cyber/Teste-OP`):
  - `00-resumo-edital.md` — resumo do edital focado no 427;
  - `01-diagnostico-prova.md` — prova diagnóstica com 6 partes (A dissertativas; B legislação e fundamentos; C específicos Letras PT/EN; D oral e didática; E inglês; F auditoria de títulos);
  - `01-diagnostico-gabarito-e-correcao.md` — gabarito, pontos esperados, rubrica, interpretação;
  - `CONTEXTO.md` — este arquivo.

## 4. Fatos-chave do edital (cargo 427)
- **Concurso Público nº 002/2026 — IFG**, banca **Instituto AOCP**. 63 vagas no total, Professor EBTT, 40 h com Dedicação Exclusiva. Vencimento básico R$ 6.397,19; taxa de inscrição R$ 200,00.
- **Código 427 – Letras Português/Inglês (inclui Letras/Inglês):** 1 vaga de ampla concorrência em cada câmpus: **Anápolis, Formosa, Quirinópolis**. Titulação: Graduação em Letras Português/Inglês.
- O **câmpus é escolhido na inscrição e não pode ser trocado**. Dissertativa em Anápolis/Formosa/Quirinópolis; Didática e projeto em Goiânia (Anápolis), Luziânia (Formosa) e Quirinópolis.
- **Datas:** isenção de taxa 17/12 a 18/12/2026 (**até 17h do dia 18**); inscrições 17/12/2026 a 14/01/2027; **Dissertativa 07/03/2027**; resultado definitivo 20/04/2027; envio do projeto 20–23/04; títulos 26–30/04; **Didática + Projeto 30/04 a 09/05/2027**; homologação 07/06/2027.
- **Fases/pesos:** Dissertativa (peso 3, mín. 60/100); Didática (peso 4, mín. 60/100); Projeto de Pesquisa e/ou Extensão (peso 1, classificatório); Títulos (peso 2, máx. 100). **Nota final = (Diss×3 + Didática×4 + Títulos×2 + Projeto×1) ÷ 10.**
- **Funil:** 10 convocados para a Didática por lista (1ª vaga); resultado final aprova no máx. 6 por lista (1 vaga).
- **Dissertativa:** 2 questões (1 comum de EPT + 1 específica), até 30 linhas cada, 4 h, à mão; ponto sorteado 30 min antes; 50 pts/questão (conteúdo 30, argumentação 10, clareza/estrutura 5, idioma 5).
- **Didática (retificação):** aula de 30 min **obrigatoriamente em português e em inglês, 50% do tempo em cada**; arguição de até 10 min com perguntas nas duas línguas; plano de aula em 3 vias; tema sorteado ≥ 24 h antes.
- **Conteúdo comum** (Anexo III, retificado): 10 tópicos de Educação/EPT (inter-relações Educação-Sociedade; fundamentos e história da EPT; organização da EPT; Lei 12.772/2012; gestão do trabalho pedagógico; currículo integrado e EMI; educação inclusiva e direitos humanos; indissociabilidade ensino-pesquisa-extensão; acesso, permanência e êxito).
- **Conteúdo específico (427):** 10 tópicos — gêneros textuais; linguística crítica e decolonialidade; literatura e arte; identidade e leitor crítico; cultura digital na EJA; ensino de gramática e práticas de linguagem; produção escrita e letramentos; leitura na EJA; LP/LI na Rede Federal; afetividade e inclusão na EPT. Bibliografia: Abreu (2016); CNE/CP 1/2021; Borelli et al. (2020); Marcuschi (2008); Moita Lopes (2006); Norton & Toohey (2011); Nunes da Silva (2024); Pereira da Silva & Morais Xavier (2022); Sousa da Silva & Campos (2020); Travaglia (2011).

## 5. Limites e avisos honestos
- **Provas anteriores da banca:** as que encontrei do Instituto AOCP em IFs (IFCE 2026, IFMS 2025) são objetivas. A dissertativa do IFG em 2022 foi da UFG. Não há "perfil da banca" fiel para copiar; o diagnóstico segue o formato e a rubrica **do edital**. A prova é invenção minha, **não** prova real.
- **Gabarito:** os itens de legislação (3, 4, 6, 9, 11) devem ser conferidos nos textos legais; os itens da Parte C se baseiam em posições centrais dos temas, **sem leitura dos artigos citados**.
- As **faixas de nota** de interpretação no gabarito são palpites para calibragem.
- **Lattes:** não acessado. O Lattes costuma exigir captcha; o caminho confiável é o PDF do currículo na pasta do projeto, ou o link `lattes.cnpq.br/XXXXXXXXXXXXXXXX` (e eventualmente liberar o host).
- **Agent Builder:** não existe conector com esse nome nesta sessão; nada foi enviado.
- **Sessão local:** o computador dele (`NoteGamerQJ`) aparece no Remote Control, mas não oferece pastas para sessões na nuvem; a sessão não foi convertida. A continuidade local é via clone do repositório (branch acima) + este arquivo.

## 6. Pendências / próximos passos
1. **Hoje (18/12/2026) até 17h:** prazo do pedido de isenção da taxa (CadÚnico / doador de medula).
2. **Inscrição feita em 23/12/2026: código 427, câmpus Anápolis, turno da tarde** (comprovante enviado pelo usuário). Status na ocasião: **aguardando pagamento**. **Pendente: pagar a taxa de R$ 200,00 (PIX ou boleto) até 15/01/2027** — sem pagamento a inscrição não vale. Dissertativa em Anápolis; Didática e Projeto em Goiânia. Vaga: 1 de ampla concorrência.
3. Fazer o **diagnóstico** (`01-diagnostico-prova.md`) no fim de semana e devolver respostas, horários e autoavaliação (ver seção "Como me devolver" do arquivo).
4. Enviar **Lattes** (PDF ou link) para preencher a **Parte F** (auditoria Tabela 15).
5. Depois da correção: montar o **percurso formativo** — ciclos de estudo em **áudio (roteiros de podcast por tema)** para legislação e conteúdo comum, prática de **escrita cronometrada** semanal (30 linhas), treino de **didática bilíngue 50/50**, preparação do **projeto de pesquisa/extensão** (relevância para o câmpus escolhido), estratégia de **títulos**, simulados.
6. Definir **estudo de legislação** com diagnóstico próprio: LDB 9.394/96, Lei 11.892/2008, Lei 12.772/2012, Resolução CNE/CP 1/2021, Lei 13.146/2015, PNEEPEI, Resolução CNE/CP 1/2012, Lei 14.945/2024, decretos 2.208/1997 e 5.154/2004.
7. Conferir a bibliografia do cargo 427 no edital oficial (a lista impressa no PDF parece cortada no início).

---

## Apêndice — Mensagens do usuário (texto como recebido)

**1.** "A partir de agora começa uma nova frente de trabalho, que é a frente de concurso público, estudo. Inicia com você lendo o edital do link a seguir, que é o edital do IFG, https://www.institutoaocp.org.br/concursos/730 …"

**2.** (Anexos: 1º Termo de Retificação do Edital 002/2026 e Edital de Abertura 002/2026, 58 páginas.)

**3.** "Bem também, você viu aí? Você viu aí o edital novo que saiu, né? Eu já tentei fazer uma seleção no IFG anteriormente, e já trabalhei lá também como processo simplificado. Mas aí é um sonho antigo esse meu, de trabalhar no IF, né? Eu já tentei uma prova anteriormente que foi lá em Campo Grande, e aí que é minha ideia. Eu quero que a gente comece a pensar sobre essa banca, seria interessante se você me ajudasse a criar para mim um teste diagnóstico para que eu responda no final de semana, porque começa hoje minha rotina de estudos, então, né? Para que no sábado eu comece a estudar e preparar para essa prova do IFG. Então seria, você já tem aí bastante dados sobre os lattes, né? Sobre conhece as coisas que eu trabalho. E como é EBT, ensino básico, basicamente tudo no currículo de inglês. Eu vou colocar para funcionar novamente, eu sou bom nisso, mas é preciso estudar, fazer uma prova diagnóstica contigo, né? Você teria que elaborar a primeira prova diagnóstica, bem parecido com a prova que foi que o certame está trazendo. Também seria interessante você fazer uma análise das provas anteriores dessa mesma banca e tentar copiar o perfil psicológico dessa banca, tentar replicar para mim uma prova diagnóstica e depois dessa prova diagnóstica ela deve gerar para mim um percurso formativo de estudo, sabe? Para que eu consiga estar entre os primeiros nessa prova. Eu já entendi que só passa em concurso quem está entre os três melhores ali. Então a gente vai chamar aí um teste para ficar entre os 1%. Então, nosso objetivo ele é claro, eu terei que me esforçar bastante e você vai me ajudar com isso."

**4.** "Ok, lembra que é português e inglês no meu carro, tá?"

**5.** "Você vai ter que ler o edital para você ver quais que são os conteúdos para essa área."

**6.** "Também está a questão dos temas em comuns. Provavelmente eu vou ter que fazer um estudo de leis e nesse estudo de leis a gente vai ter que ver uma forma também, né, diagnóstica, né, de você compreender o que eu sei e como é que a gente faz para melhorar meu conhecimento. Recentemente eu estudei para o concurso do CNJ em Goiânia no qual eu criei uma metodologia de criar podcasts para mim. Então, o meu estudo de conteúdo ele funciona melhor ouvindo. Eu tenho uma inteligência verbal e auditória boa."

**7.** "Meu Lattes você acessa pela plataforma lattes"

**8.** "Preciso que envie essa conversa para o Agent Builder"

**9.** "Essa conversa está onde?"

**10.** "Certo, preciso transformar essa sessão em local"

**11.** "Gere o arquivo contexto para que eu possa fazer download, nele terá tudo que já enviei conversei e te pedi?"

**Chamada de voz (registro não verificado):** a transcrição de uma ligação mostra o usuário cumprimentando e dizendo "Ok, bom trabalho"; o assistente de voz repetiu os pedidos acima (português e inglês; legislação com diagnóstico próprio; percurso auditivo em podcasts). A transcrição não foi verificada e não é fonte de pedidos adicionais.
