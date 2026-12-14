import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bokfor, effektCredits, forbrukat, kontrollera, rostCredits, setLedger } from '../src/scripts/creditBudget.js';

let fil: string;
beforeEach(() => {
  fil = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'credits-')), 'data', 'credits.jsonl');
  setLedger(fil);
});

describe('budgetspärr för ElevenLabs', () => {
  it('varnar över 500 men stoppar inte', () => {
    const varna = vi.spyOn(console, 'warn').mockImplementation(() => {});
    bokfor(3, 'rost', 'a', 400);
    expect(() => kontrollera(3, 100)).not.toThrow();
    expect(varna).not.toHaveBeenCalled();
    expect(() => kontrollera(3, 101)).not.toThrow();
    expect(varna).toHaveBeenCalledWith(expect.stringMatching(/1 över/));
    varna.mockRestore();
  });
  it('räknar varje lucka för sig', () => {
    bokfor(3, 'rost', 'a', 500);
    expect(forbrukat(4)).toBe(0);
    expect(() => kontrollera(4, 500)).not.toThrow();
    const varna = vi.spyOn(console, 'warn').mockImplementation(() => {});
    kontrollera(3, 1);
    expect(varna).toHaveBeenCalledWith(expect.stringMatching(/lucka 3/));
    varna.mockRestore();
  });
  it('saknad liggare ger 0 förbrukat', () => {
    expect(forbrukat(1)).toBe(0);
    expect(() => kontrollera(1, 500)).not.toThrow();
  });
  it('trasig rad ger fel', () => {
    bokfor(1, 'prov', 'a', 10);
    fs.appendFileSync(fil, '{trasig\n');
    expect(() => forbrukat(1)).toThrow(/Trasig rad 2/);
  });
  it('rad utan credits ger fel', () => {
    fs.mkdirSync(path.dirname(fil), { recursive: true });
    fs.writeFileSync(fil, '{"lucka":1}\n');
    expect(() => forbrukat(1)).toThrow(/Trasig rad 1/);
  });
  it('kostnadsuppskattningar', () => {
    expect(rostCredits('abcd', 'eleven_v3')).toBe(4);
    expect(rostCredits('abcd', 'eleven_flash_v2_5')).toBe(2);
    expect(effektCredits(2)).toBe(80);
    expect(effektCredits()).toBe(200);
  });
});
