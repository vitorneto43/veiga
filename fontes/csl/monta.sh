#!/bin/bash
cd "$(dirname "$0")"
clang --target=wasm32 -O3 -ffast-math -fno-finite-math-only -msimd128 -nostdlib -ffreestanding -fvisibility=hidden -Wl,--no-entry -Wl,--export-dynamic -Wl,-z,stack-size=65536 -Wl,--strip-all -o ../../csl/rede.wasm rede.c
