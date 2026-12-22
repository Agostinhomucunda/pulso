# PULSO v2 — alterações visuais (sem mudar funções)

Nenhum ficheiro JavaScript foi alterado (exceto a versão da cache em `sw.js`, ver abaixo).
Todos os ids, `data-*` e formulários do `index.html` foram mantidos.

## Ficheiros alterados
| Ficheiro | O que mudou |
|---|---|
| `index.html` | Textos e elementos decorativos removidos; liga o `pulso-clean.css` e a fonte Public Sans |
| `pulso-clean.css` (novo) | Todo o novo aspeto. Para voltar ao visual antigo, apagar a linha `<link ... pulso-clean.css>` do `index.html` |
| `sw.js` | Só 2 linhas: cache `v17` para `v18` e `pulso-clean.css` na lista offline |
| `assets/pulso-mark-3d-small.png` | Novo logótipo plano (mesmo nome de ficheiro) |
| `assets/logos/*-3d.png` | Ícones de linha planos (mesmos nomes, para o JS continuar a funcionar) |
| `assets/logos/internship-flat.png` (novo) | Ícone próprio para Estágios |
| `assets/account-*.jpg` | Ícones planos na escolha do tipo de conta |

## O que foi retirado do ecrã inicial
Estrela e linha "Oportunidades em Angola", selo inclinado "começa aqui", contador 01–05, vídeo do portátil,
frase de enchimento, subtítulos genéricos dos cartões, setas ↗ decorativas, faixa de 3 selos verdes,
órbitas do Radar, "P·" repetido, círculos e estrela da secção de conta, ® e etiquetas em maiúsculas.

## Efeitos desligados (CSS)
Efeito vidro (`backdrop-filter`), brilho nos botões, botão 3D com sombra dura, ícones inclinados em 3D,
cartões que sobem ao passar o rato, gradientes nos botões das redes sociais, lavagem azul sobre a foto.

## Correções
- Bandeira junto ao logótipo: agora vermelho e preto (estava vermelho e amarelo).
- Sino de notificações estava de cabeça para baixo.
- Textos de 7–10px aumentados para 11–15px.
- Menu "Previsões" renomeado para "Radar" (igual ao nome da secção).

## Por tratar (conteúdo, não visual)
- E-mail `pulsobussines@gmail.com` (parece faltar um "i"; também está no JSON-LD do `index.html`).
- Todos os cartões mostram 3.0 estrelas e "200 visualizações".
- Alguns itens importados são notícias, não vagas.
- O APK está no MediaFire.
- Outras páginas (`empresas-parceiros`, `dashboard`, etc.) não receberam o `pulso-clean.css`; só herdam os novos ícones e o logótipo.
