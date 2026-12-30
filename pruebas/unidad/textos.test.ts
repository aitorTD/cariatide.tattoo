import { describe, expect, it } from 'vitest';
import { alternativo, buscador, nombreDe, partes, resumenDe } from '../../src/tatuajes/textos.ts';
import { cuentaZonas } from '../../src/tatuajes/zonas.ts';

describe('lo que sale de la descripción', () => {
  it('la primera frase es el título y el resto, párrafos', () => {
    expect(partes('Rama de olivo. Con hojas pequeñas.\n\nSegunda parte.')).toEqual({ titulo: 'Rama de olivo', parrafos: ['Con hojas pequeñas.', 'Segunda parte.'] });
    expect(partes('Rama de olivo')).toEqual({ titulo: 'Rama de olivo', parrafos: [] });
    expect(partes('¿Te gusta? Sí.')).toEqual({ titulo: '¿Te gusta?', parrafos: ['Sí.'] });
    expect(partes('Luna\ncon flores')).toEqual({ titulo: 'Luna', parrafos: ['con flores'] });
  });
  it('una primera frase larga no se pone en grande', () => {
    const t = `${'palabra '.repeat(14)}fin.`;
    expect(partes(t)).toEqual({ titulo: '', parrafos: [t] });
    expect(nombreDe(t).length).toBeLessThanOrEqual(60);
    expect(nombreDe(t)).toMatch(/palabra\.\.\.$/);
  });
  it('el resumen y el texto alternativo tienen su medida', () => {
    const t = 'a b c d e f g h i j '.repeat(20);
    expect(resumenDe(t).length).toBeLessThanOrEqual(160);
    expect(alternativo('Una luna.', 1, 3)).toBe('Una luna. Foto 2 de 3.');
    expect(alternativo('Una luna.')).toBe('Una luna.');
  });
});

describe('buscar', () => {
  it('por el principio de cada palabra, sin tildes ni mayúsculas', () => {
    expect(buscador('SOL')('El sol de Atenas')).toBe(true);
    expect(buscador('sol')('Un girasol')).toBe(false);
    expect(buscador('rama oliv')('Rama de olivo')).toBe(true);
    expect(buscador('brujula')('Brújula')).toBe(true);
    expect(buscador('  ')('lo que sea')).toBe(true);
  });
});

it('las zonas van de la cabeza a los pies y sin las vacías', () => {
  expect(cuentaZonas([{ zona: 'pie' }, { zona: 'cuello' }, { zona: 'pie' }, { zona: '' }]).map((z) => [z.id, z.n])).toEqual([['cuello', 1], ['pie', 2]]);
});
