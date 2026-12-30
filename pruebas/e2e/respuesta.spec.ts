import { expect, test } from '@playwright/test';

/** Tiempo entre el toque y el siguiente cambio en pantalla, con el procesador cuatro veces más lento, como un móvil modesto. */
test('responde al toque en menos de 200 ms y sin saltos', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.addInitScript(() => {
    const w = window as unknown as { toques: [string, number][]; salto: number; lcp: number };
    w.toques = []; w.salto = 0; w.lcp = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries() as PerformanceEventTiming[]) if (e.interactionId) w.toques.push([e.name, e.duration]); }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
    new PerformanceObserver((l) => { for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) w.salto += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const pasos = ['#primera', '#cambia', '.mini:nth-child(3)', '#cambia', '#barra a:nth-child(1)', '#barra a:nth-child(2)'];
  for (const s of pasos) {
    await page.locator(s).first().tap();
    await page.waitForTimeout(700);
  }
  const { toques, salto } = await page.evaluate(() => { const w = window as unknown as { toques: [string, number][]; salto: number }; return { toques: w.toques, salto: w.salto }; });
  const peor = Math.max(...toques.map((t) => t[1]));
  console.log(`  ${pasos.length} toques, el más lento ${peor} ms. Saltos de contenido: ${salto.toFixed(3)}`);
  expect(toques.length).toBeGreaterThan(0);
  expect(peor).toBeLessThanOrEqual(200);
  expect(salto).toBeLessThan(0.1);
});
