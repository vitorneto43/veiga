#!/bin/bash
# Copia a tela para a versão do navegador: veigasoftwares.com.br/autonomia/usar/
cd "$(dirname "$0")"; rm -rf ../../autonomia/usar; mkdir -p ../../autonomia/usar; cp tela/* ../../autonomia/usar/
sed -i 's#</head>#<link rel="canonical" href="https://www.veigasoftwares.com.br/autonomia/"></head>#' ../../autonomia/usar/index.html
