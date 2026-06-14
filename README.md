# AED - Segurança de Sistemas e Aplicações

Atividade da disciplina de Segurança de Sistemas e Aplicações, composta por
laboratórios gamificados de exploração de vulnerabilidades web e o relatório
técnico correspondente.

## Estrutura

- **`sqli-gamified-lab/`** — laboratório gamificado de *SQL Injection* (Next.js + TypeScript).
- **`xss-gamified-lab/`** — laboratório gamificado de *Cross-Site Scripting* (Next.js + TypeScript).
- **`relatorio/`** — relatório técnico em LaTeX (`main.tex`).

## Como rodar os laboratórios

```bash
cd sqli-gamified-lab   # ou xss-gamified-lab
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Como compilar o relatório

```bash
cd relatorio
latexmk -pdf main.tex
```
