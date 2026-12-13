# Serra Alta — gestão de oficina mecânica (demonstração da Crivo)

Sistema ilustrativo de uma oficina mecânica: pátio, ordem de serviço, orçamento que o cliente aprova pelo celular, agenda, veículos e lembretes. Foi criado pela [Crivo Sistemas](https://crivosistemas.com.br) para mostrar como seria um sistema sob medida para esse tipo de negócio.

A oficina, as pessoas, as placas e os valores são fictícios. Nada é gravado: os dados vivem na memória do navegador e voltam ao começo quando a página recarrega.

## Como rodar

Precisa do Node 22 ou mais novo.

```
npm install
npm run dev
```

Abra http://localhost:3000. Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run build` | gera o site estático na pasta `out/` |
| `npm test` | roda os testes das regras do sistema (`testes/`) |
| `npm run lint` | confere o código com o ESLint |

Para publicar numa subpasta (GitHub Pages, por exemplo), faça o build com `BASE_PATH=/nome-do-repositorio`.

## Como está organizado

| Pasta | Conteúdo |
|---|---|
| `app/oficina/` | a demonstração: telas do computador (`telas/`), do celular (`celular/`), abertura (`entrada/`), diálogos e peças comuns |
| `app/oficina/model.ts` | os dados fictícios e as regras (aprovar orçamento, colunas do pátio, lembretes) |
| `app/crivo/` | a faixa "Crivo studio" e o botão de volta para o site da Crivo |
| `public/imagens/oficina/` | fotos do fundo, retratos e fotos do diagnóstico |
| `public/videos/oficina/` | o vídeo da abertura |
| `testes/` | testes do `model.ts` |

Feito com Next.js 16, React 19 e TypeScript. O visual é CSS próprio (CSS Modules), sem biblioteca de componentes; as animações são CSS e o som, quando ligado, é Web Audio.

## De onde veio

Esta demonstração nasceu dentro da landing da Crivo (pasta `app/demonstracoes/oficina/` do repositório `crivo-landing-page`) e foi separada para um repositório próprio em 13/12/2026, a partir da branch `feat/ajustes-demos-e-projetos`. A versão que aparece no site continua sendo a da landing; mudanças feitas lá não chegam aqui sozinhas.

Na landing, os links "Voltar para a Crivo" e "Quero um sistema assim" levam a seções da própria página. Aqui eles apontam para https://crivosistemas.com.br. Para trocar o endereço, defina `NEXT_PUBLIC_CRIVO_URL`.

## Imagens e vídeo

- Fotos do fundo, retratos das pessoas e fotos do diagnóstico: geradas no Gemini para esta demonstração. Ninguém retratado existe.
- Vídeo da abertura: [Pexels 29498800](https://www.pexels.com/video/sleek-sports-car-emerging-from-darkness-29498800/), recortado e recomprimido, com o emblema do carro borrado. Uso sob a [licença do Pexels](https://www.pexels.com/license/).
